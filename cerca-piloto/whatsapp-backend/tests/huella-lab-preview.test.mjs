import test from 'node:test';
import assert from 'node:assert/strict';
import {labIntent,labPermitted,handleLabInbound,pairedTransport} from '../src/huella-lab-preview.mjs';
import {generateReserveWeek} from '../src/huella-ai.mjs';
const PHONE='5492211234567',NOW=new Date('2026-12-10T15:00:00Z');
const ENV={CERCA_PROVIDER:'whapi',CERCA_SEND_MODE:'test',CERCA_TEST_WA_IDS:PHONE,HUELLA_WEEKLY_V2_ENABLED:'true',HUELLA_SOLO_PILOT_ENABLED:'true',HUELLA_WHAPI_SCHEDULED_ALLOWED:'true',HUELLA_WHAPI_PILOT_START_DAY:'2026-11-30',HUELLA_WHAPI_PILOT_END_DAY:'2026-12-30',WHAPI_TOKEN:'x'.repeat(32),WHAPI_WEBHOOK_SECRET:'y'.repeat(40),WHAPI_CHANNEL_ID:'fake-channel',OPENAI_API_KEY:'fake'};
const profile=()=>({status:'active',consentAt:'2026-11-20',adultRole:'papá',deliveryTime:'08:00',children:[{name:'Mayor',age:9,interests:['dibujar'],goal:'escuchar sus ideas'},{name:'Bebé',age:0,ageMonths:6,interests:['voces'],goal:'atender sus señales'}],monthlyGoal:'compartir momentos',history:[],feedbackLog:[],huellaWeekV2:{key:'2026-12-07',sentSlots:['conectar','comprender']},huellaPreparedWeekV3:{key:'2026-12-14'}});
function fakeDb(){
 let state=profile(),revision=1;const events=new Set(),jobs=[];
 return {jobs,read:()=>structuredClone(state),change:fn=>{fn(state);revision++;},
  async family(phone){return phone===PHONE?{revision,state:structuredClone(state)}:null;},
  async commit(phone,rev,event,next,out){assert.equal(phone,PHONE);if(events.has(event))return {status:'duplicate'};if(rev!==revision)return {status:'conflict'};events.add(event);state=structuredClone(next);revision++;jobs.push(...out);return {status:'applied'};}};
}
const msg=(id,text='PRUEBA HUELLA')=>({id,phone:PHONE,text,receivedAt:NOW.toISOString()});
const opts=db=>({db,env:ENV,now:NOW,clock:()=>NOW,generate:async(s,week)=>generateReserveWeek(s,week)});
test('private lab exact command, owner only, live pilot window and active test mode',()=>{
 assert.equal(labIntent('PRUEBA HUELLA'),true);assert.equal(labIntent('quiero prueba huella'),false);
 assert.equal(labPermitted(PHONE,ENV,NOW),true);
 for(const [p,e,n] of [[PHONE+'1',ENV,NOW],[PHONE,{...ENV,CERCA_SEND_MODE:'production'},NOW],[PHONE,{...ENV,CERCA_PROVIDER:'evolution'},NOW],[PHONE,{...ENV,CERCA_TEST_WA_IDS:PHONE+',123456789'},NOW],[PHONE,ENV,new Date('2027-01-01')]])assert.equal(labPermitted(p,e,n),false);
});
test('three blind pairs, no repeats from duplicate webhook, no scheduled or history changes',async()=>{
 const db=fakeDb(),before=db.read();let calls=0;
 const config={...opts(db),generate:async(s,w)=>{calls++;return generateReserveWeek(s,w);}};
 for(let i=0;i<3;i++){
  assert.equal(await handleLabInbound(msg('id'+i),config),'applied');
  await handleLabInbound(msg('id'+i),config);
 }
 await handleLabInbound(msg('fourth'),config);assert.equal(calls,3);
 const after=db.read(),lab=after.huellaEditorialLabV1;delete after.huellaEditorialLabV1;
 assert.deepEqual(after,before);assert.equal(lab.runs.length,3);
 assert.equal(new Set(lab.runs.map(r=>r.method)).size,3);
 const samples=db.jobs.filter(j=>j.payload.body.includes('PRUEBA PRIVADA'));
 assert.equal(samples.length,6);assert.ok(samples.every(j=>j.channel==='service'&&j.payload.body.length<=3900));
 assert.ok(samples.every(j=>!(j.payload.body.includes('· método '))));
 await handleLabInbound(msg('reveal','PRUEBA HUELLA RESULTADO'),config);
 assert.match(db.jobs.at(-1).payload.body,/Clave de la comparación/);
 assert.equal(calls,3);
});
test('repeated inbound while generation pending cannot reserve a second call',async()=>{
 const db=fakeDb();let work,calls=0;
 const config={...opts(db),defer:fn=>{work=fn;return 'applied';},generate:async(s,w)=>{calls++;return generateReserveWeek(s,w);}};
 await handleLabInbound(msg('one'),config);await handleLabInbound(msg('two'),config);
 assert.equal(db.read().huellaEditorialLabV1.runs.length,1);assert.equal(calls,0);
 await work();assert.equal(calls,1);
});
test('withdrawal cancels pending generation and no sample or call is sent',async()=>{
 const db=fakeDb();let work,calls=0;
 await handleLabInbound(msg('one'),{...opts(db),defer:fn=>{work=fn;return 'applied';},generate:async()=>{calls++;throw Error('unexpected');}});
 db.change(s=>{s.deleted=true;s.status='inactive';});
 assert.equal(await work(),'cancelled');assert.equal(calls,0);
 assert.equal(db.jobs.filter(j=>j.payload.body.includes('PRUEBA PRIVADA')).length,0);
});
test('failure does not retry and changed profile prevents another generation',async()=>{
 const db=fakeDb();let calls=0;
 const config={...opts(db),generate:async()=>{calls++;throw Error('huella_ai_timeout');}};
 await handleLabInbound(msg('one'),config);assert.equal(calls,1);
 assert.equal(db.read().huellaEditorialLabV1.runs[0].status,'failed');
 db.change(s=>{s.children[0].goal='otro objetivo';});
 await handleLabInbound(msg('two'),config);assert.equal(calls,1);
});
test('paired instructions keep one call and both stage references, A unchanged',async()=>{
 const s=profile(),original=JSON.stringify({instructions:'base',store:false,max_output_tokens:12000});let count=0;
 for(const method of ['A','B','C']){
  await pairedTransport(method,s,async(u,o)=>{count++;const q=JSON.parse(o.body);assert.equal(q.store,false);assert.equal(q.max_output_tokens,12000);if(method==='A')assert.equal(o.body,original);if(method==='C'){assert.match(q.instructions,/Un documental sobre vos/);assert.match(q.instructions,/Las noticias de mi mundo/);}return new Response('{}');})('mock',{body:original});
 }
 assert.equal(count,3);
});
