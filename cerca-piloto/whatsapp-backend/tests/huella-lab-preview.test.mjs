import test from 'node:test';
import assert from 'node:assert/strict';
import {labIntent,labPermitted,handleLabInbound,pairedTransport} from '../src/huella-lab-preview.mjs';
import {generateReserveWeek} from '../src/huella-ai.mjs';
import {FREE_PROMPT,freeContext,generateFreePair,WEEK_SLOTS} from '../src/huella-free-ai.mjs';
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

test('free creative prompt is independent, two text bodies without fixed steps or editorial substitutions',async()=>{
 const s=profile();s.adultName='Privado';s.children[0].goal='escuchar a Mayor sin apuro';s.children[1].interests=['voces','Privado','123456789'];
 const context=freeContext(s,'2026-12-07');assert.equal(context.children.length,2);
 assert.ok(!JSON.stringify(context).includes('Mayor'));assert.ok(!JSON.stringify(context).includes('Privado'));assert.ok(!JSON.stringify(context).includes('123456789'));
 const original=['Inventen un noticiero de historias increíbles. Cada uno puede aportar su propio titular. Escucharse les permite descubrir lo que disfrutan.','Cantá una canción suave con tu bebé en una postura cómoda y segura. Compartir ese momento abre oportunidades de comunicación; vos practicás disfrutar sin apurarte.'];
 let calls=0;
 const pair=await generateFreePair(s,'2026-12-07',{env:ENV,fetcher:async(url,opts)=>{
  calls++;const q=JSON.parse(opts.body);assert.equal(q.model,'gpt-6.2-sol');assert.equal(q.store,false);assert.ok(q.instructions.startsWith(FREE_PROMPT));
  assert.deepEqual(Object.keys(q.text.format.schema.properties.experiences.items.properties),['index','body']);
  assert.ok(!q.instructions.includes('cinco premisas'));assert.ok(!q.input.includes('Mayor'));
  return new Response(JSON.stringify({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({experiences:original.map((body,index)=>({index,body}))})}]}]}));
 }});
 assert.equal(calls,1);assert.deepEqual(pair.map(x=>x.body),original);
});
test('free creative preview withholds a dangerous infant proposal without replacing safe sibling',async()=>{
 const pair=await generateFreePair(profile(),'2026-12-07',{env:ENV,fetcher:async()=>new Response(JSON.stringify({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({experiences:[{index:0,body:'Inventen juntos una historia.'},{index:1,body:'Dale una bolsa de plástico para jugar.'}]})}]}]}))});
 assert.equal(pair.length,1);assert.equal(pair[0].index,0);
});
test('one free trial, its own record, no A/B/C mutation or scheduling effects',async()=>{
 const db=fakeDb();let calls=0;
 await handleLabInbound(msg('a'),opts(db));
 const before=db.read();
 const config={...opts(db),generateFree:async()=>{calls++;return [{index:0,body:'Experiencia creativa para el mayor.'},{index:1,body:'Una canción compartida con el bebé.'}];}};
 assert.equal(labIntent('PRUEBA LIBRE'),true);
 await handleLabInbound(msg('free','PRUEBA LIBRE'),config);
 await handleLabInbound(msg('free','PRUEBA LIBRE'),config);
 await handleLabInbound(msg('free2','PRUEBA LIBRE'),config);
 assert.equal(calls,1);
 const after=db.read();assert.equal(after.huellaFreeCreativeLabV1.runs[0].status,'ready');delete after.huellaFreeCreativeLabV1;
 assert.deepEqual(after,before);
 assert.equal(db.jobs.filter(j=>j.payload.body.includes('*HUELLA · PRUEBA LIBRE*')).length,2);
});
test('free trial cannot overlap an active comparison or run after withdrawal',async()=>{
 const db=fakeDb();let work,calls=0;
 await handleLabInbound(msg('a'),{...opts(db),defer:fn=>{work=fn;return 'applied';}});
 await handleLabInbound(msg('b','PRUEBA LIBRE'),{...opts(db),generateFree:async()=>{calls++;return [];}});
 assert.equal(calls,0);assert.equal(db.read().huellaFreeCreativeLabV1,undefined);
 db.change(s=>{s.deleted=true;s.status='inactive';});
 assert.equal(await work(),'cancelled');
});

test('complete free trial generates five correctly routed independent text bodies with one call',async()=>{
 const slots=[{index:0,kind:'CONECTAR'},{index:1,kind:'CONECTAR'},{index:0,kind:'SEMBRAR'},{index:1,kind:'SEMBRAR'},{index:-1,kind:'FAMILIAR'}];
 const experiences=slots.map(x=>({...x,body:'Una propuesta para compartir con alegría.'}));
 let calls=0;
 const pair=await generateFreePair(profile(),'2026-12-07',{complete:true,env:ENV,fetcher:async(url,opts)=>{
  calls++;const q=JSON.parse(opts.body);
  assert.ok(q.instructions.startsWith(FREE_PROMPT));
  assert.deepEqual(JSON.parse(q.input).requestedExperiences,slots);
  assert.equal(q.store,false);
  return new Response(JSON.stringify({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({experiences})}]}]}));
 }});
 assert.equal(calls,1);assert.deepEqual(pair.map(({index,kind,body})=>({index,kind,body})),experiences);
});
test('complete free trial rejects unsafe family activity and retains other safe experiences',async()=>{
 const experiences=[{index:0,kind:'CONECTAR',body:'Inventen un cuento juntos.'},{index:-1,kind:'FAMILIAR',body:'Dale una bolsa de plástico al bebé para jugar.'}];
 const result=await generateFreePair(profile(),'2026-12-07',{complete:true,env:ENV,fetcher:async()=>new Response(JSON.stringify({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({experiences})}]}]}))});
 assert.equal(result.length,1);assert.equal(result[0].kind,'CONECTAR');
});
test('complete free trial has one independent attempt, five WhatsApp messages and no scheduling changes',async()=>{
 const db=fakeDb();let calls=0;
 await handleLabInbound(msg('free0','PRUEBA LIBRE'),{...opts(db),generateFree:async()=>[{index:0,body:'Una experiencia juntos.'},{index:1,body:'Una experiencia con el bebé.'}]});
 const before=db.read();
 const config={...opts(db),generateFree:async(s,w,{complete})=>{assert.equal(complete,true);calls++;return [{index:0,kind:'CONECTAR'},{index:1,kind:'CONECTAR'},{index:0,kind:'SEMBRAR'},{index:1,kind:'SEMBRAR'},{index:-1,kind:'FAMILIAR'}].map(x=>({...x,body:'Una experiencia original para compartir.'}));}};
 assert.ok(labIntent('PRUEBA LIBRE COMPLETA'));
 await handleLabInbound(msg('full','PRUEBA LIBRE COMPLETA'),config);
 await handleLabInbound(msg('full2','PRUEBA LIBRE COMPLETA'),config);
 assert.equal(calls,1);
 const after=db.read();assert.equal(after.huellaFreeCompleteLabV1.runs[0].status,'ready');delete after.huellaFreeCompleteLabV1;assert.deepEqual(after,before);
 const messages=db.jobs.filter(j=>j.payload.body.includes('*HUELLA · PRUEBA LIBRE COMPLETA*'));assert.equal(messages.length,5);
 assert.equal(messages.filter(j=>j.payload.body.includes('Familia · FAMILIAR')).length,1);
});

test('week memory uses prior delivered ideas by child and redacts known names',()=>{
 const s=profile();s.adultName='Privado';
 s.history=[{children:[{name:'Mayor',missions:[{kind:'conectar',title:'Una aventura',intro:'Un juego de Privado',steps:['Inventen un cuento.']}]}]}];
 const previous=[
 {body:'🧪 *HUELLA · PRUEBA LIBRE*\n\n🌱 HUELLA · Mayor · COMPRENDER\n\nEl restaurante de Mayor. Un menú imaginario.'},
 {body:'🧪 *HUELLA · PRUEBA LIBRE COMPLETA*\n\n🌱 HUELLA · Bebé · CONECTAR\n\nLa cosquilla perdida.'},
 {body:'🧪 *HUELLA · PRUEBA LIBRE COMPLETA*\n\n🌱 HUELLA · Familia · FAMILIAR\n\nEl museo de bailes.'},
 {body:'🧪 *HUELLA · PRUEBA LIBRE*\n\n🌱 HUELLA · Otra persona · CONECTAR\n\nNo incluir este dato.'}];
 const c=freeContext(s,'2026-12-07',{memory:true,previous});
 assert.equal(c.previousExperiences.length,4);
 assert.ok(c.previousExperiences.some(e=>e.index===0&&e.idea.includes('restaurante')));
 assert.ok(c.previousExperiences.some(e=>e.index===1&&e.idea.includes('cosquilla')));
 assert.ok(c.previousExperiences.some(e=>e.index===-1&&e.idea.includes('museo')));
 assert.ok(!JSON.stringify(c).includes('Privado'));assert.ok(!JSON.stringify(c).includes('Mayor'));assert.ok(!JSON.stringify(c).includes('No incluir'));
});
test('week free generation keeps same prompt and reports missing, duplicate, empty and unsafe slots',async()=>{
 const diagnostics=[];
 const experiences=[
 {index:0,kind:'CONECTAR',body:'Inventen un cuento.'},
 {index:1,kind:'CONECTAR',body:'Dale una bolsa de plástico al bebé para jugar.'},
 {index:0,kind:'COMPRENDER',body:''},
 {index:1,kind:'COMPRENDER',body:'Cantá una melodía suave.'},
 {index:1,kind:'COMPRENDER',body:'Compartí una canción.'},
 {index:1,kind:'SEMBRAR',body:'Jugá con un juguete adecuado a su edad.'},
 {index:-1,kind:'FAMILIAR',body:'Inventen juntos una historia.'}
 ];
 let calls=0;
 const pair=await generateFreePair(profile(),'2026-12-07',{fullWeek:true,env:ENV,onDiagnostic:d=>diagnostics.push(d),fetcher:async(url,opts)=>{
 calls++;const q=JSON.parse(opts.body);assert.ok(q.instructions.startsWith(FREE_PROMPT));
 assert.deepEqual(JSON.parse(q.input).requestedExperiences,WEEK_SLOTS);
 assert.ok(Array.isArray(JSON.parse(q.input).previousExperiences));
 assert.equal(q.store,false);
 return new Response(JSON.stringify({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({experiences})}]}]}));
 }});
 assert.equal(calls,1);assert.equal(pair.length,3);
 assert.deepEqual(diagnostics.map(d=>d.reason).sort(),['duplicate_slot','empty_body','missing_slot','safety_guard']);
 assert.equal(pair[0].body,'Inventen un cuento.');
});
test('week trial recovers missing slot only, labels source, preserves originals and schedule',async()=>{
 const db=fakeDb(),before=db.read();let calls=0,reads=0;
 db.labExperienceHistory=async(phone)=>{assert.equal(phone,PHONE);reads++;return [{body:'🧪 *HUELLA · PRUEBA LIBRE*\n\n🌱 HUELLA · Mayor · COMPRENDER\n\nRestaurante imaginario.'}];};
 const config={...opts(db),generateFree:async(s,w,{fullWeek,previous,onDiagnostic})=>{
 assert.equal(fullWeek,true);assert.equal(previous.length,1);calls++;
 onDiagnostic({index:0,kind:'SEMBRAR',reason:'missing_slot'});
 return WEEK_SLOTS.filter(x=>!(x.index===0&&x.kind==='SEMBRAR')).map(x=>({...x,body:'Original '+x.kind+' '+x.index,source:'ai_free_reviewed'}));
 }};
 assert.ok(labIntent('PRUEBA SEMANA LIBRE'));
 await handleLabInbound(msg('week','PRUEBA SEMANA LIBRE'),config);
 await handleLabInbound(msg('week2','PRUEBA SEMANA LIBRE'),config);
 assert.equal(calls,1);assert.equal(reads,1);
 const after=db.read(),run=after.huellaFreeWeekLabV1.runs[0];assert.equal(run.status,'ready');assert.equal(run.slots.length,7);
 assert.equal(run.diagnostics[0].reason,'missing_slot');assert.equal(run.sources.filter(x=>x==='curated_safe_alternative').length,1);
 delete after.huellaFreeWeekLabV1;assert.deepEqual(after,before);
 const samples=db.jobs.filter(j=>j.payload.body.includes('*HUELLA · PRUEBA SEMANA LIBRE*'));
 assert.equal(samples.length,7);assert.equal(samples.filter(j=>j.payload.body.includes('Alternativa editorial segura')).length,1);
 assert.equal(samples.filter(j=>j.payload.body.includes('Original ')).length,6);
});
test('week trial does not call model when delivered memory is unavailable',async()=>{
 const db=fakeDb();let calls=0;
 await handleLabInbound(msg('week','PRUEBA SEMANA LIBRE'),{...opts(db),generateFree:async()=>{calls++;return [];}});
 assert.equal(calls,0);assert.equal(db.read().huellaFreeWeekLabV1.runs[0].error,'lab_memory_unavailable');
});

test('growth preview uses a distinct private single attempt and remembers prior experiments',async()=>{
 const db=fakeDb(),before=db.read();let calls=0;
 db.labExperienceHistory=async(phone)=>{assert.equal(phone,PHONE);return [{body:'🧪 *HUELLA · PRUEBA LIBRE*\n\n🌱 HUELLA · Mayor · COMPRENDER\n\nUn restaurante de animales.'}];};
 const config={...opts(db),generateFree:async(s,w,{growthTest,previous})=>{
 assert.equal(growthTest,true);assert.equal(previous.length,1);calls++;
 return [0,1].map(index=>({index,body:'Una experiencia.\n\n❤️ *Qué estamos favoreciendo en su desarrollo*\nUna ocasión para explorar.\n\n🌱 *¿En qué estás creciendo como papá?*\nPracticás escuchar con calma.',source:'ai_free_reviewed'}));
 }};
 assert.ok(labIntent('PRUEBA CRECIMIENTO'));
 await handleLabInbound(msg('growth','PRUEBA CRECIMIENTO'),config);
 await handleLabInbound(msg('growth2','PRUEBA CRECIMIENTO'),config);
 assert.equal(calls,1);
 const after=db.read();assert.equal(after.huellaGrowthLabV1.runs[0].status,'ready');delete after.huellaGrowthLabV1;assert.deepEqual(after,before);
 assert.equal(db.jobs.filter(j=>j.payload.body.includes('*HUELLA · PRUEBA CRECIMIENTO*')).length,2);
});
