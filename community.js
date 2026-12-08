(()=>{'use strict';
const tags=['一级买方','一级卖方','二级买方','二级卖方','互联网','咨询','审计与税务','市场营销','运营','人力资源','其他'];
const feeds=['岗位 / JD','经验分享','求助交流'];
const demo=[
{id:'p1',tag:'互联网',publisherType:'alumni',author:'林学姐',role:'上财 · 信息管理 · 2024届',intro:'曾在互联网产品团队实习，主要参与竞品分析、用户访谈和需求池维护。欢迎交流产品实习准备。',kind:'实习与求职经验',time:'今天 10:32',text:'分享一段产品实习经历：前期主要做竞品分析和用户访谈，后期开始独立维护需求池。建议面试时问清楚实习生是否能参与完整项目，而不只是整理材料。',company:'示例：云舟科技',title:'产品分析实习生',jd:'【虚构演示 JD】产品分析实习生\\n岗位职责：协助产品需求梳理、竞品分析、用户访谈和数据复盘。\\n要求：熟悉 Excel，具备沟通和文档能力。每周至少到岗 4 天，持续 3 个月。',experience:'前期做竞品分析和用户访谈，后期独立维护需求池；每周有产品导师反馈。',likes:18},
{id:'p2',tag:'二级卖方',publisherType:'company',author:'海岳证券招聘团队',role:'企业招聘信息 · 演示来源',intro:'企业招聘信息发布账号。正式招聘信息请以公司官方招聘网站和实际岗位页面为准。',kind:'岗位 / 实习 JD',time:'今天 09:15',text:'研究所行业组实习岗位信息。请通过下方原始招聘链接核验岗位职责、招聘批次、投递方式和截止时间。',company:'示例：海岳证券',title:'行业研究实习生',jd:'【虚构演示 JD】行业研究实习生\\n岗位职责：跟踪行业数据、整理上市公司公告、协助撰写行业周报。\\n要求：具备 Excel 和研究写作基础。每周至少到岗 4 天，至少 3 个月。',experience:'官方岗位应以招聘页面为准。',sourceUrl:'',likes:26},
{id:'p3',tag:'一级卖方',publisherType:'alumni',author:'周学姐',role:'上财 · 会计学 · 2024届',intro:'有券商投行项目实习经历，愿意分享项目执行、底稿和面试准备方面的经验。',kind:'实习与求职经验',time:'昨天 18:40',text:'投行项目实习最重要的是细心和执行力。底稿、资料核查、数据勾稽都比较基础但很考验耐心。投递前确认项目阶段、出差安排和每周到岗要求。',company:'示例：远川资本',title:'投行项目实习生',jd:'【虚构演示 JD】投行项目实习生\\n岗位职责：协助项目资料整理、底稿核查及行业数据收集。\\n要求：会计、金融相关专业优先。每周至少到岗 5 天，持续 3 个月。',experience:'项目期间参与资料整理和底稿核查，工作节奏随项目节点变化；出差频率应提前确认。',likes:31},
{id:'p4',tag:'咨询',publisherType:'wechat',author:'学长说咨询',role:'求职经验公众号 · 演示账号',intro:'分享咨询 case、行业研究和校招准备方法。公众号主页或文章原文链接请由账号运营者填写。',kind:'实习与求职经验',time:'昨天 15:20',text:'咨询 case 面试不要只背框架。先把问题拆清楚，再解释每一步需要什么数据、如何验证假设。可以从校园项目练习结构化表达。',company:'示例：咨询项目',title:'咨询实习生',jd:'【虚构演示 JD】咨询实习生\\n岗位职责：参与案头研究、访谈纪要整理和数据分析。\\n要求：逻辑清晰、沟通表达良好，熟悉 Excel。到岗安排面议。',experience:'参与案头研究和访谈纪要整理，建议面试确认项目类型、实习生交付物和反馈频率。',likes:12},
{id:'p5',tag:'一级买方',publisherType:'agency',author:'投研实习信息站',role:'求职信息整理账号 · 演示来源',intro:'整理公开岗位线索和申请信息。信息转发不代表招聘方授权或合作，请以原始来源为准。',kind:'岗位 / 实习 JD',time:'周一 11:05',text:'一级市场实习可以重点了解行业研究、项目筛选、商业尽调等任务。不要只看基金名气，尽量问清楚是否有真实项目参与机会。',company:'示例：启辰投资',title:'投资分析实习生',jd:'【虚构演示 JD】投资分析实习生\\n岗位职责：协助行业研究、项目资料整理和商业分析。\\n要求：具备信息检索、Excel 和 PPT 能力。每周至少 3 天，至少 3 个月。',experience:'岗位信息为虚构演示，非真实招聘。',likes:14},
{id:'p6',tag:'二级买方',publisherType:'student',author:'小周同学',role:'上财 · 金融工程 · 2025届',intro:'喜欢研究二级市场和量化策略，愿意交流行业跟踪、研究笔记和实习申请经验。',kind:'实习与求职经验',time:'周日 20:18',text:'二级市场相关实习建议准备一份自己持续跟踪的公司或行业研究笔记。把观点、数据和风险因素讲清楚，比单纯罗列课程更有说服力。',company:'示例：明川基金',title:'投资研究实习生',jd:'【虚构演示 JD】投资研究实习生\\n岗位职责：跟踪行业与公司信息，整理市场数据，协助研究员完成资料分析。\\n要求：对资本市场有兴趣，具备数据处理能力。到岗时间面议。',experience:'持续跟踪行业与公司信息，整理市场数据；研究方向和导师反馈需面试确认。',likes:22},
{id:'p7',tag:'咨询',publisherType:'student',author:'求职中的同学',role:'上财 · 本科生',intro:'正在探索咨询和投研方向，希望和同学交流实习选择、简历和面试准备。',kind:'求助与提问',time:'今天 12:05',text:'想请教有咨询实习经历的学长学姐：如果之前主要做商赛和课程项目，没有正式实习，简历上应该怎样突出自己的分析能力？准备 case 面试时优先练哪些题型？',company:'',title:'求助：咨询实习简历与 Case 准备',jd:'',experience:'',likes:8}
];
const storeKey='internzhida.community.posts.v2',favKey='internzhida.community.favs.v2',dmKey='internzhida.community.messages.v1';
let posts=read(storeKey,demo),favs=read(favKey,[]),messages=read(dmKey,[]),selected=new Set(feeds),track='',activeAuthorPost=null;
function read(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
function safeUrl(value){if(!value||!String(value).trim())return '';try{const u=new URL(value,location.href);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}}
function save(){localStorage.setItem(storeKey,JSON.stringify(posts));localStorage.setItem(favKey,JSON.stringify(favs));localStorage.setItem(dmKey,JSON.stringify(messages))}
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function feedOf(p){if((p.kind||'').includes('JD')||(p.kind||'').includes('岗位'))return '岗位 / JD';if((p.kind||'').includes('求助'))return '求助交流';return '经验分享'}
function publisherLabel(p){return ({student:'在校同学',alumni:'学长学姐',company:'企业官方',wechat:'公众号',agency:'中介 / 求职机构',campus_wall:'校园墙 / 校园社群'})[p.publisherType]||'社区用户'}
function card(p){const isJD=feedOf(p)==='岗位 / JD';return `<article class="post"><div class="post-head"><button class="avatar" data-author="${esc(p.id)}" title="查看发布者资料">${esc((p.author||'用').slice(0,1))}</button><div class="author"><b>${esc(p.author)}</b><small>${esc(p.role||publisherLabel(p))} · ${esc(p.time)}</small></div><span class="tag">${esc(p.tag)}</span></div><div class="post-kind">${esc(feedOf(p))} · ${esc(publisherLabel(p))}</div><p class="post-text">${esc(p.text)}</p>${p.title?`<div class="job-mini"><div><b>${esc(p.title)}</b><small>${esc(p.company||'未关联公司')} · ${isJD?'岗位信息':'相关经历 / 讨论'}</small></div>${isJD?`<button class="outline" data-job="${esc(p.id)}">查看 JD / 分析</button>`:''}</div>`:''}${safeUrl(p.sourceUrl)?`<p class="source-link"><a href="${esc(safeUrl(p.sourceUrl))}" target="_blank" rel="noopener noreferrer">打开原始来源 / 官方链接 ↗</a></p>`:''}<div class="post-actions"><button data-like="${esc(p.id)}">♡ ${p.likes||0}</button><button data-fav="${esc(p.id)}">${favs.includes(p.id)?'★ 已收藏':'☆ 收藏'}</button><button data-author="${esc(p.id)}">查看主页 / 联系</button></div></article>`}
function render(){
  const matchingPosts=track?posts.filter(post=>post.tag===track):posts;
  $('columns').innerHTML=feeds.filter(feed=>selected.has(feed)).map(feed=>{
    const entries=matchingPosts.filter(post=>feedOf(post)===feed);
    return `<section class="feed-col">
      <header><div><b>${esc(feed)}</b><small>${entries.length} 条动态</small></div></header>
      <div class="feed-scroll">${entries.map(card).join('')||'<p class="empty">当前筛选下暂无动态。</p>'}</div>
    </section>`;
  }).join('')||'<p class="empty filter-empty">请勾选要查看的动态类型。</p>';
}
const trackOptions=tags.map(tag=>`<option value="${esc(tag)}">${esc(tag)}</option>`).join('');
$('track-filter').insertAdjacentHTML('beforeend',trackOptions);
$('post-tag').insertAdjacentHTML('beforeend',trackOptions);
$('channel-select').innerHTML=feeds.map(feed=>`<label><input type="checkbox" value="${esc(feed)}" checked>${esc(feed)}</label>`).join('');
function openAuthor(id){const p=posts.find(x=>x.id===id);if(!p)return;activeAuthorPost=p;$('author-name').textContent=p.author||'社区用户';$('author-role').textContent=`${publisherLabel(p)} · ${p.role||'未填写身份介绍'}`;$('author-intro').textContent=p.intro||'发布者暂未填写介绍。';$('author-posts').innerHTML=posts.filter(x=>x.author===p.author).map(x=>`<p class="author-post"><b>${esc(feedOf(x))} · ${esc(x.tag)}</b><br>${esc(x.text)}</p>`).join('');const link=$('author-link');if(safeUrl(p.sourceUrl)){link.href=safeUrl(p.sourceUrl);link.hidden=false;link.textContent=({company:'访问企业招聘 / 官方页面',wechat:'访问公众号 / 原文链接',agency:'访问信息来源页面',campus_wall:'访问校园墙 / 社群原文'})[p.publisherType]||'访问主页 / 原文'}else{link.hidden=true;link.removeAttribute('href')}$('author-contact').textContent=p.contact?`公开联系方式：${p.contact}`:'发布者未填写公开联系方式。';$('dm-open').hidden=false;$('dm-open').textContent=(p.publisherType==='student'||p.publisherType==='alumni')?'向 TA 发私信':'联系发布者 / 信息来源';$('author-modal').showModal()}
function openJob(id){const p=posts.find(x=>x.id===id);if(!p)return;parent.postMessage({source:'internzhida-shell',type:'open-chat',job:{title:p.title,company:p.company,jd_text:p.jd,source:p.sourceUrl||''},experience:p.experience},location.origin)}
$('columns').addEventListener('click',e=>{const a=e.target.closest('[data-author]'),j=e.target.closest('[data-job]'),l=e.target.closest('[data-like]'),f=e.target.closest('[data-fav]');if(a)openAuthor(a.dataset.author);if(j)openJob(j.dataset.job);if(l){const p=posts.find(x=>x.id===l.dataset.like);p.likes=(p.likes||0)+1;save();render()}if(f){const id=f.dataset.fav;favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];save();render()}});
$('track-filter').addEventListener('change',e=>{
  track=e.target.value;
  render();
});
$('channel-select').addEventListener('change',e=>{
  if(!e.target.matches('input'))return;
  selected=new Set([...$('channel-select').querySelectorAll('input:checked')].map(input=>input.value));
  render();
});
$('compose-open').onclick=()=>{
  const modal=$('compose-modal');
  modal.showModal();
  $('post-kind').focus({preventScroll:true});
  modal.querySelector('.compose-body').scrollTop=0;
};
$('compose-close').onclick=()=>$('compose-modal').close();
$('compose-form').onsubmit=e=>{e.preventDefault();const tag=$('post-tag').value;if(!tag)return alert('请先选择所属赛道。');const text=$('post-content').value.trim();if(!text)return alert('请填写动态正文。');const kind=$('post-kind').value;const p={id:'user_'+Date.now(),tag,publisherType:$('publisher-type').value,author:$('post-author').value.trim()||'匿名用户',role:$('post-role').value.trim(),intro:$('post-intro').value.trim(),sourceUrl:safeUrl($('post-link').value.trim()),contact:$('post-contact').value.trim(),kind,time:'刚刚',text,company:$('post-company').value.trim(),title:$('post-title').value.trim(),jd:$('post-jd').value.trim(),experience:text,likes:0};posts.unshift(p);
  save();
  // Keep the new post visible even if the previous filters excluded it.
  if(track&&track!==tag){
    track=tag;
    $('track-filter').value=tag;
  }
  const feed=feedOf(p);
  selected.add(feed);
  for(const input of $('channel-select').querySelectorAll('input'))input.checked=selected.has(input.value);
  render();
  $('compose-modal').close();
  e.target.reset();
};
$('dm-open').onclick=()=>{if(!activeAuthorPost)return;$('dm-title').textContent=`联系 ${activeAuthorPost.author}`;$('dm-context').textContent=`${publisherLabel(activeAuthorPost)} · ${activeAuthorPost.role||''}`;$('dm-modal').showModal()};
$('dm-form').onsubmit=e=>{e.preventDefault();if(!activeAuthorPost)return;messages.push({id:'msg_'+Date.now(),to:activeAuthorPost.id,toName:activeAuthorPost.author,content:$('dm-message').value.trim(),time:new Date().toISOString(),status:'本地演示草稿'});save();$('dm-modal').close();$('dm-form').reset();alert('私信已保存在本机演示记录中。正式站内消息需要后端账号与消息服务。')};
$('author-close').onclick=()=>$('author-modal').close();$('compose-cancel').onclick=()=>$('compose-modal').close();$('dm-cancel').onclick=()=>$('dm-modal').close();render();
})();