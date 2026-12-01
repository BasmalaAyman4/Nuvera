# Phased implementation plan

## Phase 1 — Foundation: implemented

One Next.js App Router + TypeScript strict project, Tailwind brand tokens, shadcn-compatible owned UI components using Radix, next-intl AR/EN, separate admin/store roots, typed server Supabase client, protected admin shell, lint/format/test configuration. Git repository and exact dependency lockfile.

Reusable primitives delivered: Button, Input, accessible Radix Drawer, SearchableSelect, MultiSelect, PageHeader, AdminShell and StoreShell. Other shared components will be extracted when needed rather than creating unused abstractions.

## Phase 2 — Auth, database and RBAC: initial slice implemented

Delivered: roles, permission definitions, role assignments, staff codes, active-account enforcement, per-operation server checks, RLS, audit trail and code/password login. Bootstrap Super Admin is code 41. Public reference reads are active-only; staff see inactive records only with catalog-view permission. Customers and non-staff authenticated users receive no admin permission by default.

Remaining: roles/users administration, invite/deactivation workflow, recovery contacts and password reset, stronger login abuse controls, session revocation tests, MFA policy. Never base authorization on editable user_metadata.

Acceptance: an authenticated customer cannot read admin-only rows or mutate catalog data; inactive staff and revoked roles lose access without waiting for a token metadata refresh. Test this at the database and server-action boundaries.

## Phase 3 — Catalog: reference CRUD and persisted product drafts implemented

Delivered: six reference modules; English/Arabic names; parent selection for details; active flags; client-side pagination; real audit logging. Draft classification resets detail on parent changes and clears incompatible suitability values. Size rows and add/edit drawer enforce draft SKU/size uniqueness and sensible prices. Stock stays read-only.

Delivered locally: bilingual description/ingredients/how-to-use rich editors and bounded image previews with ordering and primary selection. Shared controls and a source reachability check enforce the modular structure.

Delivered for brands and product types: optional persisted image beside bilingual names; shared upload/preview/remove field, server decoding and WebP optimization, Storage permission policies and image thumbnails. Existing records remain valid without an image.

Delivered: private database product drafts with atomic variant inserts, unique SKUs, automatic editable SKU suggestions, classification checks, private image uploads and signed previews. Repeated create requests use a stable product ID. Draft content is not publicly published.

Implemented controlled listing publication/hiding with products.update permission and a separate minimal public snapshot (names, starting selling price, selected cover, classification). Private draft JSON and rich HTML remain private. No automatic publication of existing drafts.

Implemented: product editing through the shared three-step add form, retained image uploads, explicit cover selection, optimistic revisions and idempotent saves. Published products synchronize atomically without changing inventory. Public detail pages expose a sanitized projection, variant selection and image gallery, with localized metadata. Remaining: broader SEO, normalized suitability relations, numeric size/unit editing, searchable server-paginated options, and scheduled orphan-upload cleanup. Preserve inactive references on historical edits. No deletion of referenced variants; deactivate instead.

Acceptance: direct API and UI invalid parent/suitability mutations fail; unique SKU and variant size enforced in PostgreSQL; failed saves leave no orphan product or upload. Only published active catalog content is public. No cost data in public responses.

## Phase 4 — Purchases and inventory: initial receiving workflow implemented

Implemented vendor add/edit/deactivation; persisted editable draft purchase invoices with supplier number, date, notes and variant lines; reviewed receiving; immutable received invoices; inventory balance and cost pages; live stock quantities in Products. Per user decision (2026-11-18), there is no warehouse/store module or selector. Each variant has one stock balance. Unit purchase cost is separate from selling price.

Implemented receipt stock movements, on-hand/reserved balances, weighted-average costs using PostgreSQL NUMERIC, permission-checked atomic receiving, invoice locks and ordered variant locks. Invoice ID and movement uniqueness make repeated receiving idempotent. Inventory mutation helpers are private; API wrappers are invoker functions. Remaining: adjustments, returns, checkout reservation lifecycle, expense allocation, server pagination for large datasets and load/concurrency stress testing.

Acceptance: concurrent checkout/receiving cannot oversell or double-post. Historical COGS snapshot stays unchanged when later purchases change average cost. Rejected/draft purchases do not affect stock.

## Phase 5 — Storefront: catalog, details and guest shopping implemented; checkout planned

Homepage hero slides, collection cards, section headings and brand logos now read from Supabase. Staff with banners.manage can edit homepage content at /admin/content. Active brands reuse Catalog → Brands. Collection cards persist selected product types and link by collection ID; current mappings cover all 16 types across Cleanse & Balance, Face Care & Protection, Body Care & Comfort, and Hair Care & Styling. The bilingual listing resolves current mappings server-side and displays published product summaries with 24-item pagination. Existing drafts remain hidden until staff choose Publish. Detail pages and dashboard-managed new-arrival/deal/featured/best-selling sections are implemented; checkout remains planned.

Implemented guest cart and wishlist on the current browser (24 lines/products, quantities 1–99), persisted IDs/quantities only, server-validated add-to-cart availability and batch-loaded current prices/images. Product details show a reduced-motion-aware, finite low-stock animation only for 1–3 available units (on hand minus reserved). Cart additions do not reserve stock. Navbar links to collections, cart, wishlist and existing-account sign-in; customer registration, recovery, cross-device synchronization and account/cart merging remain planned. Checkout, shipping totals and order creation remain unavailable.

The skincare hero now uses a server-rendered introduction and a small interactive three-product showcase, responsive local WebP assets, Arabic/English layouts and reduced-motion support. See `docs/hero-design.md` for editing and verification. The featured imagery is editorial and editable through Homepage content; inventory-connected promotion scheduling remains planned.

Build database-managed responsive hero carousel, categories, catalog filters/search/pagination, product details, cart, wishlist, customer accounts/addresses and safe guest-cart merging. Add Zustand only for client-owned persistent cart/wishlist state. TanStack Query only if live client synchronization is actually needed; TanStack Table when sorting/filtering complex tables merits it. Add motion/date-fns when the associated UI ships.

Acceptance: full RTL keyboard/mobile navigation, correct AR/EN metadata, valid image sizes/alt text, no fabricated social proof, no client-authored checkout pricing.

## Phase 6 — Delivery settings and order review foundation implemented; checkout/actions planned

Implemented governorates with bilingual names and base delivery fees; dependent cities/areas; active-only public location selection and server-validated fee lookup. Public delivery page is a fee preview, not checkout. Admin Orders has a private read-only list, status filter and on-demand details. Order schema preserves address/item snapshots and fee totals, with a composite area/governorate FK. No customer order creation, payment verification or order status mutation is enabled. Original order-screen reference was not available in the accessible conversation.

Planned: guest + registered checkout; COD and manual InstaPay. Secure guest tracking tokens, never order number alone. Store immutable product/SKU/address/price/discount/cost snapshots. Keep fulfillment and payment status separate.

Initial stock reservation is 24 hours. Confirmed orders hold their reservation through fulfillment. A proof received before expiry moves payment to pending verification and creates a separate configurable review deadline. **Review deadline expiry escalates to staff; it must not release stock or cancel a potentially paid order.** Race between upload and expiry locks the same order/reservation rows.

Customers cancel only before processing starts. Fulfillment atomically reduces on-hand and reserved quantities. Cancellation releases reserved units without decrementing on-hand. Returns add inventory only after accepted inspection.

Private proof storage; validate type, file signature and size; short-lived signed URLs for authorized staff. Verify actual receipt, amount and unique transaction reference before approval, and audit reviewer/time/reason. Retention starts after completed review, with scheduled delete retries preserving payment metadata.

Acceptance: concurrency, double-click, replay, late proof, rejection/correction, job retry, unauthorized proof access and cancellation-transition tests. Scheduled expiry/escalation/cleanup must actually run and emit observable outcomes.

## Phase 7 — Marketing/content: administration implemented; checkout integration planned

Implemented persisted admin CRUD for percentage discounts (exactly one brand or product), order-wide shipping offers (minimum subtotal, fixed shipping reduction or free shipping), and point options matching the supplied reference: EGP value per point, expiry days, maximum redemption value, profile reward and order earn rate. Points remain disabled at the database boundary pending profiles/order settlement/redemption integration. No appointment rewards. Dates are entered in browser local time and stored as UTC instants.

Product/brand percentage discounts with date windows; highest eligible product discount wins, no stacking. Shipping offers apply to eligible product subtotal after product discounts, before delivery fees, never reducing delivery below zero. Delivery zones/governorate fees are configurable.

Implemented storefront listing prices for product, brand and product-type percentage offers: PostgreSQL computes the highest active discount using start-inclusive/end-exclusive windows and NUMERIC rounding. Cards show the live sale price, original price and percentage badge. Admin discount saves/toggles invalidate storefront paths. Checkout price revalidation, shipping-offer application and order price snapshots remain planned.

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
