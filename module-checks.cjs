const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const fixture=JSON.parse(fs.readFileSync('docs/profile.request.json','utf8')).profile;
const elements=new Map(),listeners={},events=[],store=new Map();
const element=s=>{if(!elements.has(s))elements.set(s,{innerHTML:'',textContent:'',classList:{add(){},remove(){},toggle(){}},addEventListener(){},showModal(){this.open=true;},close(){this.open=false;}});return elements.get(s);};
const context={structuredClone,setTimeout,clearTimeout,URL,Blob,console,
  localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
  document:{body:{classList:{contains:()=>false}},documentElement:{scrollHeight:0},querySelector:element,querySelectorAll:()=>[],addEventListener:(n,f)=>listeners[n]=f},
  CustomEvent:class {constructor(type,options={}){this.type=type;this.detail=options.detail;}},
  dispatchEvent:e=>events.push(e),INTERNZHIDA_CONFIG:{enabled:true,userId:'student-a'}};
context.window=context;vm.createContext(context);
for(const name of ['data','analysis','remote-analysis','personas','app'])vm.runInContext(fs.readFileSync('a/'+name+'.js','utf8'),context);
const mod=context.InternModuleA;
mod.openPrefilledQuestionnaire();
assert.ok(element('#wizard').innerHTML.includes('STEP 01 / 06'),'preset starts at step one');
assert.ok(element('#wizard').innerHTML.includes('每步答案已预填'));
assert.ok(element('#wizard').innerHTML.includes('信息管理与信息系统'));
assert.equal(mod.getProfile(),null,'opening a demo does not overwrite the personal profile');
(async()=>{
  mod.setProfile(fixture);
  assert.equal(mod.getProfile().user_id,'student-a');
  assert.ok(element('#app').innerHTML.includes('aria-label="我的实习画像"'),'confirmed profile exposes the portrait card');
  mod.setProfile({...fixture,confirmation_status:'draft'});
  assert.ok(!element('#app').innerHTML.includes('aria-label="我的实习画像"'),'draft does not display a confirmed portrait');
  mod.setProfile({...fixture,avatar_preferences:{preset_id:'analyst',nickname:'<小析>'}});
  assert.ok(element('#app').innerHTML.includes('assets/personas/analyst.gif'));
  assert.ok(element('#app').innerHTML.includes('&lt;小析&gt;'),'nickname is escaped');
  mod.setProfile(fixture);
  assert.ok(store.has('internzhida-a-v1:student-a'),'local storage is scoped per user');
  const beforeMirror=store.get('internzhida-a-v1:student-a');
  mod.setDisplayProfile({...fixture,is_demo:true,user_id:'demo_mirror'});
  assert.equal(mod.getProfile().is_demo,true);
  assert.equal(store.get('internzhida-a-v1:student-a'),beforeMirror,'displaying a demo in personal center never overwrites stored personal data');
  mod.exitDemo();assert.equal(mod.getProfile().user_id,'student-a');
  const copy=mod.getProfile();copy.major='changed';assert.notEqual(mod.getProfile().major,'changed');
  assert.throws(()=>mod.setProfile({...fixture,user_id:'student-b'}));
  assert.throws(()=>mod.setProfile({...fixture,is_demo:true}));
  const jobs=structuredClone(context.InternData.jobs);
  const recommendedProfile={...fixture,career_interests:['consulting']};
  mod.setProfile(recommendedProfile);
  jobs[0].career='consulting';
  jobs[0].title='<img src=x onerror=alert(1)>';
  jobs[0].is_demo=false;mod.setJobs(jobs);
  assert.ok(element('#app').innerHTML.includes('&lt;img'));
  assert.ok(!element('#app').innerHTML.includes('<img src=x'));
  assert.throws(()=>mod.setJobs([jobs[0],jobs[0]]));
  mod.setAnalysisProvider(async(p,j)=>({...context.InternAnalysis.analyzeJob(null,j),job_id:j.id,profile_version:p.profile_version,matching_points:['远程测试依据']}));
  await new Promise(r=>setTimeout(r,20));
  assert.equal(mod.analyzeJob(recommendedProfile,jobs[0]).analysis_source,'remote');
  assert.ok(element('#app').innerHTML.includes('共享分析服务'));
  mod.setAnalysisProvider(async()=>{throw Error('offline');});
  await new Promise(r=>setTimeout(r,20));
  assert.equal(mod.analyzeJob(recommendedProfile,jobs[0]).analysis_source,'local_fallback');
  mod.clearProfile();
  assert.equal(mod.getProfile(),null);
  assert.ok(events.some(e=>e.type==='internzhida:profile-cleared'));
  console.log('Module checks passed: user scope, clone isolation, validation, text escaping, remote results, failure fallback and clearing.');
})().catch(e=>{console.error(e);process.exitCode=1;});
