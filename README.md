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
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm run build       # Typecheck + Vite production bundle
npm run preview     # Preview dist/ build locally
```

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
- **Market Prices (`/market-prices`)**:
  - Searchable/filterable table by crop, market, and state with inline Recharts sparklines and dynamic *"Best Market to Sell"* summary.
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
src/
├── assets/          # Static assets
├── components/      # Header, MobileMenu, Footer, CartDrawer, BrandedLoader, CustomCursor, Layout
│   ├── marketplace/ # ProductCard, MarketplaceFilterPanel
│   └── ui/          # Button, Typography, Input, Select, Checkbox, RangeSlider, Card, Tag, Badge, Modal, Drawer, Tooltip, Skeleton, Section
├── data/            # Mock JSON datasets
├── hooks/           # useAuth, useCart, useLanguage, useLenis, useReveal, useMagnetic, useScrollProgress
├── i18n/            # react-i18next config & en/hi/mr/gu locales
├── lib/             # cn(), motion constants & GSAP registration
├── pages/           # Lazy-loaded route pages
└── sections/        # Homepage storytelling sections
```
