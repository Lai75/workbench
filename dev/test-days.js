// 倒数、重要日子、工作记录的自检：从 index.html 抠出真代码来跑。跑：node dev/test-days.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, '找不到 ' + a); return src.slice(i, j); };
const at = iso => { // 假装今天是 iso
  class D extends Date{ constructor(...a){ if(a.length) super(...a); else super(iso + 'T10:00:00'); } }
  const ctx = vm.createContext({Date: D, ds: [], ws: [], wt: [], sd: [['bts', 'BTS'], ['space', 'Space']]});
  vm.runInContext(`const sides = () => sd, sideName = k => sd.find(x => x[0] === k)?.[1] || '', sideOf = own => sd.some(x => x[0] === own) ? own : sd[0]?.[0] || '', dates = () => ds, worklog = () => ws, waits = () => wt;
${cut('const localDate', '\nfunction ') /* localDate、todayStr、daysFromToday */}
${cut('function weekStart', 'function weekKey')}${cut('function weekRange', 'function allSteps')}${cut('/* 日子-开始', '/* 日子-结束 */')}`, ctx);
  return {ctx, run: (fn, ...a) => JSON.parse(JSON.stringify(vm.runInContext(fn, ctx)(...a)))};
};

const {ctx, run} = at('2026-12-27'); // 周日，所以这周是 12-21 到 12-27
// 每年的：今年过了算明年，今天就是当天；还没到的第一次照写的日子
assert.equal(run('nextDay', {date: '1968-01-05', yearly: true}), '2027-01-05');
assert.equal(run('nextDay', {date: '1968-12-27', yearly: true}), '2026-12-27');
assert.equal(run('nextDay', {date: '1968-12-26', yearly: true}), '2027-12-26');
assert.equal(run('nextDay', {date: '2028-03-01', yearly: true}), '2028-03-01');
assert.equal(run('nextDay', {date: '2020-01-05'}), '2020-01-05');
assert.equal(at('2027-01-10').run('nextDay', {date: '2004-02-29', yearly: true}), '2027-02-28');
assert.equal(at('2028-01-10').run('nextDay', {date: '2004-02-29', yearly: true}), '2028-02-29');
// 近的在前，过了的在最后；学业和生活分开
ctx.ds.push({id: 1, title: '过了', date: '2026-12-20', dom: 'study'}, {id: 2, title: '考试', date: '2027-01-22', dom: 'study'}, {id: 3, title: '初稿', date: '2026-12-27', dom: 'study'}, {id: 4, title: '生日', date: '1968-01-05', yearly: true, dom: 'life'});
assert.deepEqual(run('dateList', 'study').map(x => [x.x.title, x.n]), [['初稿', 0], ['考试', 26], ['过了', -7]]);
assert.deepEqual(run('dateList', 'life').map(x => [x.x.title, x.n]), [['生日', 9]]);
assert.deepEqual([-7, 0, 9, 89, 150].map(n => run('daysText', n)), ['过了 7 天', '今天', '9 天', '89 天', '5 个月']);
// 汇报：只有那一边、那一周的，按日子排
ctx.ws.push({text: '改导航', side: 'bts', date: '2026-12-21', at: 1}, {text: '加审批', side: 'bts', date: '2026-12-22', at: 3}, {text: '修链接', side: 'bts', date: '2026-12-21', at: 2},
  {text: '订位表', side: 'space', date: '2026-12-23', at: 4}, {text: '上周的', side: 'bts', date: '2026-12-20', at: 0});
assert.equal(run('logReport', 'bts', 0), 'BTS 工作汇报（12月21日–12月27日）\n\n周一\n- 改导航\n- 修链接\n\n周二\n- 加审批');
assert.equal(run('logReport', 'space', 0), 'Space 工作汇报（12月21日–12月27日）\n\n周三\n- 订位表');
assert.equal(run('weekLogs', 'bts', -1).length, 1);
// 两边一起的汇报：没记录的那边不写
assert.equal(run('allReport', 0), run('logReport', 'bts', 0) + '\n\n\n' + run('logReport', 'space', 0));
assert.equal(run('allReport', -1), run('logReport', 'bts', -1)); assert.equal(run('allReport', -5), '');
assert.deepEqual([0, -1, -2].map(o => run('weekName', o)), ['这周', '上周', '12月7日–12月13日']);
// 等回复：等得久的在前，两边分开；日期填了将来的不出现负数
ctx.wt.push({id: 1, what: '权限', who: 'IT', side: 'bts', since: '2026-12-26'}, {id: 2, what: '报价', who: '供应商', side: 'bts', since: '2026-12-17'}, {id: 3, what: '菜单', side: 'space', since: '2026-12-27'}, {id: 4, what: '填错', side: 'bts', since: '2027-01-03'});
assert.deepEqual(run('waitList', 'bts').map(({x, n}) => [x.what, run('waitText', n)]), [['报价', '等了 10 天'], ['权限', '等了 1 天'], ['填错', '今天']]);
assert.deepEqual(run('waitList', 'space').map(({x, n}) => [x.what, run('waitText', n)]), [['菜单', '今天']]);
// 没分页的：全部在一起，汇报不写是哪一页；分页删掉的归第一页
ctx.sd = [['space', 'Space']]; assert.equal(run('weekLogs', 'space', 0).length, 4);
ctx.sd = []; assert.equal(run('weekLogs', '', 0).length, 4); assert.equal(run('waitList', '').length, 4);
assert.ok(run('logReport', '', 0).startsWith('工作汇报（12月21日–12月27日）\n\n周一\n- 改导航')); assert.equal(run('allReport', 0), run('logReport', '', 0)); assert.equal(run('allReport', -5), '');
console.log('日子和工作记录全过');
