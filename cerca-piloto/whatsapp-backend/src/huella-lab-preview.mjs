/** Operator-only blind comparison; independent from regular dispatch.
 * One explicitly requested call per message, maximum 3 per lab revision.
 * No calendar changes, no live history changes, no automatic paid retry.
 */
import {randomInt} from 'node:crypto';
import {tokenKey,localClock,isSessionMessagingReady} from './scheduler.mjs';
import {weeklyEnabled,mondayOf,experienceText} from './huella-weekly.mjs';
import {generatePremiumWeek,validInfantMonths,generationFailureCode} from './huella-ai.mjs';
import {editorialInstruction} from '../lab/compare.mjs';
import {generateFreePair} from './huella-free-ai.mjs';
const FIELD='huellaEditorialLabV1';
const REVISION='20261210-blind-pilot-v1';
const methods=['A','B','C'];
const normalized=v=>String(v||'').trim().toLocaleLowerCase('es-AR');
export const labIntent=t=>['prueba huella','prueba huella resultado','prueba libre','prueba libre completa'].includes(normalized(t));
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
 const isComplete=normalized(m.text)==='prueba libre completa';
 const isFree=isComplete||normalized(m.text)==='prueba libre';
 const field=isComplete?'huellaFreeCompleteLabV1':isFree?'huellaFreeCreativeLabV1':FIELD;
 const revision=isComplete?'20261210-free-complete-v1':isFree?'20261210-free-v1':REVISION;
 const existing=s[field];
 if(normalized(m.text)==='prueba huella resultado'){
  if(existing?.revision!==REVISION||existing.runs.length!==3||existing.runs.some(r=>r.status==='processing'))return reply('La comparación todavía no terminó. Guardá tus cuatro respuestas por cada misión antes de revelar los métodos.');
  return reply('🌱 HUELLA · Clave de la comparación\n\n'+existing.runs.map((r,i)=>'Muestra '+(i+1)+': método '+r.method+' · '+r.status+' · '+(r.sources||[]).join(', ')).join('\n')+'\n\nA: actual. B: competencia creativa. C: competencia + referencias. Las respuestas humanas determinan el resultado.');
 }
 if(!Array.isArray(s.children)||s.children.length!==2||s.children.some(c=>!validInfantMonths(c)))return reply('La prueba acotada requiere dos perfiles completos, incluida la edad en meses de los bebés. No se utilizó IA.');
 if(existing&&existing.revision!==revision)return reply('Hay una comparación anterior. No se inicia otra automáticamente.');
 if([s[FIELD],s.huellaFreeCreativeLabV1,s.huellaFreeCompleteLabV1].some(l=>l?.runs?.some(r=>r.status==='processing')))return reply('Hay una muestra ya reservada. No se hará otra llamada mientras esté en preparación. Si quedó interrumpida, se revisará sin reintento pago automático.');
 if(isFree&&existing?.runs.length>=1)return reply('La prueba libre ya utilizó su único intento. No habrá otra generación automática.');
 if(existing?.runs.length>=3)return reply('Ya se utilizaron las tres generaciones de esta comparación. No habrá otra llamada. Evaluá las muestras y escribí PRUEBA HUELLA RESULTADO cuando hayas anotado tus respuestas.');
 const digest=profileDigest(s);
 if(existing&&existing.digest!==digest)return reply('El perfil o historial cambió desde la primera muestra. No se mezclarán condiciones distintas ni se harán llamadas adicionales.');
 const next=structuredClone(s);
 const lab=next[field]??{revision,digest,week:mondayOf(localClock(now).day),order:isFree?['D']:shuffle(),runs:[]};
 next[field]=lab;
 const index=lab.runs.length,method=lab.order[index],runId=tokenKey('lab:'+event);
 lab.runs.push({runId,method,status:'processing',startedAt:now.toISOString()});
 const reserved=await db.commit(m.phone,row.revision,event,next,[job(isComplete?'🌱 HUELLA · Prueba libre completa. Preparando cinco experiencias: CONECTAR, SEMBRAR y FAMILIAR. No modifica el calendario.':isFree?'🌱 HUELLA · Prueba de libertad creativa. Preparando dos experiencias. No modifica el calendario.':'🌱 HUELLA · Prueba privada '+(index+1)+'/3. Preparando dos muestras COMPRENDER. No modifica tu calendario ni registra experiencias realizadas.',event+':lab-ack',0,m.receivedAt)]);
 if(reserved.status!=='applied')return reserved.status;
 try{await flush(2);}catch{}
 return defer(async()=>{
  let result=[],error=null,usage=null;
  try{
   const liveBefore=await db.family(m.phone);
   if(!active(liveBefore?.state)||!labPermitted(m.phone,env,clock())||liveBefore.state[field]?.runs[index]?.runId!==runId||profileDigest(liveBefore.state)!==digest)throw Error('lab_cancelled');
   if(isFree){
    const pair=await generateFree(s,lab.week,{env,fetcher,onUsage:u=>{usage=u;},complete:isComplete});
    for(const entry of pair){
     const child=s.children[entry.index],family=isComplete&&entry.index===-1&&entry.kind==='FAMILIAR';
     if((!child&&!family)||typeof entry.body!=='string'||!entry.body.trim())continue;
     if(isComplete&&!family&&!['CONECTAR','SEMBRAR'].includes(entry.kind))continue;
     const label=isComplete?'PRUEBA LIBRE COMPLETA':'PRUEBA LIBRE';
     const body='🧪 *HUELLA · '+label+'*\n\n🌱 HUELLA · '+(family?'Familia':child.name)+' · '+(isComplete?entry.kind:'COMPRENDER')+'\n\n'+entry.body;
     if(body.length<=3900)result.push({body,source:entry.source||'ai_free_reviewed'});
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
   if(result.length!==(isComplete?5:s.children.length))error='lab_partial';
  }catch(e){error=e.message==='lab_cancelled'?'lab_cancelled':generationFailureCode(e);}
  // Preserve any safe sibling sample. Never deliver after withdrawal, changed
  // profile, or expired service window. Never overwrite a concurrent live update.
  for(let attempt=0;attempt<3;attempt++){
   const latest=await db.family(m.phone),live=latest?.state;
   if(!active(live)||!labPermitted(m.phone,env,clock())||live[field]?.runs[index]?.runId!==runId||live[field].runs[index].status!=='processing')return 'cancelled';
   const updated=structuredClone(live),run=updated[field].runs[index];
   const usable=fresh(m.receivedAt,clock())&&profileDigest(live)===digest;
   if(!usable){result=[];error='lab_context_changed_or_expired';}
   Object.assign(run,{status:error?'failed':'ready',error,usage,sources:result.map(x=>x.source),finishedAt:clock().toISOString()});
   const done=tokenKey('lab-result:'+runId);
   const jobs=usable?result.map((x,i)=>job(x.body,done,i,m.receivedAt)):[];
   if(usable&&error)jobs.push(job((isFree?'La prueba libre':'La muestra '+(index+1))+' quedó incompleta. Se conservan las experiencias seguras disponibles. No se hará un reintento pago automático.',done,result.length,m.receivedAt));
   try{
    const committed=await db.commit(m.phone,latest.revision,done,updated,jobs);
    if(committed.status==='applied'){try{await flush(6);}catch{}return committed.status;}
    if(committed.status==='duplicate')return committed.status;
   }catch(e){if(!['database_400','database_409'].includes(e.message)||attempt===2)throw e;}
  }
  return 'conflict';
 });
}
