(function(){
  'use strict';
  const c=window.INTERNZHIDA_CONFIG||{},module=window.InternModuleA;
  if(!c.enabled||!module)return;
  let chain=Promise.resolve(),generation=0;
  const chip=document.createElement('span');chip.className='environment';chip.setAttribute('role','status');chip.textContent='正在读取资料';
  document.querySelector('.header-actions').prepend(chip);
  function status(s){chip.textContent=s;window.dispatchEvent(new CustomEvent('internzhida:sync-status',{detail:{message:s}}));}
  async function request(path,method='GET',body){
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),c.timeoutMs||10000);
    try{
      const response=await fetch(c.apiBaseUrl.replace(/\/$/,'')+path,{method,credentials:'same-origin',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,signal:ctrl.signal});
      const result=await response.json();if(!response.ok)throw new Error(result.error||'接口请求失败');return result;
    }finally{clearTimeout(timer);}
  }
  const path='/users/'+encodeURIComponent(c.userId)+'/profile';
  function queueSave(profile){
    if(profile?.is_demo)return;
    generation++;const copy=structuredClone(profile);copy.user_id=c.userId;
    status('正在同步资料');
    chain=chain.catch(()=>{}).then(async()=>{await request(path,'PUT',{profile:copy});status('资料已同步');}).catch(()=>status('同步失败 · 本地资料保留'));
  }
  window.addEventListener('internzhida:profile-updated',e=>queueSave(e.detail));
  window.addEventListener('internzhida:profile-draft-updated',e=>queueSave(e.detail));
  window.addEventListener('internzhida:profile-cleared',()=>{
    generation++;status('正在删除服务端画像');
    chain=chain.catch(()=>{}).then(async()=>{await request(path,'DELETE');status('画像已清空');}).catch(()=>status('服务端删除失败 · 请重试'));
  });
  async function load(){const token=generation;try{
    const {profile}=await request(path);
    if(token===generation){
      const local=module.getProfile();
      if(profile&&!local&&!module.hasLocalDraft?.()){module.setProfile(profile);status('资料已读取');}
      else if(profile&&((local&&JSON.stringify(profile)!==JSON.stringify(local))||module.hasLocalDraft?.()))status('本地资料保留 · 可选择读取云端');
      else status(profile?'资料已读取':'本地模式 · 确认后同步');
    }
  }catch{status('接口未连接 · 本地模式');}}
  window.InternIntegration={request,flush:()=>chain,loadRemoteProfile:async()=>{const {profile}=await request(path);if(profile)module.setProfile(profile);return profile;},saveCurrentProfile:()=>{const p=module.getProfile();if(p&&!p.is_demo)queueSave(p);return chain;},getSyncMessage:()=>chip.textContent};
  if(c.jobsPath)request(c.jobsPath).then(({jobs})=>module.setJobs(jobs)).catch(()=>status('岗位接口未连接 · 显示演示岗位'));
  if(c.analysisPath){module.setAnalysisProvider(async(profile,job)=>request(c.analysisPath,'POST',{profile,job,experiences:profile.experiences||[]}));}
  load();
})();
