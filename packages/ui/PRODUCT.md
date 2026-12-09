# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Builders**: Fieldtrip developers and their coding agents, building internal apps from the `ft-ui` skill (`packages/standards/skills/ft-ui`). They compose screens from the catalog; they do not design components.
- **App users**: two audiences use the apps built on the kit.
  - Fieldtrip / inBeat staff running daily operations (Impact & Recognition, Pool's back office). Trained, repeat users who work in the apps for long stretches.
  - External creators who use some screens (Pool). Occasional users with no training, often arriving from a link.

## Product Purpose

`@fieldtripagency/ui` is the one set of tokens and components every Fieldtrip app is built from, and the one look they share. It exists so that apps share the same patterns (shell, page frame, tables, forms, dialogs, states) and the same surface language instead of each app reinventing them. Success: a new app that imports `theme.css` and composes the catalog looks finished, bold and clean out of the box, and an existing app moving onto the kit ends up looking like part of the same family, with its own pages and signature surfaces intact.

## Positioning

The kit is enforced, not suggested. It ships as source, the `ft` CLI (`ft check`) fails builds on other UI libraries, hand-set colours, spacing lengths and type sizes, and the agent standard tells coding agents exactly which component, variant and page pattern to use. Consistency comes from the rules and the checker, not from people remembering a style guide.

## Operating Context

- Consumed by Next.js App Router apps created from `packages/standards/template` (`ft create`).
- Reviewed in Storybook (`packages/ui/stories`): atoms, molecules, organisms and generic page patterns (list, detail, form, settings, overview, with their loading, empty and error states), filled with the apps' real data shapes.
- Changes to the kit are released as versions and picked up by the apps; the component and pattern stories are the regression baseline (`bun run visual`, `bun run align`), and a change is judged in the real apps through `bun run sync` before release.
- Each app records its own UI decisions in its `AGENTS.md` ("This app"); the kit holds no copies of app pages.
- Apps it serves: Pool runs `@fieldtripagency/ui`. Impact & Recognition and Proof are still on the legacy `@inbeat/ui` and migrate in their own repos. A kit change is checked in Pool with `bun run sync ../pool` before release.

## Capabilities and Constraints

- Stack: React 19, Radix and Base UI primitives, Tailwind v4 tokens, `lucide-react` icons, `motion` for animation, `sonner` toasts, TanStack Table.
- One look, the Fieldtrip look, is the default: `theme.css` gives every app the grey canvas around a white panel, pill controls, SwissNow display titles, the Fieldtrip palette and the faces, with no other import. There is no neutral variant and no brand layer to opt into.
- Apps vary on top, never underneath: token overrides in the app's `globals.css` (`--radius`, `--brand`, density through `--gap-*`, `--card-padding`, `--item-padding-*` and `--page-padding`, and `--font-display` only for a product that cannot use SwissNow); their own category colours as `--color-<name>` tokens passed to `color` props; their own page layouts and signature surfaces built from kit components and tokens. They never restyle, fork or patch a kit component, and never add a second surface language (other borders, shadows, radii or a dark theme) beside the kit's.
- What every app shares: the shell (sidebar on a grey canvas, white panel), the surface language (white panel, grey cards and groups holding white tiles, soft floating menus), the type roles and faces, control heights and pill shapes, focus and hover behaviour, tones and status colours, and motion.
- A missing piece is composed in the app and marked `// toolkit-gap:`; a generic one is proposed in a "Toolkit proposal" Linear issue and moves into the kit once approved.
- Type, spacing, radius and control heights are set by role tokens, never raw values.

## Brand Commitments

- Fieldtrip is the parent brand; the logo is the serif `FIELDTRIP` wordmark (`.github/assets/fieldtrip-logo.svg`, `fieldtrip-logo-light.svg`). The old star mark is retired.
- Faces, in every app: SwissNow for every display title (page, section, dialog, sheet, card and collapsible titles, figures and names set in a display role), carried by the role itself; Diplomat for the app's wordmark in the shell (`text-wordmark`, `AppShellTitle`) and nothing else; Geist for all interface text (body, labels, controls, tables, menus). The font files ship with the package and load through `theme.css`.
- The Fieldtrip palette (`--color-fieldtrip-*`) and the brand accent (`--brand`, Fieldtrip orange) are part of `theme.css`. Orange is decoration (the verified seal, a count, a tinted tile), never a status.
- App identity: the shell's top-left is the app's name as a Diplomat wordmark, which becomes its monogram when the sidebar collapses. No logo tile.
- Interface copy follows the Fieldtrip voice in its interface register: outcome first, active voice, sentence case, verbs on buttons, no em dashes or exclamation marks.

## Evidence on Hand

- Real data shapes from Pool, Impact & Recognition and Proof in `packages/ui/stories/lib` (`*-fixtures.ts`), used by the component and pattern stories.
- Former Storybook copies of the apps' pages (removed 2026-11-26): last version in commit `c50169a`, screenshots kept outside the repo.
- README cover: `.github/assets/ui-cover.png`, from the `Showcase/Component Grid → Cover` story.
- No user research, usage metrics or testimonials exist. Do not invent stats, records or columns in stories; use the apps' real data shapes.

## Product Principles

1. One Fieldtrip look, out of the box. A new app is bold, big and clean on day one: the look lives in the kit's tokens and components, not in each app.
2. Vary on top, not underneath. An app changes tokens and builds its own pages and signature surfaces; it never restyles the plumbing, so every app still reads as Fieldtrip.
3. Never regress an app. A kit change is judged on the real app screens it lands in (Pool first), not on an isolated demo; an app's better pattern moves into the kit instead of being replaced.
4. Rules over taste. A decision worth keeping becomes a token, a variant or an `ft check` rule so agents cannot drift from it.
5. Serve both audiences. Staff need dense, fast, scannable tools; creators need screens that explain themselves on first use.

## Accessibility & Inclusion

- No text is smaller than 14px. Every text level passes WCAG AA (4.5:1) on every neutral surface (white, the canvas, grey fills, hover fills, chips); on a coloured fill (a tone tint, a tinted tile, the highlight) text is tone ink, foreground or muted-foreground, and the coloured surfaces raise subtle text to muted. `theme.test.ts` checks every pair.
- Known gap, WCAG 1.4.11 (non-text contrast): resting control edges (checkbox, radio, the outline button), the unchecked switch track and its thumb, empty progress tracks, and the stone, sky and yellow (warning) status dots sit under 3:1. A status dot always sits next to its text label, so it never carries status alone.
- Type scale is capped so browser zoom still reaches 200%.
- All animation respects `prefers-reduced-motion`.
- Icon-only buttons always carry a label (tooltip and `aria-label`).
- No WCAG conformance level has been formally committed to yet.
