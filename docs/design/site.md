# The site

What the site is for and how its pages behave. The look is in `look.md`. Where this
document and the code disagree, the code is right and this document is fixed.

## Purpose

The owner uses the site mostly on a phone, mostly to pull up a saved code to type into the
game; building a new code comes second. So:

1. Saved codes are the combi page's main content. Copying one takes one tap.
2. The site works from 390px wide with nothing clipped, and uses the room on wide screens.
3. Thai and English, Thai by default.
4. Saved data can be backed up and restored, because `localStorage` belongs to one domain
   and one browser.
5. A non-production build says what it is, at a glance.

## Rules

- **The combi wire format does not change** for the site's sake: the codec, its character
  tables, the loadout grammar and the full-code form (see the `project-combi-codec` skill).
- **Game item names stay in English** in both languages: cookies, pets, treasures, boosts,
  random boosts, cookie powers and episodes. They come from cookierunhub.com, which has
  English names only.
- **No accounts, no server, no sync.** Data stays in the browser. The site is static files
  on Cloudflare; no Worker code fetches anything.
- **Nothing shared stops working**: a shared link, a backup file or an older text backup
  always opens, and saved codes are never lost or silently changed.

## Frame (every page)

- **Top bar**: ☰, the page title (the page's only `<h1>`), and in a preview a `pr-<n>`
  badge.
- **Environment line**: a 3px line under the top bar, blue for development, purple for
  local, amber for preview, none for production.
- **Sidebar**: Home, then each tool (icon and name, the current one marked), and Settings
  pinned to the bottom.
  - From 1100px: in the page; ☰ switches between the full sidebar and a 60px icon rail.
    Open or closed is remembered per browser.
  - 700–1099px: the rail; ☰ opens the full sidebar over the page.
  - Under 700px: hidden; ☰ slides it in over the page with a scrim.
  - Over the page it closes on the scrim, on Escape and on following a link.

## Pop-ups

Three kinds, all one `Overlay`: a side panel from the right from 700px, the same panel as a
bottom sheet below 700px, and a centred dialog for an important answer only. What belongs to
a row or to the page opens in place instead, under what was pressed, and folds on a second
press: Share, the Settings rows, archiving a row. The editor is never a pop-up.

## Home

A one-line intro, **Latest saved codes** (the three newest codes in use, each with its
tiles, loadout icons, note and Copy; "See all" goes to the combi page; hidden when there
are none), and a card per tool.

## Combi page

### The saved list

- **Top**: New code, search, Filter (with a count of active picks) and Sort. A status line
  gives the count, a removable tag per active pick, and the current sort.
- **Search** matches the full code, the cookie and pet names and the note; every word must
  match.
- **Filters**: goal, mode, episode (those in use), cookie (those in use, most used first),
  rounds (with or without), and status (In use by default, Archived, All). Each choice shows
  how many codes it would leave. Filters are not remembered.
- **Sorts**: date saved (the default, newest first), goal, episode, score, money, exp,
  boxes, time, rounds, and code A–Z, each with a natural order and its reverse. Codes with
  nothing to rank by stay last. The sort is remembered.
- The filter and sort panel docks beside the list from 1100px and opens as a side panel or
  sheet below it.
- **A row** shows the cookie with its pet, the 10 characters, tags for archived, mode,
  episode and goals, the goals' stats and time, and the round count. Opened, it lists the
  run, results, team, treasures, boosts, random boost, cookie power+ and note, each with a
  way into the editor on that tab, then the save date and the actions: Delete (two
  presses), Archive or Restore, Share, Copy and Edit. Several rows can be open at once.
- **Copy always copies the 10 characters**, the part typed into the game.
- **Archive** asks what replaced the code: nothing, or another code in use (by episode,
  newest first within each). An archived code keeps its place, note and rounds, leaves the
  In use list and Home, and links to its replacement.

### The editor

- New code, Edit or a row's line open the editor **in the list's place at every width**,
  with ← back to the list in its header. Opening it adds a browser history step, so Back
  returns to the list, scrolled where it was. The address shows `#<code>` as the build
  changes.
- **Header**: "New code" or "Edit code", Copy, Share (in place, under the code), Save (or
  Update when the build differs from the saved code), and ⋯ with Type a code, Reset, Save as
  new and Delete (two presses, as on a row; closing the menu takes the first back). Ctrl or
  Cmd+Enter saves.
- **The code**: the 10 characters as tiles, a one-line summary, and the full code under it.
  Each part of the code jumps to the field that writes it.
- **Type a code** reads a code back into the build, dropping every space as it is typed and
  keeping the note and rounds. A code pasted anywhere on the page opens too.
- **Tabs**: Main (mode, goal, episode, floor for the tower, starting action), Cookies
  (cookie, relay, pet), Treasures (three slots, exact order, levels), Boosts (boosts, random
  boost, cookie power+) and Run log (note and rounds). The last tab is remembered.
- Episodes, boosts, cookie powers and the roles are picture tiles; the random boost, with no
  pictures, is pills. The cookie, relay, pet and treasure pickers open as a side panel or
  sheet; a role's pick closes it, the treasure picker stays open for several picks.
- **Help by field**: a `?` after each field label shows a short explanation, in the current
  language, with the code slots it writes.

### Rounds

A saved code keeps a list of rounds, each with score, money, exp, boxes (0–5) and time in
seconds, all optional. The run log edits them as a table with an average row. The average
row and the list show each stat's average, rounded for reading, and for boxes the most common
count with its share, such as `2 (80%)`.

### Sharing

Share shows two values, each with Copy:

- **Link**: `/combi-name/#<code>?note=…&round=…`, the note as base64url and one `round=`
  per round, plus Share to app where the browser has it. A link without `round=` may carry
  stat ranges (`&money=12000-15000`), read as rounds.
- **Full code**: the loadout and the 10 characters (`<loadout>-<combi>`), which Type a code
  reads back with cookie, pet and treasures.

A link's note and rounds are offered, not saved, until Save; a link to a code already saved
opens the saved one.

## Settings

Rows, each opening in place under itself:

- **Appearance**: Language (ไทย, English) and Theme (System, Dark, Light), switched in
  place.
- **Storage**: `<used> / 5.0 MB (<percent>)` and a bar on the row; opened, the counts
  (saved codes, rounds logged, codes with rounds, codes with a note, first and last save)
  and site storage from `navigator.storage.estimate()`. The 5 MiB limit is approximate.
- **Back up**: download `cr-tools-YYYY-MM-DD.json`, or the same JSON as text with Copy. The
  file holds `combi-codes` with `version` and `exportedAt` beside it, so other tools can add
  their own fields.
- **Restore**: from the clipboard, a file, a link or pasted text. A file restores at once
  when it holds something new; the others first show what was found ("Found 3 codes: 2 new,
  1 already saved"). A link may be any http(s) address; a Gist or PasteFox share page is
  rewritten to its raw address. Restoring merges and skips codes already saved, and skips
  bad entries, listing each by position or line with why. Older text backups restore too.
- **Delete all**: a danger dialog that starts on Cancel.
- **About**: the environment on the row; opened, the details below.

  | Item                             | Development | Local      | Preview           | Production |
  | -------------------------------- | ----------- | ---------- | ----------------- | ---------- |
  | Environment                      | ✓           | ✓          | ✓                 | ✓          |
  | Built, in the viewer's time zone | –           | ✓          | ✓                 | ✓          |
  | Source                           | repository  | repository | branch and `#<n>` | repository |
  | Commit                           | –           | –          | ✓                 | ✓          |
  | Changelog                        | –           | –          | –                 | ✓          |

## Language

Every interface string is in Thai and English, in one typed catalogue per language
(`src/lib/i18n/`); a test fails when a key is missing from either. Thai is the default; the
choice is made in Settings, remembered per browser, applied before first paint, and set on
`<html lang>`. A saved note is never translated.

## Storage

| Key                      | Holds                                                                       |
| ------------------------ | --------------------------------------------------------------------------- |
| `combi-name:saved:v2`    | the saved codes, newest first, each with its note, rounds and archive state |
| `combi-name:saved`       | the stat-range list, read once into `combi-name:saved:v2` and never written |
| `combi-name:list-sort`   | the list's sort                                                             |
| `combi-name:tab`         | the editor's last tab                                                       |
| `frame:sidebar`          | the sidebar open or closed, from 1100px                                     |
| `frame:panel-width:<id>` | a resizable panel's width                                                   |
| `lang`, `theme`          | the language and the theme (no `theme` means the system's)                  |

## Build information

The deploy workflows pass `PUBLIC_DEPLOY_ENV`, `PUBLIC_COMMIT_SHA`, `PUBLIC_BUILT_AT`, and
for previews `PUBLIC_PR_NUMBER` and `PUBLIC_BRANCH`; production alone passes
`PUBLIC_GTM_ID`. The environment is `development` under `astro dev`, `preview` or
`production` from `PUBLIC_DEPLOY_ENV`, and `local` for any other build.
