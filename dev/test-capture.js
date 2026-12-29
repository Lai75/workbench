// 随手记记到哪里的自检：从 index.html 抠出真代码来跑。跑：node dev/test-capture.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, '找不到 ' + a); return src.slice(i, j); };
const db = {st: {domains: [{id: 'd-1', name: '健康'}]}, ps: [], ns: [], is: [], wl: [], vs: [], saved: [], said: []};
const ctx = vm.createContext({db});
vm.runInContext(`const settings = () => db.st, projects = () => db.ps, notes = () => db.ns, ideas = () => db.is, worklog = () => db.wl, waits = () => [], videos = () => db.vs;
const STAMPS = 'station-stamps', store = {get: (k, f) => f}, byRecent = l => l, log = () => {}, persist = k => db.saved.push(k), toast = t => db.said.push(t);
let n = 0; const uid = () => 'id' + ++n, findProj = id => projects().find(p => p.id === id);
${cut('const localDate', '\n')}
${cut('const todayStr', '\n')}
${cut('const STATUS = [', 'const KEYS')}
${cut('/* 归类-开始', '/* 归类-结束 */')}${cut('// 「想发展的」里的方向', '\nfunction openTrack')}${cut('const projLines =', '\n')}
${cut('function addIdea(', '\n}')}\n}
${cut('/* 随手记-开始', '/* 随手记-结束 */')}`, ctx);
const plain = x => JSON.parse(JSON.stringify(x));
const to = () => plain(vm.runInContext('captureTo()', ctx));
const add = (k, t) => { db.saved = []; db.said = []; return vm.runInContext('addDomainQuickItem', ctx)(k, t); };

// 每个领域都有地方去，顺序和侧栏一样；没分页时工作只有一项
assert.deepEqual(to(), [['work', '工作记录'], ['study', '学业笔记'], ['interest', '灵感'], ['life', '生活笔记'], ['d-1', '健康']]);
// 工作有几页就有几项；视频和每个方向照旧
db.st.workPages = [{id: 'w-1', name: 'BTS'}, {id: 'w-2', name: '咖啡店'}]; db.st.videoPage = {name: '短视频'};
db.ps.push({id: 'p', name: '学日文', domain: 'industry', picked: 2, status: 'dev'});
assert.deepEqual(to().filter(([k]) => /^(work|industry|proj)/.test(k)), [['work:w-1', 'BTS 工作记录'], ['work:w-2', '咖啡店工作记录'], ['industry', '短视频选题'], ['proj:p', '学日文']]);

// 工作：记进那一页今天的工作记录，周报才带得上
const today = vm.runInContext('todayStr()', ctx);
assert.equal(add('work:w-2', '  换了新菜单 '), true);
assert.deepEqual([db.wl.length, db.wl[0].text, db.wl[0].side, db.wl[0].date], [1, '换了新菜单', 'w-2', today]); assert.ok(db.wl[0].id && db.wl[0].at);
assert.deepEqual([db.saved, db.said], [['station-worklog'], ['已记进咖啡店工作记录']]);
add('work:w-1', '开会'); assert.deepEqual([db.wl[1].side, db.said], ['w-1', ['已记进 BTS 工作记录']]);
db.st.workPages = []; add('work', '没分页'); assert.deepEqual([db.wl[2].side, db.said], ['', ['已记进工作记录']]);

// 学业、生活：记成自己领域的笔记，不会跑去灵感箱
add('study', '问老师格式'); add('life', '换护照');
assert.deepEqual(db.ns.map(x => [x.title, vm.runInContext('noteDomain', ctx)(x), plain(x.tags)]), [['换护照', 'life', []], ['问老师格式', 'study', []]]);
assert.deepEqual([db.saved, db.said, db.is.length], [['station-notes'], ['已记进生活笔记'], 0]);

// 空的不记；其他几样照旧
assert.equal(add('work', '   '), false); assert.equal(db.wl.length, 3);
add('interest', '点子'); add('d-1', '买跑鞋'); add('industry', '选题'); add('proj:p', '背单词');
assert.deepEqual([db.is.map(x => [x.text, x.domain]), db.vs[0].title, db.ps[0].tasks[0].title], [[['买跑鞋', 'd-1'], ['点子', 'interest']], '选题', '背单词']);
console.log('随手记全过');
