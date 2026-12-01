# Verification — 2026-10-28

## Skincare hero — 2026-11-14

ESLint, TypeScript, 41 tests, architecture traversal (64 reachable source files) and production Webpack build passed. Browser review verified product selection, loaded images, desktop and mobile layouts, and Arabic RTL without horizontal overflow. Three product WebP files total 50,206 bytes. No Lighthouse or field-performance claim is made. See `docs/hero-design.md` for sources and implementation details.

## Catalog page headers — 2026-10-29

All six reference pages now render one shared PageHeader with the permission-gated Add action. Removed the duplicate section heading/description; Products already uses the same header action pattern. ESLint, TypeScript, 41 tests, the architecture check and production Webpack build passed. This layout-only change was not rechecked in a browser.

## Reference images — 2026-10-29

- Applied and exported remote migration `20261029102303_catalog_reference_images`; regenerated database types.
- ESLint, TypeScript and 41 unit tests passed. Image tests exercise spoofed formats, oversized input, resizing and metadata stripping. Action tests cover permission denial, unchanged images, removal, both supported modules, failed upload and failed-save cleanup.
- Architecture check: all 62 source files reachable.
- Production build passed with `next build --webpack`. The default Turbopack build failed on this Windows host while starting its CSS worker process, including outside the restricted environment; no application compilation error was reported by Webpack.
- Playwright/Edge passed the authenticated image form test for both brands and product types: bilingual names, preview and removal. No catalog test rows were saved.
- Real Supabase Storage upload/public retrieval/deletion roundtrip passed using an 8-pixel generated image; the test object was removed.
- Rolled-back SQL checks confirmed authorized reference/image writes and rejection of anonymous uploads, another user's upload path and an invalid external image URL. Existing records were preserved.
- Security advisor found no new database/Storage findings; it reported the existing Auth warning that leaked-password protection is disabled. This remains a launch configuration decision.

The public bucket contains only catalog artwork. Replaced historical images are retained; scheduled orphan reconciliation is not implemented. The new form test ran; the complete browser suite was not rerun.

## Product step navigation update

Replaced the product section radios with a shared numbered progress indicator and sequential Next/Back navigation. Draft values remain in the parent state; the save action appears on the final step. ESLint, TypeScript, all 29 existing tests, the architecture check (59 reachable files) and production build passed after the change. This update was not rechecked in a browser.

## Passed

- ESLint and TypeScript checks.
- Vitest: 3 files, 29 tests covering staff identity, classification, variants and draft validation.
- Production Next.js build with all current routes.
- Architecture import traversal: 58 source files reachable from application entrypoints.
- Browser smoke review against the production server: protected products route redirected to login; code-based staff login succeeded; products modal opened; dependent detail selector was disabled before choosing a type; variant drawer opened above the product modal.
- Supabase RLS advisor returned no findings. Rolled-back database checks verified authorized reference insertion/audit and anonymous write/private-read denial. No disposable catalog records were retained.

## Limits

The committed Playwright suite has not been executed. Browser smoke review is not a full accessibility, mobile or end-to-end regression run. Product drafts and image previews are local only; stock, product persistence, checkout, payments and reporting are planned. No performance benchmark or deployment was performed.

The production build uses an ignored local SWC cache override on this Windows host. Passwords and secret keys are absent from tracked files. The existing catalog data and migration history were preserved.

## Hero carousel refinement — 2026-11-14

Circular thumbnail placement, left description, vertical image/horizontal text entrances, six-second autoplay and shared arrow/playback controls implemented. ESLint, TypeScript, all 41 unit tests, architecture check (64 files), and production Webpack build passed. Browser preview connection timed out; new layout and timing have not been visually verified. No Lighthouse measurement. The existing Windows Turbopack limitation remains.

### Product headline correction

Replaced the generic hero headline and paragraph with the selected product name and bilingual description. Removed the playback icon; autoplay resumes after hover/focus leaves. Updated the locale smoke test to allow any current product heading. Lint, typecheck, 41 unit tests and architecture check passed. Visual verification remains unavailable after the local browser connection timeout.

## Tailwind and typography — 2026-11-14

Converted the hero stylesheet to responsive Tailwind utilities and theme animation tokens, removed the separate stylesheet, and converted editor color swatches and sizing to utilities. Removed Playfair Display and standardized headings/body on Plus Jakarta Sans with Cairo for Arabic. Fixed circular font custom-property definitions. No new dependencies. ESLint, TypeScript, all 41 unit tests, architecture reachability (64 files), and production Webpack build passed. Browser visual review and Lighthouse/Core Web Vitals measurements were not performed for this change. Existing Windows Turbopack limitation remains.

## Featured collection and wave edges — 2026-11-14

Added a server-rendered bilingual four-card collection section after the hero, using local product imagery and shared decorative SVG WaveEdge. Tailwind owns responsive layout (one/two/four columns), styling and reduced-motion hover behavior. Hero bottom uses the same shared wave. Editorial cards link to the existing collection route, not unimplemented category filters. No new packages or client JavaScript. Lint, typecheck, 41 tests, architecture check (66 reachable files), and production Webpack build passed. Visual browser verification was not performed.

## Generic collection visuals and reference copy — 2026-11-14

Replaced collection-card branded product cutouts with four inspected, generated editorial photos matching cleansers, serums, moisturizers and treatments. Updated English heading, descriptions, and CTAs to the user reference with Arabic translations. Lint, typecheck, 41 tests and architecture check (66 files) passed. Production Webpack build passed. Browser layout was not re-verified. Assets total approximately 207 KiB before responsive delivery.

## Product persistence and SKU help — 2026-11-15

The Products form now creates private database drafts instead of local-only records. Variant SKU suggestions are automatic/editable. Images upload separately with server decoding/re-encoding (2 MB each), private Storage and one-hour signed previews. Draft creation uses one transactional RPC with stable ID retries and globally case-insensitive unique SKUs. Stock remains zero/read-only. Database transaction tests under staff role verified create, same-ID retry, duplicate rejection, and rollback without partial product; the test transaction was rolled back. Draft image uploads can remain orphaned after abandonment/failure; scheduled cleanup is still pending. Products are not published to the store. Rich HTML remains private and is sanitized by the existing RichText renderer; publication requires a server sanitization workflow.

Homepage content and active brand integration from the preceding request are also present. Explicit table privileges were tightened after identifying inherited default grants. Full browser save/upload interaction has not been verified.

## Purchasing, marketing and point configuration — 2026-11-18

Implemented /admin/vendors, /admin/purchases, /admin/inventory, /admin/discounts, /admin/shipping-offers and /admin/points using shared controls and persisted Supabase tables. No warehouse module per user request. Vendor edits/deactivation, draft invoices, explicit receiving preview, atomic receipt, weighted-average stock valuation, stock-only product lookup and audit entries are present. Discounts/shipping/points are configuration pages; customer pricing/checkout/reward application is not implemented. Point earning cannot be enabled in DB yet. Customer balances, redemption, expiration jobs and one-time profile awarding remain planned.

Verification: ESLint, typecheck, 59 unit tests across 7 files, architecture check (89 reachable files). Production Webpack build passed on retry; first build was stopped by a Next.js 16.4.3 security warning, which persists and requires an upgrade before deployment. No upgrade/deployment was performed. Live rollback-only SQL checks covered no stock on draft, receiving retry, movement uniqueness, immutable received invoice, weighted average across two invoices, and private RPC wrapper regression. No test records retained. Anonymous cost reads and receive calls are denied; authenticated direct stock writes are denied. True concurrent-session load testing and browser interaction review were not performed.

Supabase security advisor: no new schema warnings after moving privileged helpers to private; existing [leaked-password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection) remains disabled. Purchases list is bounded to latest 500 and uses nested line reads; large-catalog option pagination and stock reservation/order integration remain follow-ups. Unit costs exclude additional freight/tax allocation until a policy is agreed.

## Delivery locations, order review and sidebar — 2026-11-18

Added /admin/governorates (names + EGP base delivery fee), /admin/areas (linked city/area), /[locale]/delivery (dependent selectors and database quote), and /admin/orders (read-only private order list/filter/details). No example governorates or prices seeded. Existing references are preserved/deactivated. Navigation is permission-filtered and grouped with distinct icons, active-page state and accessible catalog expansion. RecordManager moved into shared components and receives authorized server save actions.

ESLint/typecheck passed, 65 unit tests across 8 files, architecture check: 98 reachable sources. Rollback-only live SQL test verified correct fee, mismatched-parent rejection, and parent deactivation hiding areas/quotes under anon role. Public orders read, public fee writes, and direct authenticated order updates are denied. No customer order data was created. Browser UI review and original order-screen matching were not performed. Checkout, reservation lifecycle, delivery discounts and payment/status transitions remain planned; /delivery does not persist a customer address or place an order. Existing Next.js security-upgrade requirement remains before deployment.

Build result for this change: Webpack compilation, type checking and route generation completed, but the build process exited 1 at the final Next.js security advisory gate. Do not treat this as a clean production build; upgrade the vulnerable Next.js version before deployment. Supabase advisor has no new schema warnings; the previously documented leaked-password protection setting remains unchanged.

## Collections and safe listing publication — 2026-11-18

Applied the previously missing collection type column, fixed silent save fallback, and curated all 16 current active types into four bilingual collections (2/5/6/3), preserving IDs and images. See collections.md. Dashboard lists assigned type names and validates active unique choices. Collection-ID URLs resolve live mappings, preserve selection across languages, reject invalid/hidden collections, and paginate public results at 24 items. Also applied the existing pending discounts-product-type migration after generated types exposed that database mismatch.

Added permission-checked Publish/Hide for product listing summaries, backed by a private atomic helper and invoker RPC. The RLS-protected public snapshot contains only names, starting sale price, classification and a selected cover; private draft JSON/costs remain inaccessible. Hide soft-deactivates the snapshot. Existing drafts were not published. Image URLs expire in five minutes, though image optimizer caches may retain previously served images. Full product details, editing synchronization, rich-content publication, cart and checkout remain planned.

Verified: ESLint, TypeScript, 78 tests in 11 files, architecture (106 reachable sources), production webpack build exit 0 on Next.js/eslint-config-next 16.4.6 with exact pnpm lockfile. Initial sandbox build could not resolve Google Fonts; the network-enabled build passed. Default Turbopack dev served the collection with HTTP 200 and stayed running until explicitly stopped, without the earlier auto-upgrade exit. npm configuration warnings are caused by using npm with the project's pnpm settings; use pnpm dev.

Live rollback-only SQL verified duplicate publication creates one visible row, hiding removes it from anonymous reads, unknown collection types and unauthenticated publication are rejected, anonymous private-product reads/publication and direct authenticated snapshot writes are denied, and all 16 types are mapped. No test publication retained. Homepage and four collection routes returned HTTP 200; CUA confirmed homepage card navigation and Arabic RTL/English collection rendering with language switch preserving collection ID. Full browser admin save/publish interaction and desktop-width visual regression were not performed. Existing Supabase leaked-password protection advisory is unchanged; no new schema security warnings.

## Responsive cards and live storefront discounts — 2026-11-18

Implemented reusable responsive server-rendered product cards, native plus disclosure, real discount badges and struck-through original prices. Current Ordinary offer now resolves publicly to 950 EGP from 1000 EGP; Shaan remains 230 EGP. SQL quote function respects active products/classification, date windows and highest product/brand/type offer. Existing offers were not modified. Marketing saves now use one upsert and refresh storefront paths; historical removal deactivates rather than deletes.

Final ESLint/typecheck, 78 unit tests/11 files, architecture (107 sources), and production webpack build passed. SQL rollback checks verified overlap, expiry/future/inactive/100-percent rules and hidden-product exclusion. Browser reviewed AR/EN at 320px, 390px and desktop, correct prices and information disclosure. Local final mobile Lighthouse: products 92/100/100/100, homepage 90/100/100/100 (performance/accessibility/best-practices/SEO); both CLS 0. Reports and limitations are documented in storefront-performance.md. These are local two-page measurements, not an all-project or deployed performance guarantee. Checkout/cart and real reviews remain unimplemented.

## Storefront outage recovery — 2026-11-25

Confirmed via management API that Golura was INACTIVE; restore request accepted. Public storefront, homepage content and public delivery reads now use a sessionless publishable-key client rather than staff cookies. Auth persistence/refresh are disabled only for public reads; admin permission checks are unchanged. Requests have a 10-second timeout and preserve caller cancellation. Optional homepage product sections show a bilingual unavailable message instead of throwing a page-level 500. No fabricated product or pricing fallback.

Verified: ESLint, TypeScript, 86 tests across 14 files, architecture (116 reachable sources), production webpack build. The initial build was blocked by filesystem permissions; the approved retry passed. New tests verify public authorization headers, no auth refresh, cancellation and unavailable-query errors. Health advisories returned no lints. Live restore and HTTP checks recorded below when complete.

Product editing/discovery work from November 18: shared add/edit form, primary/cover controls, sanitized public detail pages, linked product cards and dashboard-managed homepage sections. SQL rollback checks confirmed revision/retry behavior, stale-write rejection, publication synchronization and unchanged stock. Desktop/mobile detail and gallery were inspected; no complete checkout or cart is implemented. Previous Lighthouse scores predate these changes and were not re-measured.

Restore completed: project status ACTIVE_HEALTHY. Anonymous section query returned two active sections. Production HTTP GET /en returned 200 with product detail links and without the unavailable fallback. Verification server ran on port 3102; user development server settings were not changed.

## Guest shopping and navigation — 2026-11-25

Implemented localized product purchase controls, current-size selection, quantity selection and wishlist toggle. Low-stock meter uses actual on-hand minus reserved and appears only for 1–3 units; animation is limited to two pulses and respects reduced motion. Public available quantity is exposed only for published, active catalog variants; no purchase cost or customer data is added. Bulk shopping RPC bounds requests to 24 IDs and reuses the existing public projection; signed previews are requested in one batch. Add-to-cart validates current stock server-side without signing unused images.

Guest cart/wishlist store only IDs and quantities, validate browser storage, synchronize tab notifications and retain an in-memory fallback if storage is unavailable. They do not reserve inventory or authorize checkout pricing. Cart and wishlist pages re-read public data on load/focus/manual refresh, show unavailable products rather than silently deleting selections, and permit removal. The shared responsive navbar includes collections, bag count, wishlist count and sign-in; delivery moved to the footer. Existing-account email/password sign-in uses Supabase SSR and localized generic errors. Registration, account synchronization, recovery and checkout are not implemented.

Verified: 93 unit/component tests in 16 files, including corrupt storage, duplicate/fractional/excessive quantities, client-price stripping, urgency thresholds, sold-out controls and reduced-motion classes. Live anonymous queries returned two products, Ordinary available quantity 4 and discounted price 950. Rollback-only SQL tested quantity/availability for 0–4 units with no retained inventory changes. Security advisors reported only the existing disabled leaked-password protection warning. A Chrome integration test passed addition, rejection of excess stock including existing bag contents, persistence after reload, wishlist removal, Arabic RTL mobile layout without horizontal overflow, and sign-in/collections routes; no browser runtime errors. Screenshot: outputs/shopping-mobile.png. Existing-account successful sign-in was not exercised with a new customer account. No Lighthouse score is claimed for these additions.

Final checks after the lightweight browser-state validator and stock-check optimization: ESLint and TypeScript passed, all 93 tests passed, architecture check found 131 reachable sources, production webpack build passed, and the Chrome shopping integration test passed again against that final build. No dependencies added. Browser storage validation stays lightweight; Zod remains on the server for shopping actions.

## Quantity steppers and fly-to-bag feedback — 2026-11-25

Replaced quantity dropdowns in product details and cart with one shared accessible minus/output/plus component. Minimum one, maximum available stock or 99; existing over-stock cart quantities can still decrease. Removed the now-unused Select primitive. After server validation succeeds, the current gallery image animates to the navbar bag for 620ms, then the selection and badge update. Mobile uses the add-button origin when the image is offscreen. Reduced motion, missing images and unsupported animation skip the effect; cancellation cleans up the temporary decorative image. No new packages, image downloads, database changes or inventory mutations. Success stays screen-reader-only, preserving the current uncluttered purchase UI; actionable errors remain visible.

Verification: lint, typecheck, 93 tests, architecture (132 reachable sources) and production webpack build passed. The initial restricted build hit filesystem EPERM; approved build succeeded. Chrome integration verified the flying image exists while the bag count is unchanged, then disappears before the count updates; quantity increments/decrements, stock rejection, persistence, Arabic mobile layout and reduced-motion addition also passed. No Lighthouse rerun.
