# Where to make changes

## Structure

```text
src/
  app/                     Routes and server page composition
  assets/                  The actual Golura logos
  components/
    ui/                    Button, Input, Checkbox, Modal, Drawer, StatusBadge
    forms/                 Labeled fields, selectors, choices, rich editor, image picker
    shared/                DataTable, PageHeader, sanitized RichText
    layouts/               Store/admin shells and navigation
  features/
    access-control/        Live permissions and authorization
    auth/                  User-code identity, login/logout and login form
    catalog/
      components/          Reference manager and product list coordinator
        products/          Product form, classification, content, variants, details
      actions.ts           Authorized reference mutations
      queries.ts           Catalog reads
      schema.ts            Shared classification/variant validation
      draft.ts             Product draft creation and final validation
      product-types.ts     Product data contracts
      reference.ts         Reference module definitions
  i18n/                    AR/EN messages and locale configuration
  lib/                     Fonts, class utilities, typed server Supabase client
  types/                   Generated database types and shared media types
scripts/                   Maintenance checks
supabase/migrations/       Versioned database changes
tests/e2e/                 Browser regression test definitions
docs/                     Architecture, implementation phases and verification
```

## Common edits

- Change global colors or spacing tokens: `src/app/globals.css`.
- Change buttons or input appearance everywhere: `components/ui/button.tsx` or `input.tsx`.
- Change popup behavior once: `components/ui/dialog-frame.tsx`; Modal and Drawer share focus management, close behavior, overlay and header.
- Change a label/help/error pattern: `components/forms/form-field.tsx`.
- Change the single-image upload/preview control: `components/forms/single-image-field.tsx`. Brands and product types share it; validation and WebP optimization live in `features/catalog/prepare-reference-image.ts`, while permission checks and persistence remain in the server action.
- Add a product field: update the feature's data type and validation first, then its focused form section.
- Change variant business rules: `features/catalog/schema.ts`, then its tests. Do not duplicate those rules inside another form.
- Add a new reference page: extend reference definitions and database constraints/policies, then reuse ReferenceManager. The dynamic catalog route renders the chosen module.
- Add another business feature only when implementing it: create its own feature folder and thin route. Do not pre-create empty module folders.
- Change Arabic/English storefront copy: `i18n/messages/ar.json` and `en.json`.

## Reuse boundaries

Every feature UI composes the shared controls. Plain headings, sections and paragraphs remain normal HTML; domain services and schemas do not import UI. Shared UI/form/table modules must not import business features. Pass values and callbacks into them. Layout shells are the composition boundary that may connect authentication/navigation.

ESLint rejects raw button/input/select/textarea/table controls inside routes and features. The shared component layer owns those native elements. `pnpm check:architecture` traverses imports from route, proxy and i18n entrypoints and flags unreachable TypeScript source. Dynamic entrypoints must be explicitly accounted for when introduced; the checker is not a full unused-export detector.

Keep database work server-only. Client draft state is explicitly temporary, never evidence of a successful database write. ImagePicker creates bounded local image previews; uploading/persistence remains a separate future service. Rich content is sanitized before editor insertion and preview rendering; a future persistence API must additionally sanitize/validate on the server.

## Checks

Run `pnpm check:architecture`, `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`. Run browser checks for changed workflows. Keep tests, migrations, logos and setup files: they are project inputs, not clutter. `node_modules` and `.next` are generated runtime/build folders and remain ignored by Git.

Removed in this cleanup: the superseded ProductDraft screen, unused browser Supabase client, empty seed file, unused React Hook Form/resolver and React Testing Library packages, and the unused locally installed Supabase CLI. The existing migration history and original brief are retained because they document actual schema and scope.

## Styling and typography

Use Tailwind utilities in components and the existing shared UI primitives. Keep global tokens, base accessibility rules, and reusable animation tokens in the single Tailwind entry `src/app/globals.css`. Do not add page-specific CSS files or inline styles for fixed values. RichTextEditor accepts contentClassName for Tailwind sizing. English uses Plus Jakarta Sans; Arabic uses Cairo through next/font with separate loader variables to avoid circular CSS references. Fonts are served by Next; Arabic is not preloaded on every English/admin route.
