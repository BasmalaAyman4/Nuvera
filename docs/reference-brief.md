جهزت لك كمان محادثة تنفيذ في **Work / Codex** علشان يبدأ إنشاء المشروع فعليًا.

وده الـ**Master Prompt الكامل** اللي تقدري تنسخيه لكوديكس، ويكون المرجع الأساسي أثناء التنفيذ.

:::writing{variant="standard" id="59317"}
# GOLURA — Complete Full-Stack E-Commerce Implementation Brief

You are a senior full-stack engineer and software architect. Build **Golura**, a production-oriented, bilingual beauty, skincare, haircare, and cosmetics e-commerce platform with a secure admin dashboard.

**Start implementation now, beginning with project setup and foundation.** Do not try to finish the entire platform in one pass. Follow the phases below, implement and test each phase, and maintain a clear record of completed work.

## 1. Application Architecture

Create **one Next.js application** containing:

- Public storefront at `/en` and `/ar`.
- English admin dashboard at `/admin`.
- Shared Supabase backend.
- Feature-based modular architecture.
- Reusable design-system components.
- Secure server-side business operations.

Use Next.js App Router and TypeScript strict mode.

The admin and storefront should have separate layouts and feature components, but share types, validation, services where appropriate, and foundational UI primitives.

## 2. Required Technology Stack

Use the latest mutually compatible stable releases available during implementation:

**Core**
- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Radix UI primitives
- lucide-react

**Forms and validation**
- react-hook-form
- zod
- @hookform/resolvers

**Data and state**
- @supabase/supabase-js
- @supabase/ssr
- zustand
- @tanstack/react-query, only where client-side server-state synchronization is needed
- @tanstack/react-table

**Localization and UI**
- next-intl
- motion / Framer Motion
- sonner for notifications
- date-fns
- clsx
- tailwind-merge
- class-variance-authority

**Testing and quality**
- ESLint
- Prettier
- Vitest
- React Testing Library
- Playwright

Use `pnpm` as the package manager unless the existing repository already has a different established package manager.

Do not install unnecessary libraries. Use the components and dependencies provided by shadcn/ui rather than installing duplicate alternatives.

## 3. Brand Identity

Brand: **golura**

Tagline: **YOUR DAILY GLOW**

Color palette:
- Sage green: `#5B6F57`
- Blush pink: `#F6D7D9`
- Peach: `#FFC9A7`
- Cream: `#FFF8EF`
- Gold: `#D4AF37`

The visual identity should be modern, premium, feminine, minimal, and elegant.

Use:
- Refined serif headings.
- Clean, readable body typography.
- Organic wavy section transitions.
- Soft curved image boundaries.
- Tasteful scroll animations.
- A dynamic hero/banner carousel.
- Warm sunlight and spacious layouts.
- Very subtle botanical decoration.

Avoid excessive flowers, clutter, fabricated testimonials, fake star ratings, and invented before/after results.

Golura is a multi-brand retailer, not a cosmetics manufacturer.

The storefront must be responsive and support Arabic RTL and English LTR.

The admin interface is English, but its forms must support entering Arabic and English content.

## 4. Feature-Based Folder Structure

Use a structure similar to:

```text
src/
├── app/
│   ├── [locale]/
│   │   └── (store)/
│   │       ├── page.tsx
│   │       ├── products/
│   │       ├── cart/
│   │       ├── checkout/
│   │       ├── wishlist/
│   │       ├── account/
│   │       └── orders/
│   ├── admin/
│   │   ├── login/
│   │   └── (dashboard)/
│   │       ├── page.tsx
│   │       ├── products/
│   │       ├── product-types/
│   │       ├── product-type-details/
│   │       ├── sizes/
│   │       ├── brands/
│   │       ├── hair-types/
│   │       ├── skin-types/
│   │       ├── vendors/
│   │       ├── purchases/
│   │       ├── inventory/
│   │       ├── orders/
│   │       ├── discounts/
│   │       ├── shipping-offers/
│   │       ├── banners/
│   │       ├── reports/
│   │       ├── users/
│   │       └── settings/
│   └── api/
│
├── features/
│   ├── catalog/
│   ├── inventory/
│   ├── purchases/
│   ├── orders/
│   ├── payments/
│   ├── checkout/
│   ├── customers/
│   ├── marketing/
│   ├── content/
│   ├── auth/
│   └── access-control/
│
├── components/
│   ├── ui/
│   ├── shared/
│   ├── forms/
│   └── layouts/
│
├── lib/
│   ├── supabase/
│   ├── auth/
│   ├── validations/
│   ├── constants/
│   └── utils/
│
├── hooks/
├── stores/
├── i18n/
├── types/
└── styles/

supabase/
├── migrations/
├── functions/
└── seed.sql
```

Each feature may contain its own `components`, `schemas`, `queries`, `mutations`, `services`, and `types` as needed.

Keep route files thin and business logic centralized.

## 5. Shared Component System

Create reusable, accessible components for:

- Button
- Input
- Label
- Textarea
- Select
- SearchableSelect
- MultiSelect
- Checkbox
- RadioGroup
- Switch
- DatePicker
- DateRangePicker
- FormField
- Drawer
- Dialog
- ConfirmationDialog
- DataTable
- Pagination
- SearchInput
- FilterBar
- ImageUploader
- ImagePreview
- StatusBadge
- EmptyState
- LoadingSkeleton
- ErrorState
- PageHeader
- Breadcrumbs
- AdminSidebar
- AdminHeader

Reuse shared primitives without forcing unrelated features into oversized generic components.

Use a consistent spacing, typography, color, and responsive design system.

## 6. Catalog Management

Implement admin CRUD pages for:

### Brands
- English name.
- Arabic name.
- Image/logo.
- Active/inactive status.

### Product Types
- English name.
- Arabic name.
- Image.
- Active/inactive toggle.

Example: Body Cleansing.

### Product Type Details
- English name.
- Arabic name.
- Parent Product Type dropdown.
- Optional image.
- Active/inactive toggle.

Examples:
- Body Cleansing → Shower Cream
- Body Cleansing → Body Soap

### Sizes
- English label.
- Arabic label.
- Numeric size value.
- Unit (ml, g, etc.).
- Active/inactive toggle.

### Hair Types and Skin Types
Each has:
- English name.
- Arabic name.
- Active/inactive toggle.

These reference-data pages must populate the Product form dropdowns.

## 7. Product Create/Edit Form

Organize the form into sections or tabs:

1. Basic Information
2. Description and Details
3. Classification
4. Variants and Images
5. SEO and Visibility

**Basic fields**
- Product name in English and Arabic.
- Description in English and Arabic.
- Ingredients in English and Arabic.
- How to Use in English and Arabic.
- Brand.
- Product Type.
- Product Type Details.

### Dependent Dropdown Behavior

Brand:
- Required searchable single-select.
- Populate from admin-managed active Brands.

Product Type:
- Required searchable single-select.
- Populate from admin-managed active Product Types.

Product Type Details:
- Required searchable single-select.
- Initially disabled.
- Enable only after selecting a Product Type.
- Show only details belonging to the selected Product Type.
- Reset the selected detail when the parent type changes.
- Enforce parent-child validity on the server.

### Product Suitability

Provide exactly three options:

- None
- Hair Type
- Skin Type

If None:
- Hide both selectors.
- Clear all existing suitability selections.

If Hair Type:
- Show a searchable multi-select of active Hair Types.
- Allow multiple selections.

If Skin Type:
- Show a searchable multi-select of active Skin Types.
- Allow multiple selections.

Changing the suitability option must clear incompatible selections.

Validate the selections on the server and maintain database integrity.

Existing inactive references should remain visible when editing historical records, but should not be newly assignable.

## 8. Product Variants

Use a **DataTable with one row per variant**.

Columns:
- Size
- SKU
- Selling Price
- Available Stock
- Images
- Active Status
- Actions

Provide an **Add Variant** button opening a reusable Drawer.

Drawer fields:
- Size dropdown populated from Sizes.
- Unique SKU.
- Selling Price in EGP.
- Optional Compare-at Price.
- Multiple variant-specific images.
- Image previews.
- Image ordering.
- Primary image selection.
- Active/inactive toggle.

Each size can have different images, selling prices, and inventory.

Stock must be read-only in Product Management.

Prevent duplicate variant combinations.

Support adding draft variants before the product is initially saved, and persist product/variant data consistently.

Never destructively delete variants already referenced by purchases or orders.

## 9. Vendors and Purchases

### Vendors
- Name.
- Phone.
- Address.
- Notes.
- Active/inactive status.

### Purchases
Create a purchase form containing:
- Purchase date.
- Vendor searchable dropdown.
- Invoice number.
- Warehouse.
- Dynamic purchase item rows.

Each row:
- Product/variant selection.
- Quantity.
- Unit Purchase Cost.
- Calculated Line Total.

Calculate invoice totals automatically.

Support Draft and Received/Posted states.

Only receiving a purchase should increase stock.

The business owns purchased inventory and resells it at a higher or lower selling price depending on pricing decisions.

**Purchase Cost and Selling Price are separate.**

Keep purchase cost history per purchase item.

Use a documented weighted-average-cost model for inventory valuation.

## 10. Inventory

Start with one warehouse but make the database extensible for multiple warehouses.

Track:
- On-hand stock.
- Reserved stock.
- Available stock.
- Average unit cost.
- Stock movement history.
- Manual adjustments with permissions and audit logs.

Available Stock = On-hand Stock - Reserved Stock.

All inventory changes must be atomic, concurrency-safe, and idempotent.

Do not allow overselling or negative stock.

## 11. Customer Accounts and Guest Checkout

Support both registered and guest customers.

Registered customers:
- Sign up and log in.
- Manage profile.
- Save addresses.
- View orders.
- Track orders.
- Cancel eligible orders.
- Manage wishlist.

Guest customers:
- Checkout without an account.
- Enter contact and delivery information.
- Receive an order reference.
- Track orders through a secure link or verified identity mechanism.

Never expose guest order details through a predictable order number alone.

Support cart persistence and safe guest-to-account cart merging.

## 12. Orders and Status Management

Admin Orders page:
- Searchable, paginated table.
- Filters by status, payment method, and date.
- Order details.
- Customer information.
- Delivery address.
- Items and quantities.
- Prices and discounts.
- Payment information.
- Status history.
- Authorized status updates.

Fulfillment states:
- Pending
- Confirmed
- Processing
- Packed
- Shipped
- Delivered
- Cancelled
- Rejected
- Expired

Payment status must be independent from fulfillment status.

Customers may cancel orders themselves **before processing/packing begins**.

After that point, cancellation requires an admin-controlled process.

Store immutable order snapshots of product names, SKUs, quantities, prices, discounts, and cost basis.

## 13. Stock Reservation Rules

Reserve stock when an order is created.

Initial reservation duration: **24 hours** for unconfirmed orders.

If the order is confirmed:
- Convert the reservation into a confirmed reservation.

If the order expires or is cancelled before confirmation:
- Release the reservation safely.

### COD

Keep the reservation during the initial confirmation window.

On confirmation, maintain the confirmed reservation until fulfillment or cancellation.

### InstaPay

If the customer uploads payment proof within the initial 24-hour reservation period:

1. Move the order/payment into Pending Verification.
2. Continue reserving its stock.
3. Start a separate configurable administrative review deadline.
4. Notify authorized admins.
5. On successful verification, confirm the payment and order.
6. On review deadline expiry, escalate and notify admins rather than automatically releasing inventory.
7. Do not automatically cancel a potentially paid order.
8. On rejected proof, allow an explicit correction or cancellation process.

Use scheduled jobs for expiration and escalation.

Prevent duplicate reservations, duplicate inventory deductions, and unsafe concurrent transitions.

## 14. Payment Methods

Initially support:

- Cash on Delivery.
- InstaPay manual transfer.

### InstaPay Checkout

Display:
- Recipient/account name.
- InstaPay identifier or phone.
- Payment instructions.
- Amount to transfer.

Allow the customer to upload a screenshot.

Save the screenshot in **private Supabase Storage**.

Admin Payment Verification:
- View proof with appropriate permission.
- Check actual transfer receipt.
- Approve or reject.
- Record amount, transaction reference, reviewer, timestamp, and audit trail.

A screenshot alone must not automatically mark a payment as successful.

### Payment Proof Retention

Store a configurable retention period in Store Settings.

After completed verification and the applicable retention period:
- Delete the proof file using a scheduled job.
- Preserve payment metadata and audit logs.
- Handle deletion failures and retries.
- Respect applicable operational and legal retention requirements.

Keep the architecture extensible for future payment gateway integration.

## 15. Discounts

Admin Discount page fields:
- Name.
- Start Date.
- End Date.
- Discount Percentage.
- Target Type: Products or Brand.
- Target selection.
- Active/inactive status.

For Products:
- Allow selecting multiple products.

For Brand:
- Apply to eligible products under the selected brand.

Use server-side discount calculation.

Default non-stacking rule:
- If multiple product discounts apply, use the highest eligible discount.
- Do not combine multiple product discounts.

Persist discount snapshots in orders.

## 16. Shipping Offers

Fields:
- Start Date.
- End Date.
- Minimum Order Value.
- Shipping Discount Value.
- Active/inactive status.

Calculate eligibility server-side using the eligible product subtotal after product discounts.

Never produce a negative shipping fee.

Keep standard delivery fees configurable by delivery zone, governorate, or another documented shipping-rate model.

## 17. Banners

Create a banner management page supporting:
- English and Arabic title.
- English and Arabic subtitle.
- English and Arabic button text.
- Desktop image.
- Mobile image.
- CTA action type.
- Validated destination URL or internal route.
- Display order.
- Start/end dates.
- Active/inactive toggle.

The homepage should use these database-managed banners.

Do not hardcode marketing banners in production.

## 18. Content and Settings

Admin pages:
- Terms and Conditions.
- Privacy Policy.
- Shipping Policy.
- Returns and Refunds Policy.
- Store Settings.

Support bilingual content.

Store Settings include:
- Store contact information.
- InstaPay payment information.
- Payment-proof retention days.
- Payment review deadline.
- Shipping configuration.
- Other validated business settings.

Do not store secret credentials in publicly readable settings.

## 19. Users, Roles and Permissions

Use Supabase Auth and database-backed RBAC.

Admin modules:
- Manage Users.
- Manage Roles.
- Assign Permissions.

Suggested roles:
- Super Admin.
- Catalog Manager.
- Inventory Manager.
- Order Manager.
- Marketing Manager.

Suggested permissions:
- products.view
- products.create
- products.update
- products.delete
- purchases.view
- purchases.create
- purchases.receive
- inventory.view
- inventory.adjust
- orders.view
- orders.update_status
- payments.view_proof
- payments.verify
- discounts.manage
- banners.manage
- reports.view
- users.manage
- settings.manage

Use database-backed permission enforcement and Supabase RLS.

Do not rely on hiding menu items as a security boundary.

Protect privileged mutations on the server.

Maintain audit logs for sensitive actions.

## 20. Reports

Admin Dashboard should include:
- Total sales.
- Total orders.
- Pending orders.
- Pending payment verification.
- Low-stock products.
- Sales by period.
- Purchases by vendor.
- Inventory report.
- Gross profit report.

Calculate gross profit using the historical cost basis of goods sold.

Do not call gross profit net profit.

Keep the architecture ready for future expense tracking.

## 21. Database Design

Create normalized PostgreSQL migrations for:

**Catalog**
- brands
- product_types
- product_type_details
- sizes
- hair_types
- skin_types
- products
- product_variants
- product_images
- product_hair_types
- product_skin_types

**Purchases and Inventory**
- vendors
- warehouses
- purchases
- purchase_items
- inventory_balances
- stock_movements
- stock_reservations

**Customers and Orders**
- profiles
- customer_addresses
- orders
- order_items
- order_status_history
- order_cancellation_requests
- payments
- payment_proofs

**Marketing and Content**
- discounts
- discount_targets
- shipping_offers
- banners
- content_pages
- store_settings

**Administration**
- roles
- permissions
- user_roles
- role_permissions
- audit_logs

Use UUID primary keys where appropriate, foreign keys, unique constraints, check constraints, indexes, timestamps, and explicit deletion policies.

Use proper PostgreSQL transactions or database functions for multi-table business operations.

Implement suitability consistency and product-type-detail parent validation at the database/service layer.

Generate typed Supabase database definitions.

## 22. Performance and Security

Required:
- Server Components where suitable.
- Minimal client-side JavaScript.
- Server-side pagination/filtering/sorting.
- Optimized images.
- Responsive design.
- Accessible interactions.
- Appropriate caching and invalidation.
- Indexed queries.
- Zod validation.
- Protected admin routes.
- Secure authorization.
- RLS policies.
- Private payment proof storage.
- Safe file upload validation.
- Rate limiting.
- CSRF-aware mutation design.
- Secure cookie/session handling.
- No secrets exposed to the browser.
- No purchase cost exposure in public storefront APIs.
- No duplicated pricing or inventory logic.
- Structured error handling.
- Safe logging without sensitive payment details.
- Environment variable validation.

## 23. Implementation Phases

### Phase 1 — Foundation
Initialize the project, install dependencies, configure Tailwind, shadcn/ui, localization, Supabase clients, theme, layouts, shared UI, linting, formatting, and tests.

### Phase 2 — Database, Auth and RBAC
Implement migrations, relationships, database types, Supabase Auth, roles, permissions, RLS, admin protection, and audit foundations.

### Phase 3 — Catalog Admin
Implement Brands, Types, Type Details, Sizes, Hair/Skin Types, Products, dependent dropdowns, variants, images, activation toggles, and validations.

### Phase 4 — Purchases and Inventory
Implement Vendors, purchase invoices, stock receiving, stock movements, cost tracking, stock adjustments, and inventory views.

### Phase 5 — Storefront
Implement bilingual homepage, categories, product listings, product details, search, filters, cart, wishlist, responsive navigation, and animations.

### Phase 6 — Checkout, Orders and Payments
Implement registered/guest checkout, COD, InstaPay, proof uploads, 24-hour stock reservation, extended verification, order tracking, cancellations, admin order management, and scheduled jobs.

### Phase 7 — Marketing and Content
Implement discounts, shipping offers, banners, policy pages, and store settings.

### Phase 8 — Reports and Production Readiness
Implement reports, critical tests, security review, performance optimization, and deployment readiness.

## 24. Rules for Every Phase

Before implementation:
- Inspect existing files.
- Explain the exact scope.
- Identify dependencies and risks.

During implementation:
- Keep code feature-based and reusable.
- Add migrations when required.
- Avoid duplicate business logic.
- Use meaningful names and strict typing.
- Add appropriate tests.

After implementation:
- Run lint.
- Run TypeScript checks.
- Run tests.
- Run the productio
