---
name: 我的工作台 (My Workbench)
description: 按五个人生领域（工作、学业、自己的兴趣、想发展的、生活）组织的个人工作台，每个领域一种颜色。
colors:
  domain-work: "oklch(0.47 0.12 250)"
  domain-interest: "oklch(0.46 0.085 158)"
  domain-industry: "oklch(0.51 0.11 65)"
  domain-life: "oklch(0.5 0.11 12)"
  domain-study: "oklch(0.48 0.13 300)"
  ground: "oklch(0.875 0.026 245)"
  card: "oklch(0.945 0.013 245)"
  block: "oklch(0.8 0.052 245)"
  rail: "oklch(0.815 0.036 245)"
  action: "oklch(0.33 0.06 245)"
  action-ink: "oklch(0.965 0.016 245)"
  text-primary: "oklch(0.25 0.045 245)"
typography:
  display:
    fontFamily: "Manrope, Noto Sans SC, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.22
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Manrope, Noto Sans SC, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Manrope, Noto Sans SC, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "Manrope, Noto Sans SC, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Manrope, Noto Sans SC, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
    fontFeature: "tnum"
rounded:
  xs: "6px"
  sm: "8px"
  md: "10px"
  lg: "12px"
spacing:
  xs: "6px"
  sm: "12px"
  md: "18px"
  lg: "24px"
  xl: "36px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.action-ink}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "38px"
  button-secondary:
    backgroundColor: "{colors.card}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "38px"
  block-domain:
    backgroundColor: "{colors.block}"
    textColor: "{colors.text-primary}"
    rounded: "18px"
    padding: "22px 24px"
---

# Design System: 我的工作台

## Overview

**Creative North Star: "Five rooms, five colours"**

The user sorts life into areas, so colour is the map. Each area owns one hue, and opening an area turns the whole page (rail, ground, cards, buttons, progress) to that hue. The user knows where they are before reading a word. No surface is pure white or pure black.

**Key Characteristics:**
- `今天` opens with a 7-day strip (todos, video dates and renewals, each in its area colour), then one solid colour block per area. Each block has two short lists.
- Every area can take any of the 12 hues in `PALETTE`, picked in the area's edit form and stored as `hue`. The hues above are only defaults, so never hard-code an area's colour.
- Dark is the default (`<html data-theme="dark">`). The user can pick light in 设置; it is stored per device in `localStorage["wb-look"]`, is not synced, and does not follow the system.
- An area page has two columns of panels, one kind of thing per panel: title, count, `看全部`, `新增`, then the most recent few.
- The rail lists areas only. Tools live inside their area.

**What goes where:**
- `工作`: work todos (黎记 `工作` list), projects and links, split into two sub pages, never side by side: `BTS` (default) and `Space` (name contains Space/Pace, or the user moved it with the swap icon). Project tasks stay inside the project and never appear in the todo list.
- `学业`: todos from the 黎记 `学习` list, projects, goals and notes the user files under it (hue 300).
- `自己的兴趣`: projects, ideas, notes, skills.
- `工作` and `想发展的` each have an editable home page (todos from all sub pages, a memo, projects or directions) above their sub pages.
- `想发展的`: sub pages, never one mixed page: short videos, and one page per direction the user adds. A direction is a project with `domain: "industry"`, so tasks, progress and sync are the project ones.
- `生活`: every other 黎记 list, goals, services and costs.
- Never guess an area from words in a note or goal title. Use what the user picked (`picked`), then the project type.

## Colors

All colour tokens are `oklch(L C var(--h))` inside `light-dark()`, declared on `:root,.tone`. `--h` is the hue and `--k` scales chroma. `setTone()` sets both on `<html>` for the current page; `.tone` lets one block carry its own hue.

| Area | `--h` |
| --- | --- |
| 工作 | 245 |
| 自己的兴趣 | 158 |
| 想发展的 | 75 |
| 生活 | 12 |
| 今天、回顾、设置 | 240 with `--k: .4` |

Custom areas map their stored colour to a hue in `DOM_HUES`.

### Named Rules
**The No White Rule.** Lightest surface is `--card` at L .945 with visible tint. Do not add `#fff`.
**The One Hue Rule.** A page uses its own hue only. Exceptions: status colours (late, soon, project status) and the area dots in the rail.
**The Contrast Rule.** `--faint` and `--muted` must stay at 4.5:1 or better on `--bg`, `--card`, `--soft` and `--block`, for every hue, in both themes.

## Typography

**Display Font:** Manrope (`@font-face` self-hosted `fonts/manrope-latin.woff2`, with PingFang SC, Noto Sans SC, Microsoft YaHei, system-ui, sans-serif)
**Body Font:** Manrope (`@font-face` self-hosted `fonts/manrope-latin.woff2`, with PingFang SC, Noto Sans SC, Microsoft YaHei, system-ui, sans-serif)
**Label/Mono Font:** ui-monospace, Consolas, monospace (exclusively for `/skill` commands and fenced code blocks)

**Character:** Manrope provides geometric, open Latin and numeric forms while Noto Sans SC carries clean Simplified Chinese strokes without weight mismatch.

### Hierarchy
- **Display** (700, `clamp(24px, 2.5vw, 28px)`, 1.22): Page date header (`12月26日 周六`) and domain space titles, one per screen.
- **Headline** (700, `18px`, 1.35): Panel titles inside an area. Area names on `今天` blocks are `22px`.
- **Title** (600, `15px–16px`, 1.4): Project card names, and note titles.
- **Body** (400, `15px`, 1.55): Task titles, notes, and descriptions.
- **Label** (500–600, `12px–13px`, 1.4): Timestamps, counts, and badges.

### Named Rules
**The Tabular Number Rule.** Every count, percentage, RM currency figure, and video metric applies `font-variant-numeric: tabular-nums`.

## Layout

Desktop uses a `232px` sticky left rail beside a fluid main workspace (`max-width: 1380px`, `clamp(22px, 3vw, 36px)` vertical and `clamp(20px, 3.6vw, 48px)` horizontal padding).
- `今天`: date and quick capture, the 7-day strip, then a 2-column grid of area blocks (`16px` gap).
- Area pages: two columns of panels, `16px` gap.
- At `<=900px` both become one column. At `<=760px` the rail becomes a fixed bottom bar (`今天`, five areas, `更多`), with no horizontal scroll at `390px`.
- Every page except `今天` has a sticky back link at the top. It returns to the page the user came from, or to the parent area.

## Elevation & Depth

Surfaces are strictly flat at rest. Hierarchy comes from lightness steps of one hue (`--rail`, `--bg`, `--soft`, `--card`) and `1px` hairlines, not drop shadows.

### Shadow Vocabulary
- **Modal Float** (`0 20px 48px rgba(16,18,20,.18)`): `<dialog>` sheets, `⌘K` command palette, mobile `更多` popover, and undo toast.

### Named Rules
**The No-Ghost-Card Rule.** Never combine a resting card border with a blurred drop shadow, and never use zero-offset chromatic glow rings on focus.

## Shapes

`今天` blocks use `18px` corners; panels and the quick-capture bar use `12px`; nested kanban columns and project tiles use `10px`; buttons, inputs, and nav pills use `8px`; small badges use `6px`; checkboxes use crisp `4px` rounded squares (`18px × 18px`). Nested radii are always smaller than their parent container.

## Components

### Buttons
- **Shape:** Gently rounded (`8px` radius, `38px` min-height).
- **Primary:** `--strong` fill with `--strong-ink` text, a deep shade of the page hue (pale in dark mode).
- **Secondary:** Card background with `1px solid` `--line2`, shifting to `--soft` on hover.

### Cards / Containers
- **Corner Style:** `12px` outer radius, rows at `20px` side padding.
- **Background:** `--card` over `--bg`.
- **Border:** `1px solid var(--line)`, zero shadow.

### Inputs / Fields
- **Style:** `8px` radius, `1px solid var(--line2)`, `16px` font size on form fields to prevent mobile zoom; top quick-capture bar groups borderless text input + soft domain `<select>` + primary `记下` button inside one `12px` bordered shell.
- **Focus:** Crisp `var(--ink)` border shift (`:focus-visible` uses a `2px solid var(--ink)` outline with `2px` offset), zero colored glow halo.

### Navigation
- **Desktop:** `232px` rail on `--rail`, `40px` items, active item on `--rail-on`. Area rows carry an `8px` dot in the area colour and a count of open items.
- **Back link:** `44px` tall, sticky, names its destination.

## Do's and Don'ts

### Do:
- **Do** write every color token with `light-dark(lightValue, darkValue)` so light and dark themes stay synchronized in a single declaration.
- **Do** route every new feature or quick-capture entry cleanly into one of the user's domains (`工作`, `自己的兴趣`, `想发展的`, `生活`, or custom domains) rather than adding top-level tool menus to the sidebar.
- **Do** use authored `1.5px–1.8px` stroke inline SVGs for all icons and preserve `:focus-visible`, skip links, and `overflow-wrap: anywhere` on user-authored text.

### Don't:
- **Don't** split the workbench back into 10+ flat tool links in primary navigation.
- **Don't** use Unicode emoji as UI icons, eyebrow kickers above headings, `>1px` colored left borders, or colored `box-shadow` focus glows.
- **Don't** use empty-state clichés like `暂无数据`; always state what the user can do next in plain, friendly Chinese.
