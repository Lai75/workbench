// workbench 演示数据：给十个页面都填上内容，供阶段对比与压测使用
(() => {
  const d = (off) => { const t = new Date(); t.setDate(t.getDate() + off); return t.toISOString().slice(0, 10); };
  const m = (off) => { const t = new Date(); t.setMonth(t.getMonth() + off); return t.toISOString().slice(0, 7); };
  const wk = (off) => { // 与 app 内 weekKey 一致
    const s = new Date(); s.setDate(s.getDate() - ((s.getDay() || 7) - 1) + off * 7);
    const t = new Date(Date.UTC(s.getFullYear(), s.getMonth(), s.getDate())), dn = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - dn);
    const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
    return `${y}-W${String(w).padStart(2, '0')}`;
  };

  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  set('station-projects', [
    {id: 'p1', name: '黎记 App', kind: 'dev', status: 'live', start: d(-180), repo: 'Lai75/liji-app',
     site: 'https://lai75.github.io/liji-app/', progress: 80, next: '把想买清单的筛选加上',
     link: '', note: '和工作台共用一个 Supabase 账号',
     tasks: [{id: 't1', title: '待办提醒', status: 'done', at: d(-30)}, {id: 't2', title: '想买清单筛选', status: 'doing', at: d(-10)},
             {id: 't3', title: '导出 CSV', status: 'todo', at: d(-3)}, {id: 't4', title: '深色模式', status: 'done', at: d(-20)}],
     bugs: [{id: 'b1', title: '列表滚动到底会闪一下', sev: 'mid', fixed: false, at: d(-6)},
            {id: 'b2', title: '登录失败没有提示', sev: 'high', fixed: false, at: d(-2)},
            {id: 'b3', title: '日期显示差一天', sev: 'low', fixed: true, at: d(-40), fixedAt: d(-35)}],
     versions: [{id: 'v1', ver: 'v1.2', notes: '加了想买清单', date: d(-15)}, {id: 'v2', ver: 'v1.1', notes: '修了同步', date: d(-45)}]},
    {id: 'p2', name: '毕业论文：网络欺凌检测', kind: 'work', status: 'dev', start: d(-60), progress: 45,
     next: '写第三章的实验部分', note: '下周要交初稿',
     logs: [{id: 'l1', text: '跑完了 BERT 的对比实验', date: d(-2)},
            {id: 'l2', text: '整理了数据集说明', date: d(-9)}],
     tasks: [{id: 't5', title: '第三章初稿', status: 'doing', at: d(-5)}, {id: 't6', title: '图表重做', status: 'todo', at: d(-1)}]},
    {id: 'p3', name: 'Pace Cafe 转盘', kind: 'dev', status: 'idea', start: d(-12), progress: 10,
     next: '想清楚要不要做成小程序', repo: 'Lai75/pace-cafe-wheel', tasks: []},
    {id: 'p5', name: '学日文', kind: 'dev', domain: 'industry', picked: 2, status: 'dev', start: d(-30), next: '背完五十音', tasks: [{id: 't8', title: '找一本 N5 课本', status: 'todo'}]},
    {id: 'p4', name: 'SharePoint 首页改版', kind: 'work', domain: 'work', side: 'bts', status: 'dev', start: d(-20), progress: 35, next: '把导航的分类定下来', tasks: []}
  ]);

  set('station-settings', {budget: 120});

  set('station-goals', [
    {id: 'g1', title: '两年内做出一款有 1000 个用户的 App', why: '想证明自己能把东西做完，而不是永远停在构思', start: d(-150), deadline: m(18),
     stages: [
       {id: 's1', title: '学好前端基础', due: m(-1), steps: [
         {id: 'x1', title: '把 CSS Grid 弄懂', done: true, doneAt: d(-40)},
         {id: 'x0', title: '搞清楚自己到底想做个什么东西', done: true, doneAt: d(-364)},
         {id: 'x2', title: '写一个不用框架的单页应用', done: true, doneAt: d(-20)},
         {id: 'x3', title: '搞清楚 localStorage 和 IndexedDB 的差别', done: true, doneAt: d(-6)}]},
       {id: 's2', title: '上线第一个版本并拿到 100 个用户', due: m(6), steps: [
         {id: 'x4', title: '接入 Supabase 登录', done: true, doneAt: d(-3)},
         {id: 'x5', title: '写一篇小红书介绍', done: false, week: wk(0), first: wk(-4), carry: 3},
         {id: 'x6', title: '找 10 个朋友试用', done: false, week: wk(0), first: wk(-3), carry: 2},
         {id: 'x7', title: '把反馈整理成下一版计划', done: false}]}
     ]},
    {id: 'g2', title: '毕业前把论文写完', start: d(-90), deadline: m(3),
     stages: [{id: 's3', title: '实验与数据', due: m(1), steps: [
       {id: 'x8', title: '跑完三组对比实验', done: true, doneAt: d(-8)},
       {id: 'x9', title: '写实验分析', done: false, week: wk(0), first: wk(-1), carry: 1}]}]}
  ]);

  const rv = {};
  rv[wk(-1)] = {good: '把 Supabase 登录接通了，顺手修了两个 bug', problem: '周三周四都在改样式，没推进论文', score: 4, next: ['x5', 'x9'], at: Date.now() - 864e5 * 7};
  rv[wk(-2)] = {good: '论文实验跑完了', problem: '晚上效率太低', score: 3, next: ['x8'], at: Date.now() - 864e5 * 14};
  rv[wk(-4)] = {good: '学完了 CSS Grid', problem: '', score: 5, next: [], at: Date.now() - 864e5 * 28};
  // 去年这时候：给「回头看」那一栏喂点东西
  rv[wk(-52)] = {good: '把第一版原型搭起来了，虽然很丑', problem: '想做的太多，一周换了三个方向', score: 3, next: [], at: Date.now() - 864e5 * 364};
  set('station-reviews', rv);

  set('station-services', [
    {id: 'sv1', name: 'Supabase', cat: '数据库', cost: 0, cycle: 'month', renew: '', project: 'p1', account: 'me@example.com', url: 'https://supabase.com/dashboard'},
    {id: 'sv2', name: 'Namecheap 域名', cat: '域名', cost: 48, cycle: 'year', renew: d(21), project: 'p1', account: 'lai75', url: ''},
    {id: 'sv3', name: 'Claude Pro', cat: 'AI', cost: 92, cycle: 'month', renew: d(4), project: '', account: '', url: ''},
    {id: 'sv4', name: 'GitHub Pages', cat: '部署', cost: 0, cycle: 'month', renew: '', project: 'p3', account: '', url: ''}
  ]);

  set('station-notes', [
    {id: 'n1', at: Date.now() - 864e5 * 5, upd: Date.now() - 864e5 * 5, title: 'GitHub Pages 部署步骤', tags: ['git', '部署'], project: 'p1',
     body: '把 index.html 放到仓库根目录，然后：\n\n```\ngit add -A\ngit commit -m "update"\ngit push\n```\n\nSettings → Pages → 选 main 分支根目录，等一分钟就好了。'},
    {id: 'n2', at: Date.now() - 864e5 * 30, upd: Date.now() - 864e5 * 12, title: 'light-dark() 用法', tags: ['css'], project: '',
     body: '一行写两套颜色，不用写 media query：\n\n```\n--bg: light-dark(#fff, #111);\n```\n\n前提是 :root 上有 color-scheme: light dark。'},
    {id: 'n3', at: Date.now() - 864e5, upd: Date.now() - 864e5, title: 'SharePoint 权限怎么设', tags: ['sharepoint'], project: '', domain: 'work', side: 'bts', body: '先建群组，再给网站权限。'},
    {id: 'n4', at: Date.now() - 864e5 * 3, upd: Date.now() - 864e5 * 3, title: '论文格式要求', tags: ['论文'], project: 'p2', domain: 'study', body: '行距 1.5，引用用 APA。'}
  ]);

  set('station-ideas', [
    {id: 'i1', at: Date.now() - 864e5 * 2, text: '做一个记录咖啡豆风味的小工具', status: 'new', note: '每次买新豆子都忘了上次喝的是什么'},
    {id: 'i2', at: Date.now() - 864e5 * 11, text: '把工作台的数据做成周报自动发邮件', status: 'think', note: ''},
    {id: 'i3', at: Date.now() - 864e5 * 40, text: '帮室友做一个分账网页', status: 'done', note: '已经变成 travel-split 了'},
    {id: 'i4', at: Date.now() - 864e5 * 60, text: '做 NFT 相册', status: 'drop', note: ''}
  ]);

  set('station-videos', [
    {id: 'vd1', title: '一分钟看懂 light-dark()', stage: 'idea', due: d(9), note: '开头先放对比图'},
    {id: 'vd2', title: '我用 1800 行 HTML 做了个工作台', stage: 'shoot', due: d(5), note: '录屏 + 口播，讲三个页面就够'},
    {id: 'vd3', title: '学生党怎么白嫖 Supabase', stage: 'edit', due: d(2), note: ''},
    {id: 'vd4', title: '毕业论文写不动的时候我在干什么', stage: 'ready', due: d(1), note: ''},
    {id: 'vd5', title: '三个被低估的 CSS 新特性', stage: 'posted', plat: 'tiktok', link: 'https://www.tiktok.com/@x/video/1',
     postedAt: d(-7), views: 18420, likes: 1203, comments: 86, subs: 214, note: ''},
    {id: 'vd6', title: '我的 2026 学习计划', stage: 'posted', plat: 'tiktok', link: '', postedAt: d(-21), views: 3150, likes: 142, comments: 9, subs: 23, note: ''}
  ]);

  set('station-feed', [
    {text: '项目「黎记 App」进度更新到 80%', color: 'var(--acc)', at: Date.now() - 864e5},
    {text: '完成了小步骤「接入 Supabase 登录」', color: 'var(--good)', at: Date.now() - 864e5 * 3},
    {text: '项目「Pace Cafe 转盘」创建了', color: 'var(--blue)', at: Date.now() - 864e5 * 12}
  ]);

  set('station-worklog', [
    {id: 'wl1', text: '首页导航改成三栏', side: 'bts', date: d(0), at: 1},
    {id: 'wl2', text: '和店长对了新菜单', side: 'space', date: d(0), at: 2}
  ]);
  set('station-waits', [
    {id: 'wt1', what: 'SharePoint 权限', who: 'IT', side: 'bts', since: d(-6), at: 1},
    {id: 'wt2', what: '首页横幅的文案', who: '市场部', side: 'bts', since: d(-1), at: 2},
    {id: 'wt3', what: '新菜单的价格', who: '店长', side: 'space', since: d(0), at: 3}
  ]);

  localStorage.removeItem('station-sync-meta');
  return '已写入演示数据';
})()
