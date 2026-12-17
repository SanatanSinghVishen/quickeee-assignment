# CHRONOVA — Engineering & Design Decisions

## 1. Why the Watch Category Was Chosen
Watches naturally fit a five-screen boutique shopping flow where tactile attributes—dial colour, strap material, case diameter, and metal finish—matter directly to the buyer's decision. They also provide realistic price bands spanning under `₹1,000` (testing the `₹999` delivery threshold), `₹2,899–₹4,999` (testing Cash on Delivery eligibility), and `₹7,499–₹44,999` (testing `₹5,000+` COD restriction and capped percentage coupons).

## 2. Visual Design Direction
Rather than swapping logos on the original purple fintech layout, the visual system was rebuilt around an editorial horology aesthetic:
- Warm ivory (`#FAF7F2`) and sand (`#F1EBE1`) surfaces to frame watch photography softly.
- `Cormorant Garamond` serif headlines paired with `Plus Jakarta Sans` UI text and `tabular-nums` on every rupee figure so quantity and coupon updates align cleanly without layout shift.
- Muted burnt copper (`#C85A32`) reserved for discounts, primary hover states, and active navigation cues.

## 3. Reused Existing Infrastructure
From the original repository, we retained:
- Vite 8 + React 19 + React Router v7 + Tailwind CSS v4 toolchain (`client/`).
- Oxlint configuration (`client/.oxlintrc.json`) and Vercel SPA rewrite rules (`vercel.json`, `client/vercel.json`).
- Image path resolution pattern (`imageHelper.js`) and Indian currency formatting convention.

We removed the Express/Prisma `server/` directory, `axios` API coupling, smartphone imagery, and mutual-fund EMI components (`EMIPlanList`, `CheckoutModal`, etc.) to satisfy the assignment's **no-backend** and clean domain migration requirements.

## 4. Major Architectural Decisions
- **Pure Domain Layer (`client/src/domain/`)**: Isolated `pricing.js`, `coupons.js`, `validation.js`, and `orders.js` from React UI components. Every screen consumes the exact same `calculateBagPricing` function, preventing drift between Bag, Coupons, Checkout, and Order Success totals.
- **Authoritative Cart Hydration**: `localStorage` stores only `{ productId, variantId, quantity }`. On load, `hydrateBagItems` resolves live prices and stock from `mockWatches`, preventing stale or tampered client prices and automatically dropping out-of-stock variants.
- **Single-Source Store Context (`StoreContext.jsx`)**: Keeps cart, wishlist, coupon selection, addresses, and order snapshots synchronized across routes, automatically clearing an applied coupon if quantity changes or removals drop the merchandise subtotal below the coupon's minimum order requirement.
- **Sensitive Data Isolation**: Card form state lives strictly in `CheckoutPage` component memory and is cleared immediately upon submission; order snapshots store only masked payment descriptions (e.g., `Visa Card •••• 1111`).

## 5. Key Edge Cases Handled
- **Delivery Fee Boundary**: Free delivery activates strictly above `₹999` (`subtotal > 999`). At `₹999`, fee remains `₹49` and the banner prompts `"Add ₹1 more for free delivery"`.
- **Coupon Caps & Auto-Removal**: Coupon discounts are capped at both `maxDiscount` (for percentage coupons) and `merchandiseSubtotal`. Lowering bag quantity below a coupon's minimum removes the coupon and notifies the user.
- **COD Restriction**: COD is enabled only when `finalPayable < 5000`; at `₹5,000+` it is disabled with an explicit explanation and falls back safely if previously selected.
- **Double-Click Prevention**: Checkout uses both a synchronous `useRef` lock and `isProcessing` state to prevent duplicate mock order creation.
- **Immutable Order Snapshot**: Order Success reads from a frozen snapshot created before bag clearing so totals and items remain intact on screen and across refreshes.

## 6. Testing Strategy
- **Unit Tests**: Pure domain logic (`pricing`, `coupons`, `validation`, `orders`).
- **Component & Integration Tests**: Individual screen behaviours (`ShopPage`, `BagPage`, `CouponsPage`, `CheckoutPage`, `OrderSuccessPage`).
- **End-to-End Flow Test**: Full 19-step user journey across all five screens plus asset integrity and footer presence checks.

## 7. Trade-offs & Future Improvements
- **Trade-off**: Simulated client-side async product fetch and payment timeout keep the app zero-backend and fast to verify, while sacrificing real inventory locking and server-side webhook reconciliation.
- **Future Improvements**: Multi-angle watch gallery images per variant, URL query synchronization for catalog filters, saved masked payment aliases, and Playwright headless browser visual regression checks in CI.
