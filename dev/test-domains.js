// 东西归哪个领域的自检：从 index.html 抠出真代码来跑。跑：node dev/test-domains.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const i = src.indexOf('/* 归类-开始'), j = src.indexOf('/* 归类-结束 */');
assert.ok(i >= 0 && j > i, 'index.html 里找不到归类那一段');
const ctx = vm.createContext({st: {domains: [{id: 'd-1', name: '健康', color: '#e11d48'}]}, ps: [], tasks: [], loggedIn: true, todoKnown: true});
vm.runInContext(`const settings = () => st, projects = () => ps, byDue = () => 0, dueLabel = () => null;
const LISTS = {inbox: ['收件箱'], work: ['工作'], life: ['生活'], study: ['学习']};
${src.slice(i, j)}`, ctx);
const run = (fn, ...a) => JSON.parse(JSON.stringify(vm.runInContext(fn, ctx)(...a)));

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
