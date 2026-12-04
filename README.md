# FasalKart

**Grow with confidence. Sell with certainty.**  
FasalKart is an editorial digital marketplace and agronomy advisory platform for Indian farmers. Built as a frontend-only prototype backed by mock JSON datasets and `localStorage` persistence, it combines restrained editorial typography (`Fraunces` + `Inter`), high-contrast natural palettes, Lenis smooth scrolling, GSAP ScrollTrigger storytelling, and Framer Motion transitions.

---

## Tech Stack

- **Core**: React 18, TypeScript, Vite 6, React Router v6
- **Styling**: Tailwind CSS (`#0E2418` Forest 900, `#1F4D36` Forest 700, `#B7C4B0` Sage 300, `#F7F4EC` Ivory 50, `#121212` Ink 900, `#6B6B66` Stone 500, `#B8923E` Ochre 500)
- **Motion & Smooth Scroll**: GSAP + ScrollTrigger, Lenis, Framer Motion
- **Data Visualization & Icons**: Recharts, Lucide React (`1.5px` stroke)
- **Localization**: `i18next` + `react-i18next` (`EN`, `HI`, `MR`, `GU`)

---

## Setup & Terminal Commands

### Prerequisites
- Node.js `v18+`
- npm

### Local Development
```bash
# 1. Enter project directory
cd FasalKart

# 2. Install dependencies
npm install

# 3. Start Vite dev server
npm run dev
```

> **Windows PowerShell note:** If `npm` is blocked by PowerShell script execution policy, use `npm.cmd install`, `npm.cmd run dev`, and `npm.cmd run build`.

### Verification & Production Build
```bash
npm run check:i18n  # Verify 0 missing or raw keys across EN, HI, MR, GU
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm run build       # Typecheck + Vite production bundle
npm run preview     # Preview dist/ build locally
```

### Mandi Price Forecasting Pipeline (`/ml`)
See [`ml/README.md`](ml/README.md) for full details and instructions to swap in real Agmarknet data from `data.gov.in`.

```bash
cd ml
pip install -r requirements.txt
python train.py
```

- If `ml/data/mandi_prices.csv` is absent, `train.py` automatically runs `generate_sample_data.py` to create 3 years of **SAMPLE DATA** for 6 crops (`wheat`, `rice`, `cotton`, `groundnut`, `tomato`, `onion`) across 4 mandis.
- Compares **Naive**, **Seasonal Naive**, **Holt-Winters** (`statsmodels`), and **Gradient Boosting** (`scikit-learn`) over a 12-week holdout window (`MAE` & `MAPE`), exports `public/data/forecasts.json`, and saves presentation charts in `ml/output/`.

---

## Prototype Credentials & Shortcuts

- **Mock Sign-In / Dashboard OTP (`/sign-in`)**: Enter any 10-digit mobile number and OTP **`1234`** (or click **Use demo code (1234)**).
- **Checkout Promo Code (`/checkout`)**: Enter **`KISAN10`** for a 10% cooperative discount.
- **Hidden Design System Route**: Visit `/design-system` to inspect color tokens, typography scale, magnetic buttons, form controls, editorial cards, overlays, and scroll-progress hooks.

---

## Feature & Route Inventory

- **Home (`/`)**:
  - Full-viewport golden-hour hero with GSAP scroll parallax + subtle zoom-out, line-by-line masked serif reveal, quiet count-up metrics, and animated hairline scroll indicator.
  - Scroll-scrubbed intro statement, pinned 4-pillar storytelling section (*Inputs, Market Intelligence, Advisory, Direct Selling*), GSAP horizontal featured products gallery, live market prices ticker, grower stories crossfade, and closing Forest 900 call to action.
- **Marketplace (`/marketplace`)**:
  - 25 mock products across *Seeds*, *Fertilizers*, *Crop Protection*, *Tools*, and *Equipment*.
  - Sticky text category tabs with animated underline, `/` keyboard-triggered instant search, desktop filter column + mobile slide-over drawer, skeleton loaders, and typography-only empty state.
- **Product Detail (`/product/:id`)**:
  - Zoomable multi-frame gallery, sticky purchase panel with quantity stepper, verified seller info, technical specification table, grower reviews + submission form, and related products.
- **Cart Drawer, Checkout (`/checkout`) & Order Confirmation (`/order-confirmation`)**:
  - Persistent `React Context + localStorage` cart drawer with smooth item transitions and running subtotal, two-column checkout with 3-step progress bar and UPI/Card/COD UI, and drawn-line SVG checkmark confirmation.
- **Market Prices & Price Forecast (`/market-prices`)**:
  - Searchable/filterable table by crop, market, and state with inline Recharts sparklines and dynamic *"Best Market to Sell"* summary.
  - **Price Forecast (`#price-forecast`)**: Crop and market selectors backed by `/public/data/forecasts.json`, Recharts historical + dashed 4-week forecast line chart with ~90% shaded prediction band, actionable verdict card (*"Sell now"*, *"Wait about 2 weeks"*, or *"No strong signal"*), confidence level, and model methodology note clearly labeled as sample data.
- **Crop Calendar (`/crop-calendar`)**:
  - Multi-plot seasonal planner powered by `src/data/cropStages.json` across 8 crops with land preparation, sowing, irrigation, fertilizer, pest checks, weeding, and harvest stages stored in `localStorage`.
  - Month calendar grid with color-coded stage dots + vertical timeline highlighting overdue and today's tasks, done toggles, Marketplace category deep links, navbar notification badge for due today/tomorrow tasks, optional Web Notifications API alerts, and downloadable `.ics` phone calendar export.
- **Kisan Mitra AI Guide**:
  - Floating editorial farmer assistant (`EN / HI / MR / GU`) with Web Speech voice input + speech synthesis + lip-sync poses, guided site spotlight tour, serverless `/api/chat` LLM endpoint with local FAQ fallback, and live integration with both Price Forecast recommendations and saved Crop Calendar tasks.
- **Low Data Mode & Offline PWA**:
  - Header, Mobile Menu, and Settings toggles persisted in `localStorage`, plus automatic slow-connection detection (`navigator.connection` `saveData` or `2g`/`3g`) with opt-in prompt banner.
  - Serves smaller compressed WebP images (`srcSet`), switches to system typography without downloading Google Fonts, disables heavy motion (Lenis, GSAP parallax/pinning, custom cursor, curtain wipes, Recharts chart animation), defers below-the-fold sections and Kisan Mitra pose images (`12.5 KB` avatar instead), and includes a dev-only page-weight comparison panel.
  - Registers `/sw.js` and `/manifest.webmanifest` to cache the app shell, market prices, `/data/forecasts.json`, and crop calendar offline with an *"Offline, showing saved data"* status bar.
- **Weather (`/weather`)**:
  - Regional selector, 7-day minimal forecast grid with thin-line animated weather SVGs, Recharts rainfall probability bar chart, and field operations advisory.
- **Crop Advisory (`/advisory`)**:
  - Season and crop cultivar selector driving a 6-stage vertical timeline (*Land Preparation, Sowing, Irrigation, Nutrition, Protection, Harvest*) whose spine draws itself on scroll.
- **List Your Produce (`/sell`)**:
  - Multi-step form with hairline progress indicator, image upload preview, review ledger, and drawn-checkmark confirmation.
- **Protected Farmer Dashboard (`/dashboard`), Profile (`/profile`) & Settings (`/settings`)**:
  - Guarded by `ProtectedRoute` + `AuthProvider`, featuring slim sidebar navigation, count-up metrics, thin-line Recharts earnings chart on Ivory 50, orders table, active listings, notifications panel, editable profile, and persisted language/alert preferences.
- **About (`/about`) & Editorial 404 (`*`)**:
  - Cooperative standards, Kisan support desk, and typography-only 404 page.
- **Global Polish**:
  - Transparent-to-ivory adaptive header with scroll progress line, full-screen Forest 900 mobile menu, Forest 900 curtain route wipes, desktop custom cursor, branded wordmark + progress-line loader, lazy-loaded routes and images, `prefers-reduced-motion` support, and persisted `EN / HI / MR / GU` localization.

---

## Folder Structure

```text
api/
└── chat.js          # Vercel serverless /api/chat handler for Kisan Mitra
ml/
├── generate_sample_data.py  # 3-year synthetic mandi SAMPLE DATA generator
├── train.py                 # 4-model benchmark, forecasts.json exporter & charts
├── data/                    # mandi_prices.csv (SAMPLE DATA)
└── output/                  # metrics.csv & presentation PNGs
public/
├── data/forecasts.json      # Exported crop price forecasts & recommendations
├── manifest.webmanifest     # PWA manifest + generated 192/512 PNG icons
└── sw.js                    # Service worker for offline app shell & data
src/
├── assets/          # Static assets & Kisan Mitra character poses
├── components/      # Header, MobileMenu, Footer, CartDrawer, LowDataBanners, Layout
│   ├── assistant/   # FasalKartAssistant, KisanMitra, tour & voice utilities
│   ├── market/      # PriceForecastSection
│   ├── marketplace/ # ProductCard, MarketplaceFilterPanel
│   └── ui/          # Button, Typography, Input, Select, Checkbox, RangeSlider, Card, Tag, Badge, Modal, Drawer, Tooltip, Skeleton, Section
├── data/            # Mock JSON datasets & cropStages.json
├── hooks/           # useAuth, useCart, useLanguage, useCropCalendar, useLowDataMode, useLenis, useReveal, useMagnetic, useScrollProgress
├── i18n/            # react-i18next config & en/hi/mr/gu locales
├── lib/             # cn(), motion constants, forecastHelper, cropCalendar, imageOptimizer
├── pages/           # Lazy-loaded route pages (incl. CropCalendar)
└── sections/        # Homepage storytelling sections
```
