/* 用已填写事实解释匹配，不补造经历、不推断录用概率。 */
(function(root){
  function build(r,p,raw,jd){
    const days=p.daysKnown===false?null:p.days.length,months=p.months;
    const originals=(raw?.skills||[]),used=(p.skills||[]).map(s=>{
      const own=originals.find(x=>x.skill_id&&x.skill_id===s.source_skill_id||x.name===(s.displayName||s.name));
      const state={learned_only:'仅学过',used_with_guidance:'指导下使用',used_independently:'独立使用',unknown:'使用程度待明确'}[own?.usage_state];
      return (s.displayName||s.name)+(state?'（'+state+'）':'')+'：'+(s.evidence||'未填写具体证据');
    });
    const timeConflict=days!==null&&r.requiredDays!==null&&days<r.requiredDays;
    const fixedMissing=days!==null?r.fixedDays.filter(x=>!p.days.includes(x)):[];
    const periodConflict=months!==null&&r.requiredMonths!==null&&months<r.requiredMonths;
    const goals=(raw?.development_goals||[]).map(g=>g.description).filter(Boolean);
    const tasks=String(jd||'').split(/[\n；。]/).map(x=>x.trim()).filter(x=>/职责|负责|参与|协助|支持/.test(x)).slice(0,3);
    const dimensions=[
      {title:'01 到岗安排',requirement:r.requiredDays===null?'JD未明确每周天数':'每周至少'+r.requiredDays+'天'+(r.fixedDays.length?'；固定'+r.fixedDays.join('、'):''),evidence:days===null?'你的到岗日尚未明确':p.days.join('、')||'明确填写为没有完整可到岗日',status:timeConflict||fixedMissing.length?'存在冲突':days===null||r.requiredDays===null?'待补信息':'天数可对照',action:timeConflict||fixedMissing.length?'先询问能否调整出勤；不能调整时优先考虑其他机会。':'天数达到要求仍需确认具体排班、考试周和临时到岗安排。'},
      {title:'02 实习周期',requirement:r.requiredMonths===null?'JD未明确最低周期':'至少'+r.requiredMonths+'个月',evidence:months===null?'你的可持续月份未知':'可持续'+months+'个月',status:periodConflict?'存在冲突':months===null||r.requiredMonths===null?'待补信息':'时长初步符合',action:periodConflict?'核实是否接受较短周期，或调整开始时间后再作决定。':'还需确认双方开始和结束日期；仅有月份不能证明日程完全吻合。'},
      {title:'03 技能与证据',requirement:[r.requiredSkills.length?'必备：'+r.requiredSkills.join('、'):'未提取到明确必备技能',r.preferredSkills.length?'加分：'+r.preferredSkills.join('、'):''].filter(Boolean).join('；'),evidence:used.join('\n')||'尚未填写技能使用记录',status:r.gaps.length?'需要补充证据':'逐项核实任务深度',action:r.gaps.length?r.gaps.map(x=>x.replace(/[。；]+$/,'')).join('；')+'。优先准备与必备技能有关的练习或已有作品。':'填写过技能不等于熟练。面试时用一个本人完成的任务说明工具、方法、产出及局限。'},
      {title:'04 方向与工作内容',requirement:tasks.join('；')||'JD未提供足够清晰的实际任务',evidence:'关注方向：'+(p.direction||'尚未确定')+'。'+((raw?.experiences||[]).map(e=>e.own_tasks).filter(Boolean).join('；')||'本人任务证据待补充'),status:'结合具体职责判断',action:r.direction+' 建议核实每周主要任务、重复事务占比，以及本人能够负责的环节。'},
      {title:'05 成长目标与反馈',requirement:r.growth,evidence:goals.join('；')||'尚未明确本次实习希望获得什么',status:'实际安排待核实',action:'询问由谁带教、反馈频率、能否参与完整任务，以及能否保留脱敏成果。将这些安排与自己的阶段目标逐项比较。'},
      {title:'06 信息完整性',requirement:'来源、岗位有效期、地址及真实工作安排',evidence:r.unknown.map(x=>x.replace(/[。；]+$/,'')).join('；')||'现有规则未发现额外缺项',status:r.unknown.length?'仍有待确认项':'仍需外部核验',action:'来源由用户填写，系统未完成招聘真实性验证。未提供精确地址与交通数据时，不判断通勤是否符合要求。'}
    ];
    const nextSteps=[
      {title:'投递前',text:r.conflicts.length?'优先处理明确冲突：'+r.conflicts.map(x=>x.replace(/[。；]+$/,'')).join('；'):'选一项与你目标岗位有关的课程或项目，整理为“问题—本人任务—方法—产出”的简短案例。'},
      {title:'面试时',text:(r.questions.slice(0,3).join('；')||'核实实际职责、带教方式、到岗安排和成果要求。')},
      {title:'决定前',text:'比较招聘方确认的职责、学习机会和时间成本；信息不足时保留判断，不把未知条件当成已经满足。'}
    ];
    return {dimensions,nextSteps};
  }
  root.InternDetailedReport={build};
})(typeof window==='undefined'?globalThis:window);
