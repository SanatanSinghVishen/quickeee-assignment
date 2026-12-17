# CHRONOVA — Every Second Has a Style.

> A complete, responsive five-screen frontend watch boutique built with React 19, Vite, Tailwind CSS v4, and a shared deterministic pricing, coupon, and mocked checkout engine.

---

## 1. Project Description

**CHRONOVA** is a curated online watch store implementing the full five-screen e-commerce shopping journey immediately preceding order placement:

1. **Product Listing** (`/shop` and `/products/:slug`)
2. **Shopping Bag** (`/bag`)
3. **Coupons** (`/coupons`)
4. **Checkout & Payment** (`/checkout`)
5. **Payment Success** (`/order-success`)

All five screens share a single source of truth via React Context and `localStorage` persistence, using Indian Rupee (`₹`) formatting across every price, discount, delivery threshold, and receipt. No backend server is used; all product, coupon, address, and payment flows run client-side.

---

## 2. Design Direction

- **Warm Editorial Aesthetic**: Ivory gallery background (`#FAF7F2`), warm sand surfaces (`#F1EBE1`), crisp white product cards (`#FFFFFF`), deep charcoal ink (`#171614`), muted graphite copy (`#5C5852`), brushed gold accents (`#9A7B4F`), and burnt copper highlights (`#C85A32`).
- **Typography**: `Cormorant Garamond` display headings paired with `Plus Jakarta Sans` UI copy and `tabular-nums` alignment on all currency values.
- **Bespoke Watch Imagery**: 12 locally bundled studio watch photographs in `client/public/images/watches/`.

---

## 3. Technology Stack

- **Framework**: React `19.2.8` + React Router DOM `7.18.3`
- **Build Tool**: Vite `8.2.2`
- **Styling**: Tailwind CSS `4.3.3` (`@tailwindcss/vite`)
- **Linting**: Oxlint `1.79.0`
- **Testing**: Vitest `5.1.2`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`
- **Deployment Target**: Vercel static SPA (`vercel.json` and `client/vercel.json`)

---

## 4. Installation & Commands

Run all commands from the `client/` directory:

```bash
cd client
npm install
```

### Development
```bash
npm run dev
```
Starts the Vite dev server on `http://localhost:3000`.

### Production Build & Preview
```bash
npm run build
npm run preview
```
Outputs the production bundle to `client/dist/`.

### Linting & Testing
```bash
npm run lint
npm test
```

---

## 5. Application Features

### Screen 1 — Product Listing (`/shop` & `/products/:slug`)
- **12 watches** across 6 categories: `Minimal`, `Classic`, `Chronograph`, `Smart`, `Adventure`, and `Luxury`.
- Inline watch variant selection (dial colour, strap colour & material, case size, finish) directly on cards and detail pages.
- Dynamic discount percentage calculation (`((MRP - Selling Price) / MRP) * 100`).
- Sorting (`Featured`, `Price: Low to High`, `Price: High to Low`, `Highest Discount`), category tabs, price range filter, in-stock filter, wishlist filter, and keyword search.
- Out-of-stock variant/product blocking, loading skeleton state, empty filter state, and live shopping bag counter in the header.

### Screen 2 — Shopping Bag (`/bag`)
- Line items displaying watch photo, brand, name, selected variant, unit price, struck-through MRP, quantity stepper, inline variant switcher, and item removal with **Undo**.
- Real-time **Price Breakdown**: Total MRP, Product Discount, Merchandise Subtotal, Coupon Discount, Delivery Fee, Final Payable Amount, and total savings callout.
- Dynamic delivery threshold banner (`"Add ₹X more for free delivery"` when subtotal is `₹999` or below).
- Applied coupon badge with removal and direct navigation to `/coupons`.
- Empty bag state with link back to `/shop`.

### Screen 3 — Coupons (`/coupons`)
- **6 coupons** (`FIRST100`, `TIME15`, `WELCOME200`, `CHRONO300`, `ELITE20`, and expired `HERITAGE250`) covering flat and percentage-with-cap discounts.
- Split into **Available** and **Unavailable** sections with exact unlock/expiry explanations and `"Best Offer"` highlighting.
- Manual coupon code entry with validation errors (empty, invalid, expired, minimum order not met), expandable terms, and copy-code action.
- Single active coupon enforcement; applying replaces any prior coupon and returns to `/bag`.

### Screen 4 — Checkout & Payment (`/checkout`)
- Saved Indian delivery addresses with switching, adding, and editing (validating full name, 10-digit mobile starting `6–9`, house, street, city, state, 6-digit PIN code).
- Responsive order summary (desktop side panel + mobile sticky bottom Pay bar).
- Four mocked payment methods:
  - **UPI**: Google Pay, PhonePe, Paytm quick picks + UPI ID validation (including `fail@upi` mock decline with retry).
  - **Card**: Grouped 4-digit card number formatting, Visa / Mastercard / RuPay brand detection, Luhn checksum, expiry `MM/YY`, and 3-digit CVV validation.
  - **Net Banking**: Popular bank quick picks + full Indian bank dropdown.
  - **Cash on Delivery**: Enabled strictly below `₹5,000`; disabled with explanation at `₹5,000` or above.
- Pay button displays exact payable amount, stays disabled until address & payment method are valid, shows processing spinner, and prevents duplicate submissions.

### Screen 5 — Payment Success (`/order-success`)
- Tasteful animated confirmation checkmark, Order ID (`CHR-YYYY-XXXXXX`), amount paid, payment method, order date & time, estimated delivery date, delivery address, and purchased watch summary.
- Stores an immutable order snapshot and supports downloadable `.txt` receipt.
- **Continue Shopping** clears the bag and applied coupon, resets checkout state, preserves order history, and returns to `/shop`.

---

## 6. Application Architecture

```text
client/src/
├── api/
│   ├── mockData.js          # Central 12-watch catalogue & 6 categories
│   └── products.js          # Local async catalogue accessor
├── config/
│   └── brand.js             # CHRONOVA branding & configurable author name
├── context/
│   ├── storeContextValue.js # React context & useStore hook
│   └── StoreContext.jsx     # Persistent bag, coupon, wishlist, address, order state
├── domain/
│   ├── coupons.js           # Coupon definitions, expiry, min-order & partition logic
│   ├── orders.js            # Order ID, delivery estimate & immutable snapshot builder
│   ├── pricing.js           # Dynamic discount %, hydration & deterministic totals
│   └── validation.js        # Address, UPI, Card (Luhn/brand/expiry) & bank helpers
├── components/              # Reusable UI components across all 5 screens
├── pages/                   # ShopPage, ProductPage, BagPage, CouponsPage, CheckoutPage, OrderSuccessPage
├── utils/
│   ├── currency.js          # Indian Rupee (en-IN) formatter
│   └── imageHelper.js       # Static asset resolver with watch placeholder fallback
└── test/                    # Vitest unit, component, integration & E2E suites
```

---

## 7. Important Business Rules

- **Discount %**: Dynamically calculated as `Math.round(((MRP - Selling Price) / MRP) * 100)`.
- **Delivery Fee**: Free when merchandise subtotal is strictly greater than `₹999`; otherwise `₹49`.
- **Coupon Eligibility**: Checked against merchandise subtotal (after product discounts, before coupon & delivery) and expiry date. Discount never exceeds merchandise subtotal; invalid coupons are auto-removed if cart subtotal drops.
- **COD Eligibility**: Strictly available only when final amount payable is below `₹5,000`.
- **Sensitive Payment Data**: Card numbers, expiry dates, and CVV are kept purely in component memory during checkout and are never persisted to `localStorage`, `sessionStorage`, logs, or order snapshots.
- **Authoritative Price Hydration**: Persisted bag items store only `productId`, `variantId`, and `quantity`, and resolve authoritative prices from `mockWatches` on load.

---

## 8. Testing Approach

Tested with **Vitest** and **React Testing Library**:
- **Unit tests (`domain.test.js`)**: Pricing, delivery thresholds, hydration, coupon eligibility/caps/expiry, address/UPI/card/Luhn validation, and order snapshot security.
- **Feature & Integration tests (`branding.test.jsx`, `listing.test.jsx`, `bag.test.jsx`, `coupons.test.jsx`, `checkout.test.jsx`, `assetsAndResponsive.test.jsx`)**: Every screen's controls, edge cases, local storage persistence, asset integrity, and footer visibility.
- **End-to-End journey (`orderSuccessAndE2E.test.jsx`)**: Full 19-step flow from browsing watches through payment confirmation and bag reset.

---

## 9. Deployment Instructions (Vercel)

Root `vercel.json` is preconfigured for Vite SPA deployment:
1. Import the repository into Vercel with root directory `.` (uses `cd client && npm install && npm run build` and output `client/dist`).
2. Deploy and verify all 5 routes (`/shop`, `/bag`, `/coupons`, `/checkout`, `/order-success`) work on hard refresh via SPA rewrites.

---

## 10. Screenshots & Demo Checklist

- Screenshots (Desktop `1440px` & Mobile `360px` across all 5 screens): *To be captured from your deployed/local browser build before final submission.*
- 1–2 minute walkthrough video: *To be recorded against the live deployed site.*

---

## 11. Known Limitations & Future Improvements

- **Known Limitations**: All catalogue data, inventory counts, address book, and payment authorizations are mocked client-side; no real payment gateway or backend persistence is connected.
- **Future Improvements**: Multi-angle watch gallery photos per variant, URL-synced filter state, order history drawer, and backend inventory integration when moving to production.
