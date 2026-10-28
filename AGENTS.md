# Golura contributor guidance

- One Next.js project, pnpm with committed exact versions and lockfile.
- Read docs/implementation-plan.md before extending the scope. Never mark planned modules implemented.
- Keep admin English, storefront Arabic/English with proper document RTL/LTR.
- Server actions must validate input and check live permissions; RLS is required as defense in depth.
- Never store passwords or secret keys in tracked files. No auth bypass or development admin backdoor.
- Inventory/payment mutations must be atomic and idempotent. No browser-owned stock or pricing authority.
- Public catalog responses must never include purchase costs, private proofs or customer data.
- Preserve current work and active catalog data; deactivate historical references rather than deleting them.
- Run lint, typecheck, relevant tests and build; record actual verification and limitations.
- Use the installed Next.js documentation for version-specific APIs.
