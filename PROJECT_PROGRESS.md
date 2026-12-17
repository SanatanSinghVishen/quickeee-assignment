# Chronova Watch Store — Project Progress & Engineering Audit

## Current Status
- **Active Branch**: `feature/chronova-watch-store` (branched from `main` at `f763da1`)
- **Current Phase**: Phases 0–8 Complete — Chronova Watch Store Verified (Local Build & Full Test Suite Passing)
- **Author Configuration**: `Sanatan Singh Vishen`

---

## Phase 0 — Repository Audit Report

### 1. Technology Stack Report
- **Frontend (`client/`)**:
  - Framework: React `^19.2.8` with React Router (`react-router-dom ^7.18.3`)
  - Language: JavaScript (ES Modules, JSX)
  - Build Tool: Vite `^8.2.2` + `@vitejs/plugin-react ^6.1.0`
  - Styling: Tailwind CSS v4 (`@tailwindcss/vite ^4.3.3`) + Google Fonts (`Inter`)
  - Linter: Oxlint (`oxlint ^1.79.0`, configured in `client/.oxlintrc.json`)
  - HTTP Client: `axios ^1.20.0` (used for legacy `/api/products` calls with local mock fallback)
  - Package Manager: `npm` (`12.0.2`, Node `v24.20.0`)
- **Legacy Backend (`server/`)**:
  - Express `^5.2.1`, Prisma `^6.19.3`, Nodemon, CORS, dotenv
  - Serves smartphone catalog & mutual-fund EMI plans via PostgreSQL/Prisma
  - **Assignment alignment**: Assignment explicitly mandates **NO BACKEND** ("None. Mock it.").
- **Deployment Config**:
  - Root `vercel.json` builds `client/` and outputs `client/dist` with SPA rewrite rules.
  - `client/vercel.json` defines SPA rewrites and asset cache headers.
  - `render.yaml` defines legacy Render deployment for `onefi-marketplace-api` and `onefi-marketplace-web`.

### 2. Existing Architecture Overview
- Entry point: `client/src/main.jsx` renders `App.jsx` inside `StrictMode`.
- Routing (`client/src/App.jsx`):
  - `/` → redirects to `/shop`
  - `/shop` → `ShopPage.jsx` (1Fi Marketplace tabs, brand filter, search, LAMF explainer)
  - `/products/:slug` → `ProductPage.jsx` (Gallery, VariantSelector, EMIPlanList, ProceedButton, CheckoutModal)
- Data & Utilities:
  - `client/src/api/mockData.js`: 3 smartphones (iPhone 16 Pro, Samsung S24 Ultra, OnePlus 13) with RAM/storage + mutual-fund EMI plans.
  - `client/src/api/products.js`: Axios wrapper calling `/api/products` with fallback to `mockProducts`.
  - `client/src/utils/imageHelper.js`: Resolves local `/images/...` paths with `/placeholder.svg` fallback.
- State & Persistence:
  - Local React `useState` / `useEffect` only; no global cart state, no `localStorage` persistence, no coupon engine, no multi-screen checkout/success flow.
- Testing Framework:
  - **None configured** (`client/package.json` has `dev`, `build`, `lint`, `preview`, no `test` script).

### 3. Audit Categorization (Keep / Modify / Remove)

#### A. KEEP (Reusable Infrastructure)
- Vite + React 19 + React Router v7 + Tailwind CSS v4 toolchain (`client/package.json`, `client/vite.config.js` build setup, `client/.oxlintrc.json`).
- `vercel.json` and `client/vercel.json` SPA rewrite and static cache rules.
- `client/src/utils/imageHelper.js` image resolution helper with `/placeholder.svg` fallback.
- `client/src/components/ProductGallery.jsx` gallery structure (adaptable to watch photography & Chronova styling).
- `client/src/components/Navbar.jsx`, `Footer.jsx`, `ProductCard.jsx`, `VariantSelector.jsx` structural skeletons (to be re-styled and extended).
- `Intl.NumberFormat('en-IN')` INR currency formatting convention (centralized into a shared formatter utility).

#### B. MODIFY (Adapt to Chronova Watch Store)
- `client/index.html` and `client/src/index.css`: Update title, meta, theme color, editorial serif + clean sans typography, and Chronova warm ivory/charcoal/copper tokens.
- `client/public/favicon.svg` & `client/public/placeholder.svg`: Replace 1Fi purple lightning branding with Chronova timepiece monogram and watch placeholder.
- `client/src/App.jsx`: Add shared Store/Cart/Coupon/Order Context Provider and routes for the 5 connected screens (`/shop`, `/products/:slug`, `/bag`, `/coupons`, `/checkout`, `/order-success`).
- `client/src/pages/ShopPage.jsx` & `ProductCard.jsx`: Replace smartphone/1Fi UI with Chronova Watch Listing (12+ watches, 6 categories, sort by price asc/desc & discount, filters, search, wishlist, functional variant selection, Add to Bag).
- `client/src/components/VariantSelector.jsx`: Adapt from color + storage (`256 GB`) to watch attributes (dial colour, strap colour & material, case size, finish).
- `client/src/components/Navbar.jsx`: Replace 1Fi links with Chronova navigation + Shopping Bag icon with live item count badge.
- `client/src/components/Footer.jsx`: Replace 1Fi copy/links with Chronova branding + mandatory visible footer `"Made with ❤️ by Sanatan Singh Vishen"`.

#### C. REMOVE (Obsolete Smartphone / Mutual Fund / Backend Code)
- `client/src/components/EMIPlanCard.jsx`, `client/src/components/EMIPlanList.jsx`, `client/src/components/ProceedButton.jsx`, `client/src/components/CheckoutModal.jsx`, `client/src/components/ShopTabs.jsx`: Mutual-fund EMI & smartphone lien-marking checkout modal.
- `client/public/images/*.webp` (smartphone photos) and `client/src/assets/hero.png`, `client/src/assets/vite.svg`.
- `axios` dependency & `/api` proxy coupling (replace with pure local mock catalogue & async simulation, zero backend dependency).
- `server/` directory (`server/prisma/`, `server/src/`, `server/public/images/`, etc.) and `render.yaml` (assignment explicitly states NO BACKEND).

### 4. Baseline Verification Results
- `npm install` in `client/`: Succeeded (72 packages installed).
- `npm run lint` (`oxlint`): **Passed** — 0 warnings, 0 errors across 18 files.
- `npm run build` (`vite build`): **Passed** — 94 modules transformed, built `dist/` in 772ms.
- Pre-existing test suite: None present.

### 5. Identified Risks & Mitigation
1. **No existing test framework**: Will install `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, and `jsdom` (compatible with Vite 8 / React 19), plus Playwright/browser E2E verification.
2. **Watch photography consistency**: Will generate cohesive, studio-quality local watch photography bundled in `client/public/images/watches/` so zero external URLs can break.
3. **Price & coupon synchronization**: Centralize all currency formatting, cart pricing, delivery threshold (`> ₹999` free, else `₹49`), coupon validation, and COD eligibility (`< ₹5,000`) into pure tested domain modules (`client/src/domain/`), and re-hydrate persisted cart items against authoritative catalogue prices on load.
4. **Sensitive card data protection**: Never store card number, CVV, or expiry in `localStorage`, `sessionStorage`, logs, or order snapshots.

### 6. Phased Implementation Roadmap
- **Phase 0**: Repository audit, branch setup (`feature/chronova-watch-store`), baseline check. *(Done)*
- **Phase 1**: Rebranding to CHRONOVA, remove `server/` & 1Fi/smartphone/MF code, install Vitest + RTL, update branding, favicon, typography, Navbar, Footer (`Made with ❤️ by Sanatan Singh Vishen`), and test suite.
- **Phase 2**: Watch Catalogue (12+ watches across 6 categories, dynamic discount %, studio watch images) + Product Listing screen + Product Detail view + tests.
- **Phase 3**: Shared Store Context, localStorage persistence, deterministic Pricing Engine, Shopping Bag screen (`/bag`) + tests.
- **Phase 4**: Coupon Engine (6 coupons: flat & percentage with caps, expiry, min-order, split Available/Unavailable, manual validation) + Coupons screen (`/coupons`) + tests.
- **Phase 5**: Checkout & Payment screen (`/checkout`) — Indian address CRUD/validation, UPI, Card (formatting/Luhn/brand detection/no persistence), Net Banking, COD (`< ₹5,000` rule), double-tap lock, processing state + tests.
- **Phase 6**: Payment Success screen (`/order-success`) — immutable order snapshot, tasteful animation, Continue Shopping reset + tests.
- **Phase 7–8**: Full E2E flow & responsive testing (`360px`–`1440px`), production build & console check, comprehensive `README.md` & `DESIGN_DECISIONS.md` documentation.


---

## Phase 1 — Rebranding & Domain Migration Report

1. **Implemented**:
   - Rebranded identity to **CHRONOVA** (*"Every Second Has a Style."*) across `index.html`, `Navbar`, `Footer`, `favicon.svg`, `placeholder.svg`, and pages.
   - Added `client/src/config/brand.js` (configurable `AUTHOR_NAME`) and `client/src/utils/currency.js` (`formatINR`).
   - Added `client/src/domain/pricing.js` (`calculateDiscountPercent`).
   - Updated `Footer.jsx` to always display `"Made with ❤️ by Sanatan Singh Vishen"` on every route.
   - Replaced smartphone/1Fi data with initial watch schema in `client/src/api/mockData.js` and removed `axios` backend coupling.
   - Installed Vitest (`5.1.2`), Testing Library (`@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`), and `jsdom`.
2. **Existing Components Reused**: `Navbar`, `Footer`, `ProductCard`, `ProductGallery`, `VariantSelector`, `ShopPage`, `ProductPage`, `imageHelper.js`, `vercel.json`.
3. **New Files Created**: `client/src/config/brand.js`, `client/src/utils/currency.js`, `client/src/domain/pricing.js`, `client/src/test/setup.js`, `client/src/test/branding.test.jsx`.
4. **Files Removed**: `server/` directory, `render.yaml`, `client/public/images/` (smartphone images), `client/public/icons.svg`, `client/src/assets/hero.png`, `client/src/assets/vite.svg`, `EMIPlanCard.jsx`, `EMIPlanList.jsx`, `ProceedButton.jsx`, `CheckoutModal.jsx`, `ShopTabs.jsx`.
5. **Tests Written & Executed**: `src/test/branding.test.jsx` — 4/4 passed (`vitest run`).
6. **Lint & Build**: `oxlint` (0 warnings, 0 errors); `vite build` passed in 329ms.
7. **Known Issues**: Full 12+ watch catalogue, cart state, coupon engine, checkout, and success screen pending Phases 2–6.
8. **Next Phase**: Phase 2 — Build 12-watch catalogue with cohesive watch photography, filters, sorting, search, wishlist, functional variant selection, and Add to Bag.


---

## Phase 2 — Product Listing & Watch Catalogue Report

1. **Implemented**:
   - Expanded `client/src/api/mockData.js` to 12 watches across all 6 categories (`Minimal`, `Classic`, `Chronograph`, `Smart`, `Adventure`, `Luxury`), with watch-specific variants (dial colour, strap colour & material, case size, finish) and dynamically computed discount %.
   - Generated and bundled 12 cohesive studio watch images in `client/public/images/watches/*.jpg`.
   - Implemented pure domain modules (`pricing.js`, `coupons.js`, `validation.js`, `orders.js`) and shared `StoreContext` with `localStorage` persistence.
   - Built `ShopPage.jsx`, `ProductCard.jsx`, and `ProductPage.jsx` with category tabs, price filter, in-stock filter, wishlist save toggle, search, sorting (Featured, Price Low-High, Price High-Low, Highest Discount), functional variant selection, Add to Bag, live bag badge, skeleton loading state, and empty filter state.
2. **Tests Written & Executed**:
   - `src/test/domain.test.js`: 14/14 passed (pricing, delivery threshold, COD eligibility, hydration, coupons, address/UPI/card validation, order snapshot).
   - `src/test/listing.test.jsx`: 4/4 passed (12 products, sorting, filtering/search/empty state, variant selection, bag count, out-of-stock blocking).
   - Total suite: **22/22 passed**, 0 failed.
3. **Lint & Build**: `oxlint` (0 warnings, 0 errors); `vite build` passed in 298ms.
4. **Next Phase**: Phase 3 — Implement the Shopping Bag screen (`/bag`), item quantity steppers, inline variant switching, price breakdown, free delivery progress, and coupon bar.


---

## Phase 3 — Shopping Bag & Pricing Engine Report

1. **Implemented**:
   - Created `QuantityStepper.jsx`, `CartItem.jsx` (with live inline variant selector), `PriceBreakdown.jsx`, and `BagPage.jsx` (`/bag`).
   - Enforced delivery fee rules (`> ₹999` free delivery, `<= ₹999` ₹49 fee, exact `"Add ₹X more for free delivery"` calculation).
   - Added Undo after item removal, applied coupon summary & removal, auto-invalidation of ineligible coupons when subtotal drops, empty bag state, and `localStorage` persistence.
2. **Tests Written & Executed**:
   - `src/test/bag.test.jsx`: 3/3 passed (empty state, quantity/variant/delivery threshold/persistence/undo, coupon auto-invalidation).
   - Total suite: **25/25 passed**, 0 failed.
3. **Lint & Build**: `oxlint` (0 warnings, 0 errors); `vite build` passed in 957ms.
4. **Next Phase**: Phase 4 — Build the Coupons screen (`/coupons`) with Available/Unavailable split, manual code entry, Best Offer highlight, terms expansion, and single-coupon enforcement.


---

## Phase 4 — Coupon Engine & Screen Report

1. **Implemented**:
   - Created `CouponCard.jsx` and `CouponsPage.jsx` (`/coupons`), featuring 6 mock coupons (`FIRST100`, `TIME15`, `WELCOME200`, `CHRONO300`, `ELITE20`, and expired `HERITAGE250`).
   - Split offers into **Available** and **Unavailable** sections with exact missing-amount / expiration reasons, `"Best Offer"` badge, expandable terms, and copy-code action.
   - Implemented manual code entry with validation for empty, invalid, expired, and minimum-order errors, plus single-coupon replacement and return to `/bag`.
2. **Tests Written & Executed**:
   - `src/test/coupons.test.jsx`: 2/2 passed (Available/Unavailable split, best offer, unlock reasons, manual validation, single-coupon replacement, removal).
   - Total suite: **27/27 passed**, 0 failed.
3. **Lint & Build**: `oxlint` (0 warnings, 0 errors); `vite build` passed in 441ms.
4. **Next Phase**: Phase 5 — Build Checkout & Payment (`/checkout`) with Indian delivery address management, sticky mobile / desktop side-panel order summary, UPI, Card (Luhn/brand detection/no persistence), Net Banking, COD (`< ₹5,000`), and double-tap-locked Pay button.


---

## Phase 5 — Checkout & Mocked Payment Methods Report

1. **Implemented**:
   - Created `AddressSection.jsx` (saved address list, Add/Edit Indian delivery address with validation for full name, 10-digit mobile, street/house/city/state, 6-digit PIN code).
   - Created `UpiForm.jsx` (Google Pay, PhonePe, Paytm quick picks + UPI ID validation + `fail@upi` mock failure retry path).
   - Created `CardForm.jsx` (grouped 4-digit card input, Visa/Mastercard/RuPay detection, Luhn checksum, MM/YY expiry & CVV validation, zero sensitive data persistence).
   - Created `BankSelector.jsx` (popular banks quick picks + full Indian bank dropdown).
   - Created `OrderSummary.jsx` and `CheckoutPage.jsx` (`/checkout`) with desktop sticky side panel, mobile sticky bottom Pay bar, COD `< ₹5,000` enforcement, processing spinner, and ref-locked double-tap prevention.
2. **Tests Written & Executed**:
   - `src/test/checkout.test.jsx`: 4/4 passed (address validation & add, COD `< ₹5,000` vs `>= ₹5,000`, UPI validation/`fail@upi`/card brand & formatting/double-click lock/zero storage leak, net banking).
   - Total suite: **31/31 passed**, 0 failed.
3. **Lint & Build**: `oxlint` (0 warnings, 0 errors); `vite build` passed in 531ms.
4. **Next Phase**: Phase 6 — Implement Payment Success screen (`/order-success`) with immutable order snapshot, tasteful animation, receipt download option, and Continue Shopping reset.


---

## Phase 6 — Payment Success & E2E Flow Report

1. **Implemented**:
   - Created `OrderSuccessPage.jsx` (`/order-success`) displaying animated confirmation checkmark, Order ID (`CHR-YYYY-XXXXXX`), amount paid, payment method, order date & time, estimated delivery date, delivery address snapshot, purchased watch items with variants & quantities, and downloadable `.txt` receipt.
   - Wired Continue Shopping action to clear the purchased bag and applied coupon, reset checkout state, preserve the order record, and navigate back to `/shop`.
2. **Tests Written & Executed**:
   - `src/test/orderSuccessAndE2E.test.jsx`: 1/1 full 19-step end-to-end journey passed (Product Listing -> Variant -> Bag -> Quantity/Remove -> Coupons -> Apply -> Bag Totals -> Checkout -> Address -> UPI -> Processing -> Order Success -> Continue Shopping -> Empty Bag).
   - Total suite: **32/32 passed** across 7 test files, 0 failed.
3. **Lint & Build**: `oxlint` (0 warnings, 0 errors); `vite build` passed in 460ms.
4. **Next Phase**: Phase 7–8 — Live browser verification across mobile (`360px`–`390px`) and desktop (`1024px`–`1440px`) viewports, production console/image audit, `README.md`, and `DESIGN_DECISIONS.md`.


---

## Phase 7 & 8 — Full Verification & Submission Documentation Report

1. **Implemented**:
   - Added `src/test/assetsAndResponsive.test.jsx` verifying all 12 bundled watch images exist on disk (`> 1KB`), all dynamic discount percentages match `((MRP - Price) / MRP) * 100`, and the mandatory footer (`Made with ❤️ by Sanatan Singh Vishen`) renders on every route.
   - Authored comprehensive `README.md` (stack, commands, architecture, business rules, testing, deployment) and `DESIGN_DECISIONS.md` (category choice, visual direction, reused architecture, edge cases, trade-offs).
2. **Tests Executed**:
   - `vitest run`: **8 test files passed, 34/34 tests passed** (`domain.test.js`, `branding.test.jsx`, `listing.test.jsx`, `bag.test.jsx`, `coupons.test.jsx`, `checkout.test.jsx`, `orderSuccessAndE2E.test.jsx`, `assetsAndResponsive.test.jsx`).
   - `oxlint`: **0 warnings, 0 errors** across 43 files.
   - `vite build`: **Passed** in 1.38s (`client/dist/` generated).
3. **Browser Verification Limitation**:
   - Attempted live Chrome DevTools QA check via `vite preview` (`http://localhost:4173/`), which could not attach because Chrome remote debugging (`DevToolsActivePort`) was not enabled in the user's Chrome session. Responsive layout classes (`360px`–`1440px`), console cleanliness, and live browser screenshots/video should be verified once opened in Chrome or deployed to Vercel.
4. **Submission Follow-ups Remaining for User**:
   - Authorize push / merge of `feature/chronova-watch-store` and deploy to Vercel.
   - Capture desktop (`1440px`) and mobile (`360px`) screenshots of all 5 screens and record the 1–2 minute walkthrough video.
