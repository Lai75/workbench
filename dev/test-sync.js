// 同步自检：从 index.html 抠出真的同步代码，模拟几台设备共用一个假云端。跑：node dev/test-sync.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/../index.html', 'utf8').replace(/\r\n/g, '\n');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, '找不到 ' + a); return src.slice(i, j); };
let clock = Date.parse('2026-12-25T02:00:00Z');
class FakeDate extends Date { constructor(...a){ a.length ? super(...a) : super(clock); } static now(){ return clock; } }
const wait = () => new Promise(r => setTimeout(r, 150));
const reorder = v => JSON.parse(JSON.stringify(v), (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a < b ? -1 : 1)) : x);
const row = (value, at = clock) => ({value, updated_at: new Date(at).toISOString()});

const sess = id => ({access_token: id, expires_at: 9e12, user: {id}});
function device(cloud, seed = {}, session = sess('A')){ // seed 也可以直接给上一次的 ls = 同一个浏览器重新载入
  const ls = seed instanceof Map ? seed : new Map(Object.entries(seed).map(([k, v]) => [k, JSON.stringify(v)])), d = {ls, online: true, pushes: 0, renders: 0, reloads: 0, asked: 0, yes: true};
  if(session) ls.set('shiji-session', JSON.stringify(session));
  const ctx = vm.createContext({Date: FakeDate, d, location: {reload(){ d.reloads++; }}, confirm: () => { d.asked++; return d.yes; },
    localStorage: {getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k), key: i => [...ls.keys()][i], get length(){ return ls.size; }}, window: {addEventListener(){}},
    store: {get: (k, f) => ls.has(k) ? JSON.parse(ls.get(k)) : f, set: (k, v) => ls.set(k, JSON.stringify(v))},
    sbRest: async (p, o) => {
      d.coverReads = (d.coverReads || 0) + (!o && p.includes('station-covers'));
      await new Promise(r => setTimeout(r, 1));
      if(!d.online) throw d.err = vm.runInContext('new TypeError("offline")', ctx);
      if(o){ d.pushes++; for(const r of JSON.parse(o.body)) cloud[r.key] = reorder(r); return null; }
      return JSON.parse(JSON.stringify(Object.entries(cloud).filter(([key]) => p.includes(key)).map(([key, r]) => ({...r, key}))));
    }});
  vm.runInContext(`const uid = () => Math.random().toString(36).slice(2); const todayStr = () => new Date().toISOString().slice(0, 10);
    ${cut("let session = store.get('shiji-session'", 'async function sbRest(')} let loggedIn = false; const setLogin = on => { loggedIn = on; }, $ = id => ({set textContent(t){ if(id === 'syncStatus') d.status = t; }});
    const renderAll = () => { d.renders++; skills(); agents(); };
    ${cut("const KEYS = ['station", '// 项目进度')} let meta = store.get('station-sync-meta', {});
    ${cut('/* 同步-开始', '/* 同步-结束 */')}
    const safeUrl = u => /^https?:\\/\\//i.test(u || '') ? u : ''; ${cut('function normRepo(', 'let GH =')} ${cut('const STATUS = [', 'const stName')} ${cut('/* 项目合并-开始', '/* 项目合并-结束 */')}
    ${cut('const SKILLS = {', 'const TOOLS =')} ${cut('const skTools =', '\n')}
    ${cut('const AG_BUILTIN = [', 'const STAR =')} ${cut('const AGENTS = {', '/* Agent-数据结束 */')}`, ctx);
  d.run = c => vm.runInContext(c, ctx); d.get = c => JSON.parse(d.run(`JSON.stringify(${c})`) ?? 'null');
  d.open = async () => { d.run('renderAll(); sync().finally(seedAgSkills)'); await wait(); };
  d.do = async c => { clock += 1000; d.run(c); await wait(); };
  d.sync = async () => { clock += 1000; await d.run('sync()'); await wait(); };
  return d;
}

(async () => {
  const mine = {'station-skills': row([{id: 's1', name: 'grill-me', desc: '我改过的说明', cat: '我的', mode: 'manual', tools: ['claude'], star: true}, {id: 's2', name: '自己写的', desc: '', tools: ['claude']}]),
    'station-settings': row({budget: 500, ghUser: 'me', agSeeded: true}), 'station-projects': row([{id: 'p1', name: '黎记', tasks: []}, {id: 'p2', name: '工作台', tasks: []}])};
  const copy = o => JSON.parse(JSON.stringify(o));
  { // 新设备：没登录先打开、甚至点过几下，之后才登录，云端清单和设置都不能变
    const cloud = copy(mine); clock += 60000;
    const n = device(cloud, {}, null); await n.open(); assert.ok(n.get('skills()').length > 50); assert.equal(n.get('settings().agSeeded'), true);
    await n.do("notes().unshift({id: 'n1', title: '登录前记的'}); persist('station-notes')");
    n.run(`saveSession(${JSON.stringify(sess('A'))})`); await n.sync();
    assert.deepEqual(cloud['station-skills'].value.map(s => s.name), ['grill-me', '自己写的'], '默认清单盖掉了云端');
    assert.equal(cloud['station-skills'].value[0].desc, '我改过的说明'); assert.deepEqual(cloud['station-settings'].value, mine['station-settings'].value);
    assert.equal(cloud['station-notes'].value[0].id, 'n1', '登录前记的笔记要传上去'); assert.equal(n.get('projects()').length, 2);
    // 登录着、但第一次没连上
    const c2 = copy(mine), m = device(c2); m.online = false; await m.open(); assert.match(m.status, /暂存/); m.online = true; await m.sync();
    assert.deepEqual(c2['station-skills'].value, mine['station-skills'].value); assert.equal(m.get('settings().budget'), 500);
    // 全新账号照样会补 Antigravity 清单
    const c3 = {}, f = device(c3); await f.open(); assert.ok(c3['station-skills'].value.some(s => s.tools[0] === 'antigravity')); assert.equal(c3['station-settings'].value.agSeeded, true);
  }
  { // Agent 名单：初始清单不上传；改过、删过的新设备照样跟着，不会被初始清单盖回来
    const cloud = copy(mine), a = device(cloud); await a.open(); const n = a.get('agents().length'); assert.ok(n > 100); assert.ok(!cloud['station-agents']);
    await a.do("agents().splice(0, 1); agents()[0].desc = '我改的'; persist('station-agents')");
    const b = device(cloud); await b.open(); assert.equal(b.get('agents().length'), n - 1); assert.equal(b.get('agents()[0].desc'), '我改的');
    await b.do("agents().push({id: 'x1', name: '自己加的', cat: '其他'}); persist('station-agents')"); await a.sync(); assert.equal(a.get('agents().length'), n);
  }
  { // 两台轮流改、断网改、删除、撤销
    const cloud = copy(mine), a = device(cloud), b = device(cloud); await a.open(); await b.open();
    await a.do("projects()[0].next = '写测试'; persist('station-projects')");
    await b.do("projects()[1].next = '改样式'; persist('station-projects')");
    assert.deepEqual(cloud['station-projects'].value.map(p => p.next), ['写测试', '改样式'], '后改的冲掉了先改的');
    a.online = false; await a.do("projects().unshift({id: 'p3', name: '新', tasks: []}); persist('station-projects')"); await a.do("projects().splice(2, 1); persist('station-projects')");
    await b.do("settings().budget = 900; persist('station-settings')"); await b.do("projects().unshift({id: 'p4', name: '另一个', tasks: []}); persist('station-projects')");
    a.online = true; await a.sync(); await b.sync(); await a.sync();
    for(const d of [a, b]){ assert.deepEqual(d.get('projects().map(p => p.id)').sort(), ['p1', 'p3', 'p4']); assert.equal(d.get('settings().budget'), 900); }
    await b.do("projects().push({id: 'p2', name: '工作台', tasks: []}); persist('station-projects')"); await a.sync(); assert.equal(a.get('projects()').length, 4, '撤销删除要同步');
    const n = a.pushes + b.pushes, r = a.renders; await a.sync(); await b.sync(); await a.sync();
    assert.equal(a.pushes + b.pushes, n, '没有改动却在重复上传'); assert.equal(a.renders, r, '没有变化却在重画');
    // 编辑框开着时云端更新了同一条，保存仍然有效；同步途中改的也不能丢
    a.run('var held = projects().find(p => p.id === "p1")'); await b.do("projects().find(p => p.id === 'p1').site = 'x'; persist('station-projects')"); await a.sync();
    a.run('sync()'); await a.do("held.name = '黎记 2'; persist('station-projects')"); await b.sync();
    assert.deepEqual(b.get("(({name, site}) => ({name, site}))(projects().find(p => p.id === 'p1'))"), {name: '黎记 2', site: 'x'});
    await a.do("skills().splice(0, 1); persist('station-skills')"); await b.sync(); assert.equal(b.get('skills()').length, 1);
  }
  { // 从旧版升级：没传上去的改动保留；早就在别处删掉的不复活
    const at = {'station-projects': clock + 5000}, seed = {'station-projects': [{id: 'p1', name: '离线改过'}, {id: 'p2', name: '工作台'}, {id: 'p9', name: '离线加的'}]};
    const c = copy(mine); Object.values(c).forEach(r => r.updated_at = new Date(clock).toISOString()); clock += 9000;
    const a = device(c, {...seed, 'station-sync-meta': at}); await a.open(); assert.deepEqual(c['station-projects'].value.map(p => p.name), ['离线改过', '工作台', '离线加的']);
    const c2 = copy(mine); c2['station-projects'] = row([{id: 'p1', name: '黎记'}]);
    const b = device(c2, {...seed, 'station-skills': mine['station-skills'].value, 'station-sync-meta': {'station-projects': 1}}); await b.open(); assert.deepEqual(b.get('projects().map(p => p.name)'), ['黎记']);
  }
  { // 换账号：在黎记那边换的也算；A 的不能进 B，也不能拿旧页面写回去
    const A = copy(mine), B = {'station-settings': row({budget: 1, agSeeded: true})};
    const a = device(A); await a.open(); await a.do("notes().unshift({id: 'na', title: 'A 的'}); persist('station-notes')"); assert.equal(A['station-notes'].value.length, 1); assert.ok(!a.ls.has('station-dirty'));
    a.ls.set('shiji-session', JSON.stringify(sess('B'))); const n = a.pushes; await a.sync(); // 旧版黎记换了账号，没更新主人标记
    assert.equal(a.reloads, 1); assert.equal(a.asked, 0); assert.equal(a.pushes, n); assert.deepEqual([...a.ls.keys()].sort(), ['shiji-owner', 'shiji-session']);
    await a.do("notes().unshift({id: 'late'}); persist('station-notes')"); assert.ok(!a.ls.has('station-notes'), '旧页面又把 A 的资料存回来了');
    const b = device(B, a.ls, null); await b.open(); assert.equal(b.get('projects()').length, 0); assert.equal(b.get('settings().budget'), 1); assert.equal(B['station-projects'], undefined); assert.equal(B['station-notes'], undefined, 'A 的笔记进了 B');
    b.online = false; await b.do("notes().unshift({id: 'nb'}); persist('station-notes')"); assert.ok(b.ls.has('station-dirty'));
    b.run('saveSession(null)'); b.yes = false; assert.equal(b.run(`claim(${JSON.stringify(sess('A'))})`), false); assert.equal(b.asked, 1); assert.equal(b.reloads, 0); assert.match(b.ls.get('station-notes'), /nb/);
    b.online = true; b.run(`saveSession(${JSON.stringify(sess('B'))})`); await b.sync(); assert.equal(B['station-notes'].value[0].id, 'nb');
  }
  { // 只读黎记「工作」清单，别的清单不留副本；没改就不写
    const c = {'shiji-tasks': row([{id: 't1', title: '买菜', listId: 'life', u: clock}, {id: 't2', title: '交报表', listId: 'work', completed: false, u: clock}, {id: 't3', title: '删了', listId: 'work', del: 1, u: clock}])}, was = JSON.stringify(c['shiji-tasks']);
    const a = device(c), b = device(c); await a.open(); await b.open(); await a.do("notes().unshift({id: 'n'}); persist('station-notes')");
    assert.deepEqual(a.get('tasks.map(t => t.id)'), ['t2']); assert.deepEqual(a.get("store.get('station-todos').map(t => t.id)"), ['t2']); assert.equal(JSON.stringify(c['shiji-tasks']), was);
    // 断网打勾、加一件：存着，联网后送上去，另一台看得到，别的清单原封不动
    a.online = false; await a.do("saveTask('t2', {completed: true})"); await a.do("saveTask('n1', {title: '新的', listId: 'work', completed: false})");
    a.online = true; await a.sync(); await b.sync();
    assert.deepEqual(b.get('tasks.map(t => [t.id, t.completed])').sort(), [['n1', false], ['t2', true]]);
    assert.deepEqual(c['shiji-tasks'].value.find(t => t.id === 't1'), JSON.parse(was).value[0]); assert.ok(c['shiji-tasks'].value.find(t => t.id === 't3').del);
    assert.equal(a.get("store.get('station-todo-queue', [])").length, 0); const n = a.pushes; await a.sync(); assert.equal(a.pushes, n);
  }
  { // 升级前断网改过的还排着队：断网重开不能丢，联网后送完一次；别的设备同时改的也要留
    const u = clock, c = {'shiji-tasks': row([{id: 't1', title: '买菜', completed: false, u}, {id: 't2', title: '交水费', completed: false, u}, {id: 't3', title: '洗车', completed: false, u}, {id: 'tx', del: 1, u}])};
    const q = [{qid: 'a', id: 't1', change: {completed: true}, base: {completed: false}, u: u + 1}, {qid: 'b', id: 'n1', change: {title: '断网加的', completed: false}, base: null, u: u + 2}, {qid: 'c', id: 'n1', change: {title: '断网改名'}, base: {title: '断网加的'}, u: u + 3},
      {qid: 'd', id: 't2', change: {title: '交水电费', completed: true}, base: {title: '交水费', completed: false}, u: u + 4}, {qid: 'e', id: 't3', change: {completed: true}, base: {completed: false}, u: u + 5}];
    Object.assign(c['shiji-tasks'].value[1], {title: '交水费 RM 80', u: u + 9}); c['shiji-tasks'].value[2].del = 1; clock += 1000; // 另一台改了 t2 的标题、删了 t3
    const a = device(c, {'station-todo-queue': q, 'station-dirty': 1}); a.online = false; await a.open(); assert.match(a.status, /暂存/); assert.equal(a.get("store.get('station-todo-queue', [])").length, 5);
    a.online = true; await a.sync(); const v = Object.fromEntries(c['shiji-tasks'].value.map(t => [t.id, t]));
    assert.equal(v.t1.completed, true, '断网打的勾丢了'); assert.equal(v.n1.title, '断网改名'); assert.equal(v.t2.title, '交水费 RM 80'); assert.equal(v.t2.completed, true); assert.ok(v.t3.del, '删掉的不能复活'); assert.ok(v.tx.del, '墓碑要留着');
    assert.equal(a.get("store.get('station-todo-queue', [])").length, 0); assert.ok(!a.ls.has('station-dirty'));
    const n = a.pushes; await a.sync(); assert.equal(a.pushes, n);
  }
  { // 等回复的也同步、也进备份
    const c = copy(mine), a = device(c), b = device(c); await a.open(); await b.open();
    await a.do("waits().push({id: 'w1', what: '权限', side: 'bts'}); persist('station-waits')"); await b.do("waits().push({id: 'w2', what: '报价', side: 'space'}); persist('station-waits')"); await a.sync();
    for(const d of [a, b]) assert.deepEqual(d.get('waits().map(x => x.id)').sort(), ['w1', 'w2']);
    assert.ok(a.get(`parseBackup('{"projects":[],"waits":[{"id":"w"}]}')`)['station-waits']);
  }
  { // 恢复备份：另一台也跟着变，撤销能回来，乱贴的不收
    const c = copy(mine), a = device(c), b = device(c); await a.open(); await b.open();
    const text = JSON.stringify({projects: a.get('projects()'), settings: a.get('settings()'), notes: [], exportedAt: '2026-12-25T00:00:00Z'});
    await a.do("projects().splice(0, 1); projects().push({id: 'p7', name: '后来加的'}); persist('station-projects')"); await b.sync();
    for(const bad of ['', 'abc', '[]', '{}', '{"projects":{}}', '{"projects":[1]}', '{"projects":[],"reviews":{"x":1}}']) assert.equal(a.get(`parseBackup(${JSON.stringify(bad)})`), null, bad);
    await a.do(`var old = replaceData(parseBackup(${JSON.stringify(text)}))`); await b.sync();
    for(const d of [a, b]){ assert.deepEqual(d.get('projects().map(p => p.id)').sort(), ['p1', 'p2']); assert.equal(d.get('skills()').length, 2, '备份里没有的类别不动'); }
    await a.do('replaceData(old)'); await b.sync(); assert.deepEqual(b.get('projects().map(p => p.id)').sort(), ['p2', 'p7']);
  }
  { // 作品搬进项目：两台各搬一次也只有一份，删掉的不回来，原来那份留着
    const c = copy(mine); c['station-works'] = row([{id: 'a', name: '贺卡', date: '2026-12-01', site: 'https://claude.ai/artifact/x', dir: 'D:/卡'}, {id: 'b', name: ' 黎记', note: '补的说明', dir: 'D:/黎记'}]);
    const a = device(c), b = device(c); a.run('var img = "data:image/webp;base64,AAAA"');
    await a.open(); await b.open(); await a.do('moveWorks()'); b.online = false; await b.sync(); b.run('synced = false; moveWorks()'); assert.equal(b.get('projects()').length, 2, '还没同步过不能搬');
    b.online = true; await b.do('synced = true; moveWorks()'); await b.sync(); await a.sync();
    for(const d of [a, b]) assert.deepEqual(d.get('projects().map(p => [p.id, p.name, p.status ?? null, p.dir ?? null])'), [['p1', '黎记', null, 'D:/黎记'], ['p2', '工作台', null, null], ['w-a', '贺卡', 'done', 'D:/卡']]);
    assert.equal(a.get("projects()[2].link"), 'https://claude.ai/artifact/x'); assert.equal(a.get('works()').length, 2);
    await a.do("projects().splice(2, 1); persist('station-projects'); moveWorks()"); await b.sync(); await b.do('moveWorks()'); assert.equal(b.get('projects()').length, 2, '删掉的作品又回来了');
    // 导入：只补空栏，再导一次不重复，乱的不收；截图不跟着每次同步
    const file = "[{name: '工作台', cat: '应用', status: 'live', next: '别盖', note: '说明', last: '2026-12-20', cover: img}, {name: '新', status: 'dev', cover: 'data:image/svg+xml;base64,AAAA', site: 'javascript:1'}, {name: ''}, null, 3]";
    await a.do("projects()[1].note = '我写的'; projects()[1].next = '我的下一步'; persist('station-projects')");
    await a.do(`var n = mergeProjects(${file})`); assert.deepEqual(a.get('n'), {added: 1, filled: 1, covers: 1});
    assert.deepEqual(a.get('(({cat, note, next, status}) => ({cat, note, next, status: status ?? null}))(projects()[1])'), {cat: '应用', note: '我写的', next: '我的下一步', status: null});
    assert.deepEqual(a.get('(({site, status}) => ({site, status}))(projects()[2])'), {site: '', status: 'dev'}); assert.deepEqual(a.get(`mergeProjects(${file})`), {added: 0, filled: 0, covers: 0});
    assert.equal(c['station-covers'].value.p2, 'data:image/webp;base64,AAAA'); const reads = a.coverReads; await a.sync(); await a.do("projects()[0].next = 'x'; persist('station-projects')"); assert.equal(a.coverReads, reads, '截图跟着每次同步下载了');
    const again = device(c, b.ls); await again.open(); assert.equal(again.get('covers().p2'), 'data:image/webp;base64,AAAA', '另一台重开后要看得到截图');
    await again.do("covers().p1 = 'data:image/webp;base64,BBBB'; persist('station-covers')"); await a.do("delete covers().p2; persist('station-covers')"); assert.deepEqual(Object.keys(c['station-covers'].value), ['p1'], '两台各改截图要都留得住');
    assert.equal(a.get('projects()[0].last'), a.get('todayStr()'));
  }
  console.log('工作台同步自检全部通过');
})().catch(e => { console.error(e); process.exit(1); });
