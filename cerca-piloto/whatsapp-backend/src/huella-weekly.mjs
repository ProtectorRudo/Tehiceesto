import {archiveEditorial,rememberEditorial} from './huella-novelty.mjs';
import {localClock,tokenKey,isAllowedRecipient} from './scheduler.mjs';
import {multiFamilyCapacity} from './huella-enrollment.mjs';
import {familyCycleForDay,FAMILY_CYCLE_SLOTS,daysBetween,addCalendarDays} from './huella-calendar.mjs';
import {generatePremiumWeek,generateReserveWeek,generationFailureCode,safeAdultGrowth,freeExperienceSafe} from './huella-ai.mjs';
import {growthHeading,growthSkill,needsInfantEditorialUpgrade} from './huella-growth.mjs';
import {verifiedStoryFor,formatVerifiedStory} from './huella-sources.mjs';

const KIND_NAMES={conectar:'CONECTAR',comprender:'COMPRENDER',sembrar:'SEMBRAR'};
const dateAtUTC=day=>new Date(day+'T12:00:00Z');
export function mondayOf(day){
 const d=dateAtUTC(day);if(!Number.isFinite(d.getTime()))throw Error('invalid_week_date');
 d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
 return d.toISOString().slice(0,10);
}
const spanDays=(a,b)=>Math.floor((dateAtUTC(a)-dateAtUTC(b))/86400000);
const expiry=day=>new Date(day+'T23:59:59-03:00').toISOString();
const shorten=(s,n)=>String(s||'').trim().slice(0,n);
function compact(body,enforceLimit=true){
 const trimmed=body.trim();
 // Never truncate text. The weekly slots can split long missions at paragraph
 // boundaries; story and reflection still have their own transport limits.
 if(enforceLimit&&trimmed.length>3400)throw Error('huella_content_too_long');
 return trimmed;
}
/** Split long messages into complete paragraphs; no silent truncation.
 * Provider/template-specific limits must be checked separately before production.
 */
export function splitLongMission(body,max=3400){
 const pieces=[],paragraphs=String(body||'').trim().split(/\n\n+/);
 let group='';
 for(const paragraph of paragraphs){
  if(paragraph.length>max)throw Error('huella_paragraph_too_long');
  const candidate=group?group+'\n\n'+paragraph:paragraph;
  if(candidate.length>max){pieces.push(group);group=paragraph;}
  else group=candidate;
 }
 if(group)pieces.push(group);
 return pieces;
}
const steps=m=>m.steps.map((s,i)=>String(i+1)+'. '+s).join('\n');
export function missionText(name,m){
 return compact(['🌱 HUELLA · '+name+' · '+KIND_NAMES[m.kind],
  '*'+m.title+'*',
  '*De qué se trata:* '+(m.intro||'La misión se explica en los siguientes pasos.'),
  ...(m.setup?['*Preparación:* '+m.setup]:[]),
  ...(m.opening?['*Qué decir para empezar:* '+m.opening]:[]),
  '*Cómo hacerlo:*\n'+steps(m),
  ...(m.example?['*Ejemplo de cómo jugar:* '+m.example]:[]),
  '*Qué buscamos con esta experiencia:* '+m.why,
  '*Qué observar, sin exigir resultados:* '+m.observe,
  ...(m.ifNo?['*Si hoy no tiene ganas:* '+m.ifNo]:[]),
  ...(m.kind==='sembrar'&&m.skill?['*Habilidad que se practica:* '+m.skill]:[]),
  'Duración sugerida: 5–15 minutos. Si no quiere participar, respetá su decisión.'].join('\n\n'),false);
}
export function familyText(m){
 return compact(['🏡 HUELLA · Momento familiar','*'+m.title+'*',
  '*De qué se trata:* '+(m.intro||'Una propuesta para compartir en familia.'),
  ...(m.setup?['*Preparación:* '+m.setup]:[]),
  ...(m.opening?['*Qué decir para empezar:* '+m.opening]:[]),
  '*Cómo hacerlo:*\n'+steps(m),
  ...(m.example?['*Ejemplo de cómo hacerlo:* '+m.example]:[]),
  '*Qué buscamos con esta experiencia:* '+m.why,
  '*Qué observar, sin exigir resultados:* '+m.observe,
  ...(m.ifNo?['*Si no se da hoy:* '+m.ifNo]:[]),...(m.kind==='sembrar'&&m.skill?['*Habilidad:* '+m.skill]:[]),
  'Pueden adaptarla a las edades de todos. Nadie tiene obligación de participar.'].join('\n\n'),false);
}
/** Compact proactive WhatsApp experience. Preserve all actionable fields,
 * especially preparation, steps, example and the alternative if needed.
 * Observation remains in the stored mission; it is not a separate assignment. */
export function experienceText(name,m,{family=false,child=null,adultRole=''}={}){
 const header=family?'🏡 HUELLA · Momento familiar':'🌱 HUELLA · '+name+' · '+KIND_NAMES[m.kind];
 if(typeof m.freeBody==='string')return compact(header+'\n\n'+m.freeBody,false);
 return compact([header,'*'+m.title+'*',m.intro,m.setup,m.opening,
  steps(m),m.example,'❤️ *El propósito: '+(family?'qué estamos construyendo en familia':'qué estamos construyendo en '+name)+'*\n'+m.why,
  ...(m.kind==='sembrar'&&m.skill?['*Habilidad:* '+m.skill]:[]),
  m.ifNo,family?'⏱ 20 minutos':Number(child?.age)<2&&Number.isInteger(child?.ageMonths)&&child.ageMonths<12?'⏱ Hasta 5 minutos, mientras esté a gusto.':'⏱ 5–15 minutos',
  '🌱 *'+growthHeading(adultRole)+'*\n'+safeAdultGrowth(m,child,{family})].filter(Boolean).join('\n\n'),false);
}
export function questionText(state,weekKey){
 const count=(state.children||[]).length;
 const nth=Math.abs(Math.floor(Date.parse(weekKey+'T12:00:00Z')/604800000))%Math.max(1,count);
 const child=state.children[nth];
 if(!child)throw Error('huella_missing_child');
 const q=child.age<=2
  ?'Esta semana, ¿qué señal nueva o preferencia observaste en '+child.name+'? Si no hubo novedades, también sirve contarlo.'
  :'Esta semana, ¿en qué momento sentiste que escuchaste mejor a '+child.name+' y qué descubriste sobre sus gustos o su forma de pensar?';
 return '🌱 HUELLA · Una pregunta importante\n\n'+q+'\n\nPodés contestar en una frase o escribir OMITIR. Después vas a poder elegir qué objetivo te gustaría trabajar la próxima semana con cada hijo.';
}
export function progressSummary(state,weekKey){
 const monday=weekKey;
 const feedback=(state.feedbackLog||[]).filter(f=>typeof f.day==='string'&&f.day>=monday&&spanDays(f.day,monday)<=6);
 const completed=feedback.filter(f=>f.answer==='hecha'),skipped=feedback.filter(f=>f.answer==='no pude');
 const children=(state.children||[]);
 const items=[];
 if(completed.length){
  const names=[...new Set(completed.map(f=>children[f.childIndex]?.name).filter(Boolean))];
  items.push('Registraste '+completed.length+' experiencia(s) realizada(s)'+(names.length?' con '+names.join(' y '):'')+'.');
  const practiced=[...new Set(completed.map(f=>children[f.childIndex]?growthSkill(f.kind,children[f.childIndex]):null).filter(Boolean))];
  if(practiced.length)items.push('🌱 *'+growthHeading(state.adultRole)+'*\nLas experiencias que marcaste como realizadas te ofrecieron oportunidades de practicar '+practiced.join('; ')+'. Son acciones de crianza valiosas, no una medición de cambios ni una nota de desempeño.');
 }
 if(skipped.length)items.push('También marcaste '+skipped.length+' que no pudiste realizar. HUELLA no penaliza los días difíciles.');
 if(!feedback.length)items.push('Esta semana todavía no tenemos experiencias registradas. No voy a inventar avances: lo importante es conocer cómo te fue de verdad.');
 if(feedback.length&&!completed.length&&!skipped.length)items.push('Registraste experiencias de la semana, aunque aún no tenemos datos para afirmar un cambio.');
 return compact('🌿 HUELLA · Balance de la semana\n\n'+items.join('\n\n')+
  '\n\nEl progreso no se mide por cumplir todas las actividades. Si hubo un momento de escucha o presencia que valió la pena, podés compartirlo en la pregunta de hoy.');
}
const tagged=(label,body,template,phone,day,slot,index)=>{
 if(!template)throw Error('huella_template_missing');
 return {key:tokenKey('huella:v2:'+phone+':'+day+':'+slot+':'+index),
  channel:'marketing',payload:{kind:'template',name:template,params:[label,body]},expires_at:expiry(day)};
};
export function weeklyEnabled(env=process.env){
 const recipients=String(env.CERCA_TEST_WA_IDS||'').split(',').map(x=>x.trim()).filter(Boolean);
 const evolution=env.CERCA_PROVIDER==='evolution'&&env.CERCA_EVOLUTION_SCHEDULED_ALLOWED==='true'&&
  !!env.EVOLUTION_TEMPLATE_DAILY&&!!env.EVOLUTION_TEMPLATE_WEEKLY;
 const start=String(env.HUELLA_WHAPI_PILOT_START_DAY||'');
 const end=String(env.HUELLA_WHAPI_PILOT_END_DAY||'');
 const datePattern=/^\d{4}-\d{2}-\d{2}$/;
 const whapi=env.CERCA_PROVIDER==='whapi'&&env.HUELLA_WHAPI_SCHEDULED_ALLOWED==='true'&&
  String(env.WHAPI_TOKEN||'').length>=20&&String(env.WHAPI_WEBHOOK_SECRET||'').length>=32&&
  /^[A-Za-z0-9_-]{3,80}$/.test(String(env.WHAPI_CHANNEL_ID||''))&&
  datePattern.test(start)&&datePattern.test(end)&&start<=end&&
  (dateAtUTC(end)-dateAtUTC(start))<=31*86400000;
 return env.HUELLA_WEEKLY_V2_ENABLED==='true'&&env.HUELLA_SOLO_PILOT_ENABLED==='true'&&
  env.CERCA_SEND_MODE==='test'&&recipients.length===1&&/^[1-9]\d{7,14}$/.test(recipients[0])&&
  (evolution||whapi)&&!!env.OPENAI_API_KEY;
}
// Two paid attempts at most per family/week in normal operation; the second
// can be made after a transient failure, never on every scheduler tick.
const MAX_ATTEMPTS=2;
const stamp=state=>tokenKey(JSON.stringify([state.adultRole,state.children,state.monthlyGoal,state.weeklyGoals,state.weeklyReflections,state.feedbackLog]));
const validBatch=batch=>batch&&Array.isArray(batch.children)&&(batch.weekly||batch.children.some(c=>c.missions?.length));
const authorized=(state,phone,clock,env,approvedInvited)=>weeklyEnabled(env)&&state.status==='active'&&state.consentAt&&!state.deleted&&
 (env.CERCA_PROVIDER!=='whapi'||(clock.day>=env.HUELLA_WHAPI_PILOT_START_DAY&&clock.day<=env.HUELLA_WHAPI_PILOT_END_DAY))&&
 (isAllowedRecipient(phone,env)||(approvedInvited===true&&multiFamilyCapacity(env)>0));
const retryable=code=>['huella_ai_timeout','huella_ai_transport','huella_ai_incomplete','huella_ai_bad_json','huella_ai_empty','huella_invalid_batch','huella_generation_unexpected'].includes(code)||/^huella_ai_http_(408|429|5[0-9]{2})$/.test(code);
function noteError(state,key,phase,error,started){
 const code=generationFailureCode(error);
 const diagnostic={key,phase,code,elapsedMs:Date.now()-started,at:new Date().toISOString()};
 state.huellaLastGenerationErrorV3=diagnostic;
 console.warn('huella_generation_failure',JSON.stringify(diagnostic));
 return code;
}
async function attemptWeek(state,key,generate,env,phase,meta,now){
 meta.attempts=(meta.attempts||0)+1;meta.lastAttemptAt=now.toISOString();
 const started=Date.now();
 try{
  const batch=await generate(state,key,{env});
  if(!validBatch(batch))throw Error('huella_invalid_batch');
  meta.error=null;return batch;
 }catch(error){meta.error=noteError(state,key,phase,error,started);return null;}
}
// Preparation is a separate state transaction: never enqueues a WhatsApp job.
// Sunday after reflection, retry at least 30 minutes apart, with no paid loop.
export async function prepareUpcomingWeek(state,phone,now,{env=process.env,generate=generatePremiumWeek,approvedInvited=false}={}){
 const clock=localClock(now,state.timezone||'America/Argentina/Buenos_Aires');
 if(!authorized(state,phone,clock,env,approvedInvited)||clock.weekday!=='Sun'||clock.time<'20:00'||clock.time>'23:30')return null;
 const key=addCalendarDays(clock.day,1);
 if(!familyCycleForDay(state.huellaRegisteredDay,key)|| (env.CERCA_PROVIDER==='whapi'&&key>env.HUELLA_WHAPI_PILOT_END_DAY))return null;
 if(state.huellaWeekV2?.key===key)return null;
 const old=state.huellaPreparedWeekV3;
 const signature=stamp(state);
 if(old?.key===key){
  if(old.batch&&old.signature===signature)return null;
  if((old.attempts||0)>=MAX_ATTEMPTS|| (old.error&&!retryable(old.error)))return null;
  if(now.getTime()-Date.parse(old.lastAttemptAt)<30*60000)return null;
 }
 const updated=structuredClone(state);archiveEditorial(updated);
 const meta={key,signature,attempts:old?.key===key?(old.attempts||0):0,lastAttemptAt:null,error:null};
 const batch=await attemptWeek(updated,key,generate,env,'preparation',meta,now);
 updated.huellaPreparedWeekV3={...meta,batch};
 return {updated,jobs:[],weekKey:key,day:clock.day,slot:'preparation',
  eventId:tokenKey('huella:prepare:'+phone+':'+key+':'+meta.attempts),generationBlocked:!batch,prepared:!!batch};
}
function retainSentSlots(previous,next,sentSlots){
 if(sentSlots.includes('family'))next.weekly=previous.weekly;
 for(let i=0;i<next.children.length;i++){
  for(let j=0;j<next.children[i].missions.length;j++){
   const m=next.children[i].missions[j];
   if(sentSlots.includes(m.kind)){
    const old=previous.children[i]?.missions?.find(x=>x.kind===m.kind);
    if(old)next.children[i].missions[j]=old;
   }
  }
 }
 return next;
}
export async function prepareWeeklyDispatch(state,phone,now,{env=process.env,generate=generatePremiumWeek,storyFor=verifiedStoryFor,approvedInvited=false}={}){
 if(!weeklyEnabled(env))return null;
 const clock=localClock(now,state.timezone||'America/Argentina/Buenos_Aires');
 // Do not schedule before the trial starts or after it expires, even if cron runs.
 if(env.CERCA_PROVIDER==='whapi'&&
   (clock.day<env.HUELLA_WHAPI_PILOT_START_DAY||clock.day>env.HUELLA_WHAPI_PILOT_END_DAY))return null;
 const cycle=familyCycleForDay(state.huellaRegisteredDay,clock.day);
 if(!cycle||!cycle.slot||state.status!=='active'||!state.consentAt||state.deleted)return null;
 const slot=cycle.slot;
 // Only the originally allowlisted operator or a previously DB-approved
 // invitation validated by the server. The AI never authenticates adults.
 if(!isAllowedRecipient(phone,env)&&!(approvedInvited===true&&multiFamilyCapacity(env)>0))return null;
 const desired=String(state.deliveryTime||'18:00');
 // Same-day recovery for a delayed cron or temporary provider outage:
 // do not deliver BEFORE the chosen time, never replay previous-day slots,
 // and do not surprise the family late at night after a long outage.
 const hhmm=/^([01]\d|2[0-3]):([0-5]\d)$/;
 const current=clock.time.match(hhmm),target=desired.match(hhmm);
 if(!current||!target)return null;
 const minutes=Number(current[1])*60+Number(current[2]);
 const scheduled=Number(target[1])*60+Number(target[2]);
 if(minutes<scheduled||minutes>scheduled+240)return null;
 // A parent's service must not silently stop 30 days after the first mission.
 // Authorization, consent and the explicit provider window already bound delivery.
 const key=cycle.key;
 const stateCopy=structuredClone(state);
 archiveEditorial(stateCopy);
 if(!stateCopy.huellaWeekV2||stateCopy.huellaWeekV2.key!==key){
  const prep=stateCopy.huellaPreparedWeekV3;
  const same=prep?.key===key;
  const legacyFailure=stateCopy.huellaLastGenerationFailureDay===clock.day;
  const meta={key,attempts:same?(prep.attempts||0):(legacyFailure?1:0),error:same?prep.error:(legacyFailure?'huella_generation_unexpected':null),lastAttemptAt:same?prep.lastAttemptAt:null};
  let batch=same&&prep.signature===stamp(stateCopy)?prep.batch:null;
  if(!batch&&!legacyFailure&&meta.attempts<MAX_ATTEMPTS&&(!meta.error||retryable(meta.error))){
   batch=await attemptWeek(stateCopy,key,generate,env,'delivery_generation',meta,now);
  }
  let recovered=false;
  if(!batch){
   try{batch=generateReserveWeek(stateCopy,key);recovered=true;}
   catch(error){
    noteError(stateCopy,key,'reserve',error,Date.now());
    // Invalid age or unsafe reserve is a real safety blocker, not an editorial one.
    if(legacyFailure)return null;
    stateCopy.huellaLastGenerationFailureDay=clock.day;
    return {updated:stateCopy,jobs:[],slot,day:clock.day,weekKey:key,
     eventId:tokenKey('huella:ai-failed:'+phone+':'+clock.day),generationBlocked:true};
   }
  }
  stateCopy.huellaWeekV2={key,batch,sentSlots:[],generation:{...meta,recovered,recoveredDay:recovered?clock.day:null}};
  if(same)delete stateCopy.huellaPreparedWeekV3;
 }else{
  const current=stateCopy.huellaWeekV2,meta=current.generation;
  // A recovered Monday must not condemn the entire week to reserve content.
  // Try once on a later mission day; never replace already queued experiences.
  if(meta?.recovered&&meta.recoveredDay<clock.day&&meta.attempts<MAX_ATTEMPTS&&
    retryable(meta.error)&&['conectar','comprender','sembrar'].includes(slot)&&!current.sentSlots.includes(slot)){
   const improved=await attemptWeek(stateCopy,key,generate,env,'recovery_upgrade',meta,now);
   if(improved){current.batch=retainSentSlots(current.batch,improved,current.sentSlots);meta.recovered=false;}
  }
 }
 if(stateCopy.huellaWeekV2.sentSlots.includes(slot))return null;
 const batch=stateCopy.huellaWeekV2.batch;
 const jobs=[];
 const pilotWhapi=env.CERCA_PROVIDER==='whapi';
 const daily=pilotWhapi?'HUELLA_WHAPI_PILOT':env.EVOLUTION_TEMPLATE_DAILY;
 const weekly=pilotWhapi?'HUELLA_WHAPI_PILOT':env.EVOLUTION_TEMPLATE_WEEKLY;
 if(slot==='family'&&batch.weekly){
  let mission=batch.weekly;
  if(typeof mission.freeBody==='string'&&!stateCopy.children.every(c=>freeExperienceSafe(c,mission.freeBody))){
   try{mission=generateReserveWeek(stateCopy,key).weekly;batch.weekly=mission;}catch{mission=null;}
  }
  const messages=mission?splitLongMission(experienceText('Familia',mission,{family:true,adultRole:stateCopy.adultRole})):[];
  messages.forEach((body,part)=>jobs.push(tagged('Familia',body,weekly,phone,clock.day,slot,part)));
  if(messages.length){rememberEditorial(stateCopy,null,batch.weekly,clock.day);
   if(batch.engine==='free-memory-v1')stateCopy.history=[...(stateCopy.history||[]),{day:clock.day,children:[],weekly:batch.weekly}].slice(-30);
  }
 }
 if(['conectar','comprender','sembrar'].includes(slot)){
  for(let index=0;index<batch.children.length;index++){
   const child=batch.children[index];
   if(child.name!==stateCopy.children[index]?.name)throw Error('huella_family_mismatch');
   let mission=child.missions.find(m=>m.kind===slot);
   // A safety-quarantined mission is absent by design. Preserve the sibling's
   // safe mission, never recreate or silently deliver the quarantined text.
   if(!mission)continue;
   // Older cached weeks must not require another paid generation. Only upgrade
   // a known weak infant mechanic in the slot that is actually due; preserve
   // already queued slots, other siblings and all valid original activities.
   const childProfile=stateCopy.children[index];
   if(typeof mission.freeBody==='string'&&!freeExperienceSafe(childProfile,mission.freeBody)){
    try{mission=generateReserveWeek(stateCopy,key).children[index]?.missions.find(m=>m.kind===slot);if(mission)child.missions[child.missions.findIndex(m=>m.kind===slot)]=mission;}catch{mission=null;}
    if(!mission)continue;
   }
   if(typeof mission.freeBody!=='string'&&needsInfantEditorialUpgrade(childProfile,mission)){
    try{
     const candidate=generateReserveWeek(stateCopy,key).children[index]?.missions.find(m=>m.kind===slot);
     if(candidate&&!needsInfantEditorialUpgrade(childProfile,candidate)){
      child.missions[child.missions.indexOf(mission)]=candidate;
      mission=candidate;
     }
    }catch{/* Preserve the original reviewed safe mission; never block for style. */}
   }
   const messages=splitLongMission(experienceText(child.name,mission,{child:childProfile,adultRole:stateCopy.adultRole}));
   if(messages.length)rememberEditorial(stateCopy,index,mission,clock.day);
   messages.forEach((body,part)=>jobs.push(tagged(child.name,body,daily,phone,clock.day,slot,
     messages.length===1?index:index+'-'+part)));
  }
  if(jobs.length){
   const historyEntry={day:clock.day,children:batch.children.map((c,i)=>({name:c.name,missions:c.missions.filter(m=>m.kind===slot&&(typeof m.freeBody!=='string'||freeExperienceSafe(stateCopy.children[i],m.freeBody)))})),weekly:null};
   stateCopy.history=[...(stateCopy.history||[]),historyEntry].slice(-30);
  }
 }
 if(slot==='story'){
  const story=storyFor(stateCopy,key);
  // Verified story is shorter than template field limits; use one source-checked case per week.
  jobs.push(tagged('Historia real',compact(formatVerifiedStory(story)),daily,phone,clock.day,slot,0));
 }
 if(slot==='reflection'){
  const report=progressSummary(stateCopy,key),question=questionText(stateCopy,key);
  jobs.push(tagged('Balance semanal',compact(report+'\n\n'+question),daily,phone,clock.day,slot,0));
  if(['idle','weekly_goal_choice','weekly_goal_custom'].includes(stateCopy.flow)){
   stateCopy.flow='weekly_reflection';
   stateCopy.weeklyGoalSelection=null;
  }
 }
 if(!jobs.length){
  // Avoid repeated attempts on future cron ticks for a fully quarantined slot.
  // Preserve the batch and let other days' valid missions proceed.
  stateCopy.huellaWeekV2.sentSlots.push(slot);
  return {updated:stateCopy,jobs:[],slot,day:clock.day,weekKey:key,
   eventId:tokenKey('huella:quarantined-slot:'+phone+':'+clock.day+':'+slot),
   generationBlocked:true};
 }
 stateCopy.huellaWeekV2.sentSlots.push(slot);
 if(!stateCopy.huellaPilotStartDay)stateCopy.huellaPilotStartDay=clock.day;
 return {updated:stateCopy,jobs,slot,day:clock.day,weekKey:key,
  eventId:tokenKey('huella:weekly:'+phone+':'+clock.day+':'+slot)};
}
export const WEEKLY_SLOTS=FAMILY_CYCLE_SLOTS;