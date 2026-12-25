import json
import math
import os
import urllib.request
from collections import defaultdict
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    average_precision_score,
    brier_score_loss,
    roc_auc_score,
)
from sklearn.preprocessing import StandardScaler

DATA_URL = "https://raw.githubusercontent.com/mandalejayesh10-stack/gate-cse-pyq-archive/main/questions.json"
CACHE_PATH = "/tmp/gate_datasets/mandale_questions.json"

def load_questions():
    if not os.path.exists(CACHE_PATH):
        os.makedirs(os.path.dirname(CACHE_PATH), exist_ok=True)
        urllib.request.urlretrieve(DATA_URL, CACHE_PATH)
    with open(CACHE_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    return [q for q in data if q.get("year") and 2007 <= int(q["year"]) <= 2026]

def build_topic_year_stats(questions):
    years = list(range(2007, 2027))
    # Map (subject, topic) -> year -> list of questions
    topic_map = defaultdict(lambda: defaultdict(list))
    subject_totals = defaultdict(int)
    for q in questions:
        subj = q.get("subject") or "Other"
        topic = q.get("topic") or q.get("chapter") or "General"
        if subj == "Computer Science Core":
            continue
        yr = int(q["year"])
        topic_map[(subj, topic)][yr].append(q)
        subject_totals[subj] += 1
    return topic_map, subject_totals, years

def compute_features_for_year(topic_map, subject_totals, target_year):
    rows = []
    hist_years = list(range(2007, target_year))
    for (subj, topic), yr_dict in topic_map.items():
        counts = [len(yr_dict[y]) for y in hist_years]
        binary = [1 if c > 0 else 0 for c in counts]
        n = len(hist_years)

        # Recency: years since last appearance
        last_idx = -1
        for i in range(n - 1, -1, -1):
            if binary[i] == 1:
                last_idx = i
                break
        recency = (n - 1 - last_idx) if last_idx != -1 else n

        freq_3y = sum(binary[-3:]) / min(3, n)
        freq_5y = sum(binary[-5:]) / min(5, n)
        freq_10y = sum(binary[-10:]) / min(10, n)
        freq_all = sum(binary) / n

        count_3y = sum(counts[-3:])
        count_5y = sum(counts[-5:])
        count_last = counts[-1] if n > 0 else 0

        # Inter-arrival / Survival Hazard (Weibull-like empirical hazard)
        appear_indices = [i for i, b in enumerate(binary) if b == 1]
        if len(appear_indices) >= 2:
            gaps = [appear_indices[i] - appear_indices[i - 1] for i in range(1, len(appear_indices))]
            mean_gap = np.mean(gaps)
            std_gap = np.std(gaps) + 0.5
        else:
            mean_gap = 4.0
            std_gap = 2.0

        # Survival hazard increases as recency approaches/exceeds mean_gap
        hazard_score = 1.0 - math.exp(-((recency + 0.5) / max(mean_gap, 1.0)) ** 1.5)
        periodicity_score = 1.0 / (1.0 + abs(recency - mean_gap) / std_gap)

        # Format drift (MSQ/NAT ratio in recent 5 years)
        recent_qs = [q for y in hist_years[-5:] for q in yr_dict[y]]
        if recent_qs:
            msq_nat = sum(1 for q in recent_qs if str(q.get("question_type", "")).upper() in ("MSQ", "NAT"))
            msq_nat_ratio = msq_nat / len(recent_qs)
            marks_vals = [float(q.get("marks") or 1.5) for q in recent_qs]
            avg_marks = float(np.mean(marks_vals))
        else:
            msq_nat_ratio = 0.0
            avg_marks = 1.5

        subject_share = sum(counts) / max(subject_totals[subj], 1)

        label = 1 if len(yr_dict[target_year]) > 0 else 0
        rows.append({
            "subject": subj,
            "topic": topic,
            "target_year": target_year,
            "recency": recency,
            "freq_3y": freq_3y,
            "freq_5y": freq_5y,
            "freq_10y": freq_10y,
            "freq_all": freq_all,
            "count_3y": count_3y,
            "count_5y": count_5y,
            "count_last": count_last,
            "mean_gap": mean_gap,
            "hazard_score": hazard_score,
            "periodicity_score": periodicity_score,
            "msq_nat_ratio": msq_nat_ratio,
            "avg_marks": avg_marks,
            "subject_share": subject_share,
            "label": label,
            "actual_2026_count": len(yr_dict[target_year]),
        })
    return pd.DataFrame(rows)

def main():
    questions = load_questions()
    topic_map, subject_totals, years = build_topic_year_stats(questions)
    print(f"Loaded {len(questions)} real GATE CSE PYQs (2007-2026) across {len(topic_map)} topics.")

    feature_cols = [
        "recency", "freq_3y", "freq_5y", "freq_10y", "freq_all",
        "count_3y", "count_5y", "count_last", "mean_gap",
        "hazard_score", "periodicity_score", "msq_nat_ratio",
        "avg_marks", "subject_share"
    ]

    # Rolling training years: 2012..2025; Strict holdout test: 2026
    train_dfs = [compute_features_for_year(topic_map, subject_totals, y) for y in range(2012, 2026)]
    train_df = pd.concat(train_dfs, ignore_index=True)
    test_df = compute_features_for_year(topic_map, subject_totals, 2026)

    X_train, y_train = train_df[feature_cols].values, train_df["label"].values
    X_test, y_test = test_df[feature_cols].values, test_df["label"].values

    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)

    # 1. Logistic Regression (baseline)
    lr = LogisticRegression(max_iter=1000, C=0.5)
    lr.fit(X_train_s, y_train)
    p_lr = lr.predict_proba(X_test_s)[:, 1]

    # 2. HistGradientBoosting (LightGBM equivalent in sklearn)
    hgb = HistGradientBoostingClassifier(max_iter=120, max_depth=4, learning_rate=0.05, l2_regularization=2.0, random_state=42)
    hgb.fit(X_train, y_train)
    p_hgb = hgb.predict_proba(X_test)[:, 1]

    # 3. Random Forest
    rf = RandomForestClassifier(n_estimators=250, max_depth=6, min_samples_leaf=8, random_state=42)
    rf.fit(X_train, y_train)
    p_rf = rf.predict_proba(X_test)[:, 1]

    # Ensemble (Cox/Hazard-weighted GBDT + LR + RF)
    p_ens = 0.45 * p_hgb + 0.30 * p_rf + 0.25 * p_lr

    print("\n=== STRICT TEMPORAL HOLDOUT BACKTEST (Train: 2012-2025 -> Test: 2026) ===")
    print(f"Positive rate in 2026: {y_test.sum()}/{len(y_test)} topics ({y_test.mean():.1%})")
    for name, preds in [("LogisticRegression", p_lr), ("HistGBDT", p_hgb), ("RandomForest", p_rf), ("Stacked Ensemble", p_ens)]:
        auc = roc_auc_score(y_test, preds)
        ap = average_precision_score(y_test, preds)
        brier = brier_score_loss(y_test, preds)
        order = np.argsort(-preds)
        p15 = y_test[order[:15]].mean()
        p20 = y_test[order[:20]].mean()
        r20 = y_test[order[:20]].sum() / y_test.sum()
        r30 = y_test[order[:30]].sum() / y_test.sum()
        print(f"{name:20s} | ROC-AUC={auc:.3f} | PR-AUC={ap:.3f} | Brier={brier:.3f} | P@15={p15:.1%} | P@20={p20:.1%} | R@20={r20:.1%} | R@30={r30:.1%}")

    # Now train on ALL 2012-2026 to predict GATE 2027!
    full_train = pd.concat([train_df, test_df], ignore_index=True)
    pred_2027_df = compute_features_for_year(topic_map, subject_totals, 2026) # features up to 2025, let's compute up to 2026!
    # Recompute features including 2026 for 2027 prediction
    rows_2027 = []
    hist_years = list(range(2007, 2027))
    for (subj, topic), yr_dict in topic_map.items():
        counts = [len(yr_dict[y]) for y in hist_years]
        binary = [1 if c > 0 else 0 for c in counts]
        n = len(hist_years)
        last_idx = max((i for i, b in enumerate(binary) if b == 1), default=-1)
        recency = (n - 1 - last_idx) if last_idx != -1 else n
        appear_indices = [i for i, b in enumerate(binary) if b == 1]
        if len(appear_indices) >= 2:
            gaps = [appear_indices[i] - appear_indices[i - 1] for i in range(1, len(appear_indices))]
            mean_gap, std_gap = float(np.mean(gaps)), float(np.std(gaps) + 0.5)
        else:
            mean_gap, std_gap = 4.0, 2.0
        hazard_score = 1.0 - math.exp(-((recency + 0.5) / max(mean_gap, 1.0)) ** 1.5)
        periodicity_score = 1.0 / (1.0 + abs(recency - mean_gap) / std_gap)
        recent_qs = [q for y in hist_years[-5:] for q in yr_dict[y]]
        msq_nat_ratio = (sum(1 for q in recent_qs if str(q.get("question_type", "")).upper() in ("MSQ", "NAT")) / len(recent_qs)) if recent_qs else 0.0
        avg_marks = float(np.mean([float(q.get("marks") or 1.5) for q in recent_qs])) if recent_qs else 1.5
        rows_2027.append({
            "subject": subj, "topic": topic,
            "recency": recency, "freq_3y": sum(binary[-3:]) / 3.0, "freq_5y": sum(binary[-5:]) / 5.0,
            "freq_10y": sum(binary[-10:]) / 10.0, "freq_all": sum(binary) / n,
            "count_3y": sum(counts[-3:]), "count_5y": sum(counts[-5:]), "count_last": counts[-1],
            "mean_gap": mean_gap, "hazard_score": hazard_score, "periodicity_score": periodicity_score,
            "msq_nat_ratio": msq_nat_ratio, "avg_marks": avg_marks,
            "subject_share": sum(counts) / max(subject_totals[subj], 1),
            "history_10y": counts[-10:],
        })
    df_2027 = pd.DataFrame(rows_2027)

    X_full, y_full = full_train[feature_cols].values, full_train["label"].values
    X_2027 = df_2027[feature_cols].values
    scaler_f = StandardScaler()
    X_full_s = scaler_f.fit_transform(X_full)
    X_2027_s = scaler_f.transform(X_2027)

    lr.fit(X_full_s, y_full)
    hgb.fit(X_full, y_full)
    rf.fit(X_full, y_full)
    df_2027["prob_2027"] = (0.45 * hgb.predict_proba(X_2027)[:, 1] + 0.30 * rf.predict_proba(X_2027)[:, 1] + 0.25 * lr.predict_proba(X_2027_s)[:, 1]) * 100

    top20 = df_2027.sort_values("prob_2027", ascending=False).head(20)
    print("\n=== TOP 20 PREDICTED TOPICS FOR GATE CSE 2027 (Trained on 2007-2026) ===")
    for _, r in top20.iterrows():
        print(f"{r['prob_2027']:5.1f}% | hazard={r['hazard_score']:.2f} | recency={int(r['recency'])}y | {r['subject']} -> {r['topic']}")

if __name__ == "__main__":
    main()
