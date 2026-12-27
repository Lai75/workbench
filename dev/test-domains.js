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
console.log('归类全过');
