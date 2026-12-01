# Product cards, discounts and performance

Verified 2026-11-18 against the local production webpack build, Next.js 16.4.6. Lighthouse 13.6.0 default simulated mobile settings, Chrome headless, no authenticated session. These are lab measurements on two public routes, not a guarantee for deployment or an audit of every admin page.

| Route | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| /ar/products | 92 | 100 | 100 | 100 | 2.8 s | 210 ms | 0 |
| /ar | 90 | 100 | 100 | 100 | 3.5 s | 90 ms | 0 |

Reports: `outputs/lighthouse-products-verified.report.html` and `outputs/lighthouse-home-verified.report.html`, with adjacent JSON results. Earlier runs are retained as diagnostic baselines; scores fluctuate with machine load, image-cache state and remote database latency. Initial products run scored 94/96/96/100, so do not claim a universal performance-score increase: the verified gains are removal of the accessibility/console failures, reduced unused translation hydration, and improved home-page result (initial performance 87). Deployment should be measured again with real network and user traffic.

## Implemented

- Reusable server-rendered ProductCard, one column below 360px, two on normal phones, three on tablets and four on desktop. Native details disclosure exposes brand/type information without a new client JavaScript component. The plus control is product information, not a cart action. Ratings and best-seller/new claims are omitted because those data sources do not exist.
- Current PostgreSQL-computed sale price and original price, with a real percentage badge. Product, brand and product-type rules use the highest active percentage, never stack, and respect start-inclusive/end-exclusive UTC instants. Currency arithmetic uses NUMERIC rounded to two decimals. No changes were made to the user's existing offer dates/percentage.
- Public pricing RPC only returns quotes for published products with active brands/types, at most 24 requested IDs. Private discount configuration, drafts, costs and customer data are not exposed. No browser-owned pricing authority.
- Discount management uses one upsert statement instead of split batches and obsolete schema fallbacks. All target columns are explicitly reset when changing target kind. Save/toggle actions validate input, check live permission and invalidate public listing routes. Removal deactivates historical offers.
- Pricing and batched cover signing run concurrently after the paginated listing query. Cards use responsive image sizes, fixed aspect ratios, first-row preloads and below-fold lazy loading. Header/footer logos have explicit display dimensions and sizes. Active hero images load eagerly. No new runtime package was added.
- Removed unused NextIntlClientProvider from the storefront root: all storefront translations currently happen on the server or arrive as explicit localized props. Future client components needing next-intl hooks must add a narrowly scoped provider.
- Improved old-price and collection-description contrast; generated favicon from the existing brand icon to eliminate the 404. Existing animations respect reduced motion.

## Validation and limitations

ESLint, TypeScript, 78 unit tests/11 files, architecture reachability (107 source files), production build passed. Live rollback-only SQL checks covered highest-overlap selection, brand/type matching, 100% discount, expiry boundary, future/inactive offers and hidden-product exclusion. Anonymous quote confirmed Ordinary 1000 → 950 EGP (5%) and Shaan 230 EGP unchanged. No temporary offers/publication changes were retained.

Browser verified cards at 320px, 390px and desktop width, Arabic RTL/English, correct prices and working disclosure. Final Lighthouse runs loaded the actual production pages after removing the provider. Admin save interactions were not browser-tested in this pass. Existing Supabase leaked-password protection advisory remains; no new schema security advisories.

The catalog still has no checkout/cart or full product-detail workflow. Checkout must recompute authoritative prices at order creation and store snapshots; do not trust the display quote. Long-open browser tabs do not automatically refresh at an offer boundary; navigation/reload obtains a fresh quote. Signed covers and image optimizer caches can retain already served media until expiry. Remaining performance work includes production-region latency, hero carousel LCP under autoplay, and real-user measurement after deployment; do not suppress autoplay or accessibility behavior merely to game an audit score.
