/* 可解释的前端原型规则。以后可由B的 analyze_job(profile, job, experiences) 替换。 */
(function(root){
  const data=root.InternData;
  function analyzeJob(profile,job){
    const r={job_id:job.id,profile_version:profile?.profile_version??null,feasibility:'unknown',conflicts:[],matching_points:[],skill_gaps:[],missing_info:[...job.unknown],suggested_questions:[],evidence_refs:[],priority:0};
    if(!profile){r.missing_info.unshift('尚未填写个人画像');r.suggested_questions=r.missing_info.map(x=>`请确认：${x}。`);return r;}
    const status=profile.field_status||{};
    const knownDays=status.available_weekdays==='answered';
    const days=profile.available_weekdays||[];
    if(knownDays&&days.length<job.days){
      if(profile.schedule_flexibility==='partially_flexible')r.missing_info.unshift(`你目前可完整到岗${days.length}天，岗位要求${job.days}天，需要协商出勤`);
      else r.conflicts.push(`你目前每周可完整到岗${days.length}天，岗位要求至少${job.days}天`);
    }else if(knownDays){
      r.matching_points.push(`可到岗天数达到岗位每周${job.days}天的要求；具体日期仍需确认`);
    }else r.missing_info.unshift('你的完整到岗日尚未明确');
    if(profile.available_months!==null&&profile.available_months!==undefined){
      if(profile.available_months<job.months)r.conflicts.push(`你可持续${profile.available_months}个月，岗位要求至少${job.months}个月`);
      else r.matching_points.push(`可持续${profile.available_months}个月，达到岗位${job.months}个月的时长要求`);
    }else r.missing_info.push('你的可持续实习月份尚未明确');
    if(job.required_weekdays&&knownDays&&job.required_weekdays.some(x=>!days.includes(x)))r.conflicts.push('岗位固定到岗日与你的安排有冲突');
    if(!job.required_weekdays)r.missing_info.push('岗位未确认具体到岗工作日');
    if((profile.career_interests||[]).includes(job.career)){r.priority+=5;r.matching_points.unshift('岗位方向与你主动选择的探索方向一致');}
    for(const id of job.activities){if(profile.activity_interests?.[id]==='interested'){r.priority+=2;const a=data.activities.find(a=>a.id===id);r.matching_points.push(`岗位包含你愿意接触的“${a.name}”活动`);}}
    for(const id of job.skills){const s=(profile.skills||[]).find(s=>s.skill_id===id);const name=data.skills.find(s=>s[0]===id)?.[1]||id;
      if(s&&['used_independently','used_with_guidance'].includes(s.usage_state)){r.priority++;r.matching_points.push(`你自述实际使用过${name}${s.evidence_refs?.length?'，已关联经历记录':''}`);}
      else r.skill_gaps.push(`${name}：${s?.usage_state==='learned_only'?'已学过，实际使用经验需进一步了解':'相关使用证据待补充'}`);
    }
    if(profile.preferences?.selected?.includes('mentoring_feedback')&&job.mentoring===true){r.priority++;r.matching_points.push('JD包含指导安排，与你的带教偏好相关；执行情况需核实');}
    for(const c of profile.hard_constraints||[]){if(c.type==='minimum_daily_pay'&&Number.isFinite(c.value)&&job.pay<c.value)r.conflicts.push(`日薪${job.pay}元低于你明确的${c.value}元/天下限`);}
    if(profile.commute_limit_minutes!=null)r.missing_info.push('缺少精确岗位地址及交通数据，尚不能判断通勤是否满足');
    if(!profile.earliest_start_date)r.missing_info.push('你的最早开始日期尚未明确');
    r.missing_info=[...new Set(r.missing_info)];
    r.feasibility=r.conflicts.length?'conflict':r.missing_info.length?'unknown':'pass';
    r.suggested_questions=r.missing_info.slice(0,4).map(x=>`请确认：${x}。`);
    r.evidence_refs=[{type:'job',id:job.id,text:job.description},{type:'profile',id:profile.user_id,version:profile.profile_version}];
    return r;
  }
  function rankJobs(profile,jobs){return jobs.map(job=>({job,analysis:analyzeJob(profile,job)})).sort((a,b)=>(a.analysis.conflicts.length?1:0)-(b.analysis.conflicts.length?1:0)||b.analysis.priority-a.analysis.priority||b.job.date.localeCompare(a.job.date));}
  root.InternAnalysis={analyzeJob,rankJobs};
})(typeof window!=='undefined'?window:globalThis);
