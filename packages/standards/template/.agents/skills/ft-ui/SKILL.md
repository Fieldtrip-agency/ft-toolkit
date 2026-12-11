---
name: ft-ui
description: Build UI in an Fieldtrip app with @fieldtripagency/ui primitives and tokens. Use when creating or editing components, pages, dialogs, tables, forms, empty states, or when the user mentions ft-ui or @ft-ui.
---

# ft-ui

## Before writing any UI

1. Read "Look" under "This app" in `AGENTS.md`. If it is empty, settle it with the user first
   (see [Look](#look-the-fieldtrip-look-and-how-an-app-varies-it)).
2. Name the layer of what you are about to build (the table is in the "UI" section of the
   standard):
   - **Plumbing** (controls, forms, dialogs, menus, tables, tabs, toasts, shell, page frame):
     from the [Catalog](#catalog), laid out with a [page pattern](#page-patterns). A missing piece
     follows **Missing component or variant** below.
   - **Signature surface** (what makes this product itself: a game board, a canvas, a hero, a
     custom card): build it in the feature's `components/` on the tokens, with catalog pieces
     inside it where they fit. It still takes the kit's look: type and radius roles, shadow
     tokens, the same control heights, never a hand-set size or colour.
3. Pick the page pattern. A page that needs another layout is fine; add a line under
   **Deliberate deviations** saying which page and why.

Icons are always `lucide-react`.

**Not allowed**: copying, forking or restyling a toolkit component, faking a variant with
override classes on it, installing another UI library, running `shadcn add`. `ft check` fails on
other UI, icon and animation libraries, hand-set colours, spacing lengths and type sizes.

**Missing component or variant**: do not stop. Compose it in the feature's `components/` from
catalog primitives and tokens and mark it `// toolkit-gap: <what is missing>`; `ft check` lists
every marker. Then sort it:

- **Generic** (another app would build the same thing: a card, a list row, a picker, a variant of
  a kit component): propose it. Open a Linear issue in the Fieldtrip team, project "FT Toolkit",
  label "Toolkit proposal", with the app and file, what is missing, a screenshot, and the props
  it would take; link it in the marker and in your report. Without Linear access, write the issue
  out for the user to file. No toolkit PR until the owner approves the issue; then it goes into
  `packages/ui` with its story (see [Adding or changing a component](#adding-or-changing-a-component)),
  and the app swaps to it and drops its marker.
- **Product-specific**: it is a signature surface, not a gap; drop the marker.

## Rules

- Import `@fieldtripagency/ui/components/<name>`; `cn` from `@fieldtripagency/ui/lib/utils`.
- Lines only where the eye cannot group things by spacing: no rules between rows, sections or
  label/value pairs. A list that scrolls under a search or header sits in a frame (`DialogBody frame`,
  a framed `ItemGroup`), so the frame is the edge rows pass behind; never edge lines that come and go.
- Tokens only: `bg-background`, `text-muted-foreground`, `border-border`, `bg-primary`, and the
  fills a surface sets for its children: `bg-control`, `bg-chip`, `bg-hover`, `bg-surface` and
  `ring-surface`. No hex colors. Text has three levels: `text-foreground`, `text-muted-foreground`
  (secondary) and `text-subtle-foreground` (meta). Status is
  `success|warning|info|destructive|neutral`; warning is yellow and has no solid; `brand` (orange) is
  for decoration, never a status. The
  highlight is the one coloured surface a page may use: a hero figure's `Card highlight`. A group of
  related tiles is a `CardGroup`; a grey panel is `surface-muted`, never `bg-muted/NN`, and never
  `bg-muted` or `bg-background` on a neutral child. Entity and letter tiles use `bg-chip`.
  On a coloured fill, text is tone ink, foreground or muted, never subtle. Status text sits on
  neutral fills; `text-destructive` only on white or muted. Apps are light only: no `dark:`
  variants (`ft check` fails on them) and no theme switch.
- Type by role, never a pixel size; each role carries its line height, tracking and weight, and a
  display role its face, so never add `font-*` or `leading-*` to one, and never override a kit
  title's size. Nothing is smaller than 14px: `ft check` fails on `text-xs`, `text-2xs` and
  `text-3xs`, and on `text-lg` to `text-9xl`, which are off the scale. Interface roles (Geist,
  fixed): `text-sm` (14px) body, controls, captions, tags and column headers, `text-table` (14px)
  table cells, `text-item` (15px) a list row's title (ItemTitle), `text-base` (16px)
  reading text, `text-lead` (18px) the paragraph under a hero. Display roles (SwissNow, regular):
  `text-heading` (24px) a card, sheet or collapsible title and a section of a form or settings
  page, `text-title-sm` (28 to 34px) a section or dialog title and the page title of forms and
  settings, `text-title` (36 to 54px) the page title (PageHeader and PageSection pick by page size: a
  section is one step below its page), `text-stat-sm` (28 to 34px), `text-stat` (32 to 40px) and
  `text-display` (44 to 64px) the figures and the one hero statement (StatValue picks the figures).
  The fluid roles run from a 360px to a 1280px window, each at most 2.5x its floor so browser zoom
  still reaches 200%. `text-wordmark` (Diplomat) is the app's name, set only by `AppShellTitle`.
  Truncate a display role with `overflow-x-clip text-ellipsis whitespace-nowrap`: `truncate` clips
  its descenders.
- Radius by role, all from one `--radius`: `rounded-sm` (6px) a checkbox or key, `rounded-md`
  (12px) a menu or listbox row, a list row, an entity tile, a tooltip or a skeleton, `rounded-lg`
  (18px) a menu, popover or calendar panel, a white tile in a group or a table row, `rounded-xl`
  (20px) a photo card, a table frame, an alert, a sheet or a textarea, `rounded-2xl` (26px) a
  card, a tinted tile, a collapsible or a wrapped tab track, `rounded-3xl` (28px) the shell panel,
  a dialog or a group of tiles. Every single-line field and control is `rounded-full`: buttons,
  Input, SearchInput, Select, Combobox, DatePicker, a single-line InputGroup, badges, chips, tabs,
  avatars and nav items. A textarea, a block InputGroup or a wrapping chips field
  (`ComboboxChips`) is `rounded-xl`. A group of tiles is `rounded-3xl` and pads and spaces its
  `rounded-lg` tiles by the step between the two (10px), so their corners stay concentric for any
  `--radius`. Shadows `shadow-elevated|floating|overlay`, on what floats above the page only.
- Card is the container for any custom content, a grey tile on the panel; related tiles go in a
  `CardGroup`, where each Card turns white (so does a Card inside a CollapsibleSection or another
  Card, and a CollapsibleSection inside a Card or a group). `Card tone` (or `color`) tints the one
  figure that stands out; `Card highlight` is the hero figure. Stat parts give a figure its look; there is no stat card component. `CardTitle` is an
  `h2` so screen readers can jump between cards; inside a titled `PageSection` give it `level={3}`
  (`RecordCardHeader titleLevel={3}`).
- Spacing: never write `p-*`, `m-*`, `gap-*` or `space-*` yourself; `ft check` fails on them.
  Components own it: `Page`, `PageSection`, `Card` and `Item` pad themselves, and children are
  spaced by `Stack` (one under the other), `Inline` (side by side, wraps) or `Grid` (equal
  columns that reflow). Pick the gap by role, not by size: `xs` a label and its hint, `sm` an
  icon and its text or a group of buttons, `md` items of a list, `lg` blocks inside a card or
  form, `xl` groups of blocks. Rows in a bordered list are `Item`s in an `ItemGroup`, never a
  `div` with padding and `border-b`. A signature surface (a game board, a canvas, a hero) may
  space itself: mark its file `// signature-surface: <what>`. Density is the app's choice, made
  once in `globals.css` by overriding `--gap-xs` … `--gap-xl`, `--card-padding`,
  `--item-padding-x|y` and `--page-padding`.
- App shells: `AppShell` + `AppNav`, never Sidebar primitives. Links come in via `renderLink`;
  app sidebar content goes in the `sidebar` slot: one `AppNav` per group (`label` is the group
  label, `count` on an item a right-aligned number). Even a
  one- or two-page app uses the shell. By default the sidebar sits on the grey canvas beside the
  inset white panel and collapses to an icon rail; products differ only through `AppShell` props
  (`variant`, `collapsible`, `sidebarWidth`, `headerVariant`), never classes or local shell markup.
- App identity is the same in every app: the top-left of the shell is the app's name as a Diplomat
  wordmark, `<AppShellTitle>Pool</AppShellTitle>` in `sidebarHeader` or `topbarBrand` (`asChild` to
  make it the link home). No logo tile, no version; `AppShellWorkspace` and `AppShellLogo` are
  deprecated.
- Control heights: a row lines up by sharing one `--spacing-control-*` height, never a number of
  its own: `control-xs` (32px) a control inside a table cell, `control-sm` (36px) a compact row,
  pagination and Tabs triggers, `control-md` (40px) a menu row and the pills, avatars and arrows in
  a card footer (`Button size="icon-md"`), `control-default` (44px) buttons, icon buttons, fields,
  sidebar items and the Tabs track, `control-lg` (48px) a toast or a hero action. The topbar row is
  `control-sm` (36px): nav pills, the account avatar, a count badge (`Badge size="lg"`), and any
  app pill or avatar beside them (`h-control-sm`, `size-control-sm`).
- Edges: a line under a dot, icon or avatar starts under the label, never under the dot, and
  nothing sits in a container's padding (no negative margin or padding maths to pull content into
  it). A status with a line under it is `StatusDot description`; a row with media is `Item` with
  `ItemMedia`, `ItemContent` and `ItemDescription`. Never stack a `StatusDot` and a separate paragraph.
- Copy: the Fieldtrip voice in its interface register. Outcome first, the specific thing,
  active voice and "you", sentence case, buttons as verbs ("Send request", never "Submit" or "OK"),
  errors that say what happened and what to do next. No em dashes, no exclamation marks, no
  "leverage", "synergy", "solutions", "ecosystem", "seamless" (`ft check` fails on them). A model
  prompt file is marked `// not-interface-copy: <what>`. Marketing copy goes to `fieldtrip-voice`.
- Variants are only the ones an app uses. `Button`: default, secondary, outline, ghost, link,
  dots, destructive (only the confirm of a delete); sizes xs, sm, default, lg (the
  `control-*` heights: 32, 36, 44, 48px), icon*; always `rounded-full`. `Badge`: default, secondary, and the status tones (`outline` is deprecated). `TabsList` is a segmented control (filters and view
  toggles too) or `variant="line"` underline tabs for page sections. No counts in tabs.
- Tabs: `Tabs` + `TabsList tabs={[{ value, label, count? }]}` + `TabsContent`; drop
  `TabsContent` for a filter bar.
- Confirmations open `ActionDialog`, with `tone="destructive"` for destructive flows (owns the confirm step; `variant="typed"`
  makes the user type `DELETE <name>`). Fields the action needs, such as a required reason, go in
  as children with `confirmDisabled` until they are valid. Confirm never closes it: call
  `onOpenChange(false)` on success, so a pending or failed action keeps it open.
- Action menus: `IconButton variant="dots" label="Actions"` + `DropdownMenu`. Inside an element with `data-row` it
  reveals on row hover, focus or selection (always shown on touch); elsewhere it stays visible.
  Several actions on a row go in `TableRowActions`. A separator goes before a destructive item
  (Delete, Blacklist).
- Icon-only buttons are `IconButton` (required `label` = tooltip + `aria-label`), `dots` included.
  They fill with ink on hover and while their menu is open; never colour their icon or override
  their hover (put a colour on the button). A count goes in `IconButton count`, said in the label
  too. It works as a `DropdownMenuTrigger asChild` child; with `asChild` it renders a link. Show/hide
  toggles: `label="Show filters" pressedLabel="Hide filters" pressed={isOpen}`; `pressed` owns the
  look. Menu and popover triggers are not toggles: static label, no `pressed`.
- Labels are one to three words, no ids or emails.
- People in a table are avatars only (`MemberAvatarStack`); it names them in a tooltip.
- Lists: `DataTableShell` + `DataTable`. With no data render `EmptyState` instead of the table;
  DataTable's "No results." is only for an empty filter result.
- Column widths: the primary column (the person, creator or record) gets `w-1/3` (30 to 40%); a
  money column gets a compact width (`w-[12%]`) so its figure stays under its header; every other
  column sets no width and shares what is left. With few columns, cap the primary column and let
  the last column absorb the rest, never a dead gap in the middle. One long text column (a
  campaign name) that would push the table past its page takes the spare width and truncates
  instead: `TableCell truncate`, or `meta.truncate` in DataTable (never narrower than 192px).
  Freezing a column (`meta.sticky`) sizes every column to its content instead.
- Cards or a table: a table when people compare or sort records across many columns; a grid of
  record cards (`RecordCard` + `RecordCardHeader`, `<Grid cols={3}>`) when each record has few fields or a
  visual identity and is opened rather than compared. Offering both is a segmented `TabsList`
  (Table / Cards) over the same data.
- Forms (client leaf): `schema.safeParse(values)` with the schema shared with the action; on
  failure keep one message per field from `issues` (`issue.path[0]`). Per field:
  `<Field data-invalid={Boolean(errors.name)}><Label/><Input aria-invalid={Boolean(errors.name)}
  aria-describedby="name-error"/><FieldError id="name-error">{errors.name}</FieldError></Field>`.
  On success `const result = await action(parsed.data)`; `if (!result.ok) toast.error(result.error)`
  (`sonner`; `result.errorId` when present is the support reference).
- Animation: `motion/react` only, respecting `prefers-reduced-motion`.
- `page.tsx` stays a Server Component (title, layout, data loading); only the stateful leaf (a
  table with dialogs, a form) is `"use client"`.

## Page patterns

Every page body is `Page` > `PageHeader` > content. Stories: Storybook "Layout/Page". These are
the default; a page that needs something else is recorded under **Deliberate deviations**.

- **Frame.** Inside `AppShell`, the shell header holds the `Breadcrumb` (where you are) and the
  page body starts with `PageHeader` (what this page is, its actions). A top-level page with no
  trail leaves the shell header empty. Actions sit in `PageHeader actions` (detail and form pages) or at the right end of the `PageToolbar` (list pages): at most one primary
  `Button`, the rest `secondary`, `IconButton` or a `dots` menu.
- **List**: `Page` > `PageHeader` (title, one-line description) > `PageToolbar` (search and filters
  on the left, the create action at the right end) > `DataTableShell` + `DataTable`. No data at all:
  `EmptyState` replaces the table, its action the same as the toolbar's, frameless on the page and
  filling the room under the toolbar (see "Empty, loading and error states"). The default size already
  fills the room beside the sidebar; `size="full"` only for a workspace that must pass 1536px.
  Groups of one list (a queue per department or step) stay in that one table under one header, a `TableGroupRow` band per group; what nobody acts on anymore (closed, approved) is a last band that folds open.
- **Detail**: `Page` > `PageHeader` (the record's name, a one-line summary, edit and `dots`
  actions) > optional `Tabs` > one `PageSection` per group: key facts as a
  `DescriptionList layout="tiles"` (it fills the row; a grid of Cards leaves empty columns), many short
  details as `DescriptionList layout="stacked"` (a compact grid, not one long column), related
  lists as tables, or as `Item`s in an `ItemGroup` when they are short. A "…" menu beside header
  buttons is `IconButton variant="dots" size="icon-sm"`; a header avatar is `Avatar size="xl"`.
- **Form and settings**: `Page size="narrow"` > `PageHeader` > one `PageSection` per topic, each
  holding a `Card` with a `FieldGroup`; the save `Button` ends its card. Destructive settings go in
  a last section and open `ActionDialog tone="destructive"`.
- **Error pages** (404, error, maintenance, access denied): `Page size="centered"` > `EmptyState
  size="page"` (the title is the page's h1, the description on a 33rem measure). The message
  never takes `EmptyState frame`, inside the app shell or out: a page-level message sits on the
  page. Outside the shell, the page itself takes `Page frame`, the white panel inside the grey
  canvas. `meta` for the digest or
  "Signed in as".
- **Overview**: `Page` > `PageHeader` > a grid of `Card`s each holding a `Stat` (`<Grid min="sm">`;
  at most one hero figure, `StatValue size="lg"`, first, its Card spanning two columns) >
  `PageSection`s for what needs attention.
- **Spacing** comes from these components, as a rhythm of tight and generous intervals: page
  padding 32px (`--page-padding`, 48px at the bottom); title (36 to 54px) to description (16px) 8px; header to toolbar 24px; toolbar to its table 20px;
  sections 40px apart; a section heading to its content 12px. A count in a section heading is muted
  text after the title, `PageSection meta="20 profiles"` ("2,847 customers · sorted by last seen"),
  never a pill or `NumberDot`; with actions the title row centres on them. `Page` and `PageSection` set these,
  `Card` and `Item` pad themselves. Inside them, compose with `Stack`, `Inline` and `Grid`; never add
  spacing between page blocks yourself.

## Empty, loading and error states

Render in this order: loading, then error, then empty, then the content.

- **Height**: every empty state takes the full height available to it and centres its message there;
  never a box at the top with blank space under it. `EmptyState` grows inside a flex column, and
  `Page`, its last `PageSection`, `PageScroll`, `DataTableShell` (while it holds an empty or error
  state) and `Card` hand it that room, and `Tabs`, `Stack` and `SettingsLayout` grow while they hold
  one; with no room it is as tall as its content. A custom container around one is a flex column
  (`Stack`), never a fixed height.
- **Frame**: empty states are frameless. On a list page (empty, no results, a failed load) the
  message sits on the page background, centred in the room under the header or toolbar; in a Card
  or a panel it sits on that surface. Never a solid white box around an empty state. The one frame
  is `frame="tile"`, for an "add something" slot inside a section among other content (Proof's
  "No languages yet").
- **Empty**: one `EmptyState`. Nothing yet: say what is missing and give the one action that adds
  it, verb + noun ("Create campaign", primary). No results: "No requests match" + "Try another
  search or clear the filters." + a `Clear filters` outline button, never a create action. Nothing
  to do (a cleared queue): title and line, no action. At most one action plus one quieter
  `secondaryAction`. An icon only when it says something (`SearchX` for no results, the record's
  own icon for nothing yet); no illustrations. Title, one line, the action 16px below. In a table:
  `DataTable empty` / `error`; the message replaces the table, column headers included, and
  `DataTableShell` drops its frame and surface while it holds one.
- **Loading**: skeletons when the layout is known (tables via `DataTable isLoading`, lists, cards
  via `RecordCardSkeleton`, detail panels, a record's page header); `SectionSpinner` only for a
  panel whose shape is unknown, alone on the surface (never in a box or an empty card), centred in
  the room left, `Spinner` inline for a short wait (autosave, a toast). Skeletons
  are calm bars at the text's line height, full width with a shorter last line, never drawings of
  avatars, badges or data; known text (a card title, column headers) stays. They pulse in step and
  stop under reduced motion. Buttons take `loading` and keep their width. A loading label ends in
  "…" ("Saving…"). `SectionSpinner` shows after 200ms so a fast load does not flash.
- **Error**: say what happened and what to do next, calm, no blame, no internals (never
  `error.message`; the digest or `errorId` as `meta`). A failed load: `EmptyState tone="destructive"`
  with "Try again", where the content would be; keep data already on screen. A failed action: a
  `toast.error` with the server's safe message; a problem the user must fix before continuing:
  `Alert variant="destructive"` inline; a field: `FieldError`.

## Catalog

Every module of `@fieldtripagency/ui`, imported as `@fieldtripagency/ui/<path>`.

### Actions
- `components/button`: Button with variants, sizes and `buttonVariants` for link styling; `variant="destructive"` for a confirm that deletes; `loading` swaps the leading icon (else the trailing one, else the label's place) for a spinner, so the width never changes; mark a trailing icon `data-icon="inline-end"`.
- `components/text-link`: TextLink, a quiet inline link for text, footers and values (`tone` muted or default, `asChild` for router links).
- `components/icon-button`: icon-only Button with a required label, tooltip and toggle state; `tooltip` for a longer explanation than the label, `indicator` for an unread dot, `count` for a number in the corner (applied filters), `tone="warning"` for a stale or risky action.

### Forms
- `components/field`: Field, FieldLabel (`optional` adds a muted "(optional)"; mark only the rarer kind, required `*` or optional), FieldDescription, FieldError (red message with an icon; the label stays neutral), FieldGroup, FieldSet, and FieldRow (two fields side by side, stacked below `sm`, sharing columns with choice-card RadioGroups) for form layout.
- `components/label`: accessible form Label.
- `components/input`: text Input; `size` default (44px, `control-default`; forms and the page toolbar) or sm (36px, `control-sm`; a compact row in a card or panel). The same `size` exists on InputGroup, SearchInput, DatePicker, ComboboxInput, MultiSelectPopover and Chip.
- `components/textarea`: multi-line Textarea.
- `components/checkbox`: Checkbox; `checked="indeterminate"` shows a dash for a partial select-all.
- `components/radio-group`: RadioGroup and RadioGroupItem, one choice from a few; inside a FieldLabel they become choice cards.
- `components/switch`: Switch for an on/off setting (`size` sm or default).
- `components/select`: single-choice Select; SelectTrigger `variant` default, ghost or badge (a status pill that opens the list, tinted by `tone` like Badge); two badge sizes: `default` in a table row, `lg` for a page or section header's status, as tall as the `icon-sm` buttons beside it.
- `components/combobox`: searchable Combobox with chips for multiple values.
- `components/multi-select-popover`: popover multi-select over a list of options; `disabled` on an option locks that row; `renderLabel(selectedOptions)` sets the trigger text; the trigger takes `id`, `aria-invalid` and `aria-describedby` for FieldLabel and FieldError; takes every `MultiSelectOptionList` prop (`searchable`, `isPending`, …).
- `components/toggle-pills`: pill buttons toggling a set of string options, for filters.
- `components/input-group`: Input or Textarea with inline addons, buttons and text.
- `components/search-input`: controlled search Input with a loading state.
- `components/calendar`: date Calendar (react-day-picker) in the toolkit style.
- `components/date-picker`: DatePicker, a field trigger showing "Apr 30, 2027" that opens the Calendar; `value` and `onChange` use ISO dates ("2027-04-30", "" when empty).

### Display
- `components/avatar`: Avatar (`size` xs, sm, md, lg, xl for a record header), AvatarImage, AvatarFallback, AvatarGroup and AvatarGroupCount.
- `components/media-frame`: MediaFrame, a fixed-aspect photo or video-poster frame with an icon fallback and a spinner (`aspect` square, 4/5, 9/16 or video; `radius` lg or xl); a small square is a thumbnail tile; `scrim="bottom|top"` for white text on the photo, `interactive` zooms on hover or focus for cards that open something, MediaFrameOverlay (`placement` top or bottom) holds badges, names and actions on the photo.
- `components/asset`: Asset, a file shown as itself with its `name` on a scrim (cut before its format) and `actions` as AssetActions (round buttons on the media, two at most, the rest in a menu; a download is `asChild` with an `<a href download>`), around an AssetVideo (`src`, `poster`; a tile-sized player with play, seek, time, sound and full screen) or an AssetImage; `aspect` 9/16 (default), 4/5, square or video. For uploaded media in a grid or a carousel; a photo with no actions is MediaFrame.
- `components/file-name`: FileName, a file's name on one line, cut before its extension so the format stays in view; `splitFileName` for the parts.
- `components/person-identity`: PersonAvatar (`size` xs, sm, md, lg, xl for a record header), PersonName and PersonIdentity for a person's image and name; PersonIdentity (`size` sm, md, lg; optional `badge`, a role in a list or table row) takes an optional `description` (an email) under the name and `size` sm (default, table cells) or md (32px avatar, name in foreground); a header identity carries no tags: a record's status goes in `PageHeader meta`.
- `components/member-avatar-stack`: overlapping avatars of up to three members plus a remainder count; `showNames` writes "Alex, Sam +3" beside them; `emptyLabel` replaces "Empty".
- `components/badge`: Badge chip: default, secondary (a tag), and status tones success, warning, info, destructive and neutral (the chip fill, muted text and a stone dot); `outline` is deprecated, tags are `secondary`; `dot` for a leading tone dot, `size` sm, md or lg (lg beside `icon-sm` buttons), `solid` fills a tone for the one item that stands out (a cycle's "Now"; warning keeps its tint), `color` for an app's own categories (tint, dot and text from one colour). A processing badge is `info` with a spinning `Loader2`.
- `components/chip`: Chip, a removable pill for a picked value (`icon`, `onRemove`, `removeLabel`, `size` sm or default, `disabled`).
- `components/kbd`: Kbd and KbdGroup, keyboard key chips for shortcuts in text, menus and tooltips (`size` sm or default); keys are lucide icons (`Command`, `ArrowBigUp`, `CornerDownLeft`), never unicode glyphs.
- `components/status-mark`: StatusMark, a round mark in a status `tone` with an icon before what it rates (a finding, a check, a notice); `solid` for the marks that must lead a list (a flagged finding over unsure ones), `label` when nothing beside it says the same, `size` sm, md or lg.
- `components/status-dot`: StatusDot, a coloured dot and its label for a status (`tone` success, warning, destructive, info or neutral, `pulse` for live or processing; `size="lg"` for a headline status, a 10px dot with the label at the surrounding size; `color` for an app's own categories, such as `var(--color-turn-people)`), for a status in running text or a dense list; a status that labels a record is a toned `Badge` (`neutral` for Closed or Untested).
- `components/meter`: Meter, a thin inline usage bar (`value` 0 to 100) with an optional `label` after it, for a table cell or under a Stat in a Card; `fill` stretches it to the full width (a sidebar usage card).
- `components/number-dot`: small count pill, renders nothing at zero; never beside a heading (a heading's count is `PageSection meta`).
- `components/labeled-field`: read-only label and value pair.
- `components/info-hint`: InfoHint, a small info icon whose tooltip explains a figure or term (hover, focus or tap); `label` names it.
- `components/description-list`: DescriptionList and DescriptionItem, label and value pairs separated by spacing: `layout` inline (a properties list, muted labels in one column and each value beside its label, for panels and sheets), stacked (label over value in as many columns as fit, for a record's details) or tiles (a few short facts side by side, one line each), also per row; `align="end"` right-aligns amounts and `total` sets the result row apart (a budget receipt); `frame` sets the list on the toolkit's panel (`panelClassName`), the same surface each tile sits on; `divided` (with `frame`, inline only) adds faint rules between rows of a menu row's 40px (a 20px line with 10px above and below, the rule included), for a contained panel of label and value pairs whose values sit far from their labels (a sheet's details, a receipt with `align="end"`), never on a page list or between sections; `wide` gives a stacked row the whole width; a row with an empty value is left out.
- `components/empty-state`: EmptyState with icon, title, description, an optional `action` and a quieter `secondaryAction` (`onClick`, or `href` so a Server Component can link; pass `renderLink` for the router Link, it must forward props and ref, which `next/link` does) and `meta`, a quiet line under them (a support reference, the signed-in account). It grows into the room its flex parent leaves and centres there, else it is its content's height; `frame={false}` drops the card inside something already framed, `frame="dashed"` marks an empty slot to fill; `tone="destructive"` for a load error; `size="page"` for a 404, error, maintenance or access-denied page (h1 title, body-size description on a 33rem measure, large actions), never framed.
- `components/card`: Card, the grey tile for a group of content (a form, key facts, a stat), with CardHeader, CardTitle, CardDescription, CardAction and CardFooter; padding and gap built in; `tone` (a status or `brand`) or `color` tints it, `highlight` makes it the hero figure's card; CardGroup holds related tiles in one grey group and turns each Card in it white (columns from `className`, such as `sm:grid-cols-2`); `asChild` makes a whole card a link that lifts on hover; CardLink makes the card clickable while CardAction keeps its own menu; CardArrow is a link card's open arrow, filling with ink on the card's hover; CardSection splits a card with full-width rules; `CardFooter fill` sets a decision's paired actions (Approve and Request changes) side by side in equal columns, main action first, stacking full width only when the card is too narrow.
- `components/record-card`: a record card in a grid (a campaign, a discovery request): RecordCard (a Card at record density, 16px padding), RecordCardHeader (`media`, `title` up to two lines (a CardLink opens the whole card), `description` up to two lines, `action` a dots menu), RecordCardMark (`name` gives one letter for a client or brand, or an icon as children; `size` md/lg) for any record that is not a person, people take PersonAvatar (two letters), RecordCardTags (a plan Badge and a StatusDot), RecordCardFacts (`DescriptionItem`s label over value, two per row, ruled off and pinned to the bottom so a row of cards lines up), RecordCardMeter (`label` left, `valueLabel` right, `value` the bar) and RecordCardSkeleton (`tags`, `meter`, matching the loaded cards) for loading, sized for a two-line title and an avatar row so the cards land without a shift; all inside a `RecordCard`.
- `components/stat`: parts that give a figure its look, with no padding or surface: Stat (a column with a tight gap), StatLabel (muted; an InfoHint may follow the words), StatValue (tabular figure; `size` sm for a secondary figure, default a card figure, lg the one hero figure; `tone` success, warning or destructive colours the figure only, with the reason in a StatMeta), StatMeta (a subtle context line) and StatDelta (a coloured change with its arrow, up, down or flat, leading a StatMeta). Put them in a `Card` and lay the card out for its content: a Meter or MemberAvatarStack under the Stat, several Stats in a `Grid`, a Stat in a header's corner. Loading: a `Skeleton` with a width inside StatValue or StatMeta sits on the line at the text's height.
- `components/item`: Item rows (ItemMedia, ItemContent with ItemTitle and ItemDescription, ItemActions) inside an ItemGroup frame, separated by spacing, for lists of people, files or settings; `frame={false}` for a list inside a dialog or sheet (rows separated by spacing, text lined up with the content); `disabled` greys out a row that cannot be picked (disable its control too); padding built in, `asChild` makes a row a link, a `label` or an `li`. ItemColumn lines a value up across rows and stacks on a phone, ItemControl holds a leading checkbox, ItemLink makes the row open the record while its controls stay clickable.
- `components/pagination`: Pagination (page pills, prev/next, ellipsis, "Showing 1–25 of 2,847"; `onPageChange`, or `getHref` with `renderLink`) and PaginationLoadMore (shown, total, onLoadMore, loading).
- `components/dropzone`: Dropzone and DropzoneFile, a keyboard-accessible file drop on `input type=file` (`onFiles(accepted, rejected)`, accept, maxSize, multiple, error, disabled); file rows show progress, uploaded, error with retry, and remove; `formatFileSize`.
- `components/prose`: Prose, typography for rendered markdown or HTML on the type roles; `asChild` for an `article`.
- `components/separator`: horizontal or vertical Separator; `size="sm"` is a 16px vertical rule centred between the items of a header or a floating bar.
- `components/carousel`: Embla Carousel, CarouselContent and CarouselItem.
- `components/collapsible-section`: animated CollapsibleSection. Use `CollapsibleHeader` (title, `media` before it such as a thumbnail or a StatusMark, a `description` line under it, `meta` beside it such as a date or a verdict Badge, `actions`) and `CollapsibleBody`; pick the look with `variant="card"` (a Card's radius beside cards, its body holding white tiles 8px in), `divider` (line under the header, or none with equal spacing), `chevron="start"|"end"` and `size="sm"|"md"` (`sm` is a row inside a card, its 16px title wrapping), never with padding classes. `CollapsibleTrigger` and `CollapsibleContent` are the bare parts for a header the app draws itself.
- `components/check-result`: Vercel-style grouped review list and full-screen inspection modal: CheckResultGroup (warm cream container grouping white asset rows, optional collapsible), CheckResultRow (breathable white row with square media tile, title, description, verdict badge, inline action and hover-ink arrow disc), CheckResultActivity (calm live ActivityLog over a sleek `sm` working Progress bar rendered directly on the white row, `inline` or `panel`), CheckResultInspectSurface and CheckResultDialog (full-screen two-half modal with header notice slot for `Alert`, asset prev/next navigation, full-height left media stage and edge-to-edge scrollable right review pane).
- `components/finding`: breathable finding cards, annotated copy canvas and check status rows: FindingFilterBar (ink-active pills with surface-aware `bg-control` resting pills), FindingCard (pure-white card with inset active border, header `location` + `headerAction` slot and collapsible body), FindingDiff (unified two-column Found vs Suggested panel), FindingNote (calm uncertainty callout), FindingRuleText (two-line clamp with Show more/less), FindingFacts (quiet hairline-separated metadata rows), AnnotatedText (full-height scrollable copy canvas highlighting flagged/unsure spans inline and syncing selection), CheckStatusList and CheckStatusRow.
- `components/timeline-markers`: MediaTimelinePlayer (framed studio video stage for vertical 9:16 phone assets by default with play/pause, live timestamp and sleek embedded scrubber notches using the kit Tooltip) and TimelineMarkers.

### Feedback
- `components/alert`: Alert, AlertTitle, AlertDescription and AlertAction (default, info, success, warning, destructive); a toned alert sets icon, title and description in the tone, and a `secondary` Button in AlertAction takes the tone; the title wraps, `className="line-clamp-1"` keeps it to one line.
- `components/sonner`: Toaster for `sonner` toasts; mount once in the root layout.
- `components/spinner`: Spinner (pass `label` when it is the only sign of loading) and SectionSpinner for a panel whose layout is unknown (appears after 200ms).
- `components/skeleton`: Skeleton, a pulsing `bg-chip` bar (white on a grey card); give it a height and width, `rounded-full` only for avatars and pills.
- `components/progress`: Progress, an ink bar (`default` 12px or `sm` 6px); `working` sweeps a light along it while a job runs, for a bar that only moves when a step ends.
- `components/platform-disclaimer`: dismissible notice whose dismissal is stored in a cookie.

### AI
- `components/trace`: Trace and TraceStep, the steps of a piece of work, one line each with its `status` (`done`, `running` with a spinner and a sweeping title, `pending`, `error`): an agent's working steps, a plan, a review's checks. A step takes its own `icon`, a `tone` for an outcome that is a status, a quiet `description` (a count, a duration), `actions` outside its toggle, and children as details it opens to (a nested Trace lines up under its title). `size="sm"` for working steps beside the answer, `md` when the steps are the content. Chain of thought, plans, tasks and tool calls are Traces; the sweep alone is the theme's `text-shimmer`.
- `components/activity-log`: ActivityLog, what a long job is doing now: its `lines`, in the app's words, take turns in the middle row, the one at work in ink between the one done and the next; two lines a row on a phone. Hidden from screen readers, so pair it with a Progress and a count in words.
- `components/reasoning`: Reasoning, what a model thought before it answered: "Thinking…" open on its text while `status="running"`, then "Thought for 12s" (`duration` in seconds), folded; a hand toggle sticks.
- `components/prompt-input`: PromptInput, where a person asks an agent for something, floating over the conversation it feeds: PromptInputAttachments (staged files as Chips), PromptInputTextarea (grows to about eight lines; Enter sends, Shift+Enter breaks the line), PromptInputFooter with PromptInputTools (ghost IconButtons that add) and PromptInputSubmit (a round arrow, or a label that names the job such as "Analyse"; `status="running"` turns it into Stop).

### Navigation
- `components/app-nav`: sidebar navigation list driven by `items` and `renderLink`; `label` is the group label, `count` on an item a right-aligned number, `items` on an item a collapsible sub-menu (`defaultOpen`), `trailing` a status (Spinner, StatusDot) and `actions` a row menu revealed on hover; on the group, `collapsible` + `defaultOpen` and `action` (a control beside the label). One AppNav per group.
- `components/nav-links`: NavLinks, the top bar's links (`items`, `renderLink`, `variant` pill or underline, `orientation`); a sliding indicator marks the active link.
- `components/nav-user`: user menu with name, email, avatar and dropdown; `onSignOut` adds the sign-out item; `variant` sidebar (collapses to the avatar) or avatar (top bar; `showName` adds the name and a chevron from md). The account menu holds account items only, never app content, as text rows with no icons and no separator (Sign out is not destructive); NavUserMenu is its items, to open it from another trigger.
- `components/breadcrumb`: Breadcrumb from `links` + `page` (pass `renderLink` for the router Link); renderLink must return an element that forwards props and ref, which `next/link` does. It truncates the page title and collapses links into a … menu below `lg` and when there are more than 2 links.
- `components/tabs`: Tabs, TabsList (from a `tabs` array: a segmented control with a sliding thumb, or `variant="line"` underline tabs; tabs that do not fit collapse into a trailing "…" menu and the active tab always stays in the row; `wrap` for a second row instead; never put counts in tabs, show them in the section header) and TabsContent.
- `components/sidebar`: Sidebar primitives that AppShell is built from; apps do not use them directly.

### Overlays
- `components/dialog`: modal Dialog; `size` sm (28rem, the floor), md or lg; DialogBody scrolls long content between a fixed header and footer; `frame` scrolls it inside a bordered box lined up with the fields around it, for a list under a search.
- `components/action-dialog`: the one confirm step, a question with Cancel and its action; `tone="destructive"` for actions that cannot be undone, optionally typed; children add fields (a required reason) and `confirmDisabled` holds confirm until they are valid.
- `components/sheet`: side Sheet panel (right, left, bottom, top; `size`); SheetHeader is ruled off and padded like SheetBody, and with `showCloseButton` holds the close button centred on its first row; SheetBody scrolls under a sticky footer; SheetSection titles a part of the body (`aside` at the end), 32px apart, with no boxes or rules. A record's details drawer is a right Sheet. Compose a sheet or side panel as titled sections, one group each: a SheetSection title, then at most one framed `DescriptionList` (a card holds one framed panel too). Never box a single value: a status or a count is the section's `aside`, a progress bar sits under its title. Nothing trails the panels: "Requested by" is the last row of its group, a note is its own titled section.
- `components/popover`: Popover, with PopoverHeader, PopoverTitle, PopoverDescription and PopoverFooter for a filter or form popover.
- `components/dropdown-menu`: DropdownMenu; shortcuts as `Kbd` in DropdownMenuShortcut.
- `components/context-menu`: ContextMenu, the right-click menu, in the DropdownMenu look.
- `components/tooltip`: Tooltip and TooltipProvider.
- `components/portal-container`: PortalContainerProvider and usePortalContainer to portal overlays into a chosen element.

### Data
- `components/data-table`: DataTable driven by TanStack `columns` and `data` (one comfortable row height); `isLoading` (skeleton rows), `empty`, `error`, `stickyHeader`, column `meta.numeric` to right-align money and amounts (counts stay left), `meta.sticky` to freeze an identity column, `meta.hideBelow` to drop a column on phones, `meta.truncate` for the one long text column that takes the spare width; `getSelectionColumn()` adds row selection and DataTableSelectionBar shows the bulk actions.
- `components/data-table-selection-bar`: DataTableSelectionBar for selected rows: floating by default ("3 selected", actions, Clear), or `variant="inline"` above the list with `onSelectAll`, `totalCount` ("2 of 5 selected"), a `summary` line and the batch action. Bulk actions go in `actions` (`label`, `icon`, `onSelect`, `primary` for the main one, listed first); when the bar is narrow (under 768px inline, 672px floating, measured on the bar, not the window) the pill stays one line, each action a round icon button named by its label, and from three actions on all but the first go in a "…" menu.
- `components/data-table-shell`: scrolls a DataTable whose rows float on the page, lined up with the content around it; `frame` boxes the rows (white, rounded, faint border) for a list that must read as one box, such as rows scrolling under a toolbar, and a Card drops that frame on its own; while a table scrolls sideways a soft shadow shades each edge with more columns past it; holding an empty, no-results or error state it grows to the room left on the page.
- `components/data-table-sortable-header`: sortable column header for DataTable columns.
- `components/table`: Table, TableHeader, TableBody, TableRow, TableHead and TableCell primitives: rows float 6px apart at a 62px pitch under quiet subtle labels, with no header strip and no rules, and a hovered or selected row takes the hover fill; `hideBelow` sm or md on head and cells drops a column on narrow screens; `truncate` on a cell gives its column the spare width and an ellipsis; TableGroupRow (`colSpan`, `count`) is a subtle band titling a group of rows under the one header, one TableBody per group (never a table per group); TableCaption names the table (`sr-only` when a heading already says it), TableFooter holds totals; TableRowActions holds a row's actions, hidden until the row is hovered, focused or selected (always shown on touch).
- `components/load-more-sentinel`: invisible marker that triggers infinite loading.

### Layout
- `components/app-shell`: AppShell page frame. `layout="sidebar"` (default: sidebarHeader, sidebar, sidebarFooter, header; `variant` inset by default, the sidebar on the grey canvas beside the white panel, `collapsible` icon by default, an 84px rail with the active item in ink) or `layout="topbar"` (topbarBrand, topbarNav, topbarActions; a menu sheet on phones); AppShellTitle (the app's name, the only identity at the top-left; `asChild` for the home link; `monogram` for the collapsed rail, the name's first character by default), and AppShellHeaderActions (`children` inline from md, `menu` items in a "…" menu below md).
- `components/page`: Page (body column, 32px padding (`--page-padding`); `size` default (fills up to 1536px), narrow (forms, a single-column settings page), medium (1024px, settings with a SettingsLayout nav, centred with its title) or full (no cap); `asChild` to render `main`; `size="centered"` (a column up to 36rem) with `footer` for sign-in, waiting, 404 and maintenance; `fill` lets the last child fill the remaining height and scroll inside, for boards and split views; `frame` sets a full-screen flow outside the shell (a wizard, sign-in, an error or maintenance page) on the white panel inside the grey canvas), PageHeader (`title`, `description`, `actions`, `back` for a detail page's parent link, `pager` for a PagePager ("2 of 3" with previous and next) on the back row, `media` for an avatar or logo beside the title, `meta` for status badges), PageToolbar (`sticky` filter bar; controls keep their default size), PageScroll (the scrolling region of a `fill` page, running to the window edge) and PageSection (optional `title` (one step below the page title: `heading` on a narrow or medium page), `meta` (muted text after the title: a count, "20 profiles"), `description`, `actions`, then content). Page grows to the shell's height so an empty state fills the room under its header.
- `components/detail-layout`: DetailLayout inside Page: the main content beside a sticky side column from lg (`summary` first, `aside` after); on a phone summary, main, aside. Also a form with its summary (`aside` only). `asidePosition="start"` puts the column on the left; `variant="ruled"` goes around a Page instead, a full-height 320px column ruled off (a record's info column, Pool's creator profile), sliding over the content on a phone while `asideOpen`.
- `components/settings-layout`: SettingsLayout, a settings page with a grouped section nav (`groups`, `renderLink`) beside PageSections, inside `Page size="medium"`; a scrolling pill row on phones. A simple settings page without a nav is `Page size="narrow"` with PageSections.
- `components/layout`: Stack (one under the other), Inline (side by side, wraps; `justify="between"` for a toolbar) and Grid (equal columns that reflow; `min` sm, md or lg, or fixed `cols` 2, 3 or 4; `phoneCols={2}` keeps two columns on a phone; `stretch` lets a few cards fill the row), each with `gap` xs, sm, md, lg or xl and `asChild`.

### Hooks and lib
- `hooks/use-mobile`: `useIsMobile()` breakpoint hook.
- `lib/utils`: `cn()` class merging.
- `lib/easing`: `EASING_FUNCTION` curves and `DURATION_SECONDS` (fast, base, slow) shared with motion animations.
- `lib/initials`: `getInitials(name, fallback)`.
- `lib/surface`: `panelClassName`, the near-white panel for a framed DescriptionList; a group of related tiles is a `CardGroup`, not this panel.

## Setup in an app

```css
/* src/app/globals.css */
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@fieldtripagency/ui/theme.css";
```

`theme.css` is the only import the kit needs: it loads the faces.
`next.config.ts`: `transpilePackages: ["@fieldtripagency/ui"]` (ui ships source; core and next ship compiled JS).
The template installs every peer the catalog needs.

## Look: the Fieldtrip look, and how an app varies it

Every app gets the Fieldtrip look from `theme.css`: grey canvas, white panel, pill controls,
SwissNow titles, the Fieldtrip palette. Record under "Look" in the app's `AGENTS.md` one line per
override (the token, the value and why), or "Fieldtrip default".

- Allowed, in `globals.css` after the import: `--radius`; density (`--gap-*`, `--card-padding`,
  `--item-padding-x|y`, `--page-padding`); `--brand`; `--font-display` only for a product that cannot use SwissNow;
  the app's own category colours as `--color-<name>` in `@theme`, passed to `color` props.
- Never: classes that restyle a kit component, shadows, borders or radii beside the roles, a second
  display face, a dark theme.
- Signature surfaces (a game board, a canvas, a hero) stay free, built in the app on the tokens and
  roles.

## Before you say it is done

Look at what you built, the way a user will:

1. Run the app (`bun dev`) and open each page you changed at 1440px and 390px wide. Use your
   browser tool, or a Playwright screenshot.
2. Compare it with its [page pattern](#page-patterns) and check: content never touches a border
   or edge; one gap step per level; one primary action per page; text takes the type roles;
   nothing overflows or wraps a title at 390px; empty, loading and error states render.
3. Fix what is off before reporting. Say in the report which pages and widths you looked at; if
   you could not run the app, say so.

## Adding or changing a component

Do it in `ft-toolkit/packages/ui/src/components`, add or update its story in `packages/ui/stories`
(`bun run storybook`; stories are grouped like the catalog, render every variant and size from a
declared list, and use the neutral data in `stories/lib/fixtures.ts`), add it to the Catalog
above (a test enforces this), then `bun run sync <app-dir>`. Domain compositions tied to one app's
data stay in the app; a generic one comes here once its "Toolkit proposal" issue is approved.
