const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('a/integration.js','utf8');
const fixture=JSON.parse(fs.readFileSync('docs/profile.request.json','utf8')).profile;
const tick=()=>new Promise(r=>setTimeout(r,10));
function setup(handler,hasDraft=false){
  const listeners={},calls=[],chip={setAttribute(){}};
  const module={profile:null,jobs:[],hasLocalDraft:()=>hasDraft,getProfile(){return structuredClone(this.profile);},setProfile(p){this.profile=structuredClone(p);},setJobs(j){this.jobs=j;}};
  const c={INTERNZHIDA_CONFIG:{enabled:true,apiBaseUrl:'/api',userId:'student-a',jobsPath:'/jobs',timeoutMs:500},InternModuleA:module,
    document:{createElement:()=>chip,querySelector:()=>({prepend(){}})},
    addEventListener:(n,fn)=>listeners[n]=fn,dispatchEvent(){},
    CustomEvent:class {constructor(t,o={}){this.type=t;this.detail=o.detail;}},
    AbortController,structuredClone,setTimeout,clearTimeout,
    fetch:async(url,opts)=>{calls.push([url,opts.method]);const result=await handler(url,opts);return {ok:result.ok!==false,json:async()=>result.body};}};
  c.window=c;vm.createContext(c);vm.runInContext(code,c);
  return {c,module,calls,chip,emit:(n,detail)=>listeners[n]({detail})};
}
(async()=>{
  let resolveGet;
  const x=setup(async(url,opts)=>{
    if(url.endsWith('/jobs'))return {body:{jobs:[]}};
    if(opts.method==='GET')return new Promise(r=>{resolveGet=r;});
    return {body:{ok:true}};
  });
  x.module.profile=structuredClone(fixture);
  x.emit('internzhida:profile-updated',fixture);
  x.emit('internzhida:profile-cleared');x.module.profile=null;
  await x.c.InternIntegration.flush();
  resolveGet({body:{profile:fixture}});await tick();
  assert.equal(x.module.profile,null,'stale startup GET cannot undo clear');
  assert.deepEqual(x.calls.filter(a=>a[1]!=='GET').map(a=>a[1]),['PUT','DELETE'],'writes preserve action order');
  x.emit('internzhida:profile-updated',{...fixture,is_demo:true});
  await x.c.InternIntegration.flush();
  assert.equal(x.calls.filter(a=>a[1]==='PUT').length,1,'demo is never uploaded');
  const y=setup(async(url,opts)=>url.endsWith('/jobs')?{body:{jobs:[]}}:opts.method==='GET'?{body:{profile:fixture}}:{ok:false,body:{error:'offline'}});
  await tick();assert.equal(y.module.profile.user_id,'student-a','remote profile can hydrate empty local state');
  y.emit('internzhida:profile-updated',fixture);await y.c.InternIntegration.flush();
  assert.match(y.chip.textContent,/同步失败/);
  assert.equal(y.module.profile.user_id,'student-a','write failure preserves local data');
  const z=setup(async(url)=>url.endsWith('/jobs')?{body:{jobs:[]}}:{body:{profile:fixture}},true);
  await tick();assert.equal(z.module.profile,null,'unfinished local questionnaire prevents automatic remote hydration');
  console.log('Integration checks passed: ordered writes, stale-read protection, demo rejection, remote hydration and failure preservation.');
})().catch(e=>{console.error(e);process.exitCode=1;});
