# Sugar Rush: the look

Every page, panel and pop-up shares one look, Sugar Rush, built from one token set and a
few shared parts. Where this document and the code disagree, the code is right and this
document is fixed.

## Rules

1. A component reads tokens from `src/styles/tokens.css`, never literals: no colour
   literal, no numeric `z-index`, no `border-radius` or `box-shadow` that is not a token,
   `0` or `none`. `tests/styles/look.test.ts` checks every component, layout, page and
   stylesheet, with no exceptions.
2. Every pop-up is an `Overlay`; every card, box and row is a `Surface`.
3. Labels are sentence case with no letter-spacing; only codes may be spaced. Thai never
   gets letter-spacing, clipped marks or a face without Thai.
4. No phone width from 390px clips or scrolls sideways.
5. On a touch screen (`pointer: coarse`) every button, chip, segmented option, input and
   icon button is at least `--tap` (2.75rem).

## The look

Candy stickers. Every surface has a thin outline in `--ink` and a hard shadow offset down
and right in the same colour, so it reads as a sticker on the page. A button's shadow is
smaller and disappears when pressed: the button moves into the space the shadow held. The
picked option in a segmented control, a chip or the current saved code is yellow
(`--pick`). The page background has a faint dot grid. Headings and controls use Mitr; body
text uses IBM Plex Sans Thai; codes use JetBrains Mono. The palette is muted on purpose:
pink, yellow and teal stay recognisable but sit close to the neutrals.

### Colour

Dark is the default. Light applies under the system preference (unless
`data-theme="dark"`) or an explicit `data-theme="light"`. Only colours change with the
theme.

| Token           | Dark                | Light                 | Use                                                |
| --------------- | ------------------- | --------------------- | -------------------------------------------------- |
| `--bg`          | `#1c1620`           | `#faf6f8`             | page                                               |
| `--surface`     | `#262029`           | `#fff`                | cards, rows, pop-ups                               |
| `--surface-2`   | `#201a23`           | `#f4ecf0`             | sunken: inputs, segmented track, code tiles        |
| `--hover`       | `#2f2833`           | `#f8f1f4`             | hovered surface                                    |
| `--text`        | `#f1e9f2`           | `#2e2433`             |                                                    |
| `--muted`       | `#ab9eb0`           | `#75687b`             | secondary text                                     |
| `--line`        | `#372e3b`           | `#ecdfe5`             | dividers, dot grid                                 |
| `--ink`         | `#5d4f63`           | `#4b3d52`             | outlines and sticker shadows                       |
| `--accent`      | `#e27a9a`           | `#c9466f`             | primary button fill, current-item mark, focus ring |
| `--accent-deep` | `#a8506d`           | `#8e2f4e`             | the primary button's shadow                        |
| `--on-accent`   | `#1c1620`           | `#fff`                | text on `--accent`                                 |
| `--secondary`   | `#6cc7b2`           | `#3f9f8a`             | secondary button outline and shadow                |
| `--pick`        | `#e6c66e`           | `#f2d27a`             | picked option                                      |
| `--on-pick`     | `#1c1620`           | `#2e2433`             | text on `--pick`                                   |
| `--code`        | `#c2b0ec`           | `#6a4bb0`             | combi codes                                        |
| `--danger`      | `#f07c86`           | `#c9424f`             |                                                    |
| `--on-danger`   | `#1c1620`           | `#fff`                | text on `--danger`                                 |
| `--success`     | `#30a46c`           | `#30a46c`             |                                                    |
| `--scrim`       | `rgb(5 2 10 / 60%)` | `rgb(46 36 51 / 35%)` | behind a pop-up                                    |
| `--evolved`     | `#4ade80`           | `#1b7a43`             | an evolved treasure's mark                         |
| `--blessed`     | `#ffd23f`           | `#a86800`             | a blessed treasure's mark                          |

Each run mode has a colour and a colour for the text on it: manual `--accent`, auto
`--secondary`, semi-auto `--pick` (`--mode-*`, `--on-mode-*`).

`--env` is the environment line under the top bar: blue `#3b82f6` for development, purple
`#a855f7` for local, amber `#f5a524` for preview, transparent for production, set by
`data-env` on `<html>`.

### Type

| Token         | Value                                                                       |
| ------------- | --------------------------------------------------------------------------- |
| `--font-head` | `"Mitr", "IBM Plex Sans Thai", system-ui, sans-serif`, weight 600           |
| `--font-ui`   | `--font-head`, weight 500, for buttons, tabs, chips and labels              |
| `--font-body` | `"IBM Plex Sans Thai", "Noto Sans Thai", "Thonburi", system-ui, sans-serif` |
| `--mono`      | `"JetBrains Mono", ui-monospace, sfmono-regular, menlo, monospace`          |

The faces are self-hosted from `@fontsource` packages and imported by `global.css`, so no
page view reaches a third-party font host. Body text is 14px with line height 1.45.

### Shape, spacing and stacking

| Token             | Value                                    | Use                                                    |
| ----------------- | ---------------------------------------- | ------------------------------------------------------ |
| `--radius`        | 14px                                     | cards, rows, pop-ups                                   |
| `--radius-sm`     | 10px                                     | inputs, list rows, tiles                               |
| `--radius-ctl`    | 999px                                    | buttons, segmented, chips, tags, toast                 |
| `--border`        | 1.5px                                    | outline width                                          |
| `--shadow`        | `2px 2px 0 var(--ink)`                   | surfaces                                               |
| `--shadow-pop`    | `4px 4px 0 var(--ink)`                   | pop-ups, toast                                         |
| `--shadow-btn`    | `2px 2px 0` plus the button's own colour | buttons; none when pressed, with `translate(2px, 2px)` |
| `--shadow-pop-at` | `4px 4px 0` plus a colour                | a danger dialog's shadow                               |
| `--pad`           | 12px                                     | inside a surface                                       |
| `--gap`           | 10px                                     | between items in a surface                             |
| `--stack`         | 8px                                      | between sibling surfaces in a list                     |
| `--ctl`           | 32px                                     | control height                                         |
| `--tap`           | 2.75rem                                  | touch target                                           |

Stacking, lowest first: `--z-raised` (1, a part raised in its own box), `--z-scrim` (15,
the sidebar drawer's scrim), `--z-sidebar` (20), `--z-topbar` (30), `--z-sheet` (40,
every `Overlay`), `--z-toast` (50).

## Shared parts

Tiers follow `tests/components/atomic.test.ts`.

### Atoms

- `Surface`: the sticker container. `kind` is `card` (outline and shadow), `sunken`
  (`--surface-2`, no shadow) or `row` (smaller shadow).
- `Button`: pill shaped, presses in. `primary` (`--accent` fill, `--on-accent` text,
  `--accent-deep` shadow) is the one main action of a group; a group has at most one.
  `secondary`, the default, is `--surface` with a `--secondary` outline and shadow, for
  every other action. `danger` (`--danger` fill) deletes; `ghost` (no fill or outline,
  `--muted`) cancels or clears. On hover the text keeps its contrast: `primary` and
  `danger` darken their fill, `secondary` tints its fill with 12% of `--secondary`,
  `ghost` takes `--hover`.
- `IconButton`: square, no outline, `--muted` until hovered. Close, back and "more".
- `Segmented`: a sunken outlined track; the picked option is `--pick` with an inner
  `--ink` outline.
- `Chips`: outlined pills; a picked chip is `--pick` and starts with a check mark.
- `Tabs`: an `--accent` underline, 4px, rounded top.
- `Tag`: the small sunken pill on a saved-list row (mode, goal, episode).
- `CodeTiles`: a combi name as ten tiles in `--mono` and `--code`.
- `Toast`: `--pick` fill, `--ink` outline, `--shadow-pop`.
- `EntryIcon`, `HelpToggle`, `ResizeEdge`, `NavItem`, `Text`: an item's picture, a field's
  `?` help, the drag edge of a resizable panel, a sidebar link, and one string in both
  languages.

### Molecules

- `Overlay`, the one pop-up, with two kinds. Both have a `--scrim`, a header with the
  title and an `IconButton` close, a scrolling body and an optional footer under a
  `--line` divider. Both take focus on open, return it on close, shut on Escape and on the
  scrim, and stack on `--z-sheet`.
  - `panel` slides in from the right, full height, from 700px (`RAIL_MIN_WIDTH`). Its left
    edge is a `ResizeEdge`: dragged, or focused and moved with ← and → in 16px steps (Home
    and End for the limits); a double-click resets it. Widths come from
    `#lib/panel-width`: at least 360px and at most 60% of the page, 460px by default,
    remembered per panel id under `frame:panel-width:<id>`. Below 700px the same panel is a sheet from the bottom, top
    corners rounded, up to 85% of the screen, with a grab handle: a drag up past 70% of
    the screen snaps it to full height, a drag down 100px closes it, and a tap (or ↑ and ↓
    when focused) toggles full height. It switches between side and sheet as the window
    crosses 700px, without closing.
  - `dialog` is centred, for an important answer only. `danger` outlines it and casts its
    shadow in `--danger`, for confirming what cannot be undone.
- `Panel`: a section in the page with `Overlay`'s head, body and foot spacing, so a page
  section, a side panel and a sheet look alike. Docked, it sits beside the content with a
  resize edge; with a back button it takes the page.
- `SettingsRow`: a `Surface` row that opens in place, its body under a dashed `--line`
  divider.
- `Field`: label in `--font-ui`; a sunken outlined input with a 3px accent ring on focus.
  A multi-line field is a 3-row `textarea`, resizable up and down only, with its
  character count under it.
- `CodeDisplay` uses `CodeTiles`. `EntryPicker`, `LoadoutIcons` and `ToolCard` read the
  tokens; `ToolCard` is a `Surface`.

### Where each pop-up is used

- The combi list's filter and sort panel docks as a `Panel` beside the list from 1100px
  (`DOCK_MIN_WIDTH`); below that it opens as an `Overlay` `panel`.
- The editor is a `Panel` that takes the list's place at every width. Its cookie, relay,
  pet and treasure pickers open as an `Overlay` `panel`.
- Delete all in Settings confirms in a `danger` `dialog` that starts on Cancel.
- Settings rows and Share open in place, never as a pop-up.
- The sidebar drawer keeps its own markup: it opens from the left and is not resizable.

## Checks

Colour, shadow and layout cannot be tested headless. A pull request that changes them
lists them as preview checks, in both themes, at 390px and at 1280px.
