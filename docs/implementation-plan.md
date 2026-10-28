# Phased implementation plan

## Phase 1 — Foundation: implemented

One Next.js App Router + TypeScript strict project, Tailwind brand tokens, shadcn-compatible owned UI components using Radix, next-intl AR/EN, separate admin/store roots, typed SSR/browser Supabase clients, protected admin shell, lint/format/test configuration. Git repository and exact dependency lockfile.

Reusable primitives delivered: Button, Input, accessible Radix Drawer, SearchableSelect, MultiSelect, PageHeader, AdminShell and StoreShell. Other shared components will be extracted when needed rather than creating unused abstractions.

## Phase 2 — Auth, database and RBAC: initial slice implemented

Delivered: roles, permission definitions, role assignments, staff codes, active-account enforcement, per-operation server checks, RLS, audit trail and code/password login. Bootstrap Super Admin is code 41. Public reference reads are active-only; staff see inactive records only with catalog-view permission. Customers and non-staff authenticated users receive no admin permission by default.

Remaining: roles/users administration, invite/deactivation workflow, recovery contacts and password reset, stronger login abuse controls, session revocation tests, MFA policy. Never base authorization on editable user_metadata.

Acceptance: an authenticated customer cannot read admin-only rows or mutate catalog data; inactive staff and revoked roles lose access without waiting for a token metadata refresh. Test this at the database and server-action boundaries.

## Phase 3 — Catalog: reference CRUD plus draft preview implemented

Delivered: six reference modules; English/Arabic names; parent selection for details; active flags; pagination; real audit logging. Draft classification resets detail on parent changes and clears incompatible suitability values. Size rows and add/edit drawer enforce draft SKU/size uniqueness and sensible prices. Stock stays read-only.

Remaining: persistent products and variants, full bilingual descriptions/ingredients/how-to-use/SEO, numeric size/unit editing, reference images, database suitability constraints, atomic product+variant saving, searchable server-paginated option queries, image upload/order/primary-image management and temporary upload cleanup. Preserve inactive references on historical edits. No deletion of referenced variants; deactivate instead.

Acceptance: direct API and UI invalid parent/suitability mutations fail; unique SKU and variant size enforced in PostgreSQL; failed saves leave no orphan product or upload. Only published active catalog content is public. No cost data in public responses.

## Phase 4 — Purchases and inventory: planned

Vendor module and purchase invoices with dynamic rows, date, vendor, invoice number and warehouse. Draft versus posted receiving. Unit purchase cost is separate from selling price. One initial warehouse, schema allows more.

Implement immutable stock movements, on-hand/reserved balances, available = on-hand − reserved, weighted-average costing, approved adjustments and return inspections. Posting runs in a transaction with unique idempotency keys and row locks; retries must never receive stock twice. Money uses integer piastres or exact NUMERIC, never floating-point database arithmetic.

Acceptance: concurrent checkout/receiving cannot oversell or double-post. Historical COGS snapshot stays unchanged when later purchases change average cost. Rejected/draft purchases do not affect stock.

## Phase 5 — Storefront: brand shell implemented; commerce planned

Current home page is static brand content, not a fake editable promotional banner. Collection is intentionally empty until product publication exists.

Build database-managed responsive hero carousel, categories, catalog filters/search/pagination, product details, cart, wishlist, customer accounts/addresses and safe guest-cart merging. Add Zustand only for client-owned persistent cart/wishlist state. TanStack Query only if live client synchronization is actually needed; TanStack Table when sorting/filtering complex tables merits it. Add motion/date-fns when the associated UI ships.

Acceptance: full RTL keyboard/mobile navigation, correct AR/EN metadata, valid image sizes/alt text, no fabricated social proof, no client-authored checkout pricing.

## Phase 6 — Checkout, orders and payments: planned

Guest + registered checkout; COD and manual InstaPay. Secure guest tracking tokens, never order number alone. Store immutable product/SKU/address/price/discount/cost snapshots. Keep fulfillment and payment status separate.

Initial stock reservation is 24 hours. Confirmed orders hold their reservation through fulfillment. A proof received before expiry moves payment to pending verification and creates a separate configurable review deadline. **Review deadline expiry escalates to staff; it must not release stock or cancel a potentially paid order.** Race between upload and expiry locks the same order/reservation rows.

Customers cancel only before processing starts. Fulfillment atomically reduces on-hand and reserved quantities. Cancellation releases reserved units without decrementing on-hand. Returns add inventory only after accepted inspection.

Private proof storage; validate type, file signature and size; short-lived signed URLs for authorized staff. Verify actual receipt, amount and unique transaction reference before approval, and audit reviewer/time/reason. Retention starts after completed review, with scheduled delete retries preserving payment metadata.

Acceptance: concurrency, double-click, replay, late proof, rejection/correction, job retry, unauthorized proof access and cancellation-transition tests. Scheduled expiry/escalation/cleanup must actually run and emit observable outcomes.

## Phase 7 — Marketing/content: planned

Product/brand percentage discounts with date windows; highest eligible product discount wins, no stacking. Shipping offers apply to eligible product subtotal after product discounts, before delivery fees, never reducing delivery below zero. Delivery zones/governorate fees are configurable.

AR/EN banner CRUD, desktop/mobile images, scheduled display and validated CTA destinations. Terms, privacy, shipping, returns and store settings. Separate public contact/payment instructions from secrets. Version published policy content and sanitize rich text.

Acceptance: discount overlaps, boundaries, rounding, shipping thresholds, timezone/date windows and unsafe CTA/content cases tested on the server.

## Phase 8 — Reporting and launch: planned

Sales/order/payment queues, low stock, period sales, purchases by vendor, inventory valuation and gross profit from historical COGS. Do not label gross profit net profit. Add indexes based on observed query plans, explicit invalidation, pagination, image optimization and minimal client bundles.

Launch gates: security/RLS review, integration/concurrency tests, browser regression, accessibility/mobile review, stronger production credentials, recovery/MFA decision, shared rate limiting, backups/restore drill, scheduled job monitoring, secret management, and compatible supported lint dependencies. Verify hosting supports Next server actions, private sessions and required jobs. No deployment was requested or performed in this foundation delivery.

## Decisions still needed before dependent phases

- Admin review deadline and proof retention duration (configurable; no arbitrary silent defaults).
- Shipping zones/fees, recipient InstaPay details and cancellation/return operational policies.
- Adjustment/return valuation policy and cost allocation rules for purchase expenses.
- Verified staff recovery contact, production credential policy and hosting provider.

These do not block foundation work and are not assumed to be decided by the cached reference.
