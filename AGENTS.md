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

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
