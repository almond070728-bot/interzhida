/* 可选异步分析适配；等待和失败期间保留本地规则，不伪装为LLM结果。 */
(function(){
  const A=window.InternAnalysis,local=A.analyzeJob;
  let provider=null,onUpdate=()=>{},epoch=0;
  const cache=new Map(),pending=new Set();
  function key(p,j){return JSON.stringify([p,j]);}
  function valid(r){return r&&['conflict','unknown','pass'].includes(r.feasibility)&&['conflicts','matching_points','skill_gaps','missing_info','suggested_questions'].every(k=>Array.isArray(r[k])&&r[k].every(x=>typeof x==='string'));}
  A.setProvider=function(fn,refresh){if(fn!==null&&typeof fn!=='function')throw new TypeError('分析器必须是函数');provider=fn;onUpdate=refresh||(()=>{});epoch++;cache.clear();pending.clear();};
  A.analyzeJob=function(p,j){
    const base=local(p,j);base.analysis_source='local_rules';
    if(!provider||!p||p.is_demo)return base;
    const k=key(p,j);if(cache.has(k))return cache.get(k);
    if(!pending.has(k)){
      pending.add(k);const token=epoch;
      Promise.resolve().then(()=>provider(structuredClone(p),structuredClone(j))).then(raw=>{
        if(token!==epoch)return;const r=raw.analysis||raw;
        if(!valid(r)||r.job_id!==j.id||r.profile_version!==p.profile_version)throw new Error('分析结果字段或版本不匹配');
        const conflicts=[...new Set([...base.conflicts,...r.conflicts])];
        const missing_info=[...new Set([...base.missing_info,...r.missing_info])];
        cache.set(k,{...base,...r,conflicts,missing_info,feasibility:conflicts.length?'conflict':missing_info.length?'unknown':r.feasibility,priority:Number.isFinite(r.priority)?r.priority:base.priority,analysis_source:'remote'});
        onUpdate();
      }).catch(()=>{if(token!==epoch)return;cache.set(k,{...base,analysis_source:'local_fallback'});onUpdate();window.dispatchEvent(new CustomEvent('internzhida:analysis-error',{detail:{job_id:j.id}}));})
      .finally(()=>{if(token===epoch)pending.delete(k);});
    }
    return {...base,analysis_source:'remote_pending'};
  };
  A.rankJobs=function(p,jobs){return jobs.map(job=>({job,analysis:A.analyzeJob(p,job)})).sort((a,b)=>(a.analysis.conflicts.length?1:0)-(b.analysis.conflicts.length?1:0)||b.analysis.priority-a.analysis.priority||b.job.date.localeCompare(a.job.date));};
})();
