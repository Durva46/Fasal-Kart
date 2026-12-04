# FasalKart Mandi Price Forecasting Pipeline (`/ml`)

This folder contains a standalone, zero-cost Python pipeline for cleaning daily APMC mandi prices, benchmarking four time-series forecasting models, exporting 4-week price forecasts with prediction intervals for FasalKart (`/public/data/forecasts.json`), and generating evaluation plots for presentations.

> **IMPORTANT — SAMPLE DATA NOTICE**
> If `ml/data/mandi_prices.csv` does not exist yet, `train.py` automatically runs `generate_sample_data.py` to generate **3 years of synthetic SAMPLE DATA** for 6 crops (`wheat`, `rice`, `cotton`, `groundnut`, `tomato`, `onion`) across 4 markets (`Lasalgaon APMC`, `Sehore APMC`, `Indore Mandi`, `Khanna Mandi`).
> These generated numbers are **SAMPLE DATA** for demonstration and testing only—they do not represent real historical APMC trades.

---

## Quick Start (Beginner Steps)

Open a terminal in the project root (`FasalKart/`) and run:

```bash
cd ml
pip install -r requirements.txt
python train.py
```

*(Optional)* To regenerate the synthetic sample CSV manually before training:

```bash
python generate_sample_data.py
python train.py
```

---

## What `train.py` Produces

1. **`ml/data/mandi_prices.csv`** *(created automatically as SAMPLE DATA if missing)*
   Daily records with columns: `date`, `crop`, `market`, `modal_price`.
2. **`ml/output/metrics.csv`**
   12-week holdout backtest comparison (`MAE`, `MAPE`, and `is_best`) across all 4 models per `(crop, market)`:
   - **Naive** (last observed week)
   - **Seasonal Naive** (same week 52 weeks earlier)
   - **Holt-Winters** (`statsmodels` damped additive trend + yearly seasonality)
   - **Gradient Boosting** (`scikit-learn` with recursive lag, rolling, and sine/cosine week-of-year features)
3. **`public/data/forecasts.json`**
   Exported JSON consumed by the FasalKart frontend, containing per `(crop, market)`:
   - `history`: last 26 weekly prices
   - `forecast`: next 4 weeks (`value`, `lower`, `upper` ~90% prediction interval)
   - `bestModel`, `mape`, `trend` (`up | down | flat`), `expectedChangePercent`
   - `recommendation` (`sell_now | wait | neutral`) and `confidence` (`low | medium | high`), derived from both the expected price change and the interval width
4. **Presentation Plots (`ml/output/*.png`)**:
   - `forecast_overview_6crops.png` — 6-crop actual vs predicted + 4-week forecast grid
   - `model_mape_comparison.png` — average MAPE (%) comparison across all 4 models
   - `wheat_actual_vs_pred.png`, `onion_actual_vs_pred.png`, `tomato_actual_vs_pred.png`

---

## Replacing Sample Data with Real Agmarknet Data (`data.gov.in`)

To run the pipeline on **real historical Indian mandi prices**:

1. Visit the Government of India Open Data Portal: [https://data.gov.in](https://data.gov.in)
2. Search for **"Daily Wholesale Market Prices"** or **"Variety-wise Daily Market Prices Data of Commodity"** (published by the Directorate of Marketing & Inspection / **Agmarknet**), or download commodity CSVs directly from Agmarknet.
3. Download the historical CSV file(s) covering your target crops and mandis (ideally 2–3 years of daily rows so seasonal models can learn annual cycles).
4. Rename the Agmarknet columns to match the four columns required by `train.py`:

   | Agmarknet / `data.gov.in` Column | Required Column Name | Notes |
   | --- | --- | --- |
   | `Arrival_Date` (or `Reported Date`) | `date` | Supports `YYYY-MM-DD` or `DD/MM/YYYY` |
   | `Commodity` | `crop` | Normalized to lowercase automatically (e.g. `Wheat` -> `wheat`) |
   | `Market` (or `Market Name`) | `market` | e.g. `Lasalgaon`, `Sehore` |
   | `Modal_Price` (or `Modal Price (Rs./Quintal)`) | `modal_price` | Numeric price in INR per quintal |

   You can drop extra columns such as `State`, `District`, `Variety`, `Min_Price`, and `Max_Price`, or leave them—`train.py` only reads `date`, `crop`, `market`, and `modal_price`.

5. Save the prepared CSV as:
   ```
   ml/data/mandi_prices.csv
   ```
6. Run `python train.py` again from the `ml/` folder to clean missing days/outliers, re-benchmark all four models, and overwrite `ml/output/metrics.csv`, `ml/output/*.png`, and `public/data/forecasts.json` with your real dataset.
