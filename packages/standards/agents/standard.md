## Fieldtrip toolkit standard

Stack: Next.js App Router, TypeScript strict, React 19, Drizzle + Neon, Clerk, Sentry, Vercel, Bun.
Shared code comes from `@fieldtripagency/*` (ui ships source via `transpilePackages`; core and next ship compiled JS). Never fork a toolkit
file into the app; change it in ft-toolkit.

### Before you build

- If "Product brief" under "This app" is empty, write the user's brief there first (problem,
  users, core flows), then build.
- Before any UI, "Look" under "This app" lists the token overrides this app makes and why, or
  "Fieldtrip default" (see "Look" in the `ft-ui` skill). If the heading is missing or empty, ask
  the user, then add it.
- Read the matching guide before the work, whatever tool you are: `.agents/skills/ft-ui/SKILL.md`
  (component catalog, UI rules) before any UI, `.agents/skills/ft-feature/SKILL.md` for a new
  feature, `.agents/skills/ft-toolkit/SKILL.md` for actions, routes, auth, env and rate limits.
- Read the version-matched Next.js docs in `node_modules/next/dist/docs/` before Next.js work.

### Two tiers

- **Required** (CI enforces): `@fieldtripagency/config` presets (extend them: biome, tsconfig, dependency-cruiser, vitest; `ft check`
  enforces it), the action/route error contract,
  `securityHeaders()`, Sentry presets, rate limiting on public entry points, this block.
- **Opt-in**: `@fieldtripagency/ui` blocks, extra layer rules.
- A deliberate departure is allowed when the app states it under **Deliberate deviations**
  in its own section of this file (what, why, owner). Undeclared drift is a bug.

### Layout

```
src/app/                    routes + composition; private pieces in _components/
src/features/<f>/actions/   "use server" mutations, one per file, via action()
src/features/<f>/queries/   server-only reads for Server Components
src/features/<f>/server/    domain commands and policies ("server-only", no "use server")
src/features/<f>/components/ hooks/ lib/ schemas.ts types.ts
src/entities/               leaf: domain types, zod schemas, constants
src/integrations/<vendor>/  external adapters
src/shared/{components,config,lib,hooks}/
src/db/schema/<table>.ts, src/db/migrations/
```

Layers (dependency-cruiser, `@fieldtripagency/config/dependency-cruiser`): features never import each
other; entities import nothing internal; db imports entities only; shared and integrations never
import features or app.

### Reads and writes

| Need | Use |
|---|---|
| Page data | Server Component calls `queries/*` |
| Mutation from own UI | `action()` from `@fieldtripagency/next/action`, returns `Result` |
| Client polling, infinite lists | `GET` via `route()`, React Query |
| Webhooks, presign, redirects, cron | `route()` |

Server actions are queued per client; never use them for reads.

### Errors

- Actions resolve to `{ ok: true, data } | { ok: false, error, code?, errorId? }`.
  Routes answer `{ error, code, errorId? }` with the status from `APP_ERROR_STATUS`.
- Throw `AppError(kind)` from `@fieldtripagency/core/errors`; never `new Error("Forbidden")`.
  Kinds: validation, auth, forbidden, not_found, conflict, rate_limited, db_transient,
  db_query, timeout, external_service, unknown.
- Unexpected errors are classified, reported once, and replaced with safe copy + `ERR_xxxx`.
- Log with `createLogger()`; ids only, never emails, names or payloads. No `console.log`.

### Auth

- New apps start without authentication; set it up per "Integrations" in the `ft-toolkit` skill.
- `authorize` is required on every `action()` and `route()`, and it is the app's own check
  (session, roles, ownership). `publicAccess` is an explicit choice and must be rate limited.
- Redirect targets go through `safeRedirectPath`. `APP_URL` comes from env, never `Host`.

### Security baseline

- `securityHeaders()` in `next.config.ts`; CSP report-only until a clean week, then enforce.
- `createRateLimiter()` (Upstash in prod) on every unauthenticated entry, presign and LLM call.
- Webhooks verify the sender's signature. Secrets only in Vercel env.
- `import "server-only"` in every module touching secrets or the DB.
- Env through `@t3-oss/env-nextjs` + `@fieldtripagency/core/env` fragments; no `process.env` elsewhere.

### Data

- UUID PKs, `timestamp({ withTimezone: true })`, snake_case, one table per file.
- Migrations are generated, reviewed, forward-only, expand then contract; they run after the
  build resolves. Never run migrations or destructive SQL against production unless the user
  says "apply migrations to prod".
- Deletes that own storage objects collect keys in the transaction and delete after commit.

### UI

Every app shares one foundation and is free to derive its own product on top of it. Each piece of
UI is in exactly one of three layers:

| Layer | What | Rule |
|---|---|---|
| Plumbing | buttons, inputs, forms, dialogs, menus, tables, toasts, tabs, the app shell, page frame, type scale, spacing | From `@fieldtripagency/ui` when it has the piece. Missing piece or variant: compose it in the app from `@fieldtripagency/ui` primitives and tokens, mark it `// toolkit-gap: <what is missing>` (`ft check` lists them). One another app could use gets a "Toolkit proposal" issue in Linear (FT Toolkit project) for the owner to review, and moves to ft-toolkit once approved. Never copy, fork or patch a toolkit file. |
| Look | colours, fonts, radius, shadows, density | Tokens only. `theme.css` is the Fieldtrip look every app shares; an app overrides a few tokens in `globals.css` (listed under "Look"). Never hex or one-off values in components. |
| Signature surfaces | what makes this product itself: a game board, a canvas, a hero, a custom card or player | Free, built in the app on the tokens and plumbing; mark the file `// signature-surface: <what>` so it may space itself. They still take the kit's type, radius and shadow roles, and stay in the app. |

- Pages follow the page patterns in the `ft-ui` skill (list, detail, form, overview). A page that
  needs a different layout is allowed; record it under **Deliberate deviations**.
- Spacing is never picked by hand: `Page`, `PageSection`, `Card` and `Item` pad themselves and
  `Stack`, `Inline` and `Grid` space their children by role (`xs` … `xl`). `ft check` fails on
  `p-*`, `m-*`, `gap-*` and `space-*` in app code; an app that has them already runs
  `ft check --baseline` once, which allows today's and fails new ones. Density is a Look choice:
  override `--gap-*`, `--card-padding`, `--item-padding-*` and `--page-padding` in
  `globals.css`. An app that is mostly signature surfaces (an album, a game) deletes
  `.ft-spacing-baseline`; the rule then only counts.
- The toolkit ships one design skill, `impeccable`, for critique, audits and polish; other taste
  skills are each developer's choice. Whatever any of them say, the rules here and in `ft-ui` win
  for plumbing and page layout: they improve a page with toolkit components and tokens, never by
  restyling them.
- Type scale: every text takes one of these roles and nothing sets a size or weight of its own
  (`ft check` fails on `text-[13px]`, `font-[510]`, `font-bold` and on Tailwind's in-between
  steps `text-lg` to `text-9xl`); with the colour, radius, shadow, motion and copy rules, an app
  moving onto `@fieldtripagency/ui` records today's hits with `ft check --baseline`
  (`.ft-ui-baseline`) and fails only new ones. Each role carries its line height, tracking and
  weight. Interface roles are fixed: body `text-sm` (14px) for inputs, menu items, detail values
  and person names; table cells `text-table` (14px), set by `Table`; column headers `text-sm`,
  set by `TableHead`; a list row's title `text-item`
  (15px); reading text `text-base` (16px); the paragraph under a hero `text-lead` (18px). The
  display roles, all SwissNow regular and carrying their face: `text-heading` (24px) a card,
  sheet or collapsible title, set by `CardTitle`, `SheetTitle` and `CollapsibleHeader`, and a
  section of a form or settings page; `text-title-sm` (28 to 34px) a section or dialog title, set
  by `PageSection` and `DialogTitle`, and the page title of forms and settings; `text-title` (36
  to 54px) the page title, set by `PageHeader`; a section is always one step below its page;
  `text-stat-sm`, `text-stat` and `text-display` the figures, set by `StatValue`. Body strong
  `text-sm font-medium`: a row's identifying cell, form labels, buttons, tabs. Caption `text-sm`
  in `text-subtle-foreground`. Tag `text-sm font-medium`. No overlines. Nothing smaller than 14px:
  `ft check` fails on `text-xs`, `text-2xs` and `text-3xs`. Secondary information is
  `text-muted-foreground`, meta `text-subtle-foreground`. Weights are regular, medium and
  semibold. Never override a kit title's size; truncate a display role with
  `overflow-x-clip text-ellipsis whitespace-nowrap`, not `truncate`. Diplomat is the app's
  wordmark only (`AppShellTitle`); never set a face on a role. To change the scale,
  change it in ft-toolkit.
- Control heights: anything that sits in a row with a control takes one of the
  `--spacing-control-*` heights, never a number of its own: `control-xs` 32px (in a table cell),
  `control-sm` 36px (compact rows, pagination, Tabs triggers, the topbar row), `control-md` 40px
  (menu rows; pills, avatars and arrows in a card footer), `control-default` 44px (buttons, icon
  buttons, fields, sidebar items, the Tabs track), `control-lg` 48px (a toast, a hero action). The
  topbar row is `control-sm`: nav pills, the account avatar, a count badge (`Badge size="lg"`) and
  any app pill or avatar beside them (`h-control-sm`, `size-control-sm`, a Clerk avatar too).
- Copy (the Fieldtrip voice, interface register): plain and specific, written for the person
  doing the thing. Lead with the outcome ("Request sent", not "Your request has been successfully
  submitted"). Say the specific thing ("Delete 3 requests?", not "Are you sure?"). Active voice,
  "you", contractions allowed. Sentence case everywhere, titles and buttons too. A button is a verb
  or verb phrase naming what happens ("Save", "Send request"), never "OK", "Submit" or "Yes". An
  error says what happened and what to do next, never blames the person. An empty state says what
  will appear and how to start. A title or empty state reads as a complete thought on its own.
  Never: em dashes, exclamation marks, jargon standing in for the specific thing ("leverage",
  "synergy", "solutions", "ecosystem", "seamless"), "It's not X, it's Y". `ft check` fails on em
  dashes, exclamation marks and that jargon in interface text; tests and a file marked
  `// not-interface-copy: <what>` (a model prompt) are skipped. Marketing copy uses the
  `fieldtrip-voice` skill, not this register.
- Radix via `radix-ui`; animation via `motion` only.

### Simplicity

- Reuse before writing: the `ft-ui` catalog, `@fieldtripagency/*`, the stdlib, then the platform. No speculative abstractions, config or "for later" scaffolding.
- Comments carry only what code cannot. A deliberate shortcut is marked `// shortcut: <ceiling>; <upgrade path>`.
- Claude Code reads `AGENTS.md` only when the app has no `CLAUDE.md`; if one exists it must contain an `@AGENTS.md` line (`ft check` fails otherwise).

### Before you finish

- Run the `deslop` skill on your diff and fix what it finds.
- For a change that adds a module, a feature or more than a few hundred lines, also review the
  diff with the `thermo-nuclear-code-quality-review` skill and fix its blockers. Use the
  `codebase-design` vocabulary (module, interface, depth, seam) when you restructure.
- `bun run lint`, `bun run typecheck`, `bun run lint:arch`, `bun run test` and `bun run ft:check`
  pass: lint errors are fixed, never silenced with an ignore comment.

### Tests and CI

- Vitest colocated `*.test.ts` for every `server/` command, policy and `lib/` function;
  `*.integration.test.ts` against a Neon branch; Playwright in `tests/e2e` against previews.
- CI: biome, tsc, dependency-cruiser, vitest, migration check, `ft check`, gitleaks.
- Release: production holds on the Vercel Deployment Check `release`, set by the toolkit `release-gate.yml` after re-verifying (and migrating) the deployed commit.

### Commits

Conventional commits, lowercase, present tense, title under 60 chars. No AI attribution.
Never commit, push or open a PR unless explicitly asked.
