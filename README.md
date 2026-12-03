# FasalKart 🌱

**Grow Smarter. Sell Better.**  
FasalKart is a frontend-only prototype of a modern, farmer-friendly Indian agri-marketplace built with React, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide Icons, and `react-i18next`. All data is served from local mock JSON files with `localStorage` persistence for cart, language preference, and demo authentication.

---

## ✨ Key Features

- **Home Page Motion Experience**:
  - Dawn-to-day gradient sky, rising animated SVG sun, drifting clouds, floating leaves, and 60fps mouse/scroll parallax hills with a moving SVG tractor.
  - Word-by-word headline reveal, animated stat counters (`10,000+ Farmers`, `500+ Products`, `50+ Mandis`), and scroll-down indicator.
  - 7 scroll-animated sections: *What We Offer* (3D tilt cards), *How It Works* (scroll-drawn timeline), *Featured Products* (drag & snap carousel), *Live Mandi Ticker* (auto-scrolling marquee), *Weather Preview* (interactive animated sun/rain SVG), *Kisan Testimonials* slider, and final *CTA Banner*.
- **Marketplace (`/marketplace`)**:
  - 24 mock products across **Seeds**, **Fertilizers**, **Pesticides**, **Tools**, and **Equipment**.
  - Animated category chips, instant search, sort dropdown (`popularity`, `price`, `rating`), desktop filter sidebar + mobile bottom-sheet filters, skeleton loaders, illustrated empty state, and **fly-to-cart** animation.
- **Product Details (`/product/:id`)**:
  - 4-image gallery with interactive cursor/tap zoom, quantity selector, **Add to Cart** & **Buy Now**, seller verification card, farmer reviews + review submission form, and related products.
- **Slide-In Cart Drawer, Checkout & Order Success**:
  - Persistent `React Context + localStorage` cart, right-side slide-in drawer with free-delivery progress (`₹1,500`), mock Checkout (`/checkout`) supporting **UPI / COD / Card** UI and promo codes (`KISAN10`, `FARM50`), and `/order-success` with a confetti burst and drawn SVG checkmark.
- **Mandi Rates (`/mandi-rates`)**:
  - Searchable crop/mandi/state table with Recharts 7-day sparklines and a dynamic **"Best Place to Sell"** highlight.
- **Agri-Weather (`/weather`)**:
  - Regional selector, rain alert banner, animated 7-day weather cards, and weather-based farming tips.
- **Crop Advisory (`/advisory`)**:
  - Season & crop selector with an animated step-by-step growth timeline (*Sowing → Irrigation → Fertilizer → Harvest*).
- **Sell Your Crop (`/sell`)**:
  - Produce listing form with crop quick-chips, live payout calculator, photo upload preview, and animated confirmation.
- **Mock Auth, Protected Dashboard (`/dashboard`) & Profile (`/profile`)**:
  - Split-layout `/login` with animated farm illustration, **Farmer / Buyer** role toggle, and Phone + OTP flow (demo OTP: **`1234`**).
  - Protected Farmer Dashboard with sidebar nav, animated KPI counters, Recharts earnings chart, recent orders table, listed crops, notifications panel, and editable `/profile`.
- **Polish & Accessibility**:
  - Multi-language switcher (**English**, **हिंदी**, **मराठी**, **ગુજરાતી**) powered by `react-i18next`.
  - Lazy-loaded routes (`React.lazy` + `Suspense`) with an animated growing-plant loader, lazy-loaded images, keyboard skip-link, `prefers-reduced-motion` support, and a lost-scarecrow **404** page.

---

## 🛠️ Tech Stack

- **Framework**: React 18 + Vite 6 + React Router v6
- **Styling**: Tailwind CSS (`#1B5E20` deep green, `#4CAF50` fresh green, `#F9A825` harvest gold, `#5D4037` soil brown, `#FFF8E7` cream) + Google Fonts (`Poppins` & `Inter`)
- **Animations**: Framer Motion
- **Charts & Icons**: Recharts + Lucide React
- **Localization**: `i18next` + `react-i18next`

---

## 🚀 Getting Started

### Prerequisites
- Node.js `v18+`
- npm

### Run Locally
```bash
# 1. Enter project directory
cd FasalKart

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

> **Windows PowerShell note:** If `npm` is blocked by execution policy, use `npm.cmd install` and `npm.cmd run dev`.

### Production Build & Preview
```bash
npm run build
npm run preview
```

---

## 🧪 Demo Credentials & Shortcuts

- **Login / Dashboard OTP**: Enter any 10-digit mobile number and OTP **`1234`** (or click **Auto-fill Demo OTP**).
- **Checkout Coupon Codes**: **`KISAN10`** (10% off) or **`FARM50`** (₹50 off).

---

## 📁 Project Structure

```text
src/
├── assets/          # Static assets
├── components/      # Shared Layout, Navbar, Footer, CartDrawer, Hero, Home & Marketplace UI
│   ├── home/
│   ├── marketplace/
│   └── ui/          # Button, Card, Badge, SectionHeading, Input, Modal
├── data/            # Mock JSON datasets (products, mandi rates, weather, advisory, testimonials)
├── hooks/           # Contexts & hooks (useAuth, useCart, useLanguage)
├── i18n/            # i18next config & EN/HI/MR/GU locale files
└── pages/           # Lazy-loaded route pages (Home, Marketplace, ProductDetails, Checkout, etc.)
```
