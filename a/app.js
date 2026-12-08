(function(){
  'use strict';
  const D=window.InternData,A=window.InternAnalysis,P=window.InternPersonas,R=window.InternRoles||[];
  const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const G=window.InternGrowth;
  const paths={books:'<path d="M4 4h5a3 3 0 0 1 3 3v14a4 4 0 0 0-3-2H4ZM20 4h-5a3 3 0 0 0-3 3v14a4 4 0 0 1 3-2h5Z"/>',pin:'<path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/>',bookmark:'<path d="M6 4h12v17l-6-4-6 4Z"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',sparkles:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z"/>',chart:'<path d="M4 4v16h16M8 15v-3m4 3V8m4 7v-5"/>',briefcase:'<rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V3h8v4M3 12a24 24 0 0 0 18 0M12 12v3"/>',document:'<path d="M6 3h9l4 4v14H6ZM14 3v5h5M9 12h7m-7 4h7"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',check:'<path d="m5 12 4 4L19 6"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-11v1"/>'};
  const icon=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n]||paths.document}</svg>`;
  const cfg=window.INTERNZHIDA_CONFIG||{},scope=cfg.enabled?':'+encodeURIComponent(cfg.userId):'';
  const STORE='internzhida-a-v1'+scope,DRAFT='internzhida-questionnaire-v1'+scope;
  let motionPaused=read(STORE+':motion-paused',false);
  let storageOk=true;
  function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
  function persist(){if(!state.demoMode){state.personalProfile=state.profile;state.personalSaved=[...state.saved];}try{localStorage.setItem(STORE,JSON.stringify({version:2,profile:state.personalProfile,personalProfile:state.personalProfile,saved:state.personalSaved}))}catch{storageOk=false;toast('浏览器暂不能保存，请导出画像备份。')}}
  const stored=read(STORE,{}),personalProfile=stored.personalProfile??(stored.profile?.is_demo?null:stored.profile)??null,personalSaved=Array.isArray(stored.saved)?stored.saved:[];
  const exploreTabs=[
    ['directions','职业方向','compass'],
    ['roles','岗位与技能','books'],
    ['jobs','实习机会','briefcase']
  ];
  const state={exploreTab:'directions',profile:personalProfile,personalProfile,saved:[...personalSaved],personalSaved:[...personalSaved],demoMode:false,view:'explore',filter:'all',search:'',career:'all'};
  let draft=null,step=0,wizardError='',toastTimer,demoQuestionnaire=false,demoMaxStep=0,demoScenario='starter',demoBase=null,personaChoice=null,personaNickname='';
  const steps=['进入与背景','方向与兴趣','能力与经历','目标与偏好','实际条件','确认你的画像'];
  const grades=['本科一年级','本科二年级','本科三年级','本科四年级及以上','硕士','博士','其他'];
  const weekdays=[['monday','周一'],['tuesday','周二'],['wednesday','周三'],['thursday','周四'],['friday','周五']];
  function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3400)}
  function label(list,id){return list.find(x=>Array.isArray(x)?x[0]===id:x.id===id)?.[1]||list.find(x=>x.id===id)?.name||id}
  function dimensionStatus(p){if(!p)return [false,false,false,false,false];return [(p.career_interests?.length>0||Object.keys(p.activity_interests||{}).length>0),(p.skills?.length>0||p.experiences?.length>0),p.preferences?.selected?.length>0,p.development_goals?.length>0,p.field_status?.available_weekdays==='answered'&&p.available_months!=null]}
  function profileSummary(p){if(!p)return '把你的兴趣、经历和实际安排放在一起，找到更值得了解的实习机会。';const role=p.career_interests?.map(id=>label(D.careers,id)).join('、');return `${p.major||'专业待补充'}${p.grade?' · '+p.grade:''}。${role?'希望探索'+role+'。':'正在探索职业方向。'}${p.field_status?.available_weekdays==='answered'?'每周可完整到岗'+p.available_weekdays.length+'天。':'可到岗安排尚待明确。'}${p.development_goals?.[0]?'这次希望'+p.development_goals[0].description.replace(/[。！]$/,'')+'。':''}`}
  function render(){
    const p=state.profile,savedCount=state.saved.length;
    for(const b of document.querySelectorAll('.bottom-nav button'))b.classList.toggle('active',b.dataset.value===state.view);
    $('#saved-count').hidden=!savedCount;$('#saved-count').textContent=savedCount;
    document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
    const previousPanel=$('.explore-panel:not([hidden])');
    const scrollTop=previousPanel?.id===state.exploreTab+'-panel'?previousPanel.scrollTop:0;
    $('#app').innerHTML=`<div class="page${state.view==='explore'?' explore-page':''}">${state.demoMode?'<div class="demo-mode-banner"><span><b>正在体验虚构示例</b> · 你的个人填写和收藏会保留，刷新后回到个人模式。</span><button class="btn light small" data-action="exit-demo">返回我的资料</button></div>':''}${state.view==='profile'?profilePage():state.view==='saved'?savedPage():explorePage()}</div>`;
    if(scrollTop&&state.view==='explore')$('#'+state.exploreTab+'-panel').scrollTop=scrollTop;
    window.dispatchEvent(new CustomEvent('internzhida:active-profile-changed',{detail:state.profile?structuredClone(state.profile):null}));
    if(document.body.classList.contains('embedded')){requestAnimationFrame(()=>{try{parent.postMessage({source:'internzhida-a',type:'resize',height:Math.max(document.documentElement.scrollHeight,document.body.scrollHeight)},location.origin)}catch{}})}
  }
  function intro(title,description,action=true){return `<section class="intro"><div><div class="eyebrow">YOUR NEXT POSSIBILITY</div><h1>${title}</h1><p>${description}</p></div><div class="intro-actions"><button class="btn outline" data-action="${state.demoMode?'exit-demo':'demo'}">${state.demoMode?'返回我的资料':'示例体验'}</button>${action?`<button class="btn ${state.profile?'light':''}" data-action="wizard">${state.demoMode?'填写自己的画像':state.profile?'更新画像':'建立我的画像'}</button>`:''}<button class="btn ghost small" data-action="reset-profile">重新填写</button></div></section>`}
  function explorePage(){
    const p=state.profile, ranked=rankCareers(p);
    const panel=(id,content)=>`<div id="${id}-panel" class="explore-panel" role="tabpanel" aria-labelledby="${id}-tab" tabindex="0"${state.exploreTab===id?'':' hidden'}>${content}</div>`;
    return `<div class="explore-nav">
      <div class="explore-tabs" role="tablist" aria-label="职业规划栏目">
        ${exploreTabs.map(([id,label,symbol])=>`<button type="button" id="${id}-tab" role="tab" aria-controls="${id}-panel" aria-selected="${state.exploreTab===id}" tabindex="${state.exploreTab===id?0:-1}" data-action="explore-tab" data-value="${id}">${icon(symbol)}${label}</button>`).join('')}
      </div>
      <button type="button" class="explore-saved" data-action="navigate" data-value="saved">${icon('bookmark')}收藏${state.saved.length?' '+state.saved.length:''}</button>
      </div>
      <div class="layout dashboard-layout"><div class="main-column">
      ${panel('directions',`${portraitHero(p)}
      <section class="card explore-section" id="directions-section"><div class="card-head"><h2>职业方向</h2><span class="card-label">${p?'画像参考':'方向参考'}</span></div>
      <p class="section-subtitle">先比较工作内容，再看哪些方向和你的兴趣、技能、经历有关。</p>
      <div class="direction-grid">${directionCards(ranked)}</div></section>
      <p class="page-footnote">方向分数用于探索排序。</p>`)}
      ${panel('roles',`
      <section class="card explore-section" id="roles-section"><div class="card-head"><h2>岗位与技能</h2></div>
      <p class="section-subtitle">了解每天做什么、有哪些技能要学，以及可以完成什么练习。</p>
      <div class="role-grid">${roleCards()}</div></section>
      `)}
      ${panel('jobs',`
      <section class="card explore-section" id="jobs-section"><div class="card-head"><h2>实习机会</h2>${D.jobs.every(job=>job.is_demo)?'<span class="card-label">演示岗位</span>':''}</div>
      <p class="section-subtitle">查看推荐方向的实习，比较 Base、到岗时间、实习日薪和学习机会。</p>
      <div class="search-row"><div class="search-box">${icon('search')}<input id="job-search" aria-label="搜索岗位" placeholder="搜索岗位、公司或区域" value="${esc(state.search)}"></div>
      <select id="career-filter" aria-label="按方向筛选" style="max-width:220px"><option value="all">前三推荐方向 · 全部岗位</option>${ranked.map(x=>`<option value="${x.career.id}" ${state.career===x.career.id?'selected':''}>${x.career.name}</option>`).join('')}</select></div>
      <div class="filter-row">${[['all','全部机会'],['explore','可以继续了解'],['conflict','有明确冲突']].map(([id,name])=>`<button class="filter-chip ${state.filter===id?'active':''}" data-action="filter" data-value="${id}">${name}</button>`).join('')}</div>
      <div id="job-list">${jobList()}</div></section>
      <p class="page-footnote">每条实习机会的来源见岗位详情。</p>`)}
      </div></div>`;
  }
  function selectExploreTab(id){
    const changed=state.exploreTab!==id;
    state.exploreTab=id;
    for(const [key] of exploreTabs){
      const active=key===id;
      const tab=$('#'+key+'-tab');
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
      $('#'+key+'-panel').hidden=!active;
    }
    if(changed)$('#'+id+'-panel').scrollTop=0;
    $('#'+id+'-tab').focus({preventScroll:true});
  }
  document.addEventListener('keydown',event=>{
    const tab=event.target.closest('[data-action="explore-tab"]');
    if(!tab)return;
    const index=exploreTabs.findIndex(([id])=>id===tab.dataset.value);
    const last=exploreTabs.length-1;
    const order={ArrowLeft:index===0?last:index-1,ArrowRight:index===last?0:index+1,Home:0,End:last};
    if(!Object.hasOwn(order,event.key))return;
    event.preventDefault();
    selectExploreTab(exploreTabs[order[event.key]][0]);
  });
  function directionCards(ranked=rankCareers(state.profile)){
    return ranked.map(({career:c,score,why,coverage,tensions})=>`<article class="direction"><div class="direction-icon">${icon(c.icon)}</div>${state.profile?`<div class="direction-score">${coverage<25?'待补充':score+'分'}</div>`:''}<h3>${c.name}</h3><p>${c.description}</p><p class="direction-reason">${esc(why)}${tensions.length?'<br><b>偏好提醒：</b>'+esc(tensions[0]):''}</p><button class="btn light small" data-action="career" data-value="${c.id}">了解方向</button></article>`).join('');
  }
  function majorFamilyFit(major,family){
    if(!major||!String(major).trim())return null;
    const m=String(major).toLowerCase();
    const maps={
      primary_buy:['金融','会计','经济','财务','数学','统计','管理','法律','计算机','电子','材料','生物'],
      primary_sell:['金融','会计','经济','财务','法律','管理','数学','统计'],
      secondary_buy:['金融','会计','经济','财务','数学','统计','计算机','物理','电子','材料'],
      secondary_sell:['金融','会计','经济','财务','数学','统计','计算机','电子','材料','生物'],
      internet:['计算机','信息管理','信息系统','统计','数学','软件','数据','金融','经济','管理','会计'],
      consulting:['金融','会计','经济','管理','统计','数学','计算机','法律','社会学','心理'],
      audit_tax:['会计','审计','财务','金融','经济','法律','税务'],
      marketing:['市场营销','广告','传播','新闻','经济','金融','统计','心理','社会学','管理'],
      operations:['管理','信息管理','信息系统','金融','经济','统计','数学','计算机','市场营销'],
      hr:['人力资源','心理','管理','社会学','劳动','经济','金融','中文'],
      other:['金融','会计','经济','管理','统计','数学','计算机','信息管理']
    };
    const matches=maps[family]||[];
    return matches.some(k=>m.includes(k))?100:(['金融','经济','会计','管理','统计','数学','计算机','信息管理'].some(k=>m.includes(k))?65:35);
  }
  function gradeFamilyFit(grade,family){
    if(!grade)return null;
    const m=String(grade);
    const level=m.includes('一年级')?1:m.includes('二年级')?2:m.includes('三年级')?3:m.includes('四年级')?4:(m.includes('硕士')||m.includes('博士'))?5:2;
    const advanced=['primary_sell','secondary_buy','consulting'].includes(family)?3:2;
    return level>=advanced?100:level===advanced-1?72:50;
  }
  function recommendRoles(p){
    if(!R.length)return [];
    const families=rankCareers(p,11),famMap=new Map(families.map(x=>[x.career.id,x]));
    const userSkills=(p?.skills||[]).map(x=>`${x.name||''} ${x.skill_id||''}`.toLowerCase()).join(' ');
    const userText=[p?.major,p?.institution,p?.experience_reflection,...(p?.experiences||[]).flatMap(e=>[e.title,e.own_tasks,e.outcome])].filter(Boolean).join(' ').toLowerCase();
    const selected=p?.career_interests||[];
    const grade=p?.grade||'';
    return R.map(role=>{
      const fam=famMap.get(role.family);
      const base=fam?Math.max(0,fam.score-(fam.breakdown?.education||0)-(fam.breakdown?.grade||0)):60;
      const mf=majorFamilyFit(p?.major,role.family);
      const major=mf===null?50:role.majors.some(m=>String(p?.major||'').includes(m))?100:mf;
      const gf=gradeFamilyFit(grade,role.family);
      const gradeScore=gf===null?50:(grade.includes('一年级')&&role.minGrade>=3?50:grade.includes('二年级')&&role.minGrade>=3?72:gf);
      const matchedSkills=role.skills.filter(sk=>userSkills.includes(sk.toLowerCase())||sk.split(/[ /、]+/).some(t=>t.length>1&&userSkills.includes(t.toLowerCase())));
      const skillScore=userSkills.trim()?Math.min(100,Math.round(matchedSkills.length/Math.max(1,role.skills.length)*100)):50;
      const interest=selected.includes(role.family)?100:(fam?.breakdown?.activity?Math.round(fam.breakdown.activity/20*100):50);
      const experienceMatches=role.tasks.filter(t=>userText&&t.split(/[，、；：]/).some(w=>w.length>2&&userText.includes(w))).length;
      const evidenceScore=Math.min(100,experienceMatches*25);
      const score=Math.round(base*.42+major*.16+skillScore*.16+interest*.10+gradeScore*.08+evidenceScore*.08);
      const reasons=[];
      if(selected.includes(role.family))reasons.push('你主动选择了所属职业方向');
      if(mf!==null&&major>=65)reasons.push('专业背景与岗位知识要求存在关联');
      if(matchedSkills.length)reasons.push(`已记录${matchedSkills.length}项相关技能`);
      if(experienceMatches)reasons.push('经历描述中出现相关任务线索');
      if(grade)reasons.push(`已将${grade}作为实习准备阶段参考`);
      return {...role,score,reasons,matchedSkills,majorScore:major,gradeScore};
    }).sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title)).slice(0,6);
  }
  function roleCards(){
    const list=recommendRoles(state.profile);
    return list.map(r=>`<article class="role-card"><div class="role-card-top"><span class="role-sector">${esc(r.sector)}</span></div><h3>${esc(r.title)}</h3><p>${esc(r.intro)}</p><button class="btn light small" data-action="role" data-value="${r.id}">查看技能路线</button></article>`).join('');
  }
  function roleDetails(id){
    const r=recommendRoles(state.profile).find(x=>x.id===id);if(!r)return;
    const reasons=r.reasons.length?r.reasons.join('；'):'目前画像证据有限，先按方向兴趣、专业和岗位常见要求提供探索建议。';
    $('#details').innerHTML=`<div class="detail-head"><div><div class="eyebrow">${esc(r.sector)}</div><h2 id="details-title">${esc(r.title)}</h2><p class="subtle">画像关联参考分：${r.score}/100</p><div class="tags"><span class="tag">专业相关 ${r.majorScore}/100</span><span class="tag">年级适配 ${r.gradeScore}/100</span><span class="tag">相关技能 ${r.matchedSkills.length} 项</span></div></div><button class="icon-btn" data-action="close-details" aria-label="关闭岗位详情">${icon('close')}</button></div><div class="detail-body"><h3>岗位说明</h3><p>${esc(r.intro)}</p><h3>日常工作内容</h3><ul>${r.tasks.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>所需技能</h3><ul>${r.skills.map(x=>`<li>${esc(x)}${r.matchedSkills.includes(x)?' · 画像有相关记录':' · 画像暂无相关记录'}</li>`).join('')}</ul>
    ${roleLearning(r)}
    ${salaryReference(r.title)}
    <h3>公司 / 机构一览</h3><p>${r.companies.map(esc).join('、')}</p><p class="demo-note">以上为行业代表性机构举例，不代表当前存在招聘岗位或与本平台建立合作；具体岗位要求以企业正式招聘信息为准。</p><h3>为什么推荐给你</h3><ul>${reasons.split('；').map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="demo-note">推荐综合所属方向、专业相关性、技能记录、兴趣、年级和经历线索。分数是探索排序，不是录用概率；专业和年级均不作为排除条件。</p></div><div class="detail-actions"><button class="btn light" data-action="close-details">关闭</button></div>`;
    if(!$('#details').open)$('#details').showModal();
  }
  function roleLearning(role){
    const practice=G?.rolePractice[role.id];
    if(!practice)return '';
    const [title,task,output]=practice;
    return `<section class="growth-panel"><h3>${icon('books')} 学习路线</h3>
      <ol class="growth-steps">
        <li><b>先学 ${esc(role.skills.slice(0,2).join('、'))}</b><p>从上面的日常任务中选一项，理解它用到的术语和操作。</p></li>
        <li><b>动手练 · ${esc(title)}</b><p>${esc(task)}</p></li>
        <li><b>留下可展示成果</b><p>${esc(output)}</p></li>
      </ol>
    </section>`;
  }

  function jobLearning(job){
    if(!job.skills.length)return '';
    const records=new Map((state.profile?.skills||[]).map(skill=>[skill.skill_id,skill]));
    const items=job.skills.map(id=>{
      const record=records.get(id);
      const practiced=['used_independently','used_with_guidance'].includes(record?.usage_state);
      const status=practiced?'画像记录：使用过':record?'画像记录：有条目':'画像暂无记录';
      const practice=G?.skillPractice[id]||'结合岗位职责选一项任务练习，记录做法、结果和收到的反馈。';
      return `<li><b>${esc(label(D.skills,id))}</b><small>${status}</small><p>${esc(practice)}</p></li>`;
    });
    return `<section class="growth-panel"><h3>${icon('books')} 这个 JD 可以怎么准备</h3>
      <ul class="job-practice">${items.join('')}</ul>
      <p class="demo-note">练习可用公开或虚构数据。保留过程、数据口径和成果，方便在面试时说明你做了什么。</p>
    </section>`;
  }

  function salaryReference(title){
    return `<section class="growth-panel">
      <h3>${icon('chart')} 毕业后薪资参考</h3>
      <p>查找与「${esc(title)}」同方向、同城市、同届次的校招职位，取公开 JD 或书面 offer 的税前固定月薪区间和固定发薪月数。转正条件可在面试时单独确认。</p>
      <p class="demo-note">也可查阅 <a href="https://www.michaelpage.com.cn/salary-comparison-tool" target="_blank" rel="noopener noreferrer">Michael Page 薪酬比较工具</a>。市场数据可能含有经验岗位，核对适用范围后再比较。</p>
      <details class="salary-tool">
        <summary>测算税前固定年薪</summary>
        <div class="salary-fields">
          <label>最低月薪（元）<input name="salary-low" type="number" min="1" max="10000000" step="1" inputmode="numeric" placeholder="例如 8000"></label>
          <label>最高月薪（元）<input name="salary-high" type="number" min="1" max="10000000" step="1" inputmode="numeric" placeholder="例如 12000"></label>
          <label>发薪月数<input name="salary-months" type="number" min="1" max="36" step="1" inputmode="numeric" value="12"></label>
        </div>
        <output class="salary-output" aria-live="polite">填入月薪区间后自动计算。</output>
        <p class="demo-note">固定月薪 × 固定发薪月数。例如 8,000–12,000 元/月 × 12 个月 = 96,000–144,000 元/年，仅为算例。奖金、股权、补贴另计。</p>
      </details>
    </section>`;
  }

  function updateSalary(tool){
    const fields=[...tool.querySelectorAll('input')];
    const [low,high,months]=fields.map(field=>field.valueAsNumber);
    const out=tool.querySelector('output');
    if(fields.some(field=>!field.validity.valid)){
      out.textContent='请输入有效的整数月薪与发薪月数。';
    }else if(![low,high,months].every(Number.isFinite)){
      out.textContent='填入月薪区间和发薪月数后自动计算。';
    }else if(low>high){
      out.textContent='最高月薪需大于或等于最低月薪。';
    }else{
      const fmt=new Intl.NumberFormat('zh-CN');
      out.textContent='税前固定年薪 '+fmt.format(low*months)+'–'+fmt.format(high*months)+' 元';
    }
  }

  function internshipBase(job){
    return job.base?.trim?.()||job.district.trim()||'待向招聘方确认';
  }

  function rankCareers(p,limit=3){
    const activities=p?.activity_interests||{}, selected=p?.career_interests||[];
    const skills=p?.skills||[], experiences=p?.experiences||[];
    const goalText=(p?.development_goals||[]).map(x=>x.description||'').join(' ')+' '+(p?.experience_reflection||'');
    const skillMap={
      primary_buy:['excel','wind','financial_model','valuation_model','accounting','due_diligence','industry_research','investment_memo'],
      primary_sell:['excel','ppt','financial_model','valuation_model','accounting','due_diligence','presentation'],
      secondary_buy:['wind','excel','financial_model','investment_memo','industry_research','data_visualization','sql','python'],
      secondary_sell:['wind','excel','ppt','research','industry_research','investment_memo','english'],
      internet:['sql','python','product_analysis','user_research','prototype','data_visualization','excel'],
      consulting:['ppt','excel','sql','research','english','problem_solving','project_management'],
      audit_tax:['accounting','audit','tax','excel','sql'],
      marketing:['marketing','research','ppt','content','social_media'],
      operations:['excel','sql','content','project_management','coordination','social_media'],
      hr:['recruitment','hr_analysis','communication','excel','project_management'],
      other:['excel','ppt','research','problem_solving']
    };
    const goalMap={
      primary_buy:['explore_field','own_project'],primary_sell:['own_project','develop_skill'],
      secondary_buy:['explore_field','apply_knowledge'],secondary_sell:['explore_field','develop_skill'],
      internet:['develop_skill','own_project'],consulting:['apply_knowledge','develop_skill'],
      audit_tax:['apply_knowledge','develop_skill'],marketing:['own_project','explore_field'],
      operations:['own_project','develop_skill'],hr:['explore_field','develop_skill'],other:['explore_field']
    };
    const keywordMap={
      primary_buy:['投资','项目挖掘','估值','尽调','商业模式','股权','风投','私募'],
      primary_sell:['融资','并购','交易','投行','项目执行','估值','尽调'],
      secondary_buy:['证券','组合','基金','投资研究','上市公司','资产配置'],
      secondary_sell:['行业研究','研究报告','券商','证券','市场跟踪','公司分析'],
      internet:['产品','用户','增长','互联网','原型','需求分析','产品分析'],
      consulting:['咨询','客户','问题拆解','解决方案','项目汇报','结构化分析'],
      audit_tax:['审计','会计','税务','凭证','底稿','财务报表'],
      marketing:['营销','品牌','消费者','传播','市场调研','活动策划'],
      operations:['运营','流程','活动','内容','用户增长','业务复盘'],
      hr:['招聘','人才','组织','人力','员工沟通','面试'],
      other:[]
    };
    const scores=D.careers.map(c=>{
      const acts=c.activities||[];
      const answered=acts.map(id=>activities[id]).filter(v=>['interested','neutral','not_interested'].includes(v));
      const interested=acts.filter(id=>activities[id]==='interested').length;
      const neutral=acts.filter(id=>activities[id]==='neutral').length;
      const disliked=acts.filter(id=>activities[id]==='not_interested').length;
      // Interest is normalized over answered activities; unanswered / unfamiliar is unknown, never a dislike.
      const activityRatio=answered.length?Math.max(0,(interested+neutral*.45-disliked*.85)/answered.length):null;
      const activityCoverage=acts.length?Math.min(1,answered.length/Math.min(3,acts.length)):0;
      const activity=activityRatio===null?0:Math.round(activityRatio*20*activityCoverage);
      const direct=selected.includes(c.id)?20:0;

      const relevant=skills.filter(x=>(skillMap[c.id]||[]).includes(x.skill_id));
      const skillRaw=relevant.reduce((sum,x)=>{
        const state=x.usage_state||'unknown',hasEvidence=(x.evidence_refs||[]).length>0;
        return sum+({used_independently:(hasEvidence?7:5),used_with_guidance:(hasEvidence?5:3),learned_only:1.5,unknown:0}[state]||0);
      },0);
      const skill=Math.min(18,Math.round(skillRaw*.9));

      const expText=experiences.map(e=>[e.title,e.own_tasks,e.outcome].filter(Boolean).join(' ')).join(' ').toLowerCase();
      const kws=keywordMap[c.id]||[];
      const matchedKeywords=kws.filter(k=>expText.includes(k.toLowerCase()));
      const linkedEvidence=relevant.filter(sk=>(sk.evidence_refs||[]).some(ref=>experiences.some(e=>e.experience_id===ref))).length;
      const evidence=Math.min(13,Math.min(8,matchedKeywords.length*2.7)+Math.min(5,linkedEvidence*2.5));

      const goalTypes=(p?.development_goals||[]).map(g=>g.type);
      const goalWords=(goalText+' '+goalTypes.join(' ')).toLowerCase();
      const goalMatches=kws.filter(k=>goalWords.includes(k.toLowerCase())).length;
      const goal= Math.min(9,Math.min(5,goalMatches*1.7)+((goalMap[c.id]||[]).some(g=>goalTypes.includes(g))?4:0));

      const f=p?.target_field_familiarity?.[c.id];
      const familiarity=f==='familiar'?5:f==='somewhat_familiar'?3:0;
      const majorFit=majorFamilyFit(p?.major,c.id);
      const gradeFit=gradeFamilyFit(p?.grade,c.id);
      const education=majorFit===null?0:Math.round(majorFit*.1);
      const grade=gradeFit===null?0:Math.round(gradeFit*.05);

      // Strong aversion to core tasks creates a visible tension, but never silently erases an explicitly selected path.
      const tension=Math.min(15,Math.max(0,disliked-1)*5);
      const raw=direct+activity+skill+evidence+goal+familiarity+education+grade-tension;
      const score=p?Math.max(0,Math.min(100,Math.round(raw))):[88,82,76][D.careers.indexOf(c)]||65;
      const skillCoverage=Math.min(1,relevant.length/3);
      const evidenceCoverage=Math.min(1,experiences.length/2);
      const coverage=Math.round((acts.length?answered.length/acts.length:0)*20+skillCoverage*20+evidenceCoverage*18+Number(goalTypes.length>0)*12+Number(selected.length>0)*15+Number(!!p?.major)*10+Number(!!p?.grade)*5);
      const confidence=p?(coverage>=75?'较充分':coverage>=40?'一般':'信息有限'):'方向参考';
      const reasons=[];
      if(direct)reasons.push('你主动选择了该方向');
      if(interested)reasons.push(`愿意接触${interested}项相关工作活动`);
      if(skill)reasons.push(`有${relevant.length}项相关技能记录`);
      if(linkedEvidence||matchedKeywords.length)reasons.push('经历中存在相关任务证据');
      if(goal)reasons.push('发展目标与该方向有交集');
      if(education)reasons.push('专业背景与该方向存在关联');
      if(grade)reasons.push('学习阶段与常见实习准备要求基本匹配');
      const tensions=[];
      if(disliked>=2)tensions.push(`你对${disliked}项相关核心活动表示不太愿意，建议进一步核实是否适合长期投入`);
      if(selected.includes(c.id)&&disliked>=2)tensions.push('虽然主动选择了该方向，但活动偏好出现冲突；推荐保留为探索项，不直接判定为不适合');
      return {career:c,score,confidence,why:reasons.join('；')||'目前证据较少，建议先了解实际工作任务',tensions,breakdown:{direct,activity,skill,evidence,goal,familiarity,education,grade,penalty:tension},coverage};
    });
    return scores.sort((a,b)=>b.score-a.score||b.coverage-a.coverage||a.career.name.localeCompare(b.career.name)).slice(0,limit);
  }
  function careerDetails(id){
    const c=D.careers.find(x=>x.id===id);if(!c)return;const r=rankCareers(state.profile).find(x=>x.career.id===id);const relatedJobs=D.jobs.filter(j=>j.career===id);
    $('#details').innerHTML=`<div class="detail-head"><div><div class="eyebrow">CAREER DIRECTION</div><h2 id="details-title">${esc(c.name)}</h2><p class="subtle">画像评分参考：${r?.score??'—'} 分</p></div><button class="icon-btn" data-action="close-details" aria-label="关闭方向详情">${icon('close')}</button></div><div class="detail-body"><h3>方向介绍</h3><p>${esc(c.description)}</p><h3>常见工作内容</h3><ul>${c.activities.map(id=>D.activities.find(a=>a.id===id)).filter(Boolean).map(a=>`<li>${esc(a.description)}</li>`).join('')}</ul><h3>相关技能</h3><p>${({primary_buy:'Excel、Wind/Choice、财务建模、估值、尽调、行业研究',primary_sell:'Excel、PPT、财务建模、估值、会计、尽调',secondary_buy:'Wind/Choice、Excel、财务建模、研究报告、数据分析',secondary_sell:'Wind/Choice、行业研究、研究写作、PPT、英文阅读',internet:'SQL、Python、产品分析、用户研究、产品原型',consulting:'PPT、Excel、SQL、研究写作、结构化分析',audit_tax:'会计、审计底稿、税务检索、Excel',marketing:'市场研究、营销策划、内容编辑、PPT',operations:'Excel、SQL、项目管理、内容运营、活动协调',hr:'招聘流程、人力数据、沟通、Excel',other:'Excel、PPT、资料检索、问题解决'})[id]}</p><h3>你的推荐依据</h3><ul>${(r?.why||'暂时缺少足够信息').split('；').map(x=>`<li>${esc(x)}</li>`).join('')}<li>方向意愿 ${r?.breakdown.direct||0}/20；活动兴趣 ${r?.breakdown.activity||0}/20；技能证据 ${r?.breakdown.skill||0}/18；经历线索 ${r?.breakdown.evidence||0}/13；发展目标 ${r?.breakdown.goal||0}/9；熟悉度 ${r?.breakdown.familiarity||0}/5；专业匹配 ${r?.breakdown.education||0}/10；年级适配 ${r?.breakdown.grade||0}/5；偏好冲突扣分 ${r?.breakdown.penalty||0}；信息完整度：${r?.confidence||'方向参考'}。</li></ul>${r?.tensions?.length?`<h3>需要留意的偏好冲突</h3><ul>${r.tensions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<h3>对应的演示实习</h3><ul>${relatedJobs.map(j=>`<li>${esc(j.title)} · ${esc(j.company)}</li>`).join('')||'<li>当前暂无对应岗位样本，后续可补充岗位库。</li>'}</ul><p class="demo-note">评分为可解释的规则模型原型，并非真实大模型推理或录用概率。</p></div><div class="detail-actions"><button class="btn" data-action="career-jobs" data-value="${id}">只看这个方向的实习</button><button class="btn light" data-action="close-details">关闭</button></div>`;if(!$('#details').open)$('#details').showModal();
  }
  function portraitHero(p){
    if(!p||p.confirmation_status!=='confirmed')return `<section class="portrait-hero portrait-pending" aria-label="建立实习画像"><div class="portrait-copy"><div class="portrait-kicker">你的职业故事，从了解自己开始</div><h2>${p?'画像还差最后的确认':'完成问卷，认识你的实习画像'}</h2><p class="portrait-background">确认六步问卷后，你的小人和个人标签会出现在这里。</p><div class="portrait-actions"><button class="btn light small" data-action="wizard">${p?'继续填写':'开始填写'}</button><button class="btn light small" data-action="prefill-demo">预填示例</button><button class="btn ghost small" data-action="demo">逐步体验</button></div></div></section>`;
    const persona=P.resolve(p),known=p.field_status?.available_weekdays==='answered';
    const likes=Object.entries(p.activity_interests||{}).filter(([,v])=>v==='interested').map(([id])=>D.activities.find(a=>a.id===id)?.name).filter(Boolean).slice(0,2);
    const used=(p.skills||[]).filter(x=>['used_independently','used_with_guidance'].includes(x.usage_state));
    const chips=[...likes.map(x=>'想尝试 · '+x),used[0]?'使用过 · '+used[0].name:null].filter(Boolean);
    const stage=p.has_internship_experience===true?'已有实习经历':p.has_internship_experience===false?'首次探索实习':'正在探索实习';
    const artwork=persona.id==='analyst'?`<img class="portrait-motion" src="assets/personas/analyst.gif" alt="${esc(persona.displayName)}的动态形象" width="144" height="144"><img class="portrait-still" src="assets/personas/analyst.png" alt="${esc(persona.displayName)}的静态形象" width="144" height="144">`:P.svg(persona);
    return `<section class="portrait-hero ${motionPaused?'motion-off':''}" aria-label="我的实习画像"><div class="portrait-art" role="img" aria-label="${esc(persona.displayName)}的画像形象">${artwork}</div><div class="portrait-copy"><div class="portrait-kicker">${p.is_demo?'虚构示例画像':'我的实习画像'}<span>${esc(stage)}</span></div><h2><span>${esc(persona.displayName)}</span><small>${esc(persona.label)}</small></h2><p class="portrait-background">${esc([p.institution,p.major,p.grade].filter(Boolean).join(' · ')||'学习背景待补充')}</p><div class="portrait-tags">${chips.length?chips.map(t=>`<span>${esc(t)}</span>`).join(''):'<span>方向可以慢慢探索</span>'}</div><p class="portrait-schedule">${known?'每周完整到岗 '+p.available_weekdays.length+' 天':'到岗安排待明确'} · ${p.available_months==null?'可持续时间待明确':'可持续 '+p.available_months+' 个月'}</p><div class="portrait-actions"><button class="btn light small" data-action="wizard">修改画像</button><button class="btn ghost small" data-action="customize-persona">换形象 / 改名</button><button class="btn ghost small" data-action="toggle-motion" aria-pressed="${motionPaused}">${motionPaused?'播放动画':'暂停动画'}</button></div><p class="portrait-note">根据你的填写整理，形象与名字可自由修改。</p></div></section>`;
  }
  function profileCharacter(p){
    const knownDays=p.field_status?.available_weekdays==='answered',persona=P.resolve(p);
    return `<div class="character-result" aria-label="已确认画像的人物卡片"><div class="character-topline"><span>MY NEXT CHAPTER</span><span class="character-confirmed">画像已确认</span></div><div class="character-portrait">${P.svg(persona)}<span class="character-status" title="画像已确认">${icon('check')}</span></div><b class="character-name">${esc(persona.displayName)}</b><span class="character-persona-label" style="color:${persona.accent}">${persona.label}</span><span class="character-subtitle">${p.is_demo?'虚构画像 · 仅供体验':esc(p.grade||'实习探索中')}</span><button class="persona-edit" data-action="customize-persona">换个形象 / 改名字</button><div class="character-stats"><div><span>关注方向</span><b>${p.career_interests?.length?p.career_interests.length+' 个':'待探索'}</b></div><div><span>经历记录</span><b>${p.experiences?.length?p.experiences.length+' 条':'待补充'}</b></div><div><span>完整到岗</span><b>${knownDays?p.available_weekdays.length+' 天':'待明确'}</b></div></div></div>`;
  }
  function personaDialog(){
    const current=P.profiles.find(p=>p.id===personaChoice)||P.resolve(state.profile);
    $('#persona-dialog').innerHTML=`<div class="detail-head"><div><div class="eyebrow">YOUR EXPLORATION CHARACTER</div><h2 id="persona-title">给你的画像一个名字</h2><p class="subtle" style="margin:6px 0">默认形象参考你选择的工作活动，也可以自由更换。</p></div><button class="icon-btn" data-action="close-persona" aria-label="关闭形象设置">${icon('close')}</button></div><div class="detail-body"><div class="persona-options">${P.profiles.map(p=>`<button class="persona-option ${p.id===current.id?'selected':''}" data-action="choose-persona" data-value="${p.id}" aria-pressed="${p.id===current.id}">${P.svg(p)}<b>${p.name}</b><span>${p.label}</span></button>`).join('')}</div><label class="field-label" for="persona-nickname" style="margin-top:25px">画像名字<span class="optional">可选修改</span></label><input id="persona-nickname" class="input" maxlength="12" placeholder="默认名字：${current.name}" value="${esc(personaNickname)}"><p class="field-description" style="margin-top:9px">留空使用形象自带的名字。名字和插画不参与岗位适配分析。</p></div><div class="detail-actions"><button class="btn" data-action="save-persona">保存形象与名字</button><button class="btn light" data-action="close-persona">取消</button></div>`;
    if(!$('#persona-dialog').open)$('#persona-dialog').showModal();
  }

  function profileAside(){const p=state.profile,done=dimensionStatus(p);return `<section class="card profile-card"><div class="card-head"><div class="side-title">${icon('sparkles')}<h2>你的实习画像</h2></div><span class="card-label">${p?(p.confirmation_status==='confirmed'?'已确认':'草稿'):'待建立'}</span></div><p class="section-subtitle">为每一次判断，保留你的真实情况。</p>${p?.confirmation_status==='confirmed'?profileCharacter(p):p?`<div class="profile-person"><div class="avatar">${p.is_demo?'例':'我'}</div><div><b>${p.is_demo?'示例同学':'正在完善的画像'}</b><small>${esc(p.grade||'学习阶段待补充')}</small></div></div>`:''}<div class="profile-message"><p>${esc(profileSummary(p))}</p></div><div class="mini-label">画像信息 · ${done.filter(Boolean).length}/5 类已有填写</div><div class="dimension-list">${['活动兴趣','能力与经历','价值偏好','发展目标','时间安排'].map((s,i)=>`<div class="dimension ${done[i]?'done':''}"><span class="check">${done[i]?'✓':''}</span><span>${s}</span><small>${done[i]?'已有信息':'可以补充'}</small></div>`).join('')}</div><button class="btn ${p?'light':''} full" data-action="wizard">${p?'修改与补充画像':'开始了解自己'}</button>${p?`<button class="btn ghost full" data-action="export">${icon('download')}导出我的画像</button>`:''}<p class="side-tip">资料保存在当前浏览器；接口模式下显式保存或确认后同步画像。未知内容会保留为未知。</p></section>`}
  function jobList(onlySaved=false){let list=A.rankJobs(state.profile,D.jobs);if(!onlySaved){const allowed=new Set(rankCareers(state.profile).map(x=>x.career.id));list=list.filter(x=>allowed.has(x.job.career));}if(onlySaved)list=list.filter(x=>state.saved.includes(x.job.id));if(state.career!=='all'&&!onlySaved)list=list.filter(x=>x.job.career===state.career);if(state.filter==='explore'&&!onlySaved)list=list.filter(x=>!x.analysis.conflicts.length);if(state.filter==='conflict'&&!onlySaved)list=list.filter(x=>x.analysis.conflicts.length);const query=state.search.trim().toLowerCase();if(query&&!onlySaved)list=list.filter(x=>[x.job.title,x.job.company,internshipBase(x.job),x.job.district,label(D.careers,x.job.career)].join(' ').toLowerCase().includes(query));return list.length?list.map(({job,analysis})=>jobCard(job,analysis)).join(''):`<div class="empty"><div class="empty-icon">${icon('search')}</div><h3>${onlySaved?'还没有收藏的岗位':'暂时没有符合筛选的岗位'}</h3><p>${onlySaved?'在职业探索页收藏一个岗位，之后就可以回来继续比较。':'试着调整筛选条件，或补充你的画像后再看看。'}</p><button class="btn light" data-action="${onlySaved?'navigate':'clear-filter'}" data-value="explore">${onlySaved?'去探索岗位':'清除筛选'}</button></div>`}
  function jobCard(j,a){const saved=state.saved.includes(j.id),reason=a.conflicts[0]||a.matching_points[0]||'填写画像后，可以结合你的情况进一步比较。';return `<article class="job"><div class="job-head"><div class="company-mark">${esc(j.mark)}</div><div class="job-info"><h3>${esc(j.title)}</h3><div class="company">${esc(j.company)} · ${label(D.careers,j.career)}</div></div><button class="btn light small" data-action="job" data-value="${j.id}">查看 JD</button></div><div class="tags"><span class="tag">Base ${esc(internshipBase(j))}</span><span class="tag">每周${j.days}天</span><span class="tag">${j.months}个月</span><span class="tag">${j.pay}元/天</span>${state.profile?`<span class="tag ${a.conflicts.length?'amber':'neutral'}">${a.conflicts.length?'发现条件冲突':'具体条件待确认'}</span>`:''}</div><p class="job-description">${esc(j.description)}</p><div class="demo-note">分析来源：${({local_rules:'本地规则',remote_pending:'本地规则（远程分析中）',remote:'共享分析服务',local_fallback:'本地规则（远程暂不可用）'})[a.analysis_source]||'本地规则'}</div><div class="reason-line">${icon('info')}<span>${esc(reason)}</span></div><div class="job-footer"><button class="save-button ${saved?'saved':''}" data-action="save" data-value="${j.id}">${icon('bookmark')}${saved?'已收藏':'收藏岗位'}</button><span class="demo-note">${j.is_demo?'演示岗位 · 非真实招聘':'外部岗位 · 请核验来源'}</span></div></article>`}
  function savedPage(){return `<button class="btn ghost small" data-action="navigate" data-value="explore">← 返回职业探索</button>${intro('给感兴趣的机会，留一个位置','收藏是探索的起点。随时回来，结合最新画像继续比较。',false)}<section class="card"><div class="card-head"><h2>我的收藏</h2><span class="card-label">${state.saved.length} 个岗位</span></div>${jobList(true)}</section>`}
  function profilePage(){const p=state.profile;if(!p)return `${intro('先了解自己，再寻找机会','五类信息，一份由你确认和修改的实习画像。',false)}<section class="card empty"><div class="empty-icon">${icon('user')}</div><h2>你的职业故事，从这里开始</h2><p>没有实习经历也可以。课程、比赛、社团和志愿活动，都可以帮助你回顾自己做过的事。</p><button class="btn" data-action="wizard">建立我的画像</button><button class="btn ghost" data-action="demo">先用示例体验</button></section>`;
    const weekdayNames=p.field_status?.available_weekdays==='answered'?(p.available_weekdays.map(id=>label(weekdays,id)).join('、')||'当前没有完整工作日'):'尚未明确';
    return `${intro('这是你，正在探索的样子','每一条信息都可以修改，建议也会随你的情况更新。')}<div class="notice" style="margin-bottom:20px">${p.is_demo?'当前是虚构示例画像。点击“新建我的画像”可以从空白开始填写。':'以下内容来自你的填写。经历与技能为用户自述，尚未经过外部核验。'}</div>${portraitHero(p)}<div class="profile-overview">${reviewBlock('方向与兴趣',(p.career_interests||[]).map(x=>label(D.careers,x)).join('、')||'尚未确定方向',1)}${reviewBlock('能力与经历',p.skills?.map(x=>x.name).join('、')||'技能证据可以继续补充',2)}${reviewBlock('希望获得什么',p.development_goals?.map(x=>x.description).join('；')||'目标可以慢慢明确',3)}${reviewBlock('比较机会时看重',p.preferences?.selected?.map(x=>label(D.preferences,x)).join('、')||'偏好尚待补充',3)}${reviewBlock('当前时间条件',`${weekdayNames}\n可持续：${p.available_months==null?'未知':p.available_months+'个月'}\n最早开始：${p.earliest_start_date||'未知'}`,4)}${reviewBlock('需要的帮助',p.information_needs?.map(x=>label(D.needs,x)).join('、')||'可以先自己浏览',5)}<section class="card full-span"><div class="card-head"><h2>管理你的资料</h2><span class="card-label">版本 ${p.profile_version}</span></div><p class="subtle">画像可导出，也可通过共享接口交给问答模块；收藏和未保存问卷暂只保留在浏览器。</p><div class="toolbar"><button class="btn light" data-action="export">${icon('download')}导出画像 JSON</button><button class="btn outline" data-action="new-profile">新建我的画像</button><button class="btn danger" data-action="clear">清除本地资料</button></div></section></div>`}
  function reviewBlock(title,text,target){return `<section class="card info-block"><div class="card-head"><h3 style="margin:0">${title}</h3><button class="btn ghost small" data-action="wizard" data-step="${target}">修改</button></div><p>${esc(text)}</p></section>`}
  function jobDetails(id){const j=D.jobs.find(x=>x.id===id);if(!j)return;const a=A.analyzeJob(state.profile,j);$('#details').innerHTML=`<div class="detail-head"><div><h2 id="details-title">${esc(j.title)}</h2><p class="subtle" style="margin:5px 0">${esc(j.company)}</p><div class="tags"><span class="tag">每周${j.days}天</span><span class="tag">至少${j.months}个月</span></div></div><button class="icon-btn" data-action="close-details" aria-label="关闭岗位详情">${icon('close')}</button></div><div class="detail-body"><div class="notice">${j.is_demo?'这是虚构演示岗位，不能投递。':'这是外部接入的岗位信息，请核验来源和有效期。'}</div><dl class="placement-facts">
      <div><dt>${icon('pin')} 实习 Base</dt><dd>${esc(internshipBase(j))}</dd></div>
      <div><dt>${icon('chart')} 实习日薪</dt><dd>${j.pay} 元/天</dd></div>
    </dl>
    <p class="demo-note">通勤前请确认具体办公点、到岗方式和日薪结算规则。</p>
    <h3>岗位主要做什么</h3><ul>${j.tasks.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>与你的情况怎样联系</h3>${!state.profile?`<p>先建立画像，才能结合你的经历和安排进行分析。</p><button class="btn light small" data-action="wizard-from-job">建立画像</button>`:`${a.conflicts.length?`<div class="notice" style="color:#926321;background:#fff8ec"><b>需要先处理的明确冲突</b><ul>${a.conflicts.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}<ul>${a.matching_points.length?a.matching_points.map(x=>`<li>${esc(x)}</li>`).join(''):'<li>目前没有足够信息说明具体匹配点，可以继续补充画像。</li>'}</ul><h3>能力证据可以怎样补充</h3><ul>${a.skill_gaps.map(x=>`<li>${esc(x)}</li>`).join('')||'<li>已填写相关使用经历，任务深度仍需要结合实际职责核实。</li>'}</ul>`}${jobLearning(j)}${salaryReference(j.title.replace(/实习生$/, ''))}<h3>了解岗位时，记得问清楚</h3><ul>${a.missing_info.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="demo-note">信息来源：${esc(j.source)}；整理日期：${esc(j.date)}。个人信息来自填写，未自动推断真实能力。</p></div><div class="detail-actions"><button class="btn" data-action="save-detail" data-value="${id}">${state.saved.includes(id)?'取消收藏':'收藏这个岗位'}</button><button class="btn light" data-action="copy-job" data-value="${id}">复制岗位与分析</button></div>`;if(!$('#details').open)$('#details').showModal()}
  function blankDraft(){return {_stage:'',institution:'上海财经大学',major:'',grade:'',graduation_date:'',career_interests:[],target_field_familiarity:{},activity_interests:{},_skillIds:[],_skillStates:{},_skillEvidence:{starter:{},experienced:{},general:{}},_cards:{starter:{},experienced:{},general:{}},_goals:[],_goalDetail:'',_preferences:[],experience_reflection:'',earliest_start_date:'',available_weekdays:[],_availability:'unknown',available_months:'',schedule_flexibility:'unknown',current_internship_end_date:'',commute_limit_minutes:'',departure_area:'',work_modes:[],_minimumPay:'',_otherConstraint:'',information_needs:[],_confirmed:false};}
  function fromProfile(p){const d=blankDraft();if(!p)return d;for(const k of ['institution','major','grade','graduation_date','career_interests','target_field_familiarity','activity_interests','earliest_start_date','available_weekdays','available_months','schedule_flexibility','current_internship_end_date','commute_limit_minutes','departure_area','work_modes','information_needs','experience_reflection','avatar_preferences'])if(p[k]!=null)d[k]=structuredClone(p[k]);d._stage=p.has_internship_experience===true?'experienced':p.has_internship_experience===false?'starter':'general';d._availability=p.field_status?.available_weekdays==='answered'?'known':'unknown';d._skillIds=p.skills?.map(x=>x.skill_id)||[];for(const s of p.skills||[]){d._skillStates[s.skill_id]=s.usage_state;for(const route of ['starter','experienced','general'])d._skillEvidence[route][s.skill_id]=(s.evidence_refs||[]).some(ref=>(p.experiences||[]).some(e=>e.experience_id===ref&&(e.experience_type==='internship'?'experienced':'starter')===route));}for(const e of p.experiences||[]){const route=e.experience_type==='internship'?'experienced':'starter';d._cards[route]={type:e.experience_type,title:e.title,own_tasks:e.own_tasks,tools:(e.tools||[]).join('、'),participation_mode:e.participation_mode,outcome:e.outcome,feedback:e.feedback||''};}d._goals=p.development_goals?.filter(x=>x.type!=='custom').map(x=>x.type)||[];d._goalDetail=p.development_goals?.find(x=>x.type==='custom')?.description||'';d._preferences=p.preferences?.selected||[];d._minimumPay=p.hard_constraints?.find(c=>c.type==='minimum_daily_pay')?.value??'';d._otherConstraint=p.hard_constraints?.find(c=>c.type==='other')?.description||'';return d;}
  function openWizard(target=0,fresh=false){demoQuestionnaire=false;if(state.demoMode)exitDemo();draft=fresh?blankDraft():read(DRAFT,null)||fromProfile(state.profile);step=Math.max(0,Math.min(5,Number(target)||0));wizardError='';draft._confirmed=false;renderWizard();if(!$('#wizard').open)$('#wizard').showModal()}
  function saveDraftLocal(){if(demoQuestionnaire)return;try{localStorage.setItem(DRAFT,JSON.stringify(draft))}catch{storageOk=false}}
  function field(title,content,description='',optional=false){return `<div class="field"><label class="field-label">${title}${optional?'<span class="optional">可选补充</span>':''}</label>${description?`<p class="field-description">${description}</p>`:''}${content}</div>`}
  function input(path,placeholder='',type='text',extra=''){const value=get(draft,path)??'';return `<input class="input" type="${type}" data-field="${path}" value="${esc(value)}" placeholder="${esc(placeholder)}" ${extra}>`}
  function textarea(path,placeholder=''){return `<textarea data-field="${path}" maxlength="1200" placeholder="${esc(placeholder)}">${esc(get(draft,path)||'')}</textarea>`}
  function select(path,items,placeholder='暂不填写'){return `<select data-field="${path}"><option value="">${placeholder}</option>${items.map(([v,n])=>`<option value="${v}" ${get(draft,path)===v?'selected':''}>${n}</option>`).join('')}</select>`}
  function pills(path,items,max=0){return `<div class="choices-inline">${items.map(([v,n])=>`<label class="pill"><input type="checkbox" data-list="${path}" data-max="${max}" value="${v}" ${(get(draft,path)||[]).includes(v)?'checked':''}>${n}</label>`).join('')}</div>`}
  function radios(path,items){return `<div class="choice-list">${items.map(([v,n,desc])=>`<label class="choice"><input type="radio" name="${path}" data-field="${path}" value="${v}" ${get(draft,path)===v?'checked':''}><span>${n}${desc?`<small>${desc}</small>`:''}</span></label>`).join('')}</div>`}
  function get(obj,path){return path.split('.').reduce((o,k)=>o?.[k],obj)}
  function set(obj,path,value){const keys=path.split('.');let o=obj;for(const k of keys.slice(0,-1))o=o[k]??=( {} );o[keys.at(-1)]=value}
  function renderWizard(preserveScroll=false){
    const oldBody=$('#wizard .wizard-body');const oldScrollTop=preserveScroll&&oldBody?oldBody.scrollTop:0;
    const descriptions=['先了解你的实习阶段，问卷会据此调整。','愿意做什么，与目前会不会，可以分开考虑。','具体经历比一个笼统的“熟练”更有帮助。','目标描述想获得什么，偏好帮助比较机会。','按当前情况填写，不确定的内容可以留空。','检查下面的内容，确认它有没有准确表达你。'];
    $('#wizard').innerHTML=`<div class="wizard-layout"><aside class="wizard-sidebar"><div class="brand"><b>Intern<span>职达</span></b></div><h3>建立你的实习画像</h3><p>从了解自己，走向下一个机会。</p><ol class="step-list">${steps.map((s,i)=>`<li class="${i===step?'active':''}"><span class="step-number">${i<step?'✓':i+1}</span>${s}</li>`).join('')}</ol><p class="privacy">资料仅保存在当前浏览器。<br>没有实习经历也可以填写。<br>你始终可以修改自己的回答。</p></aside><section class="wizard-main"><div class="wizard-head"><div><div class="eyebrow">STEP ${String(step+1).padStart(2,'0')} / 06</div><h2 id="wizard-title">${steps[step]}</h2><p>${descriptions[step]}</p></div><button class="icon-btn" data-action="close-wizard" aria-label="${demoQuestionnaire?'退出预设演示':'保存问卷草稿并关闭'}">${icon('close')}</button></div><div class="wizard-body"><div class="quick-prefill-bar"><span>整份示例已备好，仍按六步体验</span><button class="btn light small" data-action="prefill-demo">预填示例</button></div>${demoQuestionnaire?demoControls():''}${wizardError?`<div class="error-message" role="alert">${wizardError}</div>`:''}${wizardStep()}</div><div class="wizard-footer"><button class="btn outline" data-action="previous" ${step===0?'disabled':''}>上一步</button><button class="btn ghost" data-action="save-draft">${demoQuestionnaire?'退出演示':'保存草稿'}</button><span class="spacer"></span><button class="btn" data-action="${step===5?'confirm-profile':'next'}">${step===5?'确认并查看推荐':'下一步'}</button></div></section></div>`;
    if(preserveScroll){requestAnimationFrame(()=>{const body=$('#wizard .wizard-body');if(body)body.scrollTop=oldScrollTop;});}
  }
  function wizardStep(){
    if(step===0)return field('你是否有过实际参与的实习经历？',radios('_stage',[['starter','尚未实际参加过实习','课程、比赛和社团经历也可以帮助你了解自己。'],['experienced','有，正在实习或已经完成过实习','可以结合你本人承担过的实际任务。'],['general','暂不说明','仍然可以继续填写共同问题。']]))+`<div class="field-grid">${field('你的专业',input('major','例如：金融学','text','maxlength="80"'),'',true)}${field('目前的学习阶段',select('grade',grades.map(g=>[g,g])),'',true)}</div>`+field('学校',input('institution','上海财经大学','text','maxlength="80"'),'首批面向上财同学，学校信息可以纠正。',true);
    if(step===1)return field('这次想先了解哪些方向？',pills('career_interests',D.careers.map(c=>[c.id,c.name]),3),'最多选择三个；未确定可以不选，继续看看下面的活动。')+(draft.career_interests.length?draft.career_interests.map(id=>`<div class="mini-field" style="margin-bottom:14px"><label>对“${label(D.careers,id)}”的日常工作了解多少？</label>${select('target_field_familiarity.'+id,[['unfamiliar','还不了解，想先看看做什么'],['somewhat_familiar','大致了解，希望比较岗位'],['familiar','比较了解，有明确目标']], '暂不判断')}</div>`).join(''):'<div class="notice" style="margin-bottom:23px">还没选定方向也没关系。下面的活动可以帮助你从具体工作开始探索。</div>')+field('先不考虑会不会，你愿意接触哪些活动？',`<div class="activity-grid">${D.activities.map(a=>`<div class="activity-item"><b>${a.name}</b><p>${a.description}</p><div class="rating-options">${[['interested','愿意接触'],['neutral','一般'],['not_interested','不太愿意'],['unfamiliar','还不了解']].map(([v,n])=>`<label class="pill"><input type="radio" name="act-${a.id}" data-field="activity_interests.${a.id}" value="${v}" ${draft.activity_interests[a.id]===v?'checked':''}>${n}</label>`).join('')}</div></div>`).join('')}</div>`,'未回答会保留为空，不会自动记成“不喜欢”。',true);
    if(step===2){const route=draft._stage||'general',card=draft._cards[route]??={};const prefix='_cards.'+route+'.';const exp=route==='experienced';return field('你希望系统了解哪些技能或任务经历？',pills('_skillIds',D.skills,5),'最多选五项；未选不代表不会。',true)+draft._skillIds.map(id=>`<div class="skill-row"><span>${label(D.skills,id)}</span>${select('_skillStates.'+id,[['learned_only','接触或学过，尚未实际使用'],['used_with_guidance','在指导下使用过'],['used_independently','独立使用过']],'使用情况暂不说明')}</div><label class="confirmation" style="margin:0 0 12px;font-size:12px;color:#7c8ca5"><input type="checkbox" data-field="_skillEvidence.${route}.${id}" ${draft._skillEvidence[route]?.[id]?'checked':''}>这项技能用于下方填写的经历</label>`).join('')+`<div class="experience-box"><button class="btn ghost small" style="float:right" data-action="clear-experience" data-value="${route}">清空这张经历卡</button><h3>${exp?'选一段相关实习，回顾你的实际任务':'从一件实际参与过的事情开始'}</h3><p class="field-description">${exp?'公司名称可不填。写清楚你本人做了什么即可。':'课程、比赛、社团或志愿活动都可以，没有量化结果也没关系。'}</p>${field('经历类型',select(prefix+'type',exp?[['internship','实习']]:[['course_project','课程项目'],['competition','比赛'],['student_activity','社团 / 学生活动'],['volunteer','志愿服务'],['other','其他']]),'',true)}${field('经历名称',input(prefix+'title',exp?'例如：财务支持实习':'例如：课程数据分析作业','text','maxlength="100"'),'',true)}${field('你本人具体负责什么？',textarea(prefix+'own_tasks','例如：我负责整理课程数据，制作透视表并解释指标变化。'),'',true)}${field('主要怎样完成？',select(prefix+'participation_mode',[['independent','独立完成'],['guided','在指导下完成'],['collaborative','与他人合作']]),'',true)}${field('形成了什么结果或反馈？',textarea(prefix+'outcome','可以写报告、材料或任务完成情况，也可以暂时跳过。'),'',true)}</div>`;}
    if(step===3)return field('这次实习，你最希望获得什么？',pills('_goals',D.goals,2),'最多选择两项；还没想清楚可以跳过。')+field('有没有特别想学会或参与的事情？',textarea('_goalDetail','例如：学会用SQL回答一个具体业务问题。'),'',true)+field('比较两个都能参加的机会，你优先看重什么？',pills('_preferences',D.preferences,3),'最多选择三项；这些是偏好，明确的硬条件在下一步填写。')+(draft._stage==='experienced'?field('上一段实习，有什么希望保留或改变的？',textarea('experience_reflection','可以只写一件事，系统不会自动覆盖你的偏好。'),'',true):'');
    if(step===4)return `<div class="field-grid">${field('最早可以开始的日期',input('earliest_start_date','','date'),'',true)}${field('可以连续实习几个月？',input('available_months','暂不确定可留空','number','min="0" max="24" step="1"'),'',true)}</div>`+field('每周可以完整到岗的工作日',radios('_availability',[['unknown','日期尚不确定'],['known','按目前安排填写']]),'半天不直接算一个完整工作日。')+(draft._availability==='known'?field('选择目前可到岗的日子',pills('available_weekdays',weekdays),'未勾选表示当前没有完整工作日。'):'')+field('这些安排是否可以协商？',select('schedule_flexibility',[['fixed','固定安排'],['partially_flexible','部分可以协商'],['unknown','尚不确定']]))+`<div class="field-grid">${field('可接受单程通勤（分钟）',input('commute_limit_minutes','暂不确定可留空','number','min="0" max="300" step="1"'),'',true)}${field('出发校区或大致区域',input('departure_area','无需填写精确住址','text','maxlength="80"'),'',true)}</div>`+field('可以接受的工作形式',pills('work_modes',[['onsite','线下'],['hybrid','混合'],['remote','远程']]),'',true)+`<div class="field-grid">${field('明确的最低日薪（元 / 天）',input('_minimumPay','没有明确下限可留空','number','min="0" max="10000"'),'',true)}${draft._stage==='experienced'?field('现有实习预计结束日期',input('current_internship_end_date','','date'),'',true):''}</div>`+field('其他必须满足的条件',input('_otherConstraint','例如：考试周需要暂停到岗','text','maxlength="200"'),'',true)+`<p class="field-description">通勤需要岗位地址等信息才能判断。空白和不确定会作为待补信息，不按零处理。</p>`;
    const p=buildProfile(false);return field('目前最希望先得到哪方面帮助？',pills('information_needs',D.needs,2),'最多选择两项，也可以暂时跳过。',true)+`<div class="notice" style="margin-bottom:18px">下面是根据你填写的内容整理的画像。请检查后确认；没有填写的内容不会由系统推断。</div><div class="review-grid">${summaryItems(p).map(([title,text,target])=>`<div class="review-item"><button class="btn ghost small" data-action="step" data-value="${target}">修改</button><strong>${title}</strong><p>${esc(text)}</p></div>`).join('')}</div><label class="confirmation"><input type="checkbox" data-field="_confirmed" ${draft._confirmed?'checked':''}>${demoQuestionnaire?'我知道这是虚构示例，仅用于体验。':'我已检查以上信息，愿意以此作为实习探索的参考。'}</label>`;
  }
  function summaryItems(p){return [['学习背景与经历状态',`${p.institution} · ${p.major||'专业未填'} · ${p.grade||'阶段未填'}；${p.has_internship_experience===true?'有实际实习经历':p.has_internship_experience===false?'尚无实际实习经历':'经历状态未说明'}`,0],['方向与兴趣',`${p.career_interests.map(id=>label(D.careers,id)).join('、')||'方向尚未确定'}；愿意接触：${Object.entries(p.activity_interests).filter(([,v])=>v==='interested').map(([id])=>label(D.activities,id)).join('、')||'尚未选择'}`,1],['能力与经历',(p.skills.map(s=>s.name).join('、')||'尚未补充技能')+(p.experiences.length?'；经历：'+p.experiences.map(e=>e.title+'——'+e.own_tasks).join('；'):'；尚未补充具体经历'),2],['本次发展目标',p.development_goals.map(g=>g.description).join('；')||'可以继续探索和补充',3],['比较时的偏好',p.preferences.selected.map(id=>label(D.preferences,id)).join('、')||'偏好尚未明确',3],['当前实际条件',`${p.field_status.available_weekdays==='answered'?'可完整到岗'+p.available_weekdays.length+'天':'到岗日未知'}；${p.available_months==null?'可持续月份未知':p.available_months+'个月'}；${p.earliest_start_date?'最早'+p.earliest_start_date+'开始':'开始日期未知'}`,4],['通勤与硬条件',`${p.commute_limit_minutes==null?'通勤时间未填':'可接受单程'+p.commute_limit_minutes+'分钟'}；${p.hard_constraints.map(c=>c.type==='minimum_daily_pay'?'最低日薪'+c.value+'元':c.description).join('；')||'尚未填写明确硬条件'}`,4]]}
  function num(v){return v===''||v===null||v===undefined?null:Number.isFinite(Number(v))?Number(v):null}
  function buildProfile(confirmed){
    const d=draft,experiences=Object.entries(d._cards).filter(([,c])=>c.own_tasks?.trim()).map(([route,c])=>({experience_id:'experience_'+route,experience_type:c.type||(route==='experienced'?'internship':'course_project'),title:c.title||'未命名经历',own_tasks:c.own_tasks.trim(),tools:[],participation_mode:c.participation_mode||'unknown',outcome:c.outcome||null,source_type:'self_report',user_confirmed:confirmed}));
    const active=experiences.find(e=>e.experience_id==='experience_'+(d._stage||'general'));
    const skills=d._skillIds.map(id=>({skill_id:id,name:label(D.skills,id),usage_state:d._skillStates[id]||'unknown',source_type:'self_report',evidence_refs:experiences.filter(e=>Object.entries(d._skillEvidence).some(([route,flags])=>flags[id]&&e.experience_id==='experience_'+route)).map(e=>e.experience_id),user_confirmed:confirmed}));
    const p={schema_version:'profile-v1-draft',user_id:cfg.enabled?cfg.userId:(state.profile?.is_demo?'local_user':state.profile?.user_id||'local_'+Date.now().toString(36)),profile_version:(state.profile?.profile_version||0)+1,is_demo:false,avatar_preferences:d.avatar_preferences?structuredClone(d.avatar_preferences):null,institution:d.institution||'上海财经大学',major:d.major||null,grade:d.grade||null,graduation_date:d.graduation_date||null,has_internship_experience:d._stage==='experienced'?true:d._stage==='starter'?false:null,questionnaire_route:d._stage||'general',career_interests:[...d.career_interests],target_field_familiarity:Object.fromEntries(d.career_interests.map(id=>[id,d.target_field_familiarity[id]||'unknown'])),exploration_state:Object.values(d.target_field_familiarity).includes('familiar')?'focused':Object.values(d.target_field_familiarity).includes('somewhat_familiar')?'comparing':'exploring',activity_interests:{...d.activity_interests},skills,experiences,development_goals:d._goals.map(id=>({type:id,description:label(D.goals,id)})).concat(d._goalDetail.trim()?[{type:'custom',description:d._goalDetail.trim()}]:[]),preferences:{selected:[...d._preferences],priority_order:[]},earliest_start_date:d.earliest_start_date||null,available_weekdays:d._availability==='known'?[...d.available_weekdays]:[],available_months:num(d.available_months),schedule_flexibility:d.schedule_flexibility||'unknown',current_internship_end_date:d.current_internship_end_date||null,commute_limit_minutes:num(d.commute_limit_minutes),departure_area:d.departure_area||null,work_modes:[...d.work_modes],hard_constraints:[],information_needs:[...d.information_needs],task_confidence:[],experience_reflection:d.experience_reflection||null,field_status:{},confirmation_status:confirmed?'confirmed':'draft',updated_at:new Date().toISOString()};
    if(num(d._minimumPay)!==null)p.hard_constraints.push({type:'minimum_daily_pay',value:num(d._minimumPay),unit:'CNY/day',explicit:true});
    if(d._otherConstraint.trim())p.hard_constraints.push({type:'other',description:d._otherConstraint.trim(),explicit:true});
    for(const k of ['major','grade','graduation_date','career_interests','activity_interests','skills','experiences','development_goals','information_needs','departure_area','work_modes','experience_reflection'])p.field_status[k]=(Array.isArray(p[k])?p[k].length:typeof p[k]==='object'&&p[k]?Object.keys(p[k]).length:!!p[k])?'answered':'skipped';
    for(const k of ['earliest_start_date','available_months','commute_limit_minutes','current_internship_end_date'])p.field_status[k]=p[k]===null?'unknown':'answered';
    p.field_status.available_weekdays=d._availability==='known'?'answered':'unknown';p.field_status.preferences=p.preferences.selected.length?'answered':'unknown';p.field_status.hard_constraints=p.hard_constraints.length?'answered':'unknown';p.field_status.has_internship_experience=d._stage==='general'?'skipped':d._stage?'answered':'unknown';p.field_status.task_confidence='skipped';return p;
  }
  function validateStep(){if(step===0&&!draft._stage)return '请选择实习经历状态，也可以选择“暂不说明”。';if(step===4){for(const [key,min,max] of [['available_months',0,24],['commute_limit_minutes',0,300],['_minimumPay',0,10000]]){const n=num(draft[key]);if(n!==null&&(n<min||n>max||!Number.isInteger(n)))return '请检查月份、通勤或日薪是否在输入框允许的范围内。';}}return '';}
  function exitDemo(){state.profile=state.personalProfile;state.saved=[...state.personalSaved];state.demoMode=false;state.filter='all';state.search='';state.career='all';render();}
  function presetDraft(scenario){
    const d=blankDraft(),experienced=scenario==='experienced';
    d._stage=experienced?'experienced':'starter';d.major=experienced?'会计学':'信息管理与信息系统';d.grade=experienced?'本科三年级':'本科二年级';
    d.career_interests=experienced?['marketing']:['internet','secondary_sell'];
    d.target_field_familiarity=experienced?{marketing:'unfamiliar'}:{internet:'somewhat_familiar',secondary_sell:'unfamiliar'};
    d.activity_interests={data_analysis:experienced?'neutral':'interested',industry_research:'interested',content_planning:experienced?'interested':'neutral',client_communication:'unfamiliar',coordination:'interested',process_improvement:'neutral'};
    d._skillIds=experienced?['excel','ppt']:['excel','research'];d._skillStates=experienced?{excel:'used_with_guidance',ppt:'used_independently'}:{excel:'used_independently',research:'used_with_guidance'};
    d._skillEvidence[d._stage]=experienced?{excel:true,ppt:true}:{excel:true,research:true};
    d._cards[d._stage]=experienced?{type:'internship',title:'示例：财务支持实习',own_tasks:'按同事提供的规则整理业务台账，标注待确认的数据，并制作进度汇报材料。',participation_mode:'guided',outcome:'整理了供同事复核的台账和一份汇报材料。'}:{type:'course_project',title:'示例：课程数据分析作业',own_tasks:'检索公开行业资料，整理课程提供的数据，制作透视表并解释几个指标的变化。',participation_mode:'collaborative',outcome:'负责小组报告中的数据整理与图表部分。'};
    d._goals=experienced?['explore_field','own_project']:['apply_knowledge','develop_skill'];
    d._goalDetail=experienced?'希望了解市场运营工作，尝试参与一次调研或内容策划。':'希望用Excel或SQL分析一个实际业务问题，并学习如何解释结果。';
    d._preferences=['mentoring_feedback','learning_tasks','schedule'];d.experience_reflection=experienced?'希望保留有反馈的工作方式，下一次多接触调研和策划任务。':'';
    d.earliest_start_date='2026-12-14';d.available_weekdays=['monday','wednesday','friday'];d._availability='known';d.available_months=3;d.schedule_flexibility='fixed';d.commute_limit_minutes=60;d.departure_area='上海 · 杨浦（示例）';d.work_modes=['onsite','hybrid'];d._minimumPay=150;
    d.current_internship_end_date=experienced?'2026-12-11':'';d.information_needs=experienced?['understand_job_tasks','view_peer_experiences']:['map_experience_to_jobs','prepare_skills'];d._confirmed=false;return d;
  }
  function startDemoQuestionnaire(scenario='starter'){
    demoQuestionnaire=true;demoScenario=scenario;demoBase=presetDraft(scenario);draft=structuredClone(demoBase);demoMaxStep=0;step=0;wizardError='';renderWizard();if(!$('#wizard').open)$('#wizard').showModal();
  }
  function demoControls(){return `<div class="demo-questionnaire-note"><div><b>每步答案已预填 · 请依次体验六步</b><p>这是虚构示例，不用手动填写。按“下一步”逐步查看，最后确认生成画像；也可以修改答案。个人资料和原草稿会保留。</p></div>${step===0?`<div class="demo-scenarios"><button class="btn small ${demoScenario==='starter'?'':'outline'}" data-action="demo-scenario" data-value="starter">首次实习示例</button><button class="btn small ${demoScenario==='experienced'?'':'outline'}" data-action="demo-scenario" data-value="experienced">已有经历示例</button></div>`:''}<button class="inline-link" data-action="restore-demo-step">恢复本步预设答案</button></div>`;}
  function restoreDemoStep(){const fields=[['_stage','institution','major','grade'],['career_interests','target_field_familiarity','activity_interests'],['_skillIds','_skillStates','_skillEvidence','_cards'],['_goals','_goalDetail','_preferences','experience_reflection'],['earliest_start_date','available_weekdays','_availability','available_months','schedule_flexibility','current_internship_end_date','commute_limit_minutes','departure_area','work_modes','_minimumPay','_otherConstraint'],['information_needs']][step];for(const key of fields)draft[key]=structuredClone(demoBase[key]);draft._confirmed=false;renderWizard();}
  function closeQuestionnaire(){if(demoQuestionnaire){demoQuestionnaire=false;$('#wizard').close();toast('已退出演示，你的个人填写与草稿没有改变。');}else{saveDraftLocal();$('#wizard').close();toast('填写内容已保留为本地草稿。');}}

  function exportProfile(){if(!state.profile)return toast('先建立画像后再导出。');const blob=new Blob([JSON.stringify(state.profile,null,2)],{type:'application/json;charset=utf-8'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Intern职达_我的画像.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);toast('画像已导出。文件包含你的个人填写内容，请按需要分享。')}
  $('#details').addEventListener?.('input',e=>{
    const tool=e.target.closest('.salary-tool');
    if(tool)updateSalary(tool);
  });
  document.addEventListener('input',e=>{if(e.target.id==='persona-nickname'){personaNickname=e.target.value;return;}if(e.target.id==='job-search'){state.search=e.target.value;$('#job-list').innerHTML=jobList();return;}if(e.target.dataset.field&&!['radio','checkbox'].includes(e.target.type)){set(draft,e.target.dataset.field,e.target.value);draft._confirmed=false;saveDraftLocal();}});
  document.addEventListener('change',e=>{const el=e.target;if(el.id==='career-filter'){state.career=el.value;$('#job-list').innerHTML=jobList();return;}if(el.dataset.list){const key=el.dataset.list,values=[...(get(draft,key)||[])],max=Number(el.dataset.max);if(el.checked&&!values.includes(el.value)){if(max&&values.length>=max){el.checked=false;return toast(`最多选择${max}项。`)}values.push(el.value);}else if(!el.checked){const i=values.indexOf(el.value);if(i>=0)values.splice(i,1);}set(draft,key,values);draft._confirmed=false;saveDraftLocal();renderWizard(true);return;}if(el.dataset.field){set(draft,el.dataset.field,el.type==='checkbox'?el.checked:el.value);if(el.dataset.field!=='_confirmed')draft._confirmed=false;saveDraftLocal();if(el.type==='radio'&&el.dataset.field==='_availability')renderWizard(true);}});
  document.addEventListener('click',async e=>{const b=e.target.closest('[data-action]');if(!b)return;const action=b.dataset.action,id=b.dataset.value;
    if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('mirror')==='1'&&['wizard','customize-persona','exit-demo'].includes(action)){
      window.dispatchEvent(new CustomEvent('internzhida:mirror-action',{detail:{action,step:b.dataset.step}}));return;
    }
    if(action==='navigate'){state.view=id;render();window.scrollTo({top:0,behavior:'smooth'});}
    else if(action==='explore-tab')selectExploreTab(id);
    else if(action==='wizard')openWizard(b.dataset.step);
    else if(action==='new-profile'){try{localStorage.removeItem(DRAFT)}catch{}openWizard(0,true);}
    else if(action==='close-wizard')closeQuestionnaire();
    else if(action==='next'){wizardError=validateStep();if(!wizardError){step=Math.min(5,step+1);if(demoQuestionnaire)demoMaxStep=Math.max(demoMaxStep,step);}renderWizard();}
    else if(action==='previous'){step=Math.max(0,step-1);wizardError='';renderWizard();}
    else if(action==='step'){if(demoQuestionnaire&&Number(id)>demoMaxStep){toast('请先依次体验前面的问卷步骤。');return;}step=Number(id);wizardError='';renderWizard();}
    else if(action==='save-draft'){if(demoQuestionnaire){closeQuestionnaire();return;}state.profile=buildProfile(false);saveDraftLocal();persist();$('#wizard').close();render();window.dispatchEvent(new CustomEvent('internzhida:profile-draft-updated',{detail:structuredClone(state.profile)}));toast('已保存画像草稿，可以随时继续填写。');}
    else if(action==='confirm-profile'){if(demoQuestionnaire&&demoMaxStep<5){wizardError='请先依次走完六步问卷。';renderWizard();return;}if(!draft._confirmed){wizardError='请先检查画像，并勾选确认信息。';renderWizard();return;}const p=buildProfile(true);if(p.has_internship_experience===false&&p.experiences.some(x=>x.experience_type==='internship')){wizardError='你选择了尚无实习经历，但还保留了一条实习记录。请回到经历部分检查，并修正经历状态或内容。';renderWizard();return;}if(demoQuestionnaire){p.is_demo=true;p.user_id='demo_'+demoScenario;p.profile_version=1;if(!state.demoMode){state.personalProfile=state.profile;state.personalSaved=[...state.saved];}state.profile=p;state.saved=[];state.demoMode=true;demoQuestionnaire=false;$('#wizard').close();state.view='explore';state.exploreTab='directions';render();window.dispatchEvent(new CustomEvent('internzhida:demo-completed',{detail:structuredClone(p)}));toast('示例画像已生成，可以直接查看动态小人和推荐。');return;}state.profile=p;persist();try{localStorage.removeItem(DRAFT)}catch{}$('#wizard').close();state.view='explore';state.exploreTab='directions';render();window.dispatchEvent(new CustomEvent('internzhida:profile-updated',{detail:structuredClone(p)}));toast('画像已确认，探索结果已按最新信息更新。');}
    else if(action==='demo')startDemoQuestionnaire();
    else if(action==='demo-scenario')startDemoQuestionnaire(id);
    else if(action==='prefill-demo')startDemoQuestionnaire('starter');
    else if(action==='restore-demo-step')restoreDemoStep();
    else if(action==='exit-demo')exitDemo();
    else if(action==='reset-profile'){if(window.confirm('清空当前个人画像和问卷草稿，重新填写？收藏会保留。')){state.demoMode=false;state.profile=null;state.personalProfile=null;state.saved=[...state.personalSaved];try{localStorage.removeItem(DRAFT)}catch{}persist();render();window.dispatchEvent(new CustomEvent('internzhida:profile-cleared'));openWizard(0,true);toast('个人画像和问卷草稿已清空，可以重新填写。');}}
    else if(action==='filter'){state.filter=id;render();}
    else if(action==='clear-filter'){state.filter='all';state.career='all';state.search='';render();}
    else if(action==='career'){careerDetails(id);}
    else if(action==='role'){roleDetails(id);}
    else if(action==='career-jobs'){
      state.career=id;
      state.filter='all';
      state.search='';
      state.exploreTab='jobs';
      $('#details').close();
      render();
      selectExploreTab('jobs');
    }
    else if(action==='job')jobDetails(id);
    else if(action==='close-details')$('#details').close();
    else if(action==='wizard-from-job'){$('#details').close();openWizard();}
    else if(action==='save'||action==='save-detail'){const index=state.saved.indexOf(id);if(index<0)state.saved.push(id);else state.saved.splice(index,1);persist();render();if(action==='save-detail')jobDetails(id);toast(index<0?'已收藏，可以在“我的收藏”中继续比较。':'已取消收藏。');}
    else if(action==='clear-experience'){draft._cards[id]={};draft._skillEvidence[id]={};draft._confirmed=false;saveDraftLocal();renderWizard(true);}
    else if(action==='toggle-motion'){motionPaused=!motionPaused;try{localStorage.setItem(STORE+':motion-paused',JSON.stringify(motionPaused))}catch{}render();}
    else if(action==='customize-persona'){if(!state.profile)return;personaChoice=P.resolve(state.profile).id;personaNickname=state.profile.avatar_preferences?.nickname||'';personaDialog();}
    else if(action==='choose-persona'){personaChoice=id;personaDialog();}
    else if(action==='close-persona')$('#persona-dialog').close();
    else if(action==='save-persona'){if(!state.profile)return;state.profile.avatar_preferences={preset_id:personaChoice,nickname:personaNickname.trim().slice(0,12)};if(!state.demoMode){state.profile.profile_version++;state.profile.updated_at=new Date().toISOString();}persist();$('#persona-dialog').close();render();if(!state.demoMode)window.dispatchEvent(new CustomEvent('internzhida:profile-updated',{detail:structuredClone(state.profile)}));toast('画像形象和名字已更新。');}
    else if(action==='export')exportProfile();
    else if(action==='copy-job'){const j=D.jobs.find(j=>j.id===id),a=A.analyzeJob(state.profile,j);const text=`【${j.is_demo?'虚构演示岗位':'外部岗位'}】${esc(j.title)}\n${esc(j.company)}，实习 Base：${esc(internshipBase(j))}，每周${j.days}天，${j.months}个月\n任务：${j.tasks.join('；')}\n匹配依据：${a.matching_points.join('；')||'个人画像待补充'}\n明确冲突：${a.conflicts.join('；')||'暂无已识别的明确冲突，不代表全部条件已满足'}\n待确认：${a.missing_info.join('；')}`;try{await navigator.clipboard.writeText(text);toast('岗位与分析已复制，可用于后续问答。')}catch{toast('当前浏览器未允许复制，可先导出画像并查看岗位详情。')}window.dispatchEvent(new CustomEvent('internzhida:job-selected',{detail:{job:structuredClone(j),analysis:structuredClone(a)}}));}
    else if(action==='clear'){if(state.demoMode){toast('请先返回我的资料，再管理个人数据。');return;}if(window.confirm('清除当前浏览器中的画像、填写草稿和收藏？已导出的文件不会被删除。')){try{localStorage.removeItem(STORE);localStorage.removeItem(DRAFT)}catch{}state.profile=null;state.personalProfile=null;state.saved=[];state.personalSaved=[];render();window.dispatchEvent(new CustomEvent('internzhida:profile-cleared'));toast('本地资料已清除，正在同步删除画像。');}}
  });
  $('#wizard').addEventListener('cancel',()=>{if(demoQuestionnaire){demoQuestionnaire=false;toast('已退出演示，个人填写未改变。');}else if(draft)saveDraftLocal()});
  window.InternModuleA={
    getProfile:()=>state.profile?structuredClone(state.profile):null,
    hasLocalDraft:()=>read(DRAFT,null)!==null,
    setDisplayProfile:p=>{
      if(p!==null&&(!p||!Number.isInteger(p.profile_version)))throw new TypeError('画像格式错误');
      if(p?.is_demo){if(!state.demoMode){state.personalProfile=state.profile;state.personalSaved=[...state.saved];}state.profile=structuredClone(p);state.demoMode=true;state.saved=[];}
      else{state.demoMode=false;state.profile=p?structuredClone(p):null;state.personalProfile=state.profile;state.saved=[...state.personalSaved];}
      render();
    },
    exitDemo,
    openPersonaEditor:()=>{if(!state.profile)return;personaChoice=P.resolve(state.profile).id;personaNickname=state.profile.avatar_preferences?.nickname||'';personaDialog();},
    setProfile:p=>{
      if(!p||p.is_demo!==false||!Number.isInteger(p.profile_version)||!Array.isArray(p.skills)||!Array.isArray(p.experiences)||!p.preferences||!p.field_status||!['draft','confirmed'].includes(p.confirmation_status))throw new TypeError('画像格式不符合契约');
      if(cfg.enabled&&p.user_id!==cfg.userId)throw new TypeError('用户不匹配');
      if(state.demoMode)exitDemo();state.profile=structuredClone(p);persist();render();
    },
    setJobs:jobs=>{
      if(!Array.isArray(jobs)||new Set(jobs.map(j=>j.id)).size!==jobs.length)throw new TypeError('岗位数组必须有唯一ID');
      for(const j of jobs){
        if(!['id','title','company','mark','career','district','description','source','date'].every(k=>typeof j[k]==='string')||!/^[-a-zA-Z0-9_]+$/.test(j.id)||!D.careers.some(c=>c.id===j.career)||typeof j.is_demo!=='boolean')throw new TypeError('岗位标识或来源字段错误');
        if(!['days','months','pay'].every(k=>Number.isFinite(j[k])&&j[k]>=0)||!['skills','activities','tasks','unknown'].every(k=>Array.isArray(j[k])&&j[k].every(x=>typeof x==='string'))||j.activities.some(id=>!D.activities.some(a=>a.id===id)))throw new TypeError('岗位条件或任务字段错误');
        if(j.required_weekdays!=null&&(!Array.isArray(j.required_weekdays)||j.required_weekdays.some(x=>!weekdays.some(w=>w[0]===x))))throw new TypeError('到岗日期格式错误');
      }
      D.jobs=structuredClone(jobs);render();
    },
    setAnalysisProvider:fn=>{A.setProvider(fn,render);render();},
    analyzeJob:(p,j)=>A.analyzeJob(p,j),
    openQuestionnaire:openWizard,
    openPrefilledQuestionnaire:()=>startDemoQuestionnaire('starter'),
    clearProfile:()=>{if(state.demoMode)exitDemo();state.profile=null;try{localStorage.removeItem(DRAFT)}catch{}persist();render();window.dispatchEvent(new CustomEvent('internzhida:profile-cleared'));}
  };
  if(typeof location!=='undefined'&&location.hash==='#profile')state.view='profile';
  window.addEventListener?.('storage',e=>{if(e.key===STORE){const latest=read(STORE,{});state.personalProfile=latest.personalProfile??latest.profile??null;state.personalSaved=latest.saved||[];if(!state.demoMode){state.profile=state.personalProfile;state.saved=[...state.personalSaved];}render();}});
  render();
  if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('prefill')==='1')startDemoQuestionnaire('starter');
})();
