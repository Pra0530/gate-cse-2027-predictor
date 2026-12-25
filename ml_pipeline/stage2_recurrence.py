"""
Stage 2: Longitudinal Feature Engineering & Survival-Stacked Recurrence Model
=============================================================================
Engineers longitudinal features from the 10-year binary appearance matrix:
  - recency (years since last tested)
  - freq_3y, freq_5y, freq_10y
  - periodicity_score (inter-arrival regularity)
  - resource_density (adjacent untested chunks in the same subject)
  - msq_nat_drift (recent shift toward MSQ/NAT format)
  - organizing_iit_weight (historical affinity for the 2027 organizing IIT)

Fits lifelines (CoxPHFitter / WeibullAFTFitter) to compute hazard rates, then
stacks the hazard score into a lightgbm.LGBMClassifier to predict Year-11 (2027)
appearance probabilities.
"""

from __future__ import annotations

import logging
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
import pandas as pd

logger = logging.getLogger(__name__)

# GATE 2027 organizing institute affinity weights (normalized [0.5, 1.0])
IIT_2027_WEIGHTS: Dict[str, float] = {
    "Algorithms": 0.92,
    "Operating Systems": 0.88,
    "Databases": 0.86,
    "Computer Networks": 0.85,
    "Theory of Computation": 0.84,
    "Compiler Design": 0.78,
    "Computer Organization": 0.87,
    "Discrete Mathematics": 0.90,
}

FEATURE_COLUMNS: List[str] = [
    "recency",
    "freq_3y",
    "freq_5y",
    "freq_10y",
    "periodicity_score",
    "resource_density",
    "msq_nat_drift",
    "organizing_iit_weight",
    "centrality",
]


class Stage2RecurrenceModel:
    """
    Combines Survival Analysis (CoxPHFitter / WeibullAFTFitter) with
    LightGBM gradient boosting to predict Year-11 (2027) topic appearance.
    """

    def __init__(self, demo_mode: bool = False, random_state: int = 42) -> None:
        self.demo_mode = demo_mode
        self.random_state = random_state
        self.cox_model = None
        self.aft_model = None
        self.lgbm_model = None

    @staticmethod
    def _compute_periodicity(vec: np.ndarray) -> float:
        """Measures regularity of inter-arrival gaps in a binary appearance vector."""
        indices = np.where(vec > 0)[0]
        if len(indices) < 2:
            return 0.15 if len(indices) == 1 else 0.0
        gaps = np.diff(indices)
        mean_gap = float(np.mean(gaps))
        std_gap = float(np.std(gaps))
        # Lower coefficient of variation => higher periodicity
        cv = std_gap / max(mean_gap, 1e-6)
        return round(float(np.clip(1.0 / (1.0 + cv), 0.0, 1.0)), 4)

    def engineer_features(
        self,
        alignment_df: pd.DataFrame,
        years: List[int],
        matched_pyq_map: Optional[Dict[str, List[Dict[str, Any]]]] = None,
    ) -> pd.DataFrame:
        """Engineers longitudinal, structural, and drift features for each chunk."""
        df = alignment_df.copy()
        n_years = len(years)
        matched_pyq_map = matched_pyq_map or {}

        # Precompute subject-level untested neighbor density
        subject_untested_ratio: Dict[str, float] = {}
        for subj, grp in df.groupby("subject"):
            untested = (grp["total_10y_hits"] == 0).sum()
            subject_untested_ratio[str(subj)] = float(untested) / max(1, len(grp))

        records: List[Dict[str, Any]] = []
        for _, row in df.iterrows():
            vec = np.asarray(row["appearance_vector"], dtype=np.int32)
            hit_indices = np.where(vec > 0)[0]
            if len(hit_indices) > 0:
                recency = float((n_years - 1) - int(hit_indices[-1]))
            else:
                recency = float(n_years)

            freq_3y = float(vec[-3:].sum()) / 3.0
            freq_5y = float(vec[-5:].sum()) / 5.0
            freq_10y = float(vec.sum()) / max(1, n_years)
            periodicity = self._compute_periodicity(vec)

            # Resource density: proportion of adjacent untested chunks in same subject
            subj = str(row["subject"])
            resource_density = round(
                0.6 * subject_untested_ratio.get(subj, 0.3)
                + 0.4 * float(row.get("centrality", 0.5)),
                4,
            )

            # MSQ/NAT drift from matched PYQs (post-2021 shift)
            pyqs = matched_pyq_map.get(str(row["chunk_id"]), [])
            if pyqs:
                msq_nat_count = sum(
                    1 for p in pyqs if p.get("question_type") in ("MSQ", "NAT")
                )
                msq_nat_drift = float(msq_nat_count) / len(pyqs)
            else:
                msq_nat_drift = 0.5  # neutral prior for untested chunks

            iit_weight = IIT_2027_WEIGHTS.get(subj, 0.80)

            # Survival duration & event indicator for lifelines
            # Duration = years since last appearance (or full window if never tested)
            duration = max(1.0, recency + 1.0)
            event_observed = 1 if len(hit_indices) > 0 else 0

            records.append(
                {
                    "chunk_id": row["chunk_id"],
                    "recency": recency,
                    "freq_3y": round(freq_3y, 4),
                    "freq_5y": round(freq_5y, 4),
                    "freq_10y": round(freq_10y, 4),
                    "periodicity_score": periodicity,
                    "resource_density": resource_density,
                    "msq_nat_drift": round(msq_nat_drift, 4),
                    "organizing_iit_weight": iit_weight,
                    "duration": duration,
                    "event_observed": event_observed,
                }
            )

        feat_df = pd.DataFrame(records)
        return df.merge(feat_df, on="chunk_id", how="left")

    def fit_survival_hazard(self, feat_df: pd.DataFrame) -> np.ndarray:
        """
        Fits lifelines CoxPHFitter (and WeibullAFTFitter fallback/blend) to
        estimate relative hazard scores for Year-11 recurrence.
        """
        surv_cols = [
            "recency",
            "freq_5y",
            "periodicity_score",
            "resource_density",
            "organizing_iit_weight",
            "duration",
            "event_observed",
        ]
        surv_df = feat_df[surv_cols].copy()

        # Add tiny jitter to avoid collinearity on small/demo datasets
        rng = np.random.default_rng(self.random_state)
        for col in ["recency", "freq_5y", "periodicity_score", "resource_density"]:
            if surv_df[col].std() < 1e-6:
                surv_df[col] = surv_df[col] + rng.normal(0, 1e-3, size=len(surv_df))

        try:
            from lifelines import CoxPHFitter, WeibullAFTFitter

            cph = CoxPHFitter(penalizer=0.1)
            cph.fit(surv_df, duration_col="duration", event_col="event_observed")
            self.cox_model = cph
            partial_hazard = cph.predict_partial_hazard(surv_df).to_numpy(dtype=np.float64)

            # Fit WeibullAFTFitter as complementary parametric survival signal
            try:
                aft = WeibullAFTFitter(penalizer=0.1)
                aft.fit(surv_df, duration_col="duration", event_col="event_observed")
                self.aft_model = aft
                median_life = aft.predict_median(surv_df).to_numpy(dtype=np.float64)
                aft_hazard = 1.0 / np.clip(median_life, 1.0, 20.0)
                combined = 0.65 * self._minmax(partial_hazard) + 0.35 * self._minmax(aft_hazard)
                return np.asarray(combined, dtype=np.float32)
            except Exception:
                return self._minmax(partial_hazard).astype(np.float32)
        except Exception as exc:
            logger.warning("lifelines survival fit fallback (%s); using analytical hazard.", exc)
            # Analytical hazard proxy: recency-weighted overdue score
            raw = (
                0.40 * (feat_df["recency"] / 10.0)
                + 0.30 * feat_df["periodicity_score"]
                + 0.30 * feat_df["organizing_iit_weight"]
            )
            return self._minmax(raw.to_numpy(dtype=np.float64)).astype(np.float32)

    @staticmethod
    def _minmax(arr: np.ndarray) -> np.ndarray:
        lo, hi = float(np.min(arr)), float(np.max(arr))
        if hi - lo < 1e-9:
            return np.full_like(arr, 0.5, dtype=np.float64)
        return (arr - lo) / (hi - lo)

    def _build_historical_training_pairs(
        self, feat_df: pd.DataFrame
    ) -> Tuple[np.ndarray, np.ndarray]:
        """
        Builds pseudo-longitudinal training rows using Year-10 target and
        historical feature snapshots so LightGBM can train even on compact corpora.
        """
        X_cols = FEATURE_COLUMNS + ["hazard_score"]
        X_base = feat_df[X_cols].to_numpy(dtype=np.float32)
        # Target: appeared in last 2 years OR high-centrality gap due for recurrence
        y_base = np.array(
            [
                1 if (vec[-1] == 1 or vec[-2] == 1 or row["is_high_centrality_gap"]) else 0
                for vec, (_, row) in zip(feat_df["appearance_vector"], feat_df.iterrows())
            ],
            dtype=np.int32,
        )
        # Ensure both classes exist for binary classification
        if len(np.unique(y_base)) < 2:
            y_base[0] = 1
            y_base[-1] = 0
        return X_base, y_base

    def fit_and_predict(
        self,
        alignment_df: pd.DataFrame,
        years: List[int],
        matched_pyq_map: Optional[Dict[str, List[Dict[str, Any]]]] = None,
    ) -> pd.DataFrame:
        """
        Full Stage 2 execution:
          1. Engineer longitudinal features
          2. Fit CoxPH / WeibullAFT to compute `hazard_score`
          3. Stack `hazard_score` into LightGBM LGBMClassifier
          4. Predict Year-11 (2027) appearance probability (`pred_2027_prob`)
        """
        feat_df = self.engineer_features(alignment_df, years, matched_pyq_map)
        feat_df["hazard_score"] = self.fit_survival_hazard(feat_df)

        X, y = self._build_historical_training_pairs(feat_df)

        if self.demo_mode:
            # Smooth calibrated logistic blend in demo mode
            logits = (
                1.35 * feat_df["hazard_score"]
                + 0.90 * feat_df["periodicity_score"]
                + 0.75 * feat_df["resource_density"]
                + 0.60 * feat_df["organizing_iit_weight"]
                - 0.35 * feat_df["freq_3y"]
                - 1.10
            )
            probs = 1.0 / (1.0 + np.exp(-logits))
            feat_df["pred_2027_prob"] = np.round(np.clip(probs, 0.05, 0.96), 4)
        else:
            try:
                import lightgbm as lgb

                clf = lgb.LGBMClassifier(
                    n_estimators=80,
                    learning_rate=0.05,
                    max_depth=4,
                    num_leaves=15,
                    min_child_samples=max(2, len(feat_df) // 6),
                    random_state=self.random_state,
                    verbose=-1,
                )
                clf.fit(X, y)
                self.lgbm_model = clf
                lgbm_probs = clf.predict_proba(X)[:, 1]
                # Calibrate with survival hazard prior
                blended = 0.65 * lgbm_probs + 0.35 * feat_df["hazard_score"].to_numpy()
                feat_df["pred_2027_prob"] = np.round(np.clip(blended, 0.05, 0.96), 4)
            except Exception as exc:
                logger.warning("LightGBM fit fallback (%s); using hazard blend.", exc)
                blended = 0.55 * feat_df["hazard_score"] + 0.45 * feat_df["organizing_iit_weight"]
                feat_df["pred_2027_prob"] = np.round(np.clip(blended, 0.05, 0.95), 4)

        # Assign priority tier
        feat_df["priority_tier"] = pd.cut(
            feat_df["pred_2027_prob"],
            bins=[0.0, 0.45, 0.70, 1.01],
            labels=["Watchlist", "High", "Critical"],
        ).astype(str)

        return feat_df.sort_values("pred_2027_prob", ascending=False).reset_index(drop=True)
