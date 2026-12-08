const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={structuredClone};vm.createContext(ctx);vm.runInContext(fs.readFileSync('profile-sync.js','utf8'),ctx);
const delivered=[],bridge=ctx.InternProfileSync.create(p=>delivered.push(p));
const one={user_id:'demo_starter',is_demo:true,profile_version:1,skills:[{name:'Excel'}]};
const two={...one,user_id:'demo_experienced',skills:[{name:'PPT'}]};
bridge.publish(one);bridge.publish(one);assert.equal(delivered.length,1);
bridge.publish(two);assert.equal(delivered.length,2,'equal version with different user/content must sync');
bridge.replay();assert.equal(delivered.length,3,'iframe reload can replay current profile');
bridge.publish(null);assert.equal(delivered.at(-1),null,'clear replaces stale profile');

function element(){return {value:'',textContent:'',hidden:false,children:[],dataset:{},classList:{add(){},contains:()=>true},append(...items){this.children.push(...items)},replaceChildren(...items){this.children=items},addEventListener(){},setAttribute(){},querySelectorAll(){return []},scrollIntoView(){}}}
const elements=new Map(),events={},parent={postMessage(){}},get=id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id)};
const b={console,structuredClone,URLSearchParams,location:{origin:'http://localhost',search:'?assistant=1'},parent,
  document:{body:element(),getElementById:get,createElement:element,createTextNode:text=>({textContent:text}),querySelectorAll:()=>[]},
  addEventListener:(name,fn)=>events[name]=fn};b.window=b;vm.createContext(b);vm.runInContext(fs.readFileSync('detailed-report.js','utf8'),b);
const html=fs.readFileSync('b.html','utf8');for(const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){if(match[1].trim())vm.runInContext(match[1],b)}
assert.equal(get('profile-source').textContent,'尚未建立画像','embedded B must not use its private fixture');
const send=profile=>events.message({origin:'http://localhost',source:parent,data:{source:'internzhida-shell',type:'profile',profile}});
const p={...one,career_interests:['internet'],field_status:{available_weekdays:'answered'},available_weekdays:['monday','friday'],available_months:2,
  skills:[{name:'Excel',evidence_refs:['course']}],experiences:[{experience_id:'course',own_tasks:'本人完成数据透视表',outcome:'课程报告'}]};
send(p);
assert.equal(get('profile-direction').textContent,'互联网');
assert.equal(get('profile-days').textContent,'周一、周五');
assert.equal(get('profile-months').textContent,'2 个月');
assert.ok(get('profile-skills').children[0].textContent.includes('本人完成数据透视表'));
assert.ok(!get('profile-skills').children.some(x=>x.textContent.includes('Pandas')),'old fixture skill must disappear');
assert.equal(get('direction-edit').value,'互联网','hidden editor must not retain stale fixture');
assert.equal(get('profile-edit').hidden,true,'embedded profile has one editing source');
send({...p,skills:[{skill_id:'excel',name:'Excel / 数据报表',evidence_refs:['course']}]});
assert.ok(get('matches').children.some(x=>x.textContent.includes('Excel 有画像证据')),'canonical skill ID recognizes an Excel display label');
send({...p,skills:[{skill_id:'sql',name:'SQL / 数据库',evidence_refs:[]}]});
assert.ok(!get('matches').children.some(x=>x.textContent.includes('SQL 有画像证据')),'missing evidence text must not become real evidence');
send({...p,user_id:'demo_experienced',career_interests:['marketing'],available_months:4});
assert.equal(get('profile-direction').textContent,'市场营销','same-version scenario switches update fields');
send({...p,field_status:{available_weekdays:'unknown'},available_weekdays:[]});
assert.equal(get('profile-days').textContent,'尚未明确');
send(null);assert.equal(get('profile-source').textContent,'尚未建立画像');assert.equal(get('profile-days').textContent,'尚未明确');
console.log('Profile sync checks passed: same-version switch, replay, empty state, mapped evidence, editor synchronization and unknown availability.');

const unknownReport=b.InternDetailedReport.build({requiredDays:3,requiredMonths:3,fixedDays:[],requiredSkills:[],preferredSkills:[],gaps:[],direction:'待判断',growth:'带教待核实',unknown:[],questions:[],conflicts:[]},{daysKnown:false,days:[],months:null,skills:[],direction:''},null,'职责：整理资料');
assert.equal(unknownReport.dimensions.length,6);assert.equal(unknownReport.dimensions[0].status,'待补信息');assert.ok(!unknownReport.dimensions[0].evidence.includes('0天'));assert.equal(unknownReport.nextSteps.length,3);
