---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface Brief: index.html

- **Scope:** Whole single-file web application (`index.html`), led by `#overview` ("今天") and the Domain Space views (`#domain-work`, `#domain-interest`, `#domain-industry`, plus user-added domains) and all detail/utility views.
- **Mode:** Operate
- **Approved Comp / Critique Reference:** `.impeccable/mocks/comp-3-geist-domains.jpg`

## Audience & Task
Single desktop user balancing three distinct life arenas — current work (`工作`), personal coding/creative interests (`自己的兴趣`: side projects, idea inbox, AI skills, services), and target career industry (`想从事的行业`: short-video production pipeline, published performance review, teardown notes, career milestones).

## Constraints
- Preserve 100% of existing Liji (`liji-app`) Supabase sync, `localStorage` keys (`station-*`, `shiji-*`), offline queue, `dev/test-sync.js`, `dev/test-week.js`, `dev/harness.html`, and accessibility redlines (`:focus-visible`, skip link, `prefers-reduced-motion`, safe `<script>` escaping).
- Never leak development metadata into `index.html`.

## Direction contract

THESIS: Organize the personal workbench by the user's three real life domains (Work, Personal Interests, Target Short-Video Industry) instead of eleven fragmented tool menus, refusing the dark-sidebar SaaS dashboard rut through a unified borderless monochrome shell.

OWN-WORLD: Unified `#FAFAFA` (`#0C0D0E` dark) whisper-neutral frame shared seamlessly by the borderless left rail and page ground; `#FFFFFF` (`#141618` dark) flat cards with `1px solid #E6E6E6` (`#25282C` dark) hairlines and zero drop shadows; `#171717` (`#F3F4F6` dark) carbon-black primary action pill; restrained domain micro-accents (`#64748B` slate for Work, `#0D9468` jade for Interests/progress, `#D97706` amber for Short-Video Industry).

STORY: Opening the desktop browser immediately shows whether this week's effort is balanced across Work, Interests, and Short-Video transition, lets the user capture a thought into any domain in one Enter keystroke, and lets them enter any domain space without noise from the others.

FIRST VIEWPORT: Left 224px borderless `#FAFAFA` rail (`我的工作台`, active `#EFEFEF` pill `今天`, `领域` group with `工作`, `自己的兴趣`, `想从事的行业`, `+ 添加领域`, bottom `每周回顾` and `设置 · 黎记已同步`). Main canvas top row pairs the bold date (`12月26日 周六` + status chip) on the left with a pill-framed cross-domain quick-capture bar (`随手记一笔…` + domain select + carbon-black `记下` button) on the right; second row is the full-width `三域节奏条 · 本周平衡` card with Mon–Sun 3-row domain dot matrices; third row is a 3-column equal-width grid of `工作`, `自己的兴趣`, and `想从事的行业（短视频）` cards.

FORM: Geist / Notion Calendar borderless monochrome multi-domain workbench, grounded safer-register candidate 2, seed:a4d7f489dc8e6737.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
