/** Operator-only blind comparison; independent from regular dispatch.
 * One explicitly requested call per message, maximum 3 per lab revision.
 * No calendar changes, no live history changes, no automatic paid retry.
 */
import {randomInt} from 'node:crypto';
import {tokenKey,localClock,isSessionMessagingReady} from './scheduler.mjs';
import {weeklyEnabled,mondayOf,experienceText} from './huella-weekly.mjs';
import {generatePremiumWeek,generateReserveWeek,validInfantMonths,generationFailureCode} from './huella-ai.mjs';
import {editorialInstruction} from '../lab/compare.mjs';
import {generateFreePair,WEEK_SLOTS} from './huella-free-ai.mjs';
const FIELD='huellaEditorialLabV1';
const REVISION='20261210-blind-pilot-v1';
const methods=['A','B','C'];
const normalized=v=>String(v||'').trim().toLocaleLowerCase('es-AR');
export const labIntent=t=>['prueba huella','prueba huella resultado','prueba libre','prueba libre completa','prueba semana libre','prueba crecimiento'].includes(normalized(t));
const active=s=>s?.status==='active'&&!!s.consentAt&&!s.deleted;
export function labPermitted(phone,env=process.env,now=new Date()){
 const allowed=String(env.CERCA_TEST_WA_IDS||'').split(',').map(s=>s.trim()).filter(Boolean);
 const day=localClock(now).day;
 return env.CERCA_PROVIDER==='whapi'&&env.CERCA_SEND_MODE==='test'&&allowed.length===1&&allowed[0]===String(phone)&&
 weeklyEnabled(env)&&isSessionMessagingReady(env)&&day>=env.HUELLA_WHAPI_PILOT_START_DAY&&day<=env.HUELLA_WHAPI_PILOT_END_DAY;
}
const profileDigest=s=>tokenKey(JSON.stringify([s.adultRole,s.monthlyGoal,s.children,s.weeklyGoals,s.weeklyReflections,s.feedbackLog,s.history,s.huellaEditorialMemory]));
const fresh=(receivedAt,now)=>{
 const ms=Date.parse(receivedAt);
 return Number.isFinite(ms)&&ms>=now.getTime()-23*3600000&&ms<=now.getTime()+300000;
};
const job=(body,key,index,receivedAt)=>{
 if(!body||body.length>3900)throw Error('lab_preview_length');
 return {key:tokenKey(key+':'+index),channel:'service',payload:{body},expires_at:new Date(Date.parse(receivedAt)+23*3600000).toISOString()};
};
const shuffle=()=>{const a=[...methods];for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
export function pairedTransport(method,state,fetcher=fetch,onUsage=()=>{}){
 return async(url,opts)=>{
  const request=JSON.parse(opts.body);
  if(method!=='A'){
   const common=editorialInstruction('B',{age:0,kind:'comprender'});
   let extra=common;
   if(method==='C'){
    const references=state.children.map((c,index)=>({index,referenceInstruction:editorialInstruction('C',{age:c.age,kind:'comprender'}).slice(common.length)}));
    extra+='\nUsá exclusivamente las referencias del índice de cada hijo.\n'+JSON.stringify(references);
   }
   request.instructions+='\n\n'+extra;
  }
  const response=await fetcher(url,{...opts,body:method==='A'?opts.body:JSON.stringify(request)});
  try{const u=(await response.clone().json()).usage;onUsage(u?{input_tokens:Number(u.input_tokens)||0,output_tokens:Number(u.output_tokens)||0}:null);}catch{onUsage(null);}
  return response;
 };
}
export async function handleLabInbound(m,{db,env=process.env,now=new Date(),generate=generatePremiumWeek,generateFree=generateFreePair,fetcher=fetch,flush=async()=>{},defer=work=>work(),clock=()=>new Date()}={}){
 if(!labIntent(m.text)||!labPermitted(m.phone,env,now)||!fresh(m.receivedAt,now))return null;
 const row=await db.family(m.phone),s=row?.state;
 if(!active(s))return 'not_active';
 const event=tokenKey('whatsapp:'+m.id);
 const reply=body=>db.commit(m.phone,row.revision,event,s,[job(body,event+':lab-note',0,m.receivedAt)]).then(r=>r.status);
 const growthTest=normalized(m.text)==='prueba crecimiento';
 const fullWeek=normalized(m.text)==='prueba semana libre';
 const isComplete=fullWeek||normalized(m.text)==='prueba libre completa';
 const isFree=growthTest||isComplete||normalized(m.text)==='prueba libre';
 const field=growthTest?'huellaGrowthLabV1':fullWeek?'huellaFreeWeekLabV1':isComplete?'huellaFreeCompleteLabV1':isFree?'huellaFreeCreativeLabV1':FIELD;
 const revision=growthTest?'20261210-growth-v1':fullWeek?'20261210-free-week-memory-v1':isComplete?'20261210-free-complete-v1':isFree?'20261210-free-v1':REVISION;
 const existing=s[field];
 if(normalized(m.text)==='prueba huella resultado'){
  if(existing?.revision!==REVISION||existing.runs.length!==3||existing.runs.some(r=>r.status==='processing'))return reply('La comparación todavía no terminó. Guardá tus cuatro respuestas por cada misión antes de revelar los métodos.');
  return reply('🌱 HUELLA · Clave de la comparación\n\n'+existing.runs.map((r,i)=>'Muestra '+(i+1)+': método '+r.method+' · '+r.status+' · '+(r.sources||[]).join(', ')).join('\n')+'\n\nA: actual. B: competencia creativa. C: competencia + referencias. Las respuestas humanas determinan el resultado.');
 }
 if(!Array.isArray(s.children)||s.children.length!==2||s.children.some(c=>!validInfantMonths(c)))return reply('La prueba acotada requiere dos perfiles completos, incluida la edad en meses de los bebés. No se utilizó IA.');
 if(existing&&existing.revision!==revision)return reply('Hay una comparación anterior. No se inicia otra automáticamente.');
 if([s[FIELD],s.huellaFreeCreativeLabV1,s.huellaFreeCompleteLabV1,s.huellaFreeWeekLabV1,s.huellaGrowthLabV1].some(l=>l?.runs?.some(r=>r.status==='processing')))return reply('Hay una muestra ya reservada. No se hará otra llamada mientras esté en preparación. Si quedó interrumpida, se revisará sin reintento pago automático.');
 if(isFree&&existing?.runs.length>=1)return reply('La prueba libre ya utilizó su único intento. No habrá otra generación automática.');
 if(existing?.runs.length>=3)return reply('Ya se utilizaron las tres generaciones de esta comparación. No habrá otra llamada. Evaluá las muestras y escribí PRUEBA HUELLA RESULTADO cuando hayas anotado tus respuestas.');
 const digest=profileDigest(s);
 if(existing&&existing.digest!==digest)return reply('El perfil o historial cambió desde la primera muestra. No se mezclarán condiciones distintas ni se harán llamadas adicionales.');
 const next=structuredClone(s);
 const lab=next[field]??{revision,digest,week:mondayOf(localClock(now).day),order:isFree?['D']:shuffle(),runs:[]};
 next[field]=lab;
 const index=lab.runs.length,method=lab.order[index],runId=tokenKey('lab:'+event);
 lab.runs.push({runId,method,status:'processing',startedAt:now.toISOString()});
 const reserved=await db.commit(m.phone,row.revision,event,next,[job(growthTest?'🌱 HUELLA · Prueba de crecimiento. Preparando dos experiencias con el aprendizaje del adulto al final. No modifica el calendario.':fullWeek?'🌱 HUELLA · Prueba semana libre. Preparando siete experiencias con memoria de las anteriores. No modifica el calendario.':isComplete?'🌱 HUELLA · Prueba libre completa. Preparando cinco experiencias: CONECTAR, SEMBRAR y FAMILIAR. No modifica el calendario.':isFree?'🌱 HUELLA · Prueba de libertad creativa. Preparando dos experiencias. No modifica el calendario.':'🌱 HUELLA · Prueba privada '+(index+1)+'/3. Preparando dos muestras COMPRENDER. No modifica tu calendario ni registra experiencias realizadas.',event+':lab-ack',0,m.receivedAt)]);
 if(reserved.status!=='applied')return reserved.status;
 try{await flush(2);}catch{}
 return defer(async()=>{
  let result=[],error=null,usage=null;const diagnostics=[];
  try{
   const liveBefore=await db.family(m.phone);
   if(!active(liveBefore?.state)||!labPermitted(m.phone,env,clock())||liveBefore.state[field]?.runs[index]?.runId!==runId||profileDigest(liveBefore.state)!==digest)throw Error('lab_cancelled');
   if(isFree){
    let pair=[];
    let previous=[];
    if(fullWeek||growthTest){
     // Memory is read only for the authorized current family; do not silently
     // run a novelty experiment without its actual preview history.
     if(typeof db.labExperienceHistory!=='function')throw Error('lab_memory_unavailable');
     previous=await db.labExperienceHistory(m.phone,row.id);
    }
    try{
     pair=await generateFree(s,lab.week,{env,fetcher,onUsage:u=>{usage=u;},onDiagnostic:d=>diagnostics.push(d),complete:isComplete,fullWeek,previous,growthTest});
    }catch(e){
     if(!fullWeek)throw e;
     diagnostics.push({reason:generationFailureCode(e)});
    }
    if(fullWeek){
     // Preserve every safe original. A reserve is used only for an absent slot,
     // not for editorial taste; no extra inference or automatic paid retries.
     const missing=WEEK_SLOTS.filter(slot=>!pair.some(e=>e.index===slot.index&&e.kind===slot.kind));
     if(missing.length){
      let reserve=null;
      try{reserve=generateReserveWeek(s,lab.week);}catch{diagnostics.push({reason:'reserve_unavailable'});}
      for(const slot of missing){
       const {index,kind}=slot;
       const mission=index===-1?reserve?.weekly:reserve?.children?.[index]?.missions?.find(x=>x.kind===kind.toLowerCase());
       if(!mission)continue;
       const child=index===-1?null:s.children[index];
       const body=experienceText(child?.name||'Familia',mission,{family:index===-1,child,adultRole:s.adultRole}).split('\n').slice(1).join('\n').trim();
       pair.push({index,kind,body,source:'curated_safe_alternative'});
      }
     }
     pair=WEEK_SLOTS.flatMap(slot=>pair.filter(e=>e.index===slot.index&&e.kind===slot.kind).slice(0,1));
    }
    for(const entry of pair){
     const child=s.children[entry.index],family=isComplete&&entry.index===-1&&entry.kind==='FAMILIAR';
     if((!child&&!family)||typeof entry.body!=='string'||!entry.body.trim())continue;
     if(isComplete&&!family&&!(fullWeek?['CONECTAR','COMPRENDER','SEMBRAR']:['CONECTAR','SEMBRAR']).includes(entry.kind))continue;
     const label=growthTest?'PRUEBA CRECIMIENTO':fullWeek?'PRUEBA SEMANA LIBRE':isComplete?'PRUEBA LIBRE COMPLETA':'PRUEBA LIBRE';
     const body='🧪 *HUELLA · '+label+'*\n\n🌱 HUELLA · '+(family?'Familia':child.name)+' · '+(isComplete?entry.kind:'COMPRENDER')+'\n\n'+(entry.source==='curated_safe_alternative'?'_Alternativa editorial segura (recuperación de una misión faltante)._\n\n':'')+entry.body;
     if(body.length<=3900)result.push({body,source:entry.source||'ai_free_reviewed',index:entry.index,kind:entry.kind||'COMPRENDER'});
     else diagnostics.push({index:entry.index,kind:entry.kind,reason:'transport_length'});
    }
   }else{
   const batch=await generate(s,lab.week,{env,fetcher:pairedTransport(method,s,fetcher,u=>{usage=u;})});
   for(let i=0;i<s.children.length;i++){
    const child=s.children[i],out=batch?.children?.[i];
    const mission=out?.name===child.name?out.missions?.find(x=>x.kind==='comprender'):null;
    if(!mission)continue;
    const body='🧪 *HUELLA · PRUEBA PRIVADA '+(index+1)+'/3*\n\n'+experienceText(child.name,mission,{child,adultRole:s.adultRole});
    if(body.length>3900)continue;
    result.push({body,source:mission.source||'unknown'});
   }
   }
   if(result.length!==(fullWeek?7:isComplete?5:s.children.length))error='lab_partial';
  }catch(e){error=['lab_cancelled','lab_memory_unavailable'].includes(e.message)?e.message:generationFailureCode(e);}
  // Preserve any safe sibling sample. Never deliver after withdrawal, changed
  // profile, or expired service window. Never overwrite a concurrent live update.
  for(let attempt=0;attempt<3;attempt++){
   const latest=await db.family(m.phone),live=latest?.state;
   if(!active(live)||!labPermitted(m.phone,env,clock())||live[field]?.runs[index]?.runId!==runId||live[field].runs[index].status!=='processing')return 'cancelled';
   const updated=structuredClone(live),run=updated[field].runs[index];
   const usable=fresh(m.receivedAt,clock())&&profileDigest(live)===digest;
   if(!usable){result=[];error='lab_context_changed_or_expired';}
   Object.assign(run,{status:error?'failed':'ready',error,usage,sources:result.map(x=>x.source),...((fullWeek||growthTest)?{diagnostics,slots:result.map(({index,kind,source})=>({index,kind,source}))}:{}),finishedAt:clock().toISOString()});
   const done=tokenKey('lab-result:'+runId);
   const jobs=usable?result.map((x,i)=>job(x.body,done,i,m.receivedAt)):[];
   if(usable&&fullWeek&&!error&&result.some(x=>x.source==='curated_safe_alternative'))jobs.push(job('La semana incluye alternativas editoriales seguras identificadas en cada mensaje. No se realizó otra llamada paga.',done,result.length,m.receivedAt));
   if(usable&&error)jobs.push(job((isFree?'La prueba libre':'La muestra '+(index+1))+' quedó incompleta. Se conservan las experiencias seguras disponibles. No se hará un reintento pago automático.',done,result.length,m.receivedAt));
   try{
    const committed=await db.commit(m.phone,latest.revision,done,updated,jobs);
    if(committed.status==='applied'){try{await flush(fullWeek?9:6);}catch{}return committed.status;}
    if(committed.status==='duplicate')return committed.status;
   }catch(e){if(!['database_400','database_409'].includes(e.message)||attempt===2)throw e;}
  }
  return 'conflict';
 });
}
