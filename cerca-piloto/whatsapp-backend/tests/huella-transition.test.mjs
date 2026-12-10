import test from 'node:test';
import assert from 'node:assert/strict';
import {runCreativeTransition} from '../src/huella-transition.mjs';
import {generateScheduledFreeWeek} from '../src/huella-free-ai.mjs';
const phone='5492211234567',FRIDAY=new Date('2026-12-11T11:00:00Z');
const env={CERCA_PROVIDER:'whapi',CERCA_SEND_MODE:'test',CERCA_TEST_WA_IDS:phone,HUELLA_WEEKLY_V2_ENABLED:'true',HUELLA_SOLO_PILOT_ENABLED:'true',HUELLA_WHAPI_SCHEDULED_ALLOWED:'true',HUELLA_WHAPI_PILOT_START_DAY:'2026-11-30',HUELLA_WHAPI_PILOT_END_DAY:'2026-12-30',WHAPI_TOKEN:'x'.repeat(32),WHAPI_WEBHOOK_SECRET:'y'.repeat(40),WHAPI_CHANNEL_ID:'fake-channel',OPENAI_API_KEY:'fake'};
function profile(){
 const children=[{name:'Mayor',age:9,interests:['dibujar'],goal:'escuchar sus ideas'},{name:'Bebé',age:0,ageMonths:6,interests:['voces'],goal:'atender señales'}];
 return {status:'active',consentAt:'2026-11-20',adultRole:'papá',deliveryTime:'08:00',children,history:[],huellaWeekV2:{key:'2026-12-07',sentSlots:['conectar','story','comprender'],batch:{children:children.map(c=>({name:c.name,missions:['conectar','comprender','sembrar'].map(kind=>({kind,title:'Anterior '+kind}))})),weekly:{title:'Anterior familia'}}}};
}
function fakeDb(){
 let state=profile(),revision=1;const events=new Set();
 return {async family(p){assert.equal(p,phone);return {state:structuredClone(state),revision};},
  async commit(p,rev,event,next,jobs){assert.equal(p,phone);assert.equal(jobs.length,0);if(events.has(event))return {status:'duplicate'};if(rev!==revision)return {status:'conflict'};state=structuredClone(next);revision++;events.add(event);return {status:'applied'};},
  read:()=>structuredClone(state),change:f=>{f(state);revision++;}};
}
test('Friday transition generates only Saturday missions once, preserves sent slots, history, family and zero outbound jobs',async()=>{
 const db=fakeDb(),before=db.read();let calls=0;
 const generate=(s,w,opts)=>generateScheduledFreeWeek(s,w,{...opts,fetcher:async(url,request)=>{
 calls++;const q=JSON.parse(request.body),slots=JSON.parse(q.input).requestedExperiences;
 assert.deepEqual(slots,[{index:0,kind:'SEMBRAR'},{index:1,kind:'SEMBRAR'}]);
 const experiences=slots.map(x=>({...x,body:'*Un juego nuevo*\n\nCompartan un momento tranquilo.'}));
 return new Response(JSON.stringify({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({experiences})}]}]}));
 }});
 const config={env,db,generate,clock:()=>FRIDAY};
 assert.equal(await runCreativeTransition(await db.family(phone),phone,FRIDAY,config),true);
 assert.equal(await runCreativeTransition(await db.family(phone),phone,FRIDAY,config),false);
 assert.equal(calls,1);const after=db.read();assert.equal(after.huellaCreativeTransitionV1.status,'ready');
 assert.deepEqual(after.huellaWeekV2.sentSlots,before.huellaWeekV2.sentSlots);
 assert.deepEqual(after.huellaWeekV2.batch.weekly,before.huellaWeekV2.batch.weekly);
 assert.deepEqual(after.history,before.history);
 for(const [i,c] of after.huellaWeekV2.batch.children.entries()){
 assert.deepEqual(c.missions.slice(0,2),before.huellaWeekV2.batch.children[i].missions.slice(0,2));assert.ok(c.missions[2].freeBody);
 }
});
test('failed transition leaves existing safe week intact and cannot repeat paid attempt',async()=>{
 const db=fakeDb(),before=db.read();let calls=0;const config={env,db,clock:()=>FRIDAY,generate:async()=>{calls++;throw Error('huella_ai_timeout');}};
 await runCreativeTransition(await db.family(phone),phone,FRIDAY,config);
 await runCreativeTransition(await db.family(phone),phone,FRIDAY,config);
 assert.equal(calls,1);assert.equal(db.read().huellaCreativeTransitionV1.status,'fallback');assert.deepEqual(db.read().huellaWeekV2,before.huellaWeekV2);
});
test('transition does not run before Friday, after Saturday, for another family, or after delivery',async()=>{
 const db=fakeDb(),row=await db.family(phone);let calls=0;
 const config={env,db,clock:()=>FRIDAY,generate:async()=>{calls++;}};
 for(const date of ['2026-12-10T11:00:00Z','2026-12-11T10:59:00Z','2026-12-13T11:00:00Z'])assert.equal(await runCreativeTransition(row,phone,new Date(date),config),false);
 assert.equal(await runCreativeTransition(row,phone+'1',FRIDAY,config),false);
 row.state.huellaWeekV2.sentSlots.push('sembrar');assert.equal(await runCreativeTransition(row,phone,FRIDAY,config),false);
 assert.equal(calls,0);
});
test('partial transition replaces only original reviewed slot and retains sibling',async()=>{
 const db=fakeDb(),before=db.read();
 await runCreativeTransition(await db.family(phone),phone,FRIDAY,{env,db,clock:()=>FRIDAY,generate:async()=>({children:[{name:'Mayor',missions:[{kind:'sembrar',freeBody:'Inventen un cuento.'}]},{name:'Bebé',missions:[]}],diagnostics:[{index:1,kind:'SEMBRAR',reason:'missing_slot'}]})});
 const after=db.read();assert.equal(after.huellaCreativeTransitionV1.status,'partial');assert.deepEqual(after.huellaWeekV2.batch.children[1],before.huellaWeekV2.batch.children[1]);assert.equal(after.huellaWeekV2.batch.children[0].missions[2].freeBody,'Inventen un cuento.');
});
