---
name: 我的工作台 (My Workbench)
description: 按三大人生领域（工作、自己的兴趣、想从事的行业）组织的无色侧栏纯净极简个人工作台。
colors:
  primary-ink: "#171717"
  progress-jade: "#0c855d"
  domain-work: "#526071"
  domain-interest: "#0c855d"
  domain-industry: "#c2670a"
  neutral-bg: "#fafafa"
  surface-card: "#ffffff"
  surface-soft: "#f2f2f0"
  dot-inactive: "#dcdce0"
  border-hairline: "#e6e6e4"
  border-strong: "#cecfd2"
  text-primary: "#141517"
  text-muted: "#595e66"
  text-faint: "#6e737b"
  status-danger: "#b42318"
  status-warn: "#945600"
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
    backgroundColor: "{colors.primary-ink}"
    textColor: "{colors.surface-card}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "38px"
  button-secondary:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "38px"
  card-domain:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: "22px"
---

# Design System: 我的工作台

## Overview

**Creative North Star: "The Seamless Multi-Domain Desk"**

`我的工作台` refuses both the dark-sidebar corporate SaaS dashboard and cold geek HUDs. Its frame and left navigation rail share one unified whisper-neutral ground so navigation chrome recedes completely, leaving calm flat white planes for the user's three real life domains: current work (`工作`), personal creative/coding interests (`自己的兴趣`), and target short-video industry (`想从事的行业`).

All surfaces support automatic and manual light/dark parity via CSS `light-dark()`. Color never decorates containers; carbon ink claims the sole primary action, while restrained semantic dots and progress fills mark movement across the three life arenas.

**Key Characteristics:**
- Borderless unified shell where the left navigation rail and outer workspace share the same neutral ground (`#fafafa` light / `#0c0d0e` dark), divided only by a 1px hairline.
- Three-domain spatial balance on the first viewport: top cross-domain quick-capture bar, 7-day `三域节奏条` dot matrix, and three parallel domain cards.
- Flat 1px-bordered white cards at rest (`12px` radius) with zero drop shadows, paired with tabular numerals (`tabular-nums`) across every metric, date, and counter.

## Colors

95% of every viewport is pure neutral paper and carbon ink, allowing three restrained domain micro-accents to stay legible at a glance.

### Primary
- **Carbon Action Ink** (light `#171717` / dark `#f3f4f6`): Reserved for primary action buttons (`记下`, `新项目`, checked boxes, and completed milestone segments).
- **Progress Jade** (light `#0c855d` / dark `#34d399`): Reserved for active project progress bars, sync health dots, and the `自己的兴趣` domain marker.

### Secondary
- **Slate Work Marker** (light `#526071` / dark `#94a3b8`): Identifies `工作` in the weekly rhythm matrix and domain indicators.
- **Warm Industry Amber** (light `#c2670a` / dark `#f59e0b`): Identifies `想从事的行业（短视频）` in the weekly rhythm matrix and published performance highlights.

### Neutral
- **Unified Whisper Ground** (light `#fafafa` / dark `#0c0d0e`): Shared background for both the navigation rail and main canvas.
- **Flat Card Plane** (light `#ffffff` / dark `#141618`): Primary container surface for domain cards, panels, and inputs.
- **Soft Recessed Fill** (light `#f2f2f0` / dark `#1b1e22`): Active nav pill, stage counter tiles, and unfilled progress tracks.
- **Hairline Rule** (light `#e6e6e4` / dark `#23262a`): 1px structural borders and row dividers.

### Named Rules
**The Unified Rail Rule.** The left sidebar must always share the exact ground token of the main canvas (`--bg`), never a separate dark slab or tinted sidebar block.
**The Ink-For-Action, Jade-For-Progress Rule.** Buttons that trigger an action use Carbon Action Ink; green fills appear only where real progress or sync completion has occurred.

## Typography

**Display Font:** Manrope (`@font-face` self-hosted `fonts/manrope-latin.woff2`, with PingFang SC, Noto Sans SC, Microsoft YaHei, system-ui, sans-serif)
**Body Font:** Manrope (`@font-face` self-hosted `fonts/manrope-latin.woff2`, with PingFang SC, Noto Sans SC, Microsoft YaHei, system-ui, sans-serif)
**Label/Mono Font:** ui-monospace, Consolas, monospace (exclusively for `/skill` commands and fenced code blocks)

**Character:** Manrope provides geometric, open Latin and numeric forms while Noto Sans SC carries clean Simplified Chinese strokes without weight mismatch.

### Hierarchy
- **Display** (700, `clamp(24px, 2.5vw, 28px)`, 1.22): Page date header (`12月26日 周六`) and domain space titles, one per screen.
- **Headline** (700, `18px`, 1.35): Domain card titles (`工作`, `自己的兴趣`, `想从事的行业（短视频）`).
- **Title** (600, `15px–16px`, 1.4): Rhythm strip heading, project card names, and note titles.
- **Body** (400, `15px`, 1.55): Task titles, notes, and descriptions.
- **Label** (500–600, `12px–13px`, 1.4): Sub-panel headers (`14px` muted), timestamps, counts, and badges.

### Named Rules
**The Quiet Container Label Rule.** Sub-panel labels inside a workspace sit at `13px–14px` in muted ink so the user's tasks and projects outrank the box title.
**The Tabular Number Rule.** Every count, percentage, RM currency figure, and video metric applies `font-variant-numeric: tabular-nums`.

## Layout

Desktop uses a `232px` sticky left rail beside a fluid main workspace (`max-width: 1380px`, `clamp(22px, 3vw, 36px)` vertical and `clamp(20px, 3.6vw, 48px)` horizontal padding).
- On `#overview` ("今天"), content stacks in three clear bands: top date + quick-capture header, full-width 7-day `三域节奏条`, and a 3-column equal-width domain grid (`repeat(3, minmax(0, 1fr))`, `18px` gap).
- At `<=1120px`, the 3-column domain grid reflows to 2 columns; at `<=900px` it stacks to 1 column; at `<=760px`, the left rail transforms into a fixed bottom 5-slot tab bar (`今天`, 3 core domains, `更多` popover) respecting `env(safe-area-inset-bottom)` with zero horizontal scroll at `390px`.

## Elevation & Depth

Surfaces are strictly flat at rest. Hierarchy comes from tonal contrast between `#fafafa` ground, `#ffffff` cards, `#f2f2f0` recessed pills, and `1px` hairlines rather than drop shadows.

### Shadow Vocabulary
- **Control Lift** (`0 1px 2px rgba(16,18,20,.05)`): Active segmented control pill only.
- **Modal Float** (`0 20px 48px rgba(16,18,20,.18)`): `<dialog>` sheets, `⌘K` command palette, mobile `更多` popover, and undo toast.

### Named Rules
**The No-Ghost-Card Rule.** Never combine a resting card border with a blurred drop shadow, and never use zero-offset chromatic glow rings on focus.

## Shapes

Outer cards, rhythm banner, and the top quick-capture bar use `12px` corners; nested kanban columns and project tiles use `10px`; buttons, inputs, and nav pills use `8px`; small badges use `6px`; checkboxes use crisp `4px` rounded squares (`18px × 18px`). Nested radii are always smaller than their parent container.

## Components

### Buttons
- **Shape:** Gently rounded (`8px` radius, `38px` min-height).
- **Primary:** Carbon Action Ink fill with crisp inverted text (`#171717` / `#ffffff` in light; `#f3f4f6` / `#111315` in dark).
- **Secondary:** Card background with `1px solid` `--line2`, shifting to `--soft` on hover.

### Cards / Containers
- **Corner Style:** `12px` outer radius, `22px` internal padding on domain cards.
- **Background:** `--card` (`#ffffff` / `#141618`) over `--bg` (`#fafafa` / `#0c0d0e`).
- **Border:** `1px solid var(--line)`, zero shadow.

### Inputs / Fields
- **Style:** `8px` radius, `1px solid var(--line2)`, `16px` font size on form fields to prevent mobile zoom; top quick-capture bar groups borderless text input + soft domain `<select>` + primary `记下` button inside one `12px` bordered shell.
- **Focus:** Crisp `var(--ink)` border shift (`:focus-visible` uses a `2px solid var(--ink)` outline with `2px` offset), zero colored glow halo.

### Navigation
- **Desktop:** `232px` borderless rail on `--bg`, `14px` items (`40px` height, `8px` radius), active item highlighted via `--rail-on` (`#ebebea` / `#1e2227`) and `600` weight, domain rows marked with `8px` semantic dots and right-aligned tabular counts, `+ 添加领域` inline action below, `每周回顾` and `设置 · 黎记同步` anchored at the bottom.

### Three-Domain Rhythm Matrix (`三域节奏条`)
- Full-width card pairing domain legend links (with weekly totals) on the left against a 7-column (`周一`–`周日`, `max-width: 620px`) dot matrix on the right; each weekday renders 3 rows of `7px` dots (`--dot-off` `#dcdce0` light / `#2e333b` dark when inactive) encoding daily activity across Work, Personal Interests, and Target Industry.

## Do's and Don'ts

### Do:
- **Do** write every color token with `light-dark(lightValue, darkValue)` so light and dark themes stay synchronized in a single declaration.
- **Do** route every new feature or quick-capture entry cleanly into one of the user's domains (`工作`, `自己的兴趣`, `想从事的行业`, or custom domains) rather than adding top-level tool menus to the sidebar.
- **Do** use authored `1.5px–1.8px` stroke inline SVGs for all icons and preserve `:focus-visible`, skip links, and `overflow-wrap: anywhere` on user-authored text.

### Don't:
- **Don't** reintroduce a dark or colored left sidebar in light mode, or split the workbench back into 10+ flat tool links in primary navigation.
- **Don't** use Unicode emoji as UI icons, eyebrow kickers above headings, `>1px` colored left borders, or colored `box-shadow` focus glows.
- **Don't** use empty-state clichés like `暂无数据`; always state what the user can do next in plain, friendly Chinese.
