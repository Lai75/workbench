// workbench 最坏情况数据：每个字段都换成真实用户产得出来的极端值
(() => {
  const d = (off) => { const t = new Date(); t.setDate(t.getDate() + off); return t.toISOString().slice(0, 10); };
  const m = (off) => { const t = new Date(); t.setMonth(t.getMonth() + off); return t.toISOString().slice(0, 7); };
  const wk = (off) => {
    const s = new Date(); s.setDate(s.getDate() - ((s.getDay() || 7) - 1) + off * 7);
    const t = new Date(Date.UTC(s.getFullYear(), s.getMonth(), s.getDate())), dn = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - dn);
    const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
    return `${y}-W${String(w).padStart(2, '0')}`;
  };
  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  const LONG_URL = 'https://northwind-industries-holdings.example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved';
  const LONG_EMAIL = 'bartholomew.fitzgerald@northwind-industries-holdings.example.com';
  const UNBREAKABLE = 'IMG_20250914_183022_HDR_portrait_edited_edited.HEIC';

  set('station-projects', [
    { // 1. 超长中文名（中文没有空格，整段都是一个"词"）+ 越界进度 + 超长下一步
      id: 'w1', kind: 'dev', status: 'dev', start: d(-400), progress: 142,
      name: '基于多模态大模型的跨境电商选品与内容生成一体化平台（毕业设计第三版，含后台管理与数据看板）',
      repo: 'northwind-industries-holdings/q3-launch-platform-infrastructure-monorepo',
      site: LONG_URL, link: LONG_URL,
      next: '先把选品模块的数据源对齐，然后重做后台的权限模型，再把看板的图表换成服务端渲染，最后补一轮端到端测试——这一步大概要两周',
      note: '备注里有换行\n第二行\n还有需要转义的内容 <script>alert(1)</script> 和 &amp; 以及 **markdown**',
      tasks: [], bugs: [], versions: []
    },
    { id: 'w2', kind: 'dev', status: 'test', start: d(-30), progress: 0, name: 'J',  // 2. 一个字
      next: '', note: '', tasks: [{id:'wt1', title:'短', status:'todo', at:d(-1)}], bugs: [], versions: [] },
    { // 3. 不可断行的文件名 + 每种 bug 严重度 + 多个版本
      id: 'w3', kind: 'dev', status: 'live', start: d(-90), progress: 100, name: UNBREAKABLE,
      repo: 'a/b', site: 'https://a.example.com',
      next: UNBREAKABLE,
      tasks: Array.from({length: 24}, (_, i) => ({id: 'wt' + i, status: ['todo','doing','done'][i % 3],
        title: i % 4 === 0 ? '把 Q3 Board Deck — FINAL (revised) v12 [approved by legal].pdf 里的数据同步到看板' : '任务 ' + (i + 1), at: d(-i)})),
      bugs: [
        {id:'wb1', title:'登录失败时不提示，用户只能看到一个空白页面，也不知道是网络问题还是密码错了，需要在表单下方补一条错误信息', sev:'high', fixed:false, at:d(-3)},
        {id:'wb2', title:'B', sev:'mid', fixed:false, at:d(-1)},
        {id:'wb3', title:'日期差一天', sev:'low', fixed:false, at:d(-200)},
        {id:'wb4', title:'已修好的', sev:'high', fixed:true, at:d(-300), fixedAt:d(-299)}],
      versions: [{id:'wv1', ver:'v12.0.0-rc.1+build.20250914', notes:'版本说明里也有换行\n第二行', date:d(-5)},
                 {id:'wv2', ver:'v1', notes:'', date:''}]
    },
    { // 4. 工作类：只有进度记录，没有 GitHub
      id: 'w4', kind: 'work', status: 'dev', start: d(-5), progress: 55, name: 'Đặng Thị Ngọc Hân 的论文评审意见整理',
      next: '', note: '',
      logs: [{id:'wl1', date:d(0), text:'今天的进度记录写得特别长，把一整天做的事情全部记下来：上午改了第三章的实验部分，中午和导师开了会，下午重新跑了一遍对比实验，晚上整理了参考文献'},
             {id:'wl2', date:'', text:'没有日期的一条'}],
      tasks: [] },
    ...Array.from({length: 18}, (_, i) => ({  // 5. 列表长度：一屏放不下
      id: 'wbulk' + i, kind: 'dev', status: ['dev','test','idea','pause','live','hw'][i % 6],
      name: '同名项目', start: d(-i * 7), progress: i * 6, next: '', tasks: [], bugs: [], versions: [] }))
  ]);

  set('station-settings', {budget: 0, workPages: [{id: 'w-1', name: '<img src=x onerror=alert(1)>名字特别特别长不可断行_final_v12_really_final_20261229_signed_copy'}, {id: 'space', name: '"引号"&店', was: ['Space']}], videoPage: {name: '<img src=x onerror=alert(2)>视频频道名字特别长_final_v12_really_final_20261229_signed_copy'}});

  set('station-goals', [
    { // 截止日期已过 + 超长标题 + 超长 why + 一个阶段 60 个小步骤
      id: 'wg1', start: d(-800), deadline: m(-2),
      title: '在毕业之前把这个工作台做成一个真正有人用的产品，并且至少拿到 1000 个每周活跃用户，同时保证自己不熬夜',
      why: '写给未来没动力的自己：\n第一，你已经放弃过三个项目了；\n第二，这次不一样，因为你每周都会回来看这一行字。',
      stages: [
        {id:'ws1', title:'阶段名字也可以很长：把前端基础、后端基础、部署流程和数据同步全部走通一遍', due: m(-6),
         steps: Array.from({length: 32}, (_, i) => ({id:'wx'+i, title: i % 5 === 0
            ? '搞清楚 localStorage、sessionStorage、IndexedDB、Cache Storage 和 Cookie 这五个东西各自适合存什么'
            : '小步骤 ' + (i+1), done: i % 3 === 0, doneAt: i % 3 === 0 ? d(-i) : undefined,
            week: i % 7 === 0 ? wk(0) : undefined,
            // 超长标题 + 两位数挪动次数，看徽章在 390px 下会不会把行顶破
            first: i % 7 === 0 ? wk(-12) : undefined, carry: i % 7 === 0 ? 11 : undefined}))},
        {id:'ws2', title:'空阶段', due:'', steps: []}
      ]},
    {id:'wg2', title:'没有阶段的目标', start: d(0), deadline: m(0), stages: []},  // 开始=截止同月
    {id:'wg3', title:'王秀英', start: d(-10), deadline: m(240), stages: [{id:'ws3', title:'20 年后的阶段', due: m(240), steps:[{id:'wx99', title:'一', done:false}]}]}
  ]);

  const rv = {};
  rv[wk(-1)] = {good: '这一周的回顾写得很长。'.repeat(30), problem: '问题也写得很长。'.repeat(30), score: 1, next: [], at: Date.now() - 864e5 * 7};
  rv[wk(-2)] = {good: '', problem: '', score: 0, next: [], at: Date.now() - 864e5 * 14};
  set('station-reviews', rv);

  set('station-services', [
    {id:'wsv1', name:'Benachrichtigungseinstellungen', cat:'订阅', cost: 12345678.9, cycle:'month', renew: d(-45), project:'w1', account: LONG_EMAIL, url: LONG_URL},
    {id:'wsv2', name:'A', cat:'API', cost: -42.5, cycle:'year', renew: d(2), project:'', account:'a@b.co', url:''},
    {id:'wsv3', name:'免费的东西', cat:'其他', cost: 0, cycle:'free', renew:'', project:'', account:'', url:''},
    {id:'wsv4', name:'0.1 + 0.2 的那种费用', cat:'AI', cost: 0.30000000000000004, cycle:'once', renew: d(3650), project:'w3', account:'', url:''},
    {id:'wsv5', name:'一次性但有续费日期', cat:'域名', cost: 9.99, cycle:'month', renew: d(0), project:'w1', account:'', url:''}
  ]);

  set('station-notes', [
    {id:'wn1', at: Date.now(), upd: Date.now(), project:'w1',
     title:'标题也可以写得非常长，比如把整条命令都放进标题里：git rebase --onto main feature/old feature/new',
     tags:['design','frontend','q3','urgent','needs-review','customer-feedback-from-enterprise-onboarding','git','部署','css','性能','无障碍','踩坑'],
     body: '代码块里放一条很长的不可断行命令：\n\n```\ndocker run --rm -v $(pwd):/workspace -w /workspace --env-file .env.production ghcr.io/northwind-industries-holdings/build-toolchain:v12.0.0-rc.1 npm run build -- --mode production\n```\n\n还有要转义的：<script>alert(1)</script> 和 &amp;'},
    {id:'wn2', at: Date.now() - 864e5, upd: Date.now() - 864e5, title:'空', tags:[], project:'', body:''},
    {id:'wn3', at: 0, upd: 0, title:'1970 年的笔记', tags:['old'], project:'', body:'时间戳是 0'}
  ]);

  set('station-ideas', [
    {id:'wi1', at: Date.now(), status:'new', note:'', text:'一个想法也可以写得很长，长到把整行占满还要换行：做一个能自动把每周回顾、项目进度和短视频数据汇总成一封邮件发给自己的小工具'},
    {id:'wi2', at: Date.now() - 1000, status:'think', note:'补充说明里有换行\n第二行', text:'🦊 Fox'},
    {id:'wi3', at: 0, status:'drop', note:'', text:'J'}
  ]);

  set('station-videos', [
    {id:'wv1', stage:'idea', due: d(-10), note:'脚本写得很长。'.repeat(20),
     title:'一分钟看懂 light-dark()、color-mix()、@container、:has() 和 text-wrap:balance 这五个 CSS 新特性到底能省多少代码'},
    {id:'wv2', stage:'shoot', due:'', note:'', title:'J'},
    {id:'wv3', stage:'edit', due: d(1), note:'', title: UNBREAKABLE},
    {id:'wv4', stage:'ready', due: d(0), note:'', title:'待发布的'},
    {id:'wv5', stage:'posted', plat:'tiktok', link: LONG_URL, postedAt: d(-3), views: 12345678, likes: 987654, comments: 54321, subs: 9876,
     title:'播放量七位数的那条'},
    {id:'wv6', stage:'posted', plat:'tiktok', link:'', postedAt: d(-5), views: 0, likes: 0, comments: 0, subs: 0, title:'零播放'},
    {id:'wv7', stage:'posted', plat:'tiktok', link:'', postedAt: d(-9), views: 1, likes: 1, comments: 1, subs: 1, title:'各项都是 1'},
    {id:'wv8', stage:'posted', plat:'tiktok', link:'', postedAt: d(-4), title:'发了四天还没填数据'}
  ]);

  set('station-feed', []);
  set('station-blocks', [
    {id: 'bk1', page: 'life', title: '<script>alert(1)</script>一个名字特别长的板块_no_break_really_long_title_20261227_final_v12', type: 'list', items: [{id: 'k1', t: 'https://example.com/a/very/long/unbreakable/path/that/keeps/going/and/going/index.html?x=1', done: false}, {id: 'k2', t: '一', done: true}], at: 1},
    {id: 'bk2', page: 'd-没了', title: '领域删掉的', type: 'text', text: '<b>原样</b>\n第二行', at: 2}
  ]);
  set('station-waits', [
    {id: 'ww1', what: '<script>alert(1)</script>等一份名字特别特别特别长而且还带着不可断行文件名的附件_final_v12_really_final_20261227_signed_copy.pdf', who: '某某集团华南区域信息技术与数字化转型支持中心', side: 'bts', since: '2020-01-01', at: 1},
    {id: 'ww2', what: '签', who: '', side: 'bts', since: '', at: 2}
  ]);
  localStorage.removeItem('station-sync-meta');
  return '已写入最坏情况数据';
})()
