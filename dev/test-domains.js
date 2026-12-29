// 东西归哪个领域的自检：从 index.html 抠出真代码来跑。跑：node dev/test-domains.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const i = src.indexOf('/* 归类-开始'), j = src.indexOf('/* 归类-结束 */');
assert.ok(i >= 0 && j > i, 'index.html 里找不到归类那一段');
const ctx = vm.createContext({st: {domains: [{id: 'd-1', name: '健康', color: '#e11d48'}]}, ps: [], tasks: [], ns: [], is: [], wl: [], wt: [], vs: [], stamps: {}, loggedIn: true, todoKnown: true});
vm.runInContext(`const settings = () => st, projects = () => ps, notes = () => ns, ideas = () => is, worklog = () => wl, waits = () => wt, videos = () => vs, STAMPS = 'station-stamps', store = {get: (k, f) => k === STAMPS ? stamps : f}, byDue = () => 0, dueLabel = () => null;
const LISTS = {inbox: ['收件箱'], work: ['工作'], life: ['生活'], study: ['学习']};
${src.slice(i, j)}`, ctx);
const run = (fn, ...a) => JSON.parse(JSON.stringify(vm.runInContext(fn, ctx)(...a)));

// 新用户：工作不分页，记了东西也不会冒出 BTS 和 Space；名字里有 SharePoint、Space 的也不自动归工作
const look = () => vm.runInContext('oldUser = usedBefore()', ctx), day = Date.UTC(2027, 0, 5);
assert.equal(look(), false); assert.deepEqual(run('sides'), []);
assert.equal(run('domKey', {name: '官网', kind: 'work'}), 'work'); assert.equal(run('guessSide', 'Space 订货'), '');
for(const name of ['SharePoint 首页', 'Space 游戏', 'BTS 周边']) assert.equal(run('projDomain', {name, kind: 'dev'}), 'interest', name);
assert.deepEqual(run('domOpts')[0], ['work', '工作']); assert.deepEqual(run('listOpts').map(x => x[0]), ['inbox', 'work', 'life', 'study']);
ctx.wl.push({text: '开会', side: '', at: day}); ctx.ns.push({title: 'x', domain: 'work', at: day}); ctx.stamps['station-worklog'] = {a: day};
assert.equal(look(), false);
// 自己加分页：第一页收下原来的；标题里有哪一页的名字就归那页，改名后旧名字还认得；一个字的不拿来猜
ctx.st.workPages = [{id: 'w-1', name: '公司'}, {id: 'w-2', name: '咖啡店', was: ['Cafe']}, {id: 'w-3', name: '店'}];
assert.deepEqual(run('sides'), [['w-1', '公司'], ['w-2', '咖啡店'], ['w-3', '店']]); assert.equal(look(), false);
assert.deepEqual(['排班', '咖啡店 排班', 'cafe 菜单', 'cafes', '书店', '公司和咖啡店'].map(t => run('guessSide', t)), ['w-1', 'w-2', 'w-2', 'w-1', 'w-1', 'w-2']);
assert.equal(run('domKey', {name: '官网', kind: 'work'}), 'work:w-1'); assert.equal(run('domKey', {name: '官网', kind: 'work', side: 'w-3'}), 'work:w-3');
assert.equal(run('markSide', 't1', '排班', 'w-3'), true); assert.equal(run('todoSide', 't1', '排班'), 'w-3');
// 删掉一页：资料归第一页，撤销后回到原来那页
ctx.st.workPages[2].off = true;
assert.equal(run('todoSide', 't1', '排班'), 'w-1'); assert.equal(run('domKey', {name: '官网', kind: 'work', side: 'w-3'}), 'work:w-1');
delete ctx.st.workPages[2].off; assert.equal(run('todoSide', 't1', '排班'), 'w-3');
// 坏掉的设置不让整页打不开
for(const bad of [null, 'x', {}, [null, {id: 'w-9'}, {name: '没有 id'}]]){ ctx.st.workPages = bad; assert.deepEqual(run('sides'), []); }
delete ctx.st.workPages; delete ctx.st['side-t1'];
// 以前就在用的：有一条记着 bts 或 space，或有这之前的改动时间，就照旧是 BTS 和 Space
const old = Date.UTC(2026, 11, 25);
for(const [box, x] of [[ctx.ps, {side: 'space'}], [ctx.wl, {side: 'bts', at: day}], [ctx.wt, {side: 'bts', at: day}], [ctx.ns, {at: old}], [ctx.is, {at: old}]]){ box.push(x); assert.equal(look(), true); box.pop(); assert.equal(look(), false); }
for(const k of ['side-t9', 'board-work:bts']){ ctx.st[k] = k === 'side-t9' ? 'space' : []; assert.equal(look(), true, k); delete ctx.st[k]; }
ctx.st['side-t9'] = 'w-1'; assert.equal(look(), false); delete ctx.st['side-t9'];
ctx.st.workLinks = [{title: 'x', side: 'bts'}]; assert.equal(look(), true); delete ctx.st.workLinks;
// 短视频也一样：新用户没有，加了才有；已经记过视频的、以前就在用的照旧有
assert.equal(look(), false); assert.equal(run('videoOn'), false); ctx.vs.push({id: 'v'}); assert.equal(run('videoOn'), true);
ctx.st.videoPage = {name: 'Vlog', off: true}; assert.equal(run('videoOn'), false); ctx.st.videoPage.off = false; assert.deepEqual([run('videoOn'), run('videoName')], [true, 'Vlog']);
delete ctx.st.videoPage; ctx.vs.length = 0; assert.equal(run('videoOn'), false);
ctx.stamps['station-goals'] = {g: -old}; assert.equal(look(), true); assert.deepEqual([run('videoOn'), run('videoName')], [true, '短视频']);
ctx.st.videoPage = {off: true}; assert.equal(run('videoOn'), false); delete ctx.st.videoPage;
ctx.wl.length = ctx.ns.length = 0;
assert.deepEqual(run('sides'), [['bts', 'BTS'], ['space', 'Space']]);
// 新设备没登录时先加了一页，登录后 BTS 和 Space 还在前面；改过名、删过的盖在原来的上面
ctx.st.workPages = [{id: 'w-1', name: '公司'}]; assert.deepEqual(run('sides'), [['bts', 'BTS'], ['space', 'Space'], ['w-1', '公司']]);
ctx.st.workPages = [{id: 'space', name: '咖啡店', was: ['Space']}]; assert.deepEqual(run('sides'), [['bts', 'BTS'], ['space', '咖啡店']]);
assert.deepEqual(['Pace 菜单', 'Space 订货', '咖啡店 排班'].map(t => run('guessSide', t)), ['space', 'space', 'space']);
ctx.st.workPages = [{id: 'bts', off: true}, {id: 'space', off: true}]; assert.deepEqual(run('sides'), []); assert.equal(run('projDomain', {name: 'BTS 官网', kind: 'dev'}), 'work');
delete ctx.st.workPages;

// 项目：看类型，不看标题里的字
assert.equal(run('projDomain', {name: 'SharePoint 网站', kind: 'work'}), 'work');
assert.equal(run('projDomain', {name: '会议记录工具', kind: 'dev'}), 'interest');
assert.equal(run('projDomain', {name: '跑步', kind: 'dev', domain: 'd-1'}), 'd-1');
// 旧版编辑工作项目时会错存成兴趣，要归回工作
assert.equal(run('projDomain', {name: 'SharePoint 网站', kind: 'work', domain: 'interest'}), 'work');
// Pace（和 Space）的归工作；workspace 这种不算；自己选过的照选的
assert.equal(run('projDomain', {name: 'Pace Cafe 转盘', kind: 'dev'}), 'work');
assert.equal(run('projDomain', {name: '咖啡转盘', repo: 'Lai75/pace-cafe-wheel', kind: 'dev', domain: 'interest'}), 'work');
assert.equal(run('projDomain', {name: 'Space 预订', kind: 'dev'}), 'work');
assert.equal(run('projDomain', {name: 'workspace 工具', kind: 'dev'}), 'interest');
assert.equal(run('projDomain', {name: 'Pace Cafe 转盘', kind: 'dev', domain: 'interest', picked: true}), 'interest');
// BTS、SharePoint 的名字，或分类写着「工作」的，也不进兴趣；自己选过学业的归学业
for(const p of [{name: 'BTS 官网', kind: 'dev'}, {name: '官网', repo: 'Lai75/btsresources', kind: 'dev'}, {name: 'SharePoint 首页', kind: 'dev'}, {name: '报表', kind: 'dev', cat: '工作'}]) assert.equal(run('projDomain', p), 'work', p.name);
assert.equal(run('projDomain', {name: '毕业论文', kind: 'dev', domain: 'study', picked: true}), 'study');
// 学业的项目不进兴趣：状态是作业、分类或名字写着的都算；旧版选过兴趣的也算，新版选的照选的
for(const p of [{name: '租金预测', kind: 'dev', status: 'hw'}, {name: '租金预测', kind: 'dev', cat: '学校作业'}, {name: '毕业论文', kind: 'work'}, {name: 'x', repo: 'Lai75/fyp-app', kind: 'dev'}, {name: '租金预测', kind: 'dev', status: 'hw', domain: 'interest', picked: true}]) assert.equal(run('projDomain', p), 'study', p.name);
assert.equal(run('projDomain', {name: '租金预测', status: 'hw', domain: 'interest', picked: 2}), 'interest');
assert.equal(run('projDomain', {name: '跑步作业', status: 'hw', domain: 'd-1'}), 'd-1');
assert.equal(run('projDomain', {name: 'BTS 作业', kind: 'work'}), 'work');
assert.equal(run('projDomain', {name: '机器学习小玩具', kind: 'dev'}), 'interest');
assert.equal(run('findDomain', '没有的').id, 'interest');
// 选过的领域后来删了：别让项目消失
assert.equal(run('projDomain', {name: 'x', kind: 'dev', domain: 'd-没了', picked: true}), 'interest');

// 笔记不猜；目标归生活
assert.equal(run('noteDomain', {title: '会议插件怎么装', tags: ['视频']}), 'interest');
assert.equal(run('noteDomain', {title: 'x', domain: 'work'}), 'work');
assert.equal(run('goalDomain', {title: '拍视频涨粉', domain: 'industry'}), 'life');
assert.equal(run('goalDomain', {title: '跑 5 公里', domain: 'd-1'}), 'd-1');
assert.equal(run('goalDomain', {title: '写完论文', domain: 'study'}), 'study');

// 待办：工作和生活分开，SharePoint 项目里的任务两边都不出现
ctx.tasks.push({id: '1', title: '交报销', listId: 'work', dueDate: ''}, {id: '2', title: '交水费', listId: 'life'}, {id: '3', title: '过期的私事', dueDate: '2020-01-01'}, {id: '4', title: '做完的', listId: 'work', completed: true});
ctx.ps.push({id: 'a', name: 'SharePoint 网站', kind: 'work', tasks: [{id: 't', title: '改首页', status: 'todo'}]}, {id: 'b', name: '日常工作事项', kind: 'work', tasks: [{id: 'u', title: '没登录时记的', status: 'todo'}]});
assert.deepEqual(run('openTodos', 'work').map(x => x.title), ['交报销', '没登录时记的']);
assert.deepEqual(run('openTodos', 'life').map(x => x.title), ['交水费', '过期的私事']);
// 黎记「学习」清单归学业，不再算生活
ctx.tasks.push({id: '9', title: '看第三章', listId: 'study'});
assert.deepEqual(run('openTodos', 'study').map(x => x.title), ['看第三章']);
assert.equal(run('openTodos', 'life').length, 2);

// 工作分 BTS 和 Space：看名字，认不出算 BTS；自己选过的照选的
assert.equal(run('domKey', {name: 'Pace Cafe 转盘', kind: 'dev'}), 'work:space');
assert.equal(run('domKey', {name: 'SharePoint 网站', kind: 'work'}), 'work:bts');
assert.equal(run('domKey', {name: 'SharePoint 网站', kind: 'work', side: 'space'}), 'work:space');
assert.equal(run('domKey', {name: 'Space 预订', kind: 'work', side: 'bts'}), 'work:bts');
assert.equal(run('domKey', {name: '跑步', kind: 'dev'}), 'interest');
assert.equal(run('linkSide', {title: 'workspace 说明'}), 'bts');
ctx.tasks.push({id: 's1', title: 'Space 订货', listId: 'work'}, {id: 's2', title: '排班', listId: 'work'});
ctx.st['side-s2'] = 'space';
assert.deepEqual(run('openTodos', 'work').filter(x => x.ws === 'space').map(x => x.title), ['Space 订货', '排班']);
assert.deepEqual(run('openTodos', 'work').filter(x => x.ws === 'bts').map(x => x.title), ['交报销', '没登录时记的']);

// 领域的颜色：没选过用原来的，选过用选的；旧版存的色号也认得
assert.equal(run('domainHue', run('findDomain', 'work')), 245);
ctx.st.domainMeta = {work: {name: '上班'}, life: {name: '生活', hue: 190}};
assert.deepEqual([run('findDomain', 'work'), run('findDomain', 'life')].map(d => [d.name, d.hue]), [['上班', 245], ['生活', 190]]);
assert.equal(run('domainHue', run('findDomain', 'd-1')), 18);
console.log('归类全过');
