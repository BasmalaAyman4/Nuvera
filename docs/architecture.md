# Architecture and business boundaries

## Single modular application

`src/app` holds thin routes and separate root layouts. `src/features` owns schemas, actions, queries and domain rules. `src/components/ui` contains owned shadcn-style primitives; `forms`, `shared` and `layouts` compose them. `src/lib/supabase` owns environment-validated typed clients; generated schema lives in `src/types/database.ts`. `src/i18n` holds locale messages and request configuration.

Dependencies flow routes → features → shared infrastructure. UI must not reimplement pricing, permissions or inventory calculations. A feature may export a service to another feature, but should not import another feature's route or page component. Unimplemented modules are documented here, not represented by empty scaffolding or fake endpoints.

Multiple root layouts give `/ar` a real `html lang=ar dir=rtl`, while `/admin` always stays English LTR. Crossing those roots is a deliberate full document navigation. Server Components handle reads; small client islands handle forms, selects and drawers. No global client query cache is needed yet.

## Authorization

Supabase Auth owns password hashing and sessions. Staff type a numeric code; the server derives an internal Auth identifier. The identifier is not a real recovery email. The only session trust source is verified Supabase user identity. `staff_accounts.is_active` and live database roles are checked for every privileged operation. Proxy refreshes cookies; it is **not** the authorization boundary.

`has_permission` is SECURITY INVOKER and consults RLS-visible own role assignments and active staff row. Role/permission definitions are readable by authenticated users but not editable by them. No client can promote itself. Audit trigger uses a narrowly scoped, non-exposed private SECURITY DEFINER function with an authenticated-actor check and fixed empty search_path. It writes only actor/action/table/entity/time, not passwords or payment proof data.

RLS is enabled on every created public table. Explicit grants are separate from RLS. No service-role key is used by the running app. Public active reference reads contain only classification metadata.

## Migrations and future normalized model

Reference images use the public `catalog-reference-images` Storage bucket, intended only for public brand/type artwork. The database stores a constrained object path, never a browser-submitted URL. Live staff permissions gate uploads and reference mutations; files are decoded with a 16-megapixel limit, resized and re-encoded without source metadata. Each replacement gets a new path to avoid stale cached images. A failed database save attempts to remove only its new unattached upload. Replaced/removed historical files are retained; periodic orphan reconciliation remains planned, including failures caused by an interrupted request. Proofs and customer uploads must use separate private storage.

Foundation migration: roles, permissions, role_permissions, user_roles, staff_accounts, audit_logs, brands, product_types, product_type_details, sizes, hair_types, skin_types.

Next catalog migration: products → brand + type_detail (derive type through detail); product_variants → product + size; variant-specific product_images; exclusive product suitability and normalized hair/skin joins. Enforce case-insensitive SKU uniqueness, product/size uniqueness, nonnegative prices and one primary image per variant. Use transactional services or deferred constraints for cross-table suitability consistency.

Inventory migration: vendors, warehouses, purchases, purchase_items, inventory_balances, stock_movements. Separate cost-bearing data from public catalog tables. CHECK on_hand >= reserved >= 0; unique warehouse/variant balance and posting idempotency key.

Commerce migration: profiles, customer_addresses, orders, order_items, order_status_history, order_cancellation_requests, payments, payment_proofs, stock_reservations. Private guest access tokens are hashed. Unique payment transaction references and idempotency records. Explicit constrained transition functions, no direct customer status updates.

Marketing migration: discounts, typed discount targets with valid FKs, shipping offers/rates, banners, content_pages, public settings and private operational settings. Avoid a polymorphic unvalidated target_id without enforceable target integrity.

## Transaction contracts (planned, not running code)

1. **Receive purchase:** authorize purchases.receive; lock invoice; validate draft state and line items; lock inventory rows in stable variant-ID order; append movements; update exact weighted average `(old_qty*old_cost + received_qty*unit_cost)/(old_qty+received_qty)`; mark posted and audit, all in one transaction.
2. **Place order:** validate identity/idempotency, read authoritative prices/discounts/delivery fees; lock balances; require available quantity; write order snapshots + payment intent + initial reservation and increment reserved atomically. Retry identical request returns the original order.
3. **Proof submission:** validate private object ownership and freshness; lock order and reservations; require eligible, unexpired initial reservation; transition to pending verification with review deadline. Expiry job uses the same locks. Review expiry alerts rather than frees stock.
4. **Verify payment:** require payments.verify; validate actual received amount, reference and reviewed proof; lock payment/order; reject duplicate reference; record audit; confirm payment/order/reservation exactly once.
5. **Fulfill/cancel:** validate transition and actor, lock rows, append movements and update balances atomically. Capture cost basis at stock issue. Cancel after processing requires a separate staff workflow.
6. **Jobs:** authenticated scheduler, batch row locks with SKIP LOCKED, idempotent job keys/retries, no blind deletion of potentially paid orders. Proof cleanup marks success only after Storage deletion succeeds.

## References consulted

- https://nextjs.org/docs/app/getting-started/installation and the installed Next.js documentation.
- https://next-intl.dev/docs/routing/setup
- https://supabase.com/docs/guides/auth/server-side/creating-a-client
- https://supabase.com/docs/guides/auth/password-security
- https://supabase.com/changelog

Foundation optimizations are structural (server rendering, bounded reference reads, indexed parent/role joins, no public cost fields), not benchmark claims.
