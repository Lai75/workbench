// 板块排列的自检：从 index.html 抠出真代码来跑。跑：node dev/test-board.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const i = src.indexOf('/* 板块-开始'), j = src.indexOf('/* 板块-结束 */');
assert.ok(i >= 0 && j > i, 'index.html 里找不到板块那一段');
const ctx = vm.createContext({}); vm.runInContext(src.slice(i, j), ctx);
const run = (fn, ...a) => JSON.parse(JSON.stringify(vm.runInContext(fn, ctx)(...a)));
const defs = [{id: 'a', w: 'full'}, {id: 'b', w: 'l'}, {id: 'c', w: 'r'}, {id: 'd', w: 'l', off: true}];
const ids = l => l.map(x => x.id).join('');

// 没排过：照原来的
assert.deepEqual(run('layoutOf', defs, undefined), [{id: 'a', w: 'full', off: false}, {id: 'b', w: 'l', off: false}, {id: 'c', w: 'r', off: false}, {id: 'd', w: 'l', off: true}]);
// 排过：照排的；已经没有的跳过；后来新加的插回它前一块的后面
assert.equal(ids(run('layoutOf', defs, [{id: 'c', w: 'l'}, {id: '没了', w: 'l'}, {id: 'a', w: 'full', off: true}, {id: 'd', w: 'r'}])), 'cabd');
assert.deepEqual(run('layoutOf', defs, [{id: 'c', w: 'full', off: true}])[0], {id: 'a', w: 'full', off: false}, '第一块是新的也要在');
// 存坏了的不报错
for(const bad of [null, 'x', {}, [null, 1, {}], [{id: 'a', w: '乱写'}]]) assert.equal(run('layoutOf', defs, bad).length, 4);
assert.equal(run('layoutOf', defs, [{id: 'a', w: '乱写'}])[0].w, 'full');
assert.equal(run('layoutOf', defs, [{id: 'b', w: 'l'}, {id: 'b', w: 'r'}]).filter(x => x.id === 'b').length, 1);

// 整排的把左右两栏隔开
assert.deepEqual(run('runsOf', [{id: 'b', w: 'l'}, {id: 'c', w: 'r'}, {id: 'e', w: 'l'}, {id: 'a', w: 'full'}, {id: 'd', w: 'r'}]).map(r => r.full ? r.full.id : ids(r.l) + '|' + ids(r.r)), ['be|c', 'a', '|d']);

// 移动：跳过另一栏的，每按一次都看得到变化
const L = [{id: 'a', w: 'full'}, {id: 'b', w: 'l'}, {id: 'c', w: 'r'}, {id: 'e', w: 'l'}];
assert.equal(ids(run('moveBlock', L, 'e', -1)), 'aebc');
assert.equal(ids(run('moveBlock', L, 'b', 1)), 'aceb');
assert.equal(ids(run('moveBlock', L, 'c', -1)), 'cabe');
assert.equal(ids(run('moveBlock', L, 'a', 1)), 'bace');
assert.equal(ids(run('moveBlock', L, 'a', -1)), 'abce'); assert.equal(ids(run('moveBlock', L, 'c', 1)), 'abce'); // 到头了不动
// 删掉的看不见，移动时跳过，不会按了没反应
assert.equal(ids(run('moveBlock', [{id: 'a', w: 'l'}, {id: 'b', w: 'l', off: true}, {id: 'c', w: 'l'}], 'a', 1)), 'bca');
assert.equal(ids(run('moveBlock', [{id: 'a', w: 'l'}, {id: 'b', w: 'l', off: true}], 'a', 1)), 'ab');
console.log('板块排列全过');
