// 空 / 只有一条 / 一千条 —— 三种集合规模，通过 ?set= 选
(() => {
  const mode = window.__edgeMode || new URLSearchParams(location.search).get('set') || 'empty';
  const d = (off) => { const t = new Date(); t.setDate(t.getDate() + off); return t.toISOString().slice(0, 10); };
  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const keys = ['station-projects','station-goals','station-services','station-notes','station-ideas','station-videos'];

  if (mode === 'empty') {
    keys.forEach(k => set(k, []));
    set('station-reviews', {}); set('station-feed', []); set('station-settings', {budget: 0});
    return '已清空（全部空状态）';
  }
  if (mode === 'one') {
    set('station-projects', [{id:'o1', name:'唯一一个项目', kind:'dev', status:'dev', start:d(-1), progress:0, next:'', tasks:[{id:'ot1',title:'唯一一个任务',status:'todo',at:d(0)}], bugs:[], versions:[]}]);
    set('station-goals', [{id:'og1', title:'唯一一个目标', start:d(-1), deadline:'', stages:[{id:'os1', title:'唯一一个阶段', due:'', steps:[{id:'ox1', title:'唯一一个小步骤', done:false}]}]}]);
    set('station-services', [{id:'osv1', name:'唯一一个服务', cat:'其他', cost:1, cycle:'month', renew:'', project:'o1', account:'', url:''}]);
    set('station-notes', [{id:'on1', at:Date.now(), upd:Date.now(), title:'唯一一篇笔记', tags:['一'], project:'', body:'一'}]);
    set('station-ideas', [{id:'oi1', at:Date.now(), status:'new', note:'', text:'唯一一个想法'}]);
    set('station-videos', [{id:'ov1', stage:'posted', plat:'tiktok', postedAt:d(-1), views:1, likes:1, comments:1, subs:1, title:'唯一一条视频', link:''}]);
    set('station-reviews', {}); set('station-feed', []); set('station-settings', {budget: 1});
    return '每类各一条';
  }
  // mode === 'many'
  const N = 1000;
  set('station-projects', Array.from({length: N}, (_, i) => ({
    id: 'm' + i, name: '项目 ' + (i + 1), kind: i % 5 ? 'dev' : 'work',
    status: ['dev','test','idea','pause','live','hw'][i % 6], start: d(-i), progress: i % 101,
    next: i % 3 ? '下一步 ' + i : '', tasks: [], bugs: [], versions: [] })));
  set('station-goals', [{id:'mg1', title:'一个目标，1000 个小步骤', start:d(-365), deadline:'2030-01', stages:[
    {id:'ms1', title:'全部堆在一个阶段里', due:'', steps: Array.from({length: N}, (_, i) => ({id:'mx'+i, title:'小步骤 '+(i+1), done: i % 2 === 0, doneAt: i % 2 === 0 ? d(-i % 300) : undefined}))}]}]);
  set('station-services', Array.from({length: 200}, (_, i) => ({id:'msv'+i, name:'服务 '+(i+1), cat:'其他', cost:i, cycle:'month', renew:'', project:'', account:'', url:''})));
  set('station-notes', Array.from({length: 300}, (_, i) => ({id:'mn'+i, at:Date.now()-i*1000, upd:Date.now()-i*1000, title:'笔记 '+(i+1), tags:['t'+(i%8)], project:'', body:'内容 '+i})));
  set('station-ideas', Array.from({length: 300}, (_, i) => ({id:'mi'+i, at:Date.now()-i*1000, status:['new','think','done','drop'][i%4], note:'', text:'想法 '+(i+1)})));
  set('station-videos', Array.from({length: 300}, (_, i) => ({id:'mv'+i, stage: i % 4 === 0 ? 'posted' : ['idea','shoot','edit','ready'][i%4],
    plat:'tiktok', postedAt: i % 4 === 0 ? d(-i % 90) : '', views: i * 37, likes: i, comments: i % 7, subs: i % 11, title:'视频 '+(i+1), link:''})));
  set('station-reviews', {}); set('station-feed', []); set('station-settings', {budget: 100});
  return `1000 个项目 / 1000 个小步骤 / 200 个服务 / 300 篇笔记 / 300 个想法 / 300 条视频`;
})()
