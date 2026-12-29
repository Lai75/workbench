# 工作分页自己取名 Implementation Plan

**Goal:** 「工作」下面的分页可以自己加、改名、删除；新用户不分页；以前就在用的人照旧有 BTS 和 Space。
**Architecture:** 全在 `index.html`。写死的 `SIDES` 换成 `sides()`，从 `station-settings` 的 `workPages` 算出来，走现有同步。没分页时领域的键是 `work`，有分页是 `work:<id>`。
**Spec:** `docs/superpowers/specs/2026-12-29-work-pages-design.md`

## Interfaces
- `sides(): [id, 名字][]`，`sideName(id)`，`workKey(side)`：`''` → `work`，`'bts'` → `work:bts`
- `guessSide(text)`、`sideOf(own, text)`：存的 id 还在就用它，不然看名字，再不然第一页；没分页是 `''`
- `usedBefore()`：以前就在用；`oldUser` 记着结果，每次 `renderAll` 再看一次

## Review Focus
- 新用户加了工作项目、写了记录：不会突然冒出 BTS 和 Space（test-domains）
- 旧用户在没登录的新设备上先加了一页再登录：BTS 和 Space 还在（test-domains）
- 正开着的那一页在别的设备被删了：落到「工作」，不报错；筛选也跟着清掉（浏览器走一遍）
- 名字超长、带 `<script>`：不顶破、当文字显示（浏览器走一遍）
- 一页都没有时按「上一周」、复制汇报、记待办都正常（浏览器走一遍）

## Tasks
- [x] 1. `sides()`、`usedBefore()`、归类跟着分页走。测试 `dev/test-domains.js`
- [x] 2. 汇报、等回复、工作记录认得没分页。测试 `dev/test-days.js`
- [x] 3. 路由认得没分页的 `notes:work`、`projects:work`。测试 `dev/test-nav.js`
- [x] 4. 页面：没分页的「工作」、加一页、改名、删除、三页以上的 ⇄
- [x] 5. 「短视频」可以改名、删除、再加，新用户没有：`videoOn()`、`videoName()`。测试 `dev/test-domains.js`、`dev/test-nav.js`
- [x] 6. 浏览器走一遍，更新 README、PRODUCT、DESIGN、`dev/`，`sw.js` 的 `V` 加一
