"""
FasalKart Mandi Price Forecasting Pipeline
==========================================
1. Loads ml/data/mandi_prices.csv (generating SAMPLE DATA automatically if absent)
2. Cleans daily series (sorting, gap filling, Hampel MAD outlier handling)
3. Aggregates to weekly mean prices per (crop, market)
4. Compares Naive, Seasonal Naive, Holt-Winters, and Gradient Boosting on the last 12 weeks
5. Saves evaluation metrics to ml/output/metrics.csv
6. Refits the winning model per (crop, market) and exports 4-week forecasts + intervals
   to public/data/forecasts.json
7. Saves presentation-ready Actual vs Predicted plots to ml/output/
"""

from __future__ import annotations

import json
import math
import os
import tempfile
import warnings
from pathlib import Path

os.environ.setdefault("MPLCONFIGDIR", str(Path(tempfile.gettempdir()) / "fasalkart_mpl"))

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from scipy.optimize import minimize
from sklearn.ensemble import GradientBoostingRegressor

try:
    from statsmodels.tsa.holtwinters import ExponentialSmoothing as _StatsmodelsHoltWinters
except (ImportError, OSError):
    _StatsmodelsHoltWinters = None

from generate_sample_data import generate_sample_data

ROOT_DIR = Path(__file__).resolve().parent.parent
ML_DIR = Path(__file__).resolve().parent
DATA_PATH = ML_DIR / "data" / "mandi_prices.csv"
OUTPUT_DIR = ML_DIR / "output"
PUBLIC_FORECAST_PATH = ROOT_DIR / "public" / "data" / "forecasts.json"

TEST_WEEKS = 12
HISTORY_EXPORT_WEEKS = 26
FORECAST_WEEKS = 4

# FasalKart editorial color palette for charts
COLOR_FOREST_900 = "#0E2418"
COLOR_FOREST_700 = "#1F4D36"
COLOR_SAGE_300 = "#B7C4B0"
COLOR_IVORY_50 = "#F7F4EC"
COLOR_OCHRE_500 = "#B8923E"
COLOR_STONE_500 = "#6B6B66"


def clean_and_resample_weekly(df: pd.DataFrame) -> tuple[dict[tuple[str, str], pd.Series], dict[str, int]]:
    """Clean daily mandi records and convert each (crop, market) pair to a weekly series."""
    required = {"date", "crop", "market", "modal_price"}
    missing_cols = required - set(df.columns.str.strip())
    if missing_cols:
        raise ValueError(f"Missing required CSV columns: {sorted(missing_cols)}")

    df = df.copy()
    df.columns = df.columns.str.strip()
    df["date"] = pd.to_datetime(df["date"], format="mixed", dayfirst=False, errors="coerce")
    df["crop"] = df["crop"].astype(str).str.strip().str.lower()
    df["market"] = df["market"].astype(str).str.strip()
    df["modal_price"] = pd.to_numeric(df["modal_price"], errors="coerce")

    df = df.dropna(subset=["date", "crop", "market", "modal_price"])
    df = df[df["modal_price"] > 0].sort_values(["crop", "market", "date"])

    weekly_series: dict[tuple[str, str], pd.Series] = {}
    stats = {"pairs": 0, "missing_days_filled": 0, "outliers_replaced": 0}

    for (crop, market), group in df.groupby(["crop", "market"], sort=True):
        daily = group.groupby("date")["modal_price"].median().sort_index()
        full_idx = pd.date_range(daily.index.min(), daily.index.max(), freq="D")
        reindexed = daily.reindex(full_idx)

        missing_count = int(reindexed.isna().sum())
        filled = reindexed.interpolate(method="time").bfill().ffill()

        # Hampel rolling-median + MAD outlier suppression (21-day window)
        rolling_med = filled.rolling(window=21, center=True, min_periods=5).median()
        abs_dev = (filled - rolling_med).abs()
        rolling_mad = abs_dev.rolling(window=21, center=True, min_periods=5).median() * 1.4826
        floor_scale = rolling_med * 0.04
        scale = np.maximum(rolling_mad.fillna(0.0), floor_scale.fillna(1.0))

        outlier_mask = abs_dev > (3.5 * scale)
        outlier_count = int(outlier_mask.sum())
        cleaned = filled.copy()
        cleaned[outlier_mask] = rolling_med[outlier_mask]

        weekly = cleaned.resample("W-SUN").mean().dropna()
        if len(weekly) < TEST_WEEKS + 16:
            print(f"Skipping ({crop}, {market}): insufficient weekly history ({len(weekly)} weeks)")
            continue

        weekly_series[(crop, market)] = weekly
        stats["pairs"] += 1
        stats["missing_days_filled"] += missing_count
        stats["outliers_replaced"] += outlier_count

    return weekly_series, stats


def compute_metrics(y_true: np.ndarray, y_pred: np.ndarray) -> tuple[float, float]:
    """Return MAE and MAPE (%) between actual and predicted values."""
    y_true = np.asarray(y_true, dtype=float)
    y_pred = np.asarray(y_pred, dtype=float)
    mae = float(np.mean(np.abs(y_true - y_pred)))
    denom = np.maximum(np.abs(y_true), 1e-6)
    mape = float(np.mean(np.abs(y_true - y_pred) / denom) * 100.0)
    return mae, mape


def predict_naive(train: pd.Series, horizon: int) -> np.ndarray:
    return np.full(horizon, float(train.iloc[-1]), dtype=float)


def predict_seasonal_naive(train: pd.Series, horizon: int, period: int = 52) -> np.ndarray:
    if len(train) < period:
        lookback = min(len(train), 4)
        vals = train.iloc[-lookback:].to_numpy(dtype=float)
        return np.resize(vals, horizon)
    preds = []
    for h in range(horizon):
        idx = len(train) - period + (h % period)
        preds.append(float(train.iloc[idx]))
    return np.array(preds, dtype=float)


def _pure_holt_winters(arr: np.ndarray, horizon: int, period: int = 52) -> np.ndarray:
    """
    Pure NumPy/SciPy additive damped-trend Holt-Winters implementation.
    Used automatically if statsmodels Cython extensions are blocked by OS DLL policy.
    """
    use_seasonal = len(arr) >= 2 * period
    m = period if use_seasonal else 1

    init_level = float(np.mean(arr[:m])) if use_seasonal else float(arr[0])
    if use_seasonal:
        second_mean = float(np.mean(arr[m : 2 * m]))
        init_trend = (second_mean - init_level) / m
        init_season = (arr[:m] - init_level).tolist()
    else:
        init_trend = float(arr[min(4, len(arr) - 1)] - arr[0]) / max(min(4, len(arr) - 1), 1)
        init_season = [0.0]

    def simulate(params: np.ndarray) -> tuple[float, float, float, list[float]]:
        alpha, beta, phi = float(params[0]), float(params[1]), float(params[2])
        gamma = float(params[3]) if use_seasonal else 0.0
        level = init_level
        trend = init_trend
        season = list(init_season)
        sse = 0.0

        for t, y in enumerate(arr):
            s_prev = season[t % m] if use_seasonal else 0.0
            y_hat = level + phi * trend + s_prev
            err = y - y_hat
            sse += err * err

            new_level = alpha * (y - s_prev) + (1.0 - alpha) * (level + phi * trend)
            new_trend = beta * (new_level - level) + (1.0 - beta) * phi * trend
            if use_seasonal:
                season[t % m] = gamma * (y - new_level) + (1.0 - gamma) * s_prev
            level = new_level
            trend = new_trend
        return sse, level, trend, season

    x0 = np.array([0.35, 0.08, 0.92, 0.25] if use_seasonal else [0.35, 0.08, 0.92])
    bounds = [(0.02, 0.95), (0.001, 0.5), (0.75, 0.99), (0.01, 0.8)] if use_seasonal else [(0.02, 0.95), (0.001, 0.5), (0.75, 0.99)]
    res = minimize(lambda p: simulate(p)[0], x0, method="L-BFGS-B", bounds=bounds)
    _, level, trend, season = simulate(res.x)
    phi = float(res.x[2])

    preds = []
    n = len(arr)
    damped_sum = 0.0
    for h in range(1, horizon + 1):
        damped_sum += phi**h
        s_h = season[(n + h - 1) % m] if use_seasonal else 0.0
        preds.append(max(level + damped_sum * trend + s_h, 1.0))
    return np.array(preds, dtype=float)


def predict_holt_winters(train: pd.Series, horizon: int) -> np.ndarray:
    arr = train.to_numpy(dtype=float)
    if _StatsmodelsHoltWinters is None:
        return _pure_holt_winters(arr, horizon)

    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        if len(arr) >= 104:
            model = _StatsmodelsHoltWinters(
                arr,
                trend="add",
                damped_trend=True,
                seasonal="add",
                seasonal_periods=52,
                initialization_method="estimated",
            ).fit(optimized=True)
        else:
            model = _StatsmodelsHoltWinters(
                arr,
                trend="add",
                damped_trend=True,
                seasonal=None,
                initialization_method="estimated",
            ).fit(optimized=True)
        fc = model.forecast(horizon)
    return np.maximum(np.asarray(fc, dtype=float), 1.0)


def _build_gb_row(history_vals: list[float], target_date: pd.Timestamp, t_idx: int) -> list[float]:
    n = len(history_vals)
    lag_1 = history_vals[-1]
    lag_2 = history_vals[-2] if n >= 2 else lag_1
    lag_3 = history_vals[-3] if n >= 3 else lag_2
    lag_4 = history_vals[-4] if n >= 4 else lag_3
    lag_8 = history_vals[-8] if n >= 8 else lag_4
    lag_12 = history_vals[-12] if n >= 12 else lag_8
    lag_52 = history_vals[-52] if n >= 52 else lag_12

    recent_4 = history_vals[-4:] if n >= 4 else history_vals
    roll_mean_4 = float(np.mean(recent_4))
    roll_std_4 = float(np.std(recent_4))

    woy = float(target_date.isocalendar().week)
    week_sin = math.sin(2.0 * math.pi * woy / 52.0)
    week_cos = math.cos(2.0 * math.pi * woy / 52.0)

    return [
        lag_1,
        lag_2,
        lag_3,
        lag_4,
        lag_8,
        lag_12,
        lag_52,
        roll_mean_4,
        roll_std_4,
        week_sin,
        week_cos,
        float(t_idx),
    ]


def predict_gradient_boosting(train: pd.Series, horizon: int) -> np.ndarray:
    vals = [float(v) for v in train.to_numpy()]
    dates = list(train.index)
    start_lag = 52 if len(vals) >= 72 else 12

    X_train: list[list[float]] = []
    y_train: list[float] = []
    for i in range(start_lag, len(vals)):
        X_train.append(_build_gb_row(vals[:i], dates[i], i))
        y_train.append(vals[i])

    model = GradientBoostingRegressor(
        n_estimators=180,
        learning_rate=0.05,
        max_depth=3,
        subsample=0.85,
        random_state=42,
    )
    model.fit(np.array(X_train, dtype=float), np.array(y_train, dtype=float))

    rolling_vals = list(vals)
    last_date = dates[-1]
    preds: list[float] = []
    for h in range(1, horizon + 1):
        next_date = last_date + pd.Timedelta(days=7 * h)
        feats = _build_gb_row(rolling_vals, next_date, len(vals) + h - 1)
        pred = max(float(model.predict(np.array([feats], dtype=float))[0]), 1.0)
        preds.append(pred)
        rolling_vals.append(pred)

    return np.array(preds, dtype=float)


MODEL_PREDICTORS = {
    "Naive": predict_naive,
    "Seasonal Naive": predict_seasonal_naive,
    "Holt-Winters": predict_holt_winters,
    "Gradient Boosting": predict_gradient_boosting,
}


def derive_advice(
    last_price: float,
    forecast_items: list[dict[str, float | str]],
    best_mape: float,
) -> tuple[str, float, str, str]:
    """
    Compute trend, expectedChangePercent, recommendation (based on both expected change
    and prediction interval width), and confidence level.
    """
    final_val = float(forecast_items[-1]["value"])
    expected_change_pct = ((final_val - last_price) / max(last_price, 1e-6)) * 100.0

    rel_widths = [
        ((float(item["upper"]) - float(item["lower"])) / max(float(item["value"]), 1e-6)) * 100.0
        for item in forecast_items
    ]
    avg_rel_width = float(np.mean(rel_widths))
    avg_rel_half_width = avg_rel_width / 2.0

    if expected_change_pct > 1.2:
        trend = "up"
    elif expected_change_pct < -1.2:
        trend = "down"
    else:
        trend = "flat"

    if best_mape < 5.0 and avg_rel_width < 16.0:
        confidence = "high"
    elif best_mape < 11.0 and avg_rel_width < 30.0:
        confidence = "medium"
    else:
        confidence = "low"

    # Signal-to-uncertainty recommendation logic (expected change vs interval half-width)
    if (
        expected_change_pct >= 2.0
        and expected_change_pct > avg_rel_half_width * 0.35
        and confidence != "low"
    ):
        recommendation = "wait"
    elif (
        expected_change_pct <= -2.0
        and abs(expected_change_pct) > avg_rel_half_width * 0.35
    ):
        recommendation = "sell_now"
    elif expected_change_pct <= -1.2 and float(forecast_items[-1]["lower"]) < last_price * 0.94:
        recommendation = "sell_now"
    else:
        recommendation = "neutral"

    return trend, round(expected_change_pct, 2), recommendation, confidence


def save_overview_plot(plot_records: list[dict[str, object]], out_path: Path) -> None:
    """Save a 2x3 presentation chart showing 6 crops (actual vs predicted + 4-week forecast)."""
    fig, axes = plt.subplots(2, 3, figsize=(15, 8.5), facecolor=COLOR_IVORY_50)
    axes_flat = axes.flatten()

    for ax, rec in zip(axes_flat, plot_records[:6]):
        ax.set_facecolor(COLOR_IVORY_50)
        hist_dates = rec["hist_dates"]
        hist_vals = rec["hist_vals"]
        test_dates = rec["test_dates"]
        test_pred = rec["test_pred"]
        fc_dates = rec["fc_dates"]
        fc_vals = rec["fc_vals"]
        fc_low = rec["fc_low"]
        fc_high = rec["fc_high"]

        ax.plot(hist_dates, hist_vals, color=COLOR_FOREST_900, linewidth=1.8, label="Actual (weekly)")
        ax.plot(
            test_dates,
            test_pred,
            color=COLOR_OCHRE_500,
            linestyle="--",
            linewidth=1.8,
            label=f"Test pred ({rec['best_model']})",
        )
        ax.plot(fc_dates, fc_vals, color=COLOR_FOREST_700, linewidth=2.0, marker="o", markersize=4, label="4-wk forecast")
        ax.fill_between(fc_dates, fc_low, fc_high, color=COLOR_SAGE_300, alpha=0.45, label="90% interval")

        ax.set_title(
            f"{str(rec['crop']).title()} · {rec['market']}\nBest: {rec['best_model']} (MAPE {rec['mape']:.1f}%)",
            fontsize=10,
            color=COLOR_FOREST_900,
            fontweight="bold",
            pad=8,
        )
        ax.tick_params(axis="x", labelsize=7.5, rotation=25, colors=COLOR_STONE_500)
        ax.tick_params(axis="y", labelsize=8, colors=COLOR_STONE_500)
        ax.grid(True, linestyle=":", alpha=0.35, color=COLOR_STONE_500)
        for spine in ("top", "right"):
            ax.spines[spine].set_visible(False)

    handles, labels = axes_flat[0].get_legend_handles_labels()
    fig.legend(handles, labels, loc="lower center", ncol=4, frameon=False, fontsize=9)
    fig.suptitle(
        "FasalKart Mandi Price Forecasting — Actual vs Predicted & 4-Week Outlook (SAMPLE DATA)",
        fontsize=13,
        fontweight="bold",
        color=COLOR_FOREST_900,
        y=0.98,
    )
    plt.tight_layout(rect=[0, 0.05, 1, 0.94])
    fig.savefig(out_path, dpi=160)
    plt.close(fig)


def save_single_crop_plot(rec: dict[str, object], out_path: Path) -> None:
    """Save a high-resolution single-crop Actual vs Predicted plot for presentations."""
    fig, ax = plt.subplots(figsize=(9, 4.8), facecolor=COLOR_IVORY_50)
    ax.set_facecolor(COLOR_IVORY_50)

    ax.plot(rec["hist_dates"], rec["hist_vals"], color=COLOR_FOREST_900, linewidth=2.0, label="Actual Weekly Price")
    ax.plot(
        rec["test_dates"],
        rec["test_pred"],
        color=COLOR_OCHRE_500,
        linestyle="--",
        linewidth=2.0,
        label=f"12-Wk Backtest ({rec['best_model']})",
    )
    ax.plot(
        rec["fc_dates"],
        rec["fc_vals"],
        color=COLOR_FOREST_700,
        linewidth=2.2,
        marker="o",
        markersize=5,
        label="4-Wk Forecast",
    )
    ax.fill_between(
        rec["fc_dates"],
        rec["fc_low"],
        rec["fc_high"],
        color=COLOR_SAGE_300,
        alpha=0.5,
        label="Prediction Interval",
    )

    ax.set_title(
        f"{str(rec['crop']).title()} — {rec['market']} (MAPE {rec['mape']:.2f}% | Rec: {rec['recommendation']})",
        fontsize=11.5,
        fontweight="bold",
        color=COLOR_FOREST_900,
        pad=10,
    )
    ax.set_ylabel("Modal Price (INR / Quintal)", fontsize=9.5, color=COLOR_FOREST_900)
    ax.tick_params(axis="x", labelsize=8.5, rotation=20, colors=COLOR_STONE_500)
    ax.tick_params(axis="y", labelsize=8.5, colors=COLOR_STONE_500)
    ax.grid(True, linestyle=":", alpha=0.35, color=COLOR_STONE_500)
    for spine in ("top", "right"):
        ax.spines[spine].set_visible(False)
    ax.legend(frameon=False, fontsize=8.5, loc="upper left")

    plt.tight_layout()
    fig.savefig(out_path, dpi=160)
    plt.close(fig)


def save_model_comparison_plot(metrics_df: pd.DataFrame, out_path: Path) -> None:
    """Save a grouped bar chart comparing mean MAPE (%) across all 4 models by crop."""
    pivot = metrics_df.groupby(["crop", "model"])["mape"].mean().unstack()
    model_order = [m for m in ["Naive", "Seasonal Naive", "Holt-Winters", "Gradient Boosting"] if m in pivot.columns]
    pivot = pivot[model_order]

    fig, ax = plt.subplots(figsize=(10, 5), facecolor=COLOR_IVORY_50)
    ax.set_facecolor(COLOR_IVORY_50)

    palette = [COLOR_STONE_500, COLOR_SAGE_300, COLOR_FOREST_700, COLOR_OCHRE_500]
    pivot.plot(kind="bar", ax=ax, color=palette[: len(model_order)], width=0.72, edgecolor=COLOR_FOREST_900, linewidth=0.4)

    ax.set_title(
        "Model Comparison by Mean Test MAPE (%) Across 12-Week Holdout",
        fontsize=12,
        fontweight="bold",
        color=COLOR_FOREST_900,
        pad=10,
    )
    ax.set_ylabel("Mean MAPE (%)", fontsize=9.5, color=COLOR_FOREST_900)
    ax.set_xlabel("")
    ax.set_xticklabels([c.title() for c in pivot.index], rotation=0, fontsize=9.5, color=COLOR_FOREST_900)
    ax.tick_params(axis="y", labelsize=8.5, colors=COLOR_STONE_500)
    ax.grid(True, axis="y", linestyle=":", alpha=0.35, color=COLOR_STONE_500)
    for spine in ("top", "right"):
        ax.spines[spine].set_visible(False)
    ax.legend(frameon=False, fontsize=8.5)

    plt.tight_layout()
    fig.savefig(out_path, dpi=160)
    plt.close(fig)


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_FORECAST_PATH.parent.mkdir(parents=True, exist_ok=True)

    if not DATA_PATH.exists():
        print(f"Data file not found at {DATA_PATH}. Generating SAMPLE DATA...")
        generate_sample_data(DATA_PATH)

    raw_df = pd.read_csv(DATA_PATH)
    weekly_map, clean_stats = clean_and_resample_weekly(raw_df)
    print(
        f"Cleaned {clean_stats['pairs']} (crop, market) series | "
        f"Missing days filled: {clean_stats['missing_days_filled']:,} | "
        f"Outliers replaced: {clean_stats['outliers_replaced']:,}"
    )

    metrics_rows: list[dict[str, object]] = []
    forecasts_export: list[dict[str, object]] = []
    plot_by_crop: dict[str, dict[str, object]] = {}

    for (crop, market), weekly in weekly_map.items():
        train = weekly.iloc[:-TEST_WEEKS]
        test = weekly.iloc[-TEST_WEEKS:]
        y_test = test.to_numpy(dtype=float)

        pair_results: list[dict[str, object]] = []
        for model_name, predictor in MODEL_PREDICTORS.items():
            preds = predictor(train, TEST_WEEKS)
            mae, mape = compute_metrics(y_test, preds)
            pair_results.append(
                {
                    "crop": crop,
                    "market": market,
                    "model": model_name,
                    "mae": round(mae, 2),
                    "mape": round(mape, 2),
                    "preds": preds,
                }
            )

        best_entry = min(pair_results, key=lambda r: (float(r["mape"]), float(r["mae"])))
        best_model_name = str(best_entry["model"])

        for r in pair_results:
            metrics_rows.append(
                {
                    "crop": r["crop"],
                    "market": r["market"],
                    "model": r["model"],
                    "mae": r["mae"],
                    "mape": r["mape"],
                    "is_best": r["model"] == best_model_name,
                }
            )

        # Estimate empirical residual spread from best model on 12-week test window
        test_residuals = y_test - np.asarray(best_entry["preds"], dtype=float)
        last_val = float(weekly.iloc[-1])
        sigma = max(float(np.std(test_residuals, ddof=1)), last_val * 0.015)

        # Refit winning model on full weekly series to forecast next 4 weeks
        full_fc = MODEL_PREDICTORS[best_model_name](weekly, FORECAST_WEEKS)
        last_date = weekly.index[-1]

        forecast_items: list[dict[str, float | str]] = []
        fc_dates: list[pd.Timestamp] = []
        fc_vals: list[float] = []
        fc_low: list[float] = []
        fc_high: list[float] = []

        for h in range(1, FORECAST_WEEKS + 1):
            fc_dt = last_date + pd.Timedelta(days=7 * h)
            val = max(float(full_fc[h - 1]), 1.0)
            half_width = 1.645 * sigma * math.sqrt(h)
            lower = max(1.0, val - half_width)
            upper = val + half_width

            fc_dates.append(fc_dt)
            fc_vals.append(round(val, 2))
            fc_low.append(round(lower, 2))
            fc_high.append(round(upper, 2))

            forecast_items.append(
                {
                    "date": fc_dt.strftime("%Y-%m-%d"),
                    "value": round(val, 2),
                    "lower": round(lower, 2),
                    "upper": round(upper, 2),
                }
            )

        trend, expected_change_pct, recommendation, confidence = derive_advice(
            last_val, forecast_items, float(best_entry["mape"])
        )

        hist_slice = weekly.iloc[-HISTORY_EXPORT_WEEKS:]
        history_items = [
            {"date": dt.strftime("%Y-%m-%d"), "value": round(float(val), 2)}
            for dt, val in hist_slice.items()
        ]

        forecasts_export.append(
            {
                "crop": crop,
                "market": market,
                "lastUpdated": last_date.strftime("%Y-%m-%d"),
                "history": history_items,
                "forecast": forecast_items,
                "bestModel": best_model_name,
                "mape": round(float(best_entry["mape"]), 2),
                "trend": trend,
                "expectedChangePercent": expected_change_pct,
                "recommendation": recommendation,
                "confidence": confidence,
            }
        )

        if crop not in plot_by_crop:
            plot_by_crop[crop] = {
                "crop": crop,
                "market": market,
                "best_model": best_model_name,
                "mape": float(best_entry["mape"]),
                "recommendation": recommendation,
                "hist_dates": list(hist_slice.index),
                "hist_vals": [float(v) for v in hist_slice.to_numpy()],
                "test_dates": list(test.index),
                "test_pred": np.asarray(best_entry["preds"], dtype=float),
                "fc_dates": fc_dates,
                "fc_vals": fc_vals,
                "fc_low": fc_low,
                "fc_high": fc_high,
            }

    metrics_df = pd.DataFrame(metrics_rows)
    metrics_path = OUTPUT_DIR / "metrics.csv"
    metrics_df.to_csv(metrics_path, index=False)

    with open(PUBLIC_FORECAST_PATH, "w", encoding="utf-8") as f:
        json.dump(forecasts_export, f, indent=2)

    # Save presentation plots
    save_overview_plot(list(plot_by_crop.values()), OUTPUT_DIR / "forecast_overview_6crops.png")
    save_model_comparison_plot(metrics_df, OUTPUT_DIR / "model_mape_comparison.png")
    for highlight_crop in ("wheat", "onion", "tomato"):
        if highlight_crop in plot_by_crop:
            save_single_crop_plot(
                plot_by_crop[highlight_crop],
                OUTPUT_DIR / f"{highlight_crop}_actual_vs_pred.png",
            )

    best_summary = metrics_df[metrics_df["is_best"]]
    print("\nBest model summary by crop (mean MAPE %):")
    print(best_summary.groupby("crop")[["mae", "mape"]].mean().round(2).to_string())
    print(f"\nSaved metrics -> {metrics_path}")
    print(f"Exported {len(forecasts_export)} forecasts -> {PUBLIC_FORECAST_PATH}")
    print(f"Saved presentation plots -> {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
