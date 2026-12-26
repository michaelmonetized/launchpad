# Launchpad — Agent Workflow Guide

## Fast Edit-Verify Loop

Use the native Rust/Go checks during iteration instead of running `next build` on every edit:

| Task | Command | Notes |
| --- | --- | --- |
| Fast lint + typecheck (default) | `bun run check` | Runs `oxlint` + `tsgo --noEmit` (~0.7s CPU vs ~38s CPU for `next build`) |
| Lint only | `bun run lint` | `oxlint` (158 rules: TypeScript, React, Next.js, jsx-a11y, import) |
| Typecheck only | `bun run typecheck` | `tsgo --noEmit` (TypeScript 7 native preview) |
| Full ESLint parity | `bun run lint:eslint` | Cached ESLint 9 (`FlatCompat`) scoped to `app components lib providers` |
| Standard `tsc` parity | `bun run typecheck:tsc` | TypeScript 5 `tsc --noEmit` (cache in `.next/cache/tsconfig.tsbuildinfo`) |
| Fast local build check | `bun run build:turbo` | `next build --turbopack` (~4.6x faster compile than webpack) |
| Production build | `bun run build` | Webpack production build (leaner First Load JS for Vercel) |

## Avoid Wasted Tool Calls

- **Do not run `rm -rf .next` between iterations** unless intentionally benchmarking a cold build — `.next/cache` preserves incremental caches for webpack, TypeScript, and ESLint.
- **Do not run `bun run lint` after `bun run build`** expecting them to duplicate work; `next.config.ts` sets `eslint.ignoreDuringBuilds: true` so `bun run check` / `bun run lint` owns linting in ~0.2s.
- **Local builds without `.env.local`**: `providers/clerk.tsx` requires `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` during static prerendering. For local smoke builds when `.env.local` is absent, pass a valid-format Clerk test publishable key (e.g. `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=<clerk-test-key> bun run build:turbo`).
- **Inspecting package versions**: Read `bun.lock` directly (text format) instead of spawning `bun pm ls` or `npm view`.
- **Do not edit auth (`providers/clerk.tsx`, `middleware.ts`), billing, migrations, or destructive data flows** without explicit approval.
