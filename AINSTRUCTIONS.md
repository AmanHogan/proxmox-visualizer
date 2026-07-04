# AINSTRUCTIONS — Coding standards for the Proxmox dashboard

Any agent (or human) working in this repository **must** follow these rules. They are
enforced by ESLint and TypeScript; `npm run lint` and `npm run typecheck` must pass
before any change is considered done.

## Project at a glance

- **Purpose:** Ops dashboard that aggregates live status from 3 Proxmox nodes (pve1/pve2/pve3)
  and their VMs into one view. No database — everything is fetched live from the Proxmox
  REST API on each request/poll.
- **Framework:** Next.js (App Router) — check `node_modules/next/dist/docs/` before using
  framework APIs, conventions may differ from older Next.js.
- **Language:** TypeScript (strict).
- **UI:** React + Tailwind CSS only — no component libraries (no shadcn, no MUI, no Chakra).
- **Server access:** Route Handlers proxy the Proxmox (and optional k3s) API calls. Credentials
  (API tokens) live in server-only env vars and are never sent to the client.
- **No MongoDB, no auth, no persistent data.**

## Hard rules (enforced by ESLint)

1. **JSDoc required for every function or component longer than 20 lines.** Use:
   ```ts
   /**
    * <description>
    * @param <name> <description>
    * @returns <description>
    */
   ```
2. **`any` is banned everywhere.** Use precise types, generics, or `unknown` + narrowing.
   The rule `@typescript-eslint/no-explicit-any` is set to **error**.
3. **`@ts-ignore` / `@ts-expect-error` / `@ts-nocheck` are banned.** Fix the type instead.
   (`@typescript-eslint/ban-ts-comment` is **error**.)
4. **Every function must declare an explicit return type.**
   (`@typescript-eslint/explicit-function-return-type` is **error**.)
5. **No floating promises.** Every promise must be awaited, returned, or explicitly
   marked with `void`. (`@typescript-eslint/no-floating-promises` is **error**.)
6. **ESLint must pass.** Run `npm run lint` before finishing. Do not disable rules to make
   linting pass; fix the underlying code.

## Conventions

- Use the `@/*` import alias (maps to `src/*`).
- Keep Proxmox/k3s API calls in `src/lib/proxmox` and `src/lib/k3s`, exposed to the UI only
  via Route Handlers under `src/app/api/`. Never expose the API token to client code.
- Proxmox uses self-signed certs — TLS verification is disabled only for the dedicated
  `undici` Agent used to reach the Proxmox/k3s hosts, never process-wide.
- Server Components for data fetching, `'use client'` only when interactivity (e.g. polling
  refresh) is needed.
- A node/VM that fails to respond is "offline" — surface it in the UI, don't throw and take
  down the whole dashboard.

## Design rules

- No gradient hero sections, glowing cards, or neon accent colors.
- No icons on every button or label — text first, icons only where they add meaning.
- No purple/indigo/violet as a primary color.
- No animated stat counters or shimmer loading skeletons on every element.
- Simple, neutral palette — white/gray background, dark text, one muted accent color.
- Data-dense layout — this is an ops dashboard, not a marketing page.

## Commands

- `npm run dev` — start dev server.
- `npm run lint` — ESLint (must pass).
- `npm run typecheck` — `tsc --noEmit` (must pass).
- `npm run build` — production build.
