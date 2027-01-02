// 返回逻辑的自检：从 index.html 抠出真代码来跑。跑：node dev/test-nav.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const i = src.indexOf('/* 返回-开始'), j = src.indexOf('/* 返回-结束 */');
assert.ok(i >= 0 && j > i, 'index.html 里找不到返回那一段');

const ctx = vm.createContext({
  sd: [['bts', 'BTS'], ['space', 'Space']], vid: '短视频',
  projs: [{id: 'a', name: '黎记', d: 'interest'}, {id: 'w', name: '论文', d: 'work'}, {id: 'c', name: '跑步', d: 'd-1'}, {id: 'e', name: '英文', d: 'industry'}],
  doms: [{id: 'work', name: '工作'}, {id: 'study', name: '学业'}, {id: 'interest', name: '自己的兴趣'}, {id: 'industry', name: '想发展的'}, {id: 'life', name: '生活'}, {id: 'd-1', name: '健康'}]
});
vm.runInContext(`const findProj = id => projs.find(p => p.id === id), projDomain = p => p.d, allDomains = () => doms, sides = () => sd, videoOn = () => !!vid, videoName = () => vid, domKey = p => p.d === 'work' ? sd.length ? 'work:space' : 'work' : p.d;
${src.slice(i, j)}`, ctx);
const run = (fn, ...a) => JSON.parse(JSON.stringify(vm.runInContext(fn, ctx)(...a)));

// 网址认不得时落到一个真的页面
for(const [h, want] of [['', 'overview'], ['works', 'projects'], ['乱写的', 'overview'], ['domain-没有', 'domain-work'], ['domain', 'domain-work'], ['domain-work', 'domain-work'], ['domain-work:space', 'domain-work:space'], ['domain-work:乱写', 'domain-work'], ['proj', 'projects'], ['proj-a', 'proj-a'], ['notes', 'notes'], ['videos', 'domain-industry:video'], ['todos', 'overview']])
  assert.equal(run('pageHash', h), want, h);

// 没有来路：回上一层。每一页一直往上都能走到「今天」，不会绕圈
assert.equal(run('parentOf', 'proj-a'), 'domain-interest');
assert.equal(run('parentOf', 'proj-w'), 'domain-work:space');
// 工作和想发展的有自己的主页，子页的上一层是主页
assert.equal(run('parentOf', 'domain-work:space'), 'domain-work'); assert.equal(run('parentOf', 'domain-work'), 'overview'); assert.equal(run('pageName', 'domain-work'), '工作');
assert.equal(run('parentOf', 'domain-industry:video'), 'domain-industry'); assert.equal(run('parentOf', 'domain-industry'), 'overview');
assert.equal(run('pageName', 'domain-work:space'), 'Space');
// 想发展的：短视频和每个方向各自一页
assert.equal(run('pageHash', 'domain-industry'), 'domain-industry');
assert.equal(run('pageHash', 'domain-industry:video'), 'domain-industry:video');
assert.equal(run('parentOf', 'proj-e'), 'domain-industry');
assert.equal(run('pageName', 'domain-industry:video'), '短视频');
assert.equal(run('parentOf', 'proj-c'), 'domain-d-1');
assert.equal(run('parentOf', 'proj-删了'), 'domain-interest');
for(const [h, want] of [['projects', 'overview'], ['ideas', 'domain-interest'], ['skills', 'domain-interest'], ['agents', 'domain-interest'], ['notes', 'overview'], ['services', 'domain-life'], ['videos', 'domain-industry:video'], ['goals', 'overview'], ['review', 'overview'], ['prefs', 'overview'], ['domain-d-1', 'overview']])
  assert.equal(run('parentOf', h), want, h);
for(let h of ['proj-a', 'proj-w', 'proj-c', 'goals', 'prefs', 'domain-d-1']){
  let n = 0; while(h !== 'overview'){ h = run('parentOf', h); assert.ok(++n < 5, '绕圈了'); }
}

// 笔记、目标、项目的领域写在网址里：刷新、后退都还是那个领域，不会跑去兴趣
for(const [h, name, up] of [['notes:study', '学业笔记', 'domain-study'], ['notes:work:bts', 'BTS 笔记', 'domain-work:bts'], ['projects:work:space', 'Space 项目', 'domain-work:space'], ['goals:life', '生活目标', 'domain-life'], ['goals:d-1', '健康目标', 'domain-d-1'], ['notes:industry', '想发展的笔记', 'domain-industry']]){
  assert.equal(run('pageHash', h), h); assert.equal(run('pageName', h), name); assert.equal(run('parentOf', h), up);
  assert.equal(run('pageAlive', h), true); assert.ok(run('navTargetOf', h).startsWith('domain-'), h);
}
assert.equal(run('navTargetOf', 'notes:study'), 'domain-study');
// 不带领域的是全部，不算任何领域的
for(const [h, name] of [['notes', '全部笔记'], ['goals', '全部目标'], ['projects', '全部项目']]){ assert.equal(run('pageName', h), name); assert.equal(run('navTargetOf', h), 'all'); }
// 领域删了、写错了、那个领域没有这一页：落到全部
for(const [h, want] of [['notes:d-删了', 'notes'], ['notes:', 'notes'], ['notes:work', 'notes'], ['notes:industry:video', 'notes'], ['goals:interest', 'goals'], ['projects:interest', 'domain-interest'], ['goals:work:bts', 'goals'], ['ideas:study', 'overview']]) assert.equal(run('pageHash', h), want, h);
assert.equal(run('pageAlive', 'notes:d-删了'), false);
assert.deepEqual(run('backStep', ['domain-study', 'notes:study'], 'notes:interest'), {h: 'notes:study', n: 1});

// 有来路：回到来的那一页，不管层级
assert.deepEqual(run('backStep', ['overview'], 'proj-a'), {h: 'overview', n: 1});
assert.deepEqual(run('backStep', ['overview', 'domain-interest', 'notes'], 'ideas'), {h: 'notes', n: 1});
assert.equal(run('backStep', [], 'proj-a'), null);
// 删掉项目后：跳过那个项目，也跳过和当前一样的页面
assert.deepEqual(run('backStep', ['domain-interest', 'projects', 'proj-删了'], 'projects'), {h: 'domain-interest', n: 3});
assert.equal(run('backStep', ['domain-删了', 'overview'], 'overview'), null);

// 待办页拿掉了：来路里还留着的跳过去
assert.deepEqual(run('backStep', ['domain-work', 'todos'], 'prefs'), {h: 'domain-work', n: 2});

// 从弹窗里跳走的：弹窗也占一格，要一步退到真的那一页
assert.deepEqual(run('backStep', ['overview', 'domain-interest', 'domain-interest'], 'goals'), {h: 'domain-interest', n: 2});

// 说得出每一页叫什么
assert.equal(run('pageName', 'proj-a'), '黎记');
assert.equal(run('pageName', 'domain-d-1'), '健康');
for(const h of vm.runInContext('PAGES.filter(p => p !== "domain" && p !== "proj")', ctx)) assert.ok(run('pageName', h), h + ' 没有名字');

// 工作没分页：笔记、项目直接是「工作」的；已经没有的分页落回「工作」
ctx.sd = [];
for(const [h, want] of [['notes:work', 'notes:work'], ['projects:work', 'projects:work'], ['goals:work', 'goals'], ['domain-work:bts', 'domain-work'], ['notes:work:bts', 'notes']]) assert.equal(run('pageHash', h), want, h);
assert.equal(run('pageName', 'notes:work'), '工作笔记'); assert.equal(run('parentOf', 'notes:work'), 'domain-work'); assert.equal(run('parentOf', 'proj-w'), 'domain-work');
assert.equal(run('pageAlive', 'domain-work:bts'), false);

// 视频那页可以改名、删掉；删掉后旧网址落到「想发展的」
ctx.vid = 'Vlog'; assert.equal(run('pageName', 'domain-industry:video'), 'Vlog');
ctx.vid = ''; for(const h of ['videos', 'domain-industry:video']) assert.equal(run('pageHash', h), 'domain-industry', h);
assert.equal(run('pageAlive', 'domain-industry:video'), false);

console.log('返回逻辑全过');
