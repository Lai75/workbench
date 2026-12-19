// 挪动计数的自检。从 index.html 里抠出真函数来跑，不抄一份。
// 跑：node dev/test-week.js
const fs = require('fs'), assert = require('assert');

const src = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const grab = name => {
  const i = src.indexOf(`function ${name}(`);
  assert.notStrictEqual(i, -1, `index.html 里找不到 ${name}`);
  let d = 0, j = src.indexOf('{', i);
  for(let k = j; k < src.length; k++){
    if(src[k] === '{') d++;
    else if(src[k] === '}' && --d === 0) return src.slice(i, k + 1);
  }
  throw new Error(`${name} 括号没闭合`);
};
const line = re => { const m = src.match(re); assert.ok(m, `找不到 ${re}`); return m[0]; };

eval(grab('setWeek'));
eval('var ' + line(/weekTimes = st => [^;]+/));
eval('var ' + line(/isStuck = st => [^;]+/));

const st = {title: '写一篇小红书介绍'};

assert.strictEqual(weekTimes(st), 0, '没挑过应该是 0');
assert.strictEqual(isStuck(st), false);

setWeek(st, 'W48');                       // 第一次挑进来
assert.strictEqual(weekTimes(st), 1);
assert.strictEqual(st.carry, undefined, '第一次不算挪动');

setWeek(st, 'W48');                       // 同一周重复写入，不该涨
assert.strictEqual(weekTimes(st), 1, '同一周重复设置不能计数');

setWeek(st, 'W49');                       // 挪到下周
assert.strictEqual(weekTimes(st), 2);
assert.strictEqual(isStuck(st), false, '两周还不算卡住');

setWeek(st, undefined);                   // 从本周移出，历史要留着
assert.strictEqual(weekTimes(st), 2, '移出本周不能清掉历史');
assert.strictEqual(st.week, undefined);

setWeek(st, 'W51');                       // 隔了一阵又挑回来
assert.strictEqual(weekTimes(st), 3);
assert.strictEqual(isStuck(st), true, '第三次就该报出来');

st.done = true;                           // 做完了就不该再喊
assert.strictEqual(isStuck(st), false, '做完的不算卡住');

// 老数据没有 first / carry，不能炸也不能误报
const old = {title: '老数据', week: 'W50'};
assert.strictEqual(weekTimes(old), 0);
assert.strictEqual(isStuck(old), false);
setWeek(old, 'W51');
assert.strictEqual(weekTimes(old), 2, '老数据第一次挪动后应算第 2 周');

console.log('挪动计数 11 项全过');
