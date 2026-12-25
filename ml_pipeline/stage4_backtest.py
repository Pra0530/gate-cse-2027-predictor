import json
import math
import os
import urllib.request
from collections import defaultdict
import numpy as np
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import ExtraTreesClassifier, HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, brier_score_loss, roc_auc_score
from sklearn.preprocessing import StandardScaler

DATA_URL = "https://raw.githubusercontent.com/mandalejayesh10-stack/gate-cse-pyq-archive/main/questions.json"
CACHE_PATH = "/tmp/gate_exp/mandale_questions.json"

def load_questions():
    if not os.path.exists(CACHE_PATH):
        os.makedirs(os.path.dirname(CACHE_PATH), exist_ok=True)
        urllib.request.urlretrieve(DATA_URL, CACHE_PATH)
    with open(CACHE_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    return [q for q in data if q.get("year") and 1995 <= int(q["year"]) <= 2026]

def build_maps(questions):
    topic_map = defaultdict(lambda: defaultdict(list))
    subject_year_counts = defaultdict(lambda: defaultdict(int))
    year_total_qs = defaultdict(int)
    for q in questions:
        subj = q.get("subject") or "Other"
        topic = q.get("topic") or q.get("chapter") or "General"
        if subj == "Computer Science Core":
            continue
        yr = int(q["year"])
        topic_map[(subj, topic)][yr].append(q)
        subject_year_counts[subj][yr] += 1
        year_total_qs[yr] += 1
    return topic_map, subject_year_counts, year_total_qs

def compute_upgraded_features(topic_map, subject_year_counts, year_total_qs, target_year):
    rows = []
    hist_years = list(range(1995, target_year))
    post2014_years = [y for y in hist_years if y >= 2014]
    n = len(hist_years)

    for (subj, topic), yr_dict in topic_map.items():
        counts = [len(yr_dict[y]) for y in hist_years]
        norm_shares = [len(yr_dict[y]) / max(year_total_qs[y], 1) for y in hist_years]
        binary = [1 if c > 0 else 0 for c in counts]

        last_idx = max((i for i, b in enumerate(binary) if b == 1), default=-1)
        recency = (n - 1 - last_idx) if last_idx != -1 else n

        ewma_fast = 0.0
        ewma_slow = 0.0
        ewma_share = 0.0
        for b, sh in zip(binary, norm_shares):
            ewma_fast = 0.40 * b + 0.60 * ewma_fast
            ewma_slow = 0.18 * b + 0.82 * ewma_slow
            ewma_share = 0.30 * sh + 0.70 * ewma_share

        freq_2y = sum(binary[-2:]) / 2.0
        freq_3y = sum(binary[-3:]) / 3.0
        freq_5y = sum(binary[-5:]) / 5.0
        freq_10y = sum(binary[-10:]) / 10.0
        freq_post2014 = sum(1 for y in post2014_years if len(yr_dict[y]) > 0) / max(len(post2014_years), 1)
        trend_5y = freq_5y - (sum(binary[-10:-5]) / 5.0)

        appear_indices = [i for i, b in enumerate(binary) if b == 1]
        if len(appear_indices) >= 2:
            gaps = [appear_indices[i] - appear_indices[i - 1] for i in range(1, len(appear_indices))]
            mean_gap = float(np.mean(gaps))
            std_gap = float(np.std(gaps) + 0.5)
        else:
            mean_gap, std_gap = 5.0, 2.5

        hazard_weibull = 1.0 - math.exp(-((recency + 0.5) / max(mean_gap, 1.0)) ** 1.5)
        periodicity_match = 1.0 / (1.0 + abs(recency - mean_gap) / std_gap)

        recent_qs = [q for y in hist_years[-5:] for q in yr_dict[y]]
        msq_nat_ratio = (
            sum(1 for q in recent_qs if str(q.get("question_type", "")).upper() in ("MSQ", "NAT")) / len(recent_qs)
        ) if recent_qs else 0.0
        avg_marks = float(np.mean([float(q.get("marks") or 1.5) for q in recent_qs])) if recent_qs else 1.5

        subj_recent = sum(subject_year_counts[subj][y] for y in hist_years[-5:])
        topic_in_subj_5y = sum(counts[-5:]) / max(subj_recent, 1)

        streak = 0
        for b in reversed(binary):
            if b == 1:
                streak += 1
            else:
                break

        rows.append({
            "subject": subj, "topic": topic, "target_year": target_year,
            "recency": recency, "streak": streak,
            "ewma_fast": ewma_fast, "ewma_slow": ewma_slow, "ewma_share": ewma_share,
            "freq_2y": freq_2y, "freq_3y": freq_3y, "freq_5y": freq_5y,
            "freq_10y": freq_10y, "freq_post2014": freq_post2014, "trend_5y": trend_5y,
            "mean_gap": mean_gap, "hazard_weibull": hazard_weibull,
            "periodicity_match": periodicity_match, "msq_nat_ratio": msq_nat_ratio,
            "avg_marks": avg_marks, "topic_in_subj_5y": topic_in_subj_5y,
            "label": 1 if len(yr_dict[target_year]) > 0 else 0,
        })
    return pd.DataFrame(rows)

def main():
    questions = load_questions()
    topic_map, subj_yr_counts, year_totals = build_maps(questions)
    print(f"Loaded {len(questions)} real GATE CSE PYQs (1995-2026) across {len(topic_map)} topics.")

    feature_cols = [
        "recency", "streak", "ewma_fast", "ewma_slow", "ewma_share",
        "freq_2y", "freq_3y", "freq_5y", "freq_10y", "freq_post2014",
        "trend_5y", "mean_gap", "hazard_weibull", "periodicity_match",
        "msq_nat_ratio", "avg_marks", "topic_in_subj_5y"
    ]

    train_dfs = [compute_upgraded_features(topic_map, subj_yr_counts, year_totals, y) for y in range(2005, 2026)]
    train_df = pd.concat(train_dfs, ignore_index=True)
    test_df = compute_upgraded_features(topic_map, subj_yr_counts, year_totals, 2026)

    X_train, y_train = train_df[feature_cols].values, train_df["label"].values
    X_test, y_test = test_df[feature_cols].values, test_df["label"].values

    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)

    lr_cal = CalibratedClassifierCV(LogisticRegression(max_iter=1000, C=0.25), method="sigmoid", cv=5)
    lr_cal.fit(X_train_s, y_train)
    p_lr = lr_cal.predict_proba(X_test_s)[:, 1]

    hgb = HistGradientBoostingClassifier(max_iter=150, max_depth=3, learning_rate=0.04, l2_regularization=4.0, min_samples_leaf=25, random_state=42)
    hgb.fit(X_train, y_train)
    p_hgb = hgb.predict_proba(X_test)[:, 1]

    et = ExtraTreesClassifier(n_estimators=300, max_depth=7, min_samples_leaf=10, random_state=42)
    et.fit(X_train, y_train)
    p_et = et.predict_proba(X_test)[:, 1]

    p_ens = 0.45 * p_lr + 0.35 * p_hgb + 0.20 * p_et

    print("\n=== UPGRADED 1995-2026 HOLDOUT BACKTEST (Train: 2005-2025 -> Test: 2026) ===")
    for name, preds in [("Calibrated LR", p_lr), ("HistGBDT (tuned)", p_hgb), ("ExtraTrees", p_et), ("Upgraded Ensemble", p_ens)]:
        auc = roc_auc_score(y_test, preds)
        ap = average_precision_score(y_test, preds)
        brier = brier_score_loss(y_test, preds)
        order = np.argsort(-preds)
        p15 = y_test[order[:15]].mean()
        p20 = y_test[order[:20]].mean()
        p30 = y_test[order[:30]].mean()
        r30 = y_test[order[:30]].sum() / y_test.sum()
        print(f"{name:20s} | ROC-AUC={auc:.3f} | PR-AUC={ap:.3f} | Brier={brier:.3f} | P@15={p15:.1%} | P@20={p20:.1%} | P@30={p30:.1%} | R@30={r30:.1%}")

if __name__ == "__main__":
    main()
