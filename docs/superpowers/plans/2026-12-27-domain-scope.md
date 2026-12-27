# 领域范围与工作页 Implementation Plan

**Goal:** 笔记、目标、项目的领域写进网址；BTS、Space 页各自加内容。
**Architecture:** 全在 `index.html`。路由那段加「范围」，三个列表页从当前网址读范围；工作页加三格，`station-waits` 走现有同步。
**Spec:** `docs/superpowers/specs/2026-12-27-domain-scope-design.md`

## Review Focus
- 网址里的领域被删了、写错了：落到「全部」页，不报错（test-nav）
- `goals:interest` 这种没有目标的领域：落到「全部目标」（test-nav）
- 在学业笔记里把笔记存到别的领域：跟过去，后退正常（浏览器走一遍）
- 等回复的日期填了将来：显示「今天」，不出现负数（test-days）
- 超长、带 `<script>` 的内容，390 宽：不顶破、当文字显示（浏览器走一遍）

## Tasks
- [x] 1. 路由：`scopeOf(h)`、`pageHash`、`pageName`、`parentOf`、`navTargetOf` 认得 `页:领域`。测试 `dev/test-nav.js`
- [x] 2. 三个列表页按范围显示，「全部内容」入口和标签。所有入口改用带领域的网址
- [x] 3. `station-waits`，`waitList(side)`、`waitText(n)`。测试 `dev/test-days.js`、`dev/test-sync.js`
- [x] 4. 工作页：下一步、等回复、最近的笔记、待办一行
- [x] 5. 浏览器走一遍，更新 README、PRODUCT、`dev/`，`sw.js` 的 `V` 加一
