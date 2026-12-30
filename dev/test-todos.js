// 工作待办的自检：从 index.html 抠出真代码来跑。跑：node dev/test-todos.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, '找不到 ' + a); return src.slice(i, j); };
class D extends Date{ constructor(...a){ if(a.length) super(...a); else super('2026-12-29T10:00:00'); } static now(){ return new D().getTime(); } }
const db = {st: {domains: [], workPages: [{id: 'w-1', name: '公司'}, {id: 'w-2', name: '咖啡店'}]}, ps: [], sent: [], saved: [], undo: null};
const ctx = vm.createContext({Date: D, db});
vm.runInContext(`const settings = () => db.st, projects = () => db.ps, notes = () => [], ideas = () => [], worklog = () => [], waits = () => [], videos = () => [];
const STAMPS = 'station-stamps', store = {get: (k, f) => f}, persist = k => db.saved.push(k), toast = (t, u) => { db.undo = u; };
let n = 0, loggedIn = true, tasks = []; const uid = () => 'id' + ++n, findProj = id => projects().find(p => p.id === id);
const saveTask = (id, change) => { db.sent.push([id, change]); const t = tasks.find(t => t.id === id); if(t) Object.assign(t, change); else tasks.unshift({id, ...change}); };
${cut('const localDate', '\n')}
${cut('const todayStr', '\n')}
${cut('const daysFromToday', '\n')}
${cut('const STATUS = [', 'const KEYS')}
${cut('/* 归类-开始', '/* 归类-结束 */')}
${cut('/* 工作待办-开始', '/* 工作待办-结束 */')}`, ctx);
const run = c => JSON.parse(JSON.stringify(vm.runInContext(c, ctx) ?? null));
const at = () => run('todoDays()').map(l => l.map(x => x.title));
const T = (id, title, dueDate, more) => ({id, title, dueDate, listId: 'work', completed: false, ...more});

// 一件都不能不见：逾期和今天的在今天，六天内的在那一天，更远的和没日期的在下面
vm.runInContext(`tasks = ${JSON.stringify([T('a', '今天', '2026-12-29'), T('b', '晚了', '2026-12-20'), T('c', '后天', '2026-12-31'), T('d', '第七格', '2027-01-04'), T('e', '下下周', '2027-01-12'), T('f', '没日期', ''), T('g', '没这个栏'), T('h', '做完的', '2026-12-29', {completed: true})])}`, ctx);
assert.deepEqual(at(), [['晚了', '今天'], [], ['后天'], [], [], [], ['第七格'], ['下下周', '没日期', '没这个栏']]);
// 没登录时记的也在，做完的不在
db.ps.push({id: 'p', name: '日常工作事项', kind: 'work', tasks: [{id: 'x', title: '以前记的', status: 'todo'}, {id: 'y', title: '好了', status: 'done'}]});
assert.deepEqual(at()[7], ['下下周', '没日期', '没这个栏', '以前记的']);
// 分页：自己选的照选的，没选看名字
db.st['side-a'] = 'w-2'; vm.runInContext("tasks.push({id: 'k', title: '咖啡店盘点', listId: 'work'})", ctx);
assert.deepEqual(run('workTodos()').filter(x => 'ack'.includes(x.id)).map(x => [x.id, x.side]).sort(), [['a', 'w-2'], ['c', 'w-1'], ['k', 'w-2']]);

// 登录着：加、改、打勾、撤销都走黎记的「工作」清单
db.sent = []; assert.equal(run("addTodo('  ', '', '')"), false); assert.equal(db.sent.length, 0);
run("addTodo(' 交报表 ', '2026-12-30', 'w-2')");
assert.deepEqual([db.sent[0][1].title, db.sent[0][1].listId, db.sent[0][1].dueDate, db.sent[0][1].completed], ['交报表', 'work', '2026-12-30', false]);
assert.equal(db.st['side-' + db.sent[0][0]], 'w-2'); assert.deepEqual(at()[1], ['交报表']);
db.sent = []; run("toggleTodo('a')"); assert.deepEqual(run(JSON.stringify(db.sent)), [['a', {completed: true}]]); assert.ok(!at()[0].includes('今天'));
db.undo(); assert.ok(at()[0].includes('今天'));
db.sent = []; run("editTodo('a', {title: '改了', due: '', side: 'w-1'})"); assert.deepEqual(run(JSON.stringify(db.sent)), [['a', {title: '改了', dueDate: ''}]]); assert.equal(db.st['side-a'], 'w-1');

// 没登录：存在自己的项目里，不送黎记
vm.runInContext('loggedIn = false; tasks = []', ctx); db.sent = [];
run("addTodo('离线的', '2026-12-29', '')"); assert.deepEqual(at()[0], ['离线的']); assert.equal(db.ps.length, 1);
run("editTodo('x', {title: '改期', due: '2026-12-30', side: 'w-2'})"); assert.deepEqual(at()[1], ['改期']);
run("toggleTodo('x')"); assert.deepEqual([at()[1], db.ps[0].tasks.find(t => t.id === 'x').doneAt], [[], '2026-12-29']); db.undo(); assert.deepEqual(at()[1], ['改期']);
db.ps = []; run("addTodo('第一件', '', '')"); assert.deepEqual([db.ps[0].name, at()[7]], ['日常工作事项', ['第一件']]);
assert.equal(db.sent.length, 0);
console.log('工作待办全过');
