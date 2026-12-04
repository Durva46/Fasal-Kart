"""
SAMPLE DATA GENERATOR FOR FASALKART PRICE FORECASTING PIPELINE
==============================================================
WARNING: This script generates synthetic SAMPLE DATA for prototyping and
demonstrations only. It does NOT represent real historical APMC trades.
Replace ml/data/mandi_prices.csv with real Agmarknet / data.gov.in data
for production forecasting (see ml/README.md).
"""

from pathlib import Path
import numpy as np
import pandas as pd

CROPS_CONFIG = {
    "wheat": {
        "base": 2520.0,
        "annual_growth": 0.038,
        "season_amp": 0.08,
        "season_phase_days": 115,  # Rabi harvest dip around Apr
        "noise_std": 0.022,
    },
    "rice": {
        "base": 3320.0,
        "annual_growth": 0.042,
        "season_amp": 0.075,
        "season_phase_days": 305,  # Kharif harvest dip around Nov
        "noise_std": 0.025,
    },
    "cotton": {
        "base": 6900.0,
        "annual_growth": 0.030,
        "season_amp": 0.09,
        "season_phase_days": 335,  # Arrival peak Dec
        "noise_std": 0.032,
    },
    "groundnut": {
        "base": 6200.0,
        "annual_growth": 0.035,
        "season_amp": 0.085,
        "season_phase_days": 300,  # Kharif harvest Nov
        "noise_std": 0.030,
    },
    "tomato": {
        "base": 2150.0,
        "annual_growth": 0.045,
        "season_amp": 0.30,
        "season_phase_days": 45,   # Winter flush lower, monsoon higher
        "noise_std": 0.075,
    },
    "onion": {
        "base": 2050.0,
        "annual_growth": 0.040,
        "season_amp": 0.26,
        "season_phase_days": 95,   # Rabi onion arrival Apr
        "noise_std": 0.065,
    },
}

MARKETS_CONFIG = {
    "Lasalgaon APMC": {"mult": 1.03, "phase_shift": 0},
    "Sehore APMC": {"mult": 0.99, "phase_shift": 8},
    "Indore Mandi": {"mult": 1.01, "phase_shift": -6},
    "Khanna Mandi": {"mult": 0.97, "phase_shift": 12},
}


def generate_sample_data(
    output_path: Path | None = None,
    years: int = 3,
    end_date: str = "2026-12-04",
    seed: int = 42,
) -> Path:
    """
    Generate 3 years of realistic SAMPLE DATA for 6 crops across 4 markets.
    Includes yearly seasonality, multi-year trend, autocorrelated market noise,
    realistic holiday gaps (~6%), and isolated outlier spikes (~0.5%) so the
    cleaning stage in train.py is exercised end-to-end.
    """
    if output_path is None:
        output_path = Path(__file__).resolve().parent / "data" / "mandi_prices.csv"

    output_path.parent.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(seed)

    end_ts = pd.Timestamp(end_date)
    n_days = years * 365
    dates = pd.date_range(end=end_ts, periods=n_days, freq="D")
    day_idx = np.arange(n_days, dtype=float)

    rows: list[dict[str, object]] = []

    for crop, cfg in CROPS_CONFIG.items():
        for market, m_cfg in MARKETS_CONFIG.items():
            # Long-term gentle upward trend
            trend = 1.0 + cfg["annual_growth"] * (day_idx / 365.0)

            # Yearly + mild semi-annual seasonality (harvest dip vs lean-month rise)
            angle = (
                2.0
                * np.pi
                * (day_idx - cfg["season_phase_days"] - m_cfg["phase_shift"])
                / 365.25
            )
            seasonal = 1.0 - cfg["season_amp"] * np.cos(angle) + (
                0.25 * cfg["season_amp"] * np.sin(2.0 * angle)
            )

            # Autocorrelated AR(1) daily market fluctuations
            ar_noise = np.zeros(n_days)
            eps = rng.normal(0.0, cfg["noise_std"] * 0.45, size=n_days)
            for i in range(1, n_days):
                ar_noise[i] = 0.82 * ar_noise[i - 1] + eps[i]

            prices = cfg["base"] * m_cfg["mult"] * trend * seasonal * (1.0 + ar_noise)
            prices = np.maximum(prices, 250.0)

            # Inject ~0.5% realistic data-entry / flash outliers
            outlier_mask = rng.random(n_days) < 0.005
            outlier_factors = rng.choice([0.52, 1.65, 1.85], size=n_days)
            prices[outlier_mask] *= outlier_factors[outlier_mask]

            # Drop ~6% days (mandi holidays / Sundays) to simulate real gaps
            keep_mask = rng.random(n_days) >= 0.06
            # Always keep first & last day for clean boundary dates
            keep_mask[0] = True
            keep_mask[-1] = True

            for dt, price in zip(dates[keep_mask], prices[keep_mask]):
                rows.append(
                    {
                        "date": dt.strftime("%Y-%m-%d"),
                        "crop": crop,
                        "market": market,
                        "modal_price": round(float(price), 2),
                    }
                )

    df = pd.DataFrame(rows)
    df.to_csv(output_path, index=False)
    print(
        f"[SAMPLE DATA] Generated {len(df):,} daily rows across "
        f"{len(CROPS_CONFIG)} crops x {len(MARKETS_CONFIG)} markets -> {output_path}"
    )
    return output_path


if __name__ == "__main__":
    generate_sample_data()
