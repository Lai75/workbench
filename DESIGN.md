---
name: 我的工作台 (My Workbench)
description: 深灰底的个人工作台，按人生领域组织，只有一个亮色。
colors:
  shell: "#131416"
  ground: "#1c1d20"
  card: "#212327"
  group-bar: "#292b30"
  line: "#2c2f34"
  text-primary: "#eceef1"
  text-muted: "#a9adb6"
  accent: "#6fcbb3"
  action: "#e6e8eb"
  action-ink: "#1a1b1e"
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
  group-bar:
    backgroundColor: "{colors.group-bar}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.xs}"
    padding: "0 12px"
---

# Design System: 我的工作台

## Overview

**Creative North Star: a dark professional tool, like Linear**

The user asked for this after rejecting heavy colour and themed shapes (tinted pages, folders, drawers, a yellow notepad). Keep it plain. The memorable thing is density and order: grey group bars with compact rows under them.

**Key Characteristics:**
- Dark only. `<html data-theme="dark">` is fixed and does not follow the system.
- The shell (rail) is darkest. The content sits in it as one inset panel with a 1px border.
- Content is grouped by grey bars, not by boxes. Each bar holds the title, count, `看全部` or `打开`, and `新增`.
- `今天`: left column is what to do (工作, 生活), right column is what is moving (自己的兴趣, 想发展的).

**What goes where:**
- `工作`: work todos (黎记 `工作` list), SharePoint and Pace/Space projects, links. Project tasks stay inside the project and never appear in the todo list.
- `自己的兴趣`: projects, ideas, notes, skills.
- `想发展的`: short videos, plus any direction the user adds. A direction is a project with `domain: "industry"`, so tasks, progress and sync are the project ones.
- `生活`: every other 黎记 list, goals, services and costs.
- Never guess an area from words in a note or goal title. Use what the user picked (`picked`), then the project type.

## Colors

Neutral greys carry the interface. Values live in `:root` in `index.html`.

### Named Rules
**The One Accent Rule.** `--acc` is for progress, finished things and sync health. Do not use it for buttons, links or decoration.
**The Small Signal Rule.** Amber for due today or soon, red for late, small dots for project status. Areas have icons, not colours.
**The Contrast Rule.** `--faint` and `--muted` stay at 4.5:1 or better on `--shell`, `--bg`, `--card` and `--soft`.

## Typography

**Display Font:** Manrope (`@font-face` self-hosted `fonts/manrope-latin.woff2`, with PingFang SC, Noto Sans SC, Microsoft YaHei, system-ui, sans-serif)
**Body Font:** Manrope (`@font-face` self-hosted `fonts/manrope-latin.woff2`, with PingFang SC, Noto Sans SC, Microsoft YaHei, system-ui, sans-serif)
**Label/Mono Font:** ui-monospace, Consolas, monospace (exclusively for `/skill` commands and fenced code blocks)

**Character:** Manrope provides geometric, open Latin and numeric forms while Noto Sans SC carries clean Simplified Chinese strokes without weight mismatch.

### Hierarchy
- **Display** (700, `clamp(24px, 2.5vw, 28px)`, 1.22): Page date header (`12月26日 周六`) and domain space titles, one per screen.
- **Headline** (600, `14px`, 1.4): Group bar titles inside an area.
- **Title** (600, `15px–16px`, 1.4): Project card names, and note titles.
- **Body** (400, `15px`, 1.55): Task titles, notes, and descriptions.
- **Label** (500–600, `12px–13px`, 1.4): Timestamps, counts, and badges.

### Named Rules
**The Tabular Number Rule.** Every count, percentage, RM currency figure, and video metric applies `font-variant-numeric: tabular-nums`.

## Layout

Desktop uses a `232px` sticky left rail beside a fluid main workspace (`max-width: 1380px`, `clamp(22px, 3vw, 36px)` vertical and `clamp(20px, 3.6vw, 48px)` horizontal padding).
- `今天`: date and quick capture, then two columns of groups.
- Area pages: two columns of groups, `32px` between columns.
- At `<=900px` both become one column. At `<=760px` the rail becomes a fixed bottom bar (`今天`, four areas, `更多`), with no horizontal scroll at `390px`.
- Every page except `今天` has a sticky back link at the top. It returns to the page the user came from, or to the parent area.

## Elevation & Depth

Surfaces are strictly flat at rest. Hierarchy comes from grey steps (`--shell`, `--bg`, `--card`, `--soft`) and `1px` hairlines, not drop shadows.

### Shadow Vocabulary
- **Modal Float** (`0 20px 48px rgba(16,18,20,.18)`): `<dialog>` sheets, `⌘K` command palette, mobile `更多` popover, and undo toast.

### Named Rules
**The No-Ghost-Card Rule.** Never combine a resting card border with a blurred drop shadow, and never use zero-offset chromatic glow rings on focus.

## Shapes

Panels and the quick-capture bar use `12px`; nested kanban columns and project tiles use `10px`; buttons, inputs, and nav pills use `8px`; small badges use `6px`; checkboxes use crisp `4px` rounded squares (`18px × 18px`). Nested radii are always smaller than their parent container.

## Components

### Buttons
- **Shape:** Gently rounded (`8px` radius, `38px` min-height).
- **Primary:** `--strong` fill (near white) with `--strong-ink` text. One per page.
- **Secondary:** Card background with `1px solid` `--line2`, shifting to `--soft` on hover.

### Cards / Containers
- **Corner Style:** `12px` outer radius, rows at `20px` side padding.
- **Background:** `--card` over `--bg`.
- **Border:** `1px solid var(--line)`, zero shadow.

### Inputs / Fields
- **Style:** `8px` radius, `1px solid var(--line2)`, `16px` font size on form fields to prevent mobile zoom; top quick-capture bar groups borderless text input + soft domain `<select>` + primary `记下` button inside one `12px` bordered shell.
- **Focus:** Crisp `var(--ink)` border shift (`:focus-visible` uses a `2px solid var(--ink)` outline with `2px` offset), zero colored glow halo.

### Navigation
- **Desktop:** `232px` rail on `--rail`, `36px` items with a line icon, active item on `--rail-on`, count of open items on the right.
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
