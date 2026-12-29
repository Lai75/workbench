// 「今天」每个领域列什么的自检：从 index.html 抠出真代码来跑。跑：node dev/test-overview.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, '找不到 ' + a); return src.slice(i, j); };
class D extends Date{ constructor(...a){ if(a.length) super(...a); else super('2026-12-29T10:00:00'); } static now(){ return new D().getTime(); } } // 假装今天是周二
const db = {st: {domains: [{id: 'd-1', name: '健康'}], workPages: [{id: 'w-1', name: '公司'}, {id: 'w-2', name: '咖啡店'}]}, ps: [], ns: [], is: [], wl: [], wt: [], vs: [], gs: [], ds: [], sv: []};
const ctx = vm.createContext({Date: D, db});
vm.runInContext(`const settings = () => db.st, projects = () => db.ps, notes = () => db.ns, ideas = () => db.is, worklog = () => db.wl, waits = () => db.wt, videos = () => db.vs, goals = () => db.gs, dates = () => db.ds, services = () => db.sv;
const STAMPS = 'station-stamps', store = {get: (k, f) => f}, byRecent = l => l, svcTotals = () => ({m: services().reduce((n, x) => n + x.cost, 0)});
${cut('const localDate', '\n')}
${cut('const todayStr', '\n')}
${cut('const daysFromToday', '\n')}
${cut('const money =', '\n')}
${cut('const STATUS = [', 'const KEYS')}${cut('const projProg =', '\n')}
${cut('function dueLabel(', '\n}')}\n}
${cut('function weekStart', '// 该写哪周')}${cut('function weekRange', 'function dual')}${cut('const VSTAGE =', '\n')}
${cut('function allSteps(', '\n')}
${cut('const weekTimes =', '\n')}
${cut('const isStuck =', '\n')}
${cut('/* 归类-开始', '/* 归类-结束 */')}${cut('// 「想发展的」里的方向', '\nfunction openTrack')}${cut('const projLines =', '\n')}
${cut('/* 日子-开始', '/* 日子-结束 */')}${cut('/* 总览-开始', '/* 总览-结束 */')}`, ctx);
const look = id => JSON.parse(JSON.stringify(vm.runInContext(`areaGroups('${id}')`, ctx))).map(g => ({...g, rows: g.rows.map(x => ({...x, side: x.side.filter(Boolean)}))}));
const names = id => look(id).flatMap(g => g.rows.map(x => x.t));

// 什么都没有：每个领域都是空的，不能只剩一行「这周的工作记录」
for(const id of ['work', 'study', 'interest', 'industry', 'life', 'd-1']) assert.deepEqual(names(id), [], id);

// 工作：下一步写了用写的，没写用第一件没做的；停掉的、做完的不列；分页名写在右边
db.ps.push({id: 'a', name: '首页改版', kind: 'work', side: 'w-1', status: 'dev', next: '定分类', tasks: [{title: '别的', status: 'todo'}]},
  {id: 'b', name: '排班表', kind: 'work', side: 'w-2', status: 'dev', tasks: [{title: '开头', status: 'done'}, {title: '问店长', status: 'todo'}]},
  {id: 'c', name: '停掉的', kind: 'work', status: 'pause'}, {id: 'e', name: '做完的', kind: 'work', status: 'done'}, {id: 'f', name: '日常工作事项', kind: 'work', status: 'dev', tasks: [{title: 'x', status: 'done'}]});
let [ps, ws, logs] = look('work');
assert.deepEqual(ps.rows, [{t: '首页改版', href: '#proj-a', nx: '定分类', side: ['公司']}, {t: '排班表', href: '#proj-b', nx: '问店长', side: ['50%', '咖啡店']}]);
assert.deepEqual(logs.rows[0].side, ['还没记']);
// 等回复：几页合在一起，等得久的在前；点进去是那一页
db.wt.push({what: '文案', side: 'w-1', since: '2026-12-28'}, {what: '价格', who: '店长', side: 'w-2', since: '2026-12-20'}, {what: '今天问的', side: 'w-1', since: '2026-12-29'});
db.wl.push({text: 'x', side: 'w-1', date: '2026-12-28'}, {text: 'y', side: 'w-1', date: '2026-12-29'}, {text: '上周的', side: 'w-2', date: '2026-12-27'});
[ps, ws, logs] = look('work');
assert.deepEqual(ws.rows.map(x => [x.t, x.href, x.side]), [['价格', '#domain-work:w-2', ['店长', '等了 9 天', '咖啡店']], ['文案', '#domain-work:w-1', ['等了 1 天', '公司']], ['今天问的', '#domain-work:w-1', ['今天开始等', '公司']]]);
assert.deepEqual(logs.rows[0].side, ['公司 2 条']);
// 只有一页、没分页：不写页名
for(const pages of [[{id: 'w-1', name: '公司'}], []]){ db.st.workPages = pages; const g = look('work'); assert.deepEqual(g[0].rows.map(x => x.side), [[], ['50%']]); assert.deepEqual(g[2].rows[0].side, ['2 条']); assert.equal(g[1].rows.length, 3); }

// 学业、生活：过了的日子不列；做完的目标不列，落后的标出来；花费是零就不写
db.ds.push({title: '考试', date: '2027-01-05', dom: 'study'}, {title: '交过了', date: '2026-12-20', dom: 'study'}, {title: '生日', date: '1968-01-01', yearly: true, dom: 'life'});
db.ps.push({id: 'g', name: '毕业论文', kind: 'dev', status: 'hw', progress: 45});
assert.deepEqual(look('study').flatMap(g => g.rows.map(x => [x.t, x.side])), [['考试', ['7 天']], ['毕业论文', ['45%']]]);
const goal = (title, more, ...done) => ({title, start: '2026-01-01', stages: [{steps: done.map((d, i) => ({title: title + (i + 1), done: d}))}], ...more});
db.gs.push(goal('跑步', {deadline: '2027-01'}, true, false, false), goal('做完的', {}, true), goal('没拆的', {}), goal('论文', {domain: 'study'}, false));
let life = look('life');
assert.deepEqual(life[0].rows.map(x => [x.t, x.nx ?? null, x.side]), [['跑步', '跑步2', ['还剩 1 个月', ['落后 59%', 1]]], ['没拆的', null, []]]);
assert.deepEqual(names('life'), ['跑步', '没拆的', '生日']); assert.ok(names('study').includes('论文'));
db.sv.push({cost: 96}); assert.deepEqual(look('life')[2].rows, [{t: '固定花费', href: '#services', side: ['每月 RM 96.00']}]);

// 想发展的：快到期的视频在前，逾期的标出来，发过的不列；删掉视频那页就不列
db.vs.push({title: '没日期', stage: 'idea'}, {title: '后天', stage: 'edit', due: '2026-12-31'}, {title: '晚了', stage: 'shoot', due: '2026-12-28'}, {title: '发过', stage: 'posted'});
db.ps.push({id: 'h', name: '学日文', domain: 'industry', picked: 2, status: 'dev', next: '五十音'});
const [vs, ts] = look('industry');
assert.deepEqual(vs.rows.map(x => x.t), ['晚了', '后天', '没日期']); assert.deepEqual(vs.rows[0].side[1], ['逾期 1 天', 1]); assert.equal(vs.rows[1].side[1], '2 天后');
assert.deepEqual(ts.rows.map(x => [x.t, x.nx]), [['学日文', '五十音']]);
db.st.videoPage = {off: true}; assert.deepEqual(names('industry'), ['学日文']);

// 自己加的领域：项目和记下的事；已经处理的不列。兴趣只看自己的
db.is.push({text: '买跑鞋', domain: 'd-1', status: 'new'}, {text: '办好了', domain: 'd-1', status: 'done'}, {text: '兴趣的灵感', status: 'new'}); db.ps.push({id: 'i', name: '拉伸', domain: 'd-1', status: 'dev'}, {id: 'j', name: '小工具', kind: 'dev', status: 'dev'});
assert.deepEqual(names('d-1'), ['拉伸', '买跑鞋']); assert.deepEqual(names('interest'), ['小工具']);

// 先做这几件：到期、等回复、卡住的各拿最急的一件，不够三件再补；一共最多三件
const top = () => JSON.parse(JSON.stringify(vm.runInContext('urgent()', ctx))).map(x => [x.t, x.why, x.dom, x.href]);
const left = id => JSON.parse(JSON.stringify(vm.runInContext(`areaLeft('${id}', urgent())`, ctx)));
Object.assign(db, {st: {domains: [], workPages: [{id: 'w-1', name: '公司'}, {id: 'w-2', name: '咖啡店'}]}, ps: [], ns: [], is: [], wl: [], wt: [], vs: [], gs: [], ds: [], sv: []});
assert.deepEqual(top(), []);
// 还不急的不上来：三天后以外的日子、刚问两天的、没卡够三周的、这周没挑的、发过的
const wk = vm.runInContext('wkOf(0)', ctx), step = (title, carry, more) => ({title, week: wk, first: 'x', carry, ...more});
db.vs.push({title: '还早', stage: 'idea', due: '2027-01-02'}, {title: '发过', stage: 'posted', due: '2026-12-29'}, {title: '没日期', stage: 'idea'});
db.wt.push({what: '刚问', side: 'w-1', since: '2026-12-27'});
db.gs.push({title: '学 App', stages: [{steps: [step('两周', 1), step('没挑', 5, {week: 'old'}), step('做完', 5, {done: true})]}]});
db.ds.push({title: '过了', date: '2026-12-20', dom: 'study'});
assert.deepEqual(top(), []);
// 只有一类也能补满三件，逾期最久的在前
db.vs.push({title: '明天发', stage: 'edit', due: '2026-12-30'}, {title: '晚了', stage: 'shoot', due: '2026-12-26'});
db.ds.push({title: '考试', date: '2026-12-29', dom: 'study'}, {title: '交作业', date: '2027-01-01', dom: 'study'});
assert.deepEqual(top().map(x => x.slice(0, 2)), [['晚了', '逾期 3 天'], ['考试', '今天'], ['明天发', '明天']]);
// 三类都有就各一件，不会被到期的占满
db.wt.push({what: '权限', who: 'IT', side: 'w-1', since: '2026-12-23'}, {what: '菜单', side: 'w-2', since: '2026-12-25'});
db.gs[0].stages[0].steps.push(step('写介绍', 2), step('找人试用', 4));
assert.deepEqual(top(), [['晚了', '逾期 3 天', 'industry', '#domain-industry:video'], ['权限', '等了 6 天 · IT', 'work', '#domain-work:w-1'], ['找人试用', '第 5 周还没做完', 'life', '#goals:life']]);
// 放上去的下面不再列；目标还在，只是不重复那一步；全部放上去的领域不算空
db.vs = db.vs.filter(v => v.title !== '还早' && v.title !== '没日期' && v.title !== '明天发');
assert.deepEqual(left('work')[1].rows.map(x => x.t), ['菜单', '刚问']);
db.gs[0].stages[0].steps = [step('找人试用', 4)];
assert.deepEqual(left('life')[0].rows.map(x => [x.t, x.nx || '']), [['学 App', '']]);
assert.deepEqual(left('industry').flatMap(g => g.rows), []); assert.deepEqual(names('industry'), ['晚了']);
// 删掉视频那页，视频就不上来
db.st.videoPage = {off: true}; assert.equal(top()[0][0], '考试');
console.log('总览全过');
