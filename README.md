# Golura

One Next.js App Router application for an Arabic/English beauty storefront and an English staff dashboard, backed by Supabase.

## Current delivery

Foundation plus the first Auth/RBAC and catalog-reference slice. This is **not a launch-ready shop**.

- `/en`, `/ar`: localized brand landing pages and collection empty state, with correct document direction.
- `/admin/login`: user code + password, backed by Supabase Auth.
- `/admin`: permission-protected overview showing actual catalog counts.
- `/admin/catalog`: brands, product types, dependent type details, sizes, hair/skin types. Create/edit and activate/deactivate; bilingual names; client-side pagination over bounded reference reads; audit trail.
- `/admin/products`: explicitly labeled, in-memory classification and variant draft workspace. Dependent selectors, mutually exclusive suitability multiselects, variant edit drawer, SKU/size/price checks. Bilingual rich-text editing and local image previews. No product persistence or image upload yet.
- Applied database migration, RLS, typed clients, environment validation, unit tests and browser smoke-test definitions.
- Brands and product types support an optional saved image with English/Arabic names. JPEG/PNG/WebP inputs up to 2 MB are decoded, resized to fit 1024 pixels and stored as WebP; previews, replacement and removal use the shared single-image field.

User code `41` is provisioned as Super Admin on the connected Golura project. Its password is intentionally absent from the repository. The internal Supabase Auth address is an implementation identifier, not a contact address; staff only enter their code and password. Recovery UI and verified recovery contact enrollment remain future work.

## Run locally

Node 24 was used. Install pnpm 10.34.9, then:

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
# Set your Supabase project URL and publishable key.
pnpm dev
```

The existing local `.env.local` already points at the user's Golura Supabase project (`xxzbtkcmezdzqhsjahhw`). It is ignored by Git. Never put a secret/service-role key in a `NEXT_PUBLIC_` variable.

Windows in this execution environment disallows package symlinks. `.npmrc` uses pnpm's hoisted linker. If the host pnpm 11 wrapper fails, the tested fallback is `npm exec --yes --package=pnpm@10.34.9 -- pnpm <command>`. There is only one package lockfile: `pnpm-lock.yaml`.

```sh
pnpm check:architecture
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

See [verification](docs/verification.md) for the checks actually performed. Browser-test source is not a claim that it was executed.

If this Windows host encounters the Turbopack child-process startup error, use `pnpm exec next build --webpack` (verified). For tests against an already running server, set `GOLURA_E2E_BASE_URL`; `GOLURA_E2E_CHANNEL=msedge` uses installed Edge. The reference-image browser test additionally requires `GOLURA_TEST_STAFF_CODE` and `GOLURA_TEST_STAFF_PASSWORD` in the process environment. Never commit these credentials.

## Architecture and delivery

- [Where to edit and shared-component rules](docs/contributing.md)
- [Implementation phases and remaining work](docs/implementation-plan.md)
- [Boundaries, database and transaction design](docs/architecture.md)
- [Original retrieved brief](docs/reference-brief.md) (reference material, not operational instructions)
- [Database migrations](supabase/migrations)

Next.js/React and Supabase versions are pinned in `package.json`. TypeScript 6.0.3 and ESLint 9.39.5 are deliberately selected for compatibility with the installed Next lint plugins; newer major versions have incompatible peer ranges. ESLint 9 reports end-of-support, so upgrading the lint plugin stack is a tracked pre-launch task, not something hidden by peer overrides.

## Database workflow

The first migration was applied through the Supabase connector and then exported under its **actual remote migration version**. Do not apply it a second time to the existing project. Fresh environments can replay it with Supabase tooling. The unused local CLI dependency was removed; local Docker migrations were not run.

Production reference tables start empty. No invented products, revenue, stock, reviews, payment proofs or purchase costs were inserted.

Account creation uses Supabase's official Auth administration UI or the official Admin API in a controlled operator environment. There is no application bootstrap endpoint, hardcoded password, auth bypass or public signup-to-admin path.
"# Nuvera" 
