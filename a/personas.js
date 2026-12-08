/* 插画形象由已选工作活动给出默认建议，可手动更换；不参与岗位评分。 */
(function(root){
  const profiles=[
    {id:'analyst',name:'数小析',label:'数据探索者',activity:'data_analysis',activities:["data_analysis", "financial_analysis", "portfolio_analysis", "hr_data"],careers:["internet", "audit_tax", "business_analysis", "accounting_audit"],bg:'#E9F1FF',shirt:'#6687AD',hair:'#3D4850',accent:'#4D78B6',style:'glasses',prop:'laptop'},
    {id:'researcher',name:'研小知',label:'行业观察者',activity:'industry_research',activities:["industry_research", "investment_research", "due_diligence", "valuation", "deal_sourcing", "tax_research"],careers:["primary_buy", "primary_sell", "secondary_buy", "secondary_sell", "consulting", "securities_research"],bg:'#EDF3E8',shirt:'#84A392',hair:'#4C5149',accent:'#6B917B',style:'curly',prop:'book'},
    {id:'creator',name:'策小橙',label:'创意策划者',activity:'content_planning',activities:["content_planning", "campaign_planning", "brand_communication", "product_design"],careers:["marketing", "operations", "market_operations"],bg:'#FFF1DC',shirt:'#DE9752',hair:'#655046',accent:'#D68A43',style:'beret',prop:'pencil'},
    {id:'connector',name:'语小和',label:'沟通连接者',activity:'client_communication',activities:["client_communication", "interview_communication", "employee_communication", "recruitment"],careers:["hr", "human_resources"],bg:'#F9EBEF',shirt:'#C28D9E',hair:'#4B4853',accent:'#AF7188',style:'waves',prop:'message'},
    {id:'coordinator',name:'协小蓝',label:'协作行动者',activity:'coordination',activities:["coordination", "project_execution", "growth_operations"],careers:["operations", "hr", "market_operations", "human_resources"],bg:'#F0ECFB',shirt:'#9291B8',hair:'#45485A',accent:'#7D7DAE',style:'sidepart',prop:'checklist'},
    {id:'organizer',name:'序小方',label:'流程整理者',activity:'process_improvement',activities:["process_improvement", "accounting", "audit_testing"],careers:["audit_tax", "financial_support", "accounting_audit"],bg:'#E8F4F3',shirt:'#6B9C9B',hair:'#3B5050',accent:'#498D89',style:'round',prop:'folder'},
    {id:'explorer',name:'芽小途',label:'职业探索者',activity:null,activities:["product_research", "user_research", "market_research", "consumer_insight", "problem_solving", "research_writing", "presentation", "market_tracking"],careers:["other"],bg:'#F1F4E5',shirt:'#9CA67E',hair:'#50564A',accent:'#899965',style:'cap',prop:'map'}
  ];
  function resolve(profile){
    const explicit=profiles.find(x=>x.id===profile?.avatar_preferences?.preset_id);
    let selected=explicit;
    if(!selected){
      const liked=profiles.filter(x=>x.activity&&(x.activities||[x.activity]).some(id=>profile?.activity_interests?.[id]==='interested'));
      const choices=liked.length?liked:profiles.filter(x=>x.activity&&x.careers.some(id=>(profile?.career_interests||[]).includes(id)));
      selected=[...choices].sort((a,b)=>(b.activities||[]).filter(id=>profile?.activity_interests?.[id]==='interested').length-(a.activities||[]).filter(id=>profile?.activity_interests?.[id]==='interested').length||b.careers.filter(id=>(profile?.career_interests||[]).includes(id)).length-a.careers.filter(id=>(profile?.career_interests||[]).includes(id)).length)[0]||profiles.at(-1);
    }
    return {...selected,displayName:profile?.avatar_preferences?.nickname?.trim()||selected.name,manual:!!explicit};
  }
  function svg(p){
    const hair={
      glasses:'<path d="M36 45c-1-19 8-29 23-29 18 0 27 11 26 30l-9-8c-10 3-19 1-25-3l-15 10Z"/>',
      curly:'<path d="M35 45c-7-10-2-19 6-20-1-10 13-16 20-9 9-7 22-1 21 8 9 2 10 15 3 22l-8-9c-13 3-22 0-29-3l-13 11Z"/>',
      beret:'<path d="M36 45c-2-15 5-27 23-27s26 10 26 27l-12-8-17-5-20 13Z"/>',
      waves:'<path d="M34 66c-8-15-4-40 10-46 16-10 39-2 42 16 2 11 1 21 4 30H77l2-25-27-9-14 12 4 22H34Z"/>',
      sidepart:'<path d="M35 45c-2-20 8-29 25-29 17 0 27 12 26 30l-12-11-11-6c-7 10-16 13-28 16Z"/>',
      round:'<path d="M35 43c0-17 9-26 25-26s25 10 25 26c-19-1-32-6-40-12l-10 12Z"/>',
      cap:'<path d="M36 44c-3-18 8-28 24-28 17 0 26 10 25 29l-13-11-22-3-14 13Z"/>'
    }[p.style];
    const accessory=p.style==='glasses'?'<g stroke="#4D6172" stroke-width="1.6"><rect x="42" y="45" width="15" height="11" rx="4"/><rect x="63" y="45" width="15" height="11" rx="4"/><path d="M57 49h6"/></g>':p.style==='beret'?'<path d="M31 29c4-17 39-21 57-6 3 5 0 9-6 10H37c-4 0-7-1-6-4Z" fill="#C97843"/><path d="m61 13 3-5" stroke="#A5613A" stroke-width="3" stroke-linecap="round"/>':p.style==='cap'?'<path d="M35 34c0-18 43-19 48 0H35Z" fill="#BAC69A"/><path d="M31 34h59" stroke="#95A574" stroke-width="5" stroke-linecap="round"/>':'';
    const prop={
      laptop:'<rect x="40" y="87" width="40" height="23" rx="3" fill="#C9D9EB"/><circle cx="60" cy="98" r="2.5" fill="#EDF4FC"/><path d="M36 110h48" stroke="#A6BBD2" stroke-width="3" stroke-linecap="round"/>',
      book:'<path d="M39 88c8-3 14-2 21 2 7-4 13-5 21-2v22c-8-3-14-2-21 2-7-4-13-5-21-2V88Z" fill="#E4EAD9"/><path d="M60 90v22M44 94l10 1m-10 5 10 1m12-6 10-1m-10 7 10-1" stroke="#B3C1A7" stroke-width="1.4"/>',
      pencil:'<rect x="42" y="89" width="34" height="23" rx="3" fill="#FFF7E8"/><path d="m65 101 16-25 4 3-16 25-6 3 2-6Z" fill="#F1BE59"/><path d="m63 107 2-6 4 3-6 3Z" fill="#63574B"/><path d="M47 96h10m-10 5h10" stroke="#D9C9AD" stroke-width="1.5"/>',
      message:'<path d="M39 88h42v20H57l-9 6v-6h-9V88Z" fill="#F5E0E7"/><circle cx="49" cy="98" r="2" fill="#BC8D9D"/><circle cx="60" cy="98" r="2" fill="#BC8D9D"/><circle cx="71" cy="98" r="2" fill="#BC8D9D"/>',
      checklist:'<rect x="44" y="85" width="33" height="29" rx="3" fill="#E8E6F6"/><path d="m49 94 2 2 4-5m-6 12 2 2 4-5M60 94h11m-11 9h11" stroke="#9A97BF" stroke-width="1.7" stroke-linecap="round"/>',
      folder:'<path d="M37 91V86h17l5 5h24v21H37V91Z" fill="#BADCD6"/><path d="M37 95h46v17H37z" fill="#D4EBE6"/><path d="M54 102h13" stroke="#92BEB5" stroke-width="2"/>',
      map:'<path d="m37 91 15-5 16 5 15-5v24l-15 5-16-5-15 5V91Z" fill="#F1EBD5"/><path d="M52 86v24m16-19v24" stroke="#D0CAAB" stroke-width="1.4"/><path d="m43 102 5-5 10 7 17-9" stroke="#ABB98E" stroke-width="2" stroke-dasharray="3 2"/>'
    }[p.prop];
    return `<svg class="student-character" viewBox="0 0 120 120" fill="none" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="${p.bg}"/><ellipse cx="60" cy="109" rx="32" ry="5" fill="#DAE2EA" opacity=".5"/><path d="M28 107c4-23 15-36 32-36s28 13 32 36H28Z" fill="${p.shirt}"/><path d="m48 76 12 16 12-16-12-5-12 5Z" fill="#F7FBFF"/><path d="M53 64h14v14c-4 5-10 5-14 0V64Z" fill="#E8B38F"/><ellipse cx="60" cy="48" rx="23" ry="26" fill="#F3C9A6"/><ellipse cx="37.5" cy="51" rx="4" ry="6" fill="#F3C9A6"/><ellipse cx="82.5" cy="51" rx="4" ry="6" fill="#F3C9A6"/><g fill="${p.hair}">${hair}</g><g class="persona-eyes"><circle cx="50" cy="50" r="1.8" fill="#4A4B49"/><circle cx="70" cy="50" r="1.8" fill="#4A4B49"/></g><path d="M55 60c3 3 7 3 10 0" stroke="#A66E57" stroke-width="2" stroke-linecap="round"/>${accessory}${prop}</svg>`;
  }
  root.InternPersonas={profiles,resolve,svg};
})(typeof window!=='undefined'?window:globalThis);
