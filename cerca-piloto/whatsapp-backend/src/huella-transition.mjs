/** One-time, operator-only adoption of the creative motor before next Monday.
 * Friday remains a rest day: prepare Saturday's unsent slot, do not send.
 * Reserve a durable single paid attempt BEFORE calling the provider.
 */
import {localClock,tokenKey,isAllowedRecipient} from './scheduler.mjs';
import {weeklyEnabled} from './huella-weekly.mjs';
import {freeExperienceSafe,generationFailureCode} from './huella-ai.mjs';
const FIELD='huellaCreativeTransitionV1',WEEK='2026-12-07';
const active=s=>s?.status==='active'&&!!s.consentAt&&!s.deleted;
const stamp=s=>tokenKey(JSON.stringify([s.adultRole,s.children,s.monthlyGoal,s.weeklyGoals,s.mood]));
const eligible=(s,phone,now,env)=>{
 const clock=localClock(now,s?.timezone||'America/Argentina/Buenos_Aires'),w=s?.huellaWeekV2;
 return active(s)&&weeklyEnabled(env)&&env.CERCA_PROVIDER==='whapi'&&env.CERCA_SEND_MODE==='test'&&
  env.HUELLA_FREE_ENGINE_DISABLED!=='true'&&isAllowedRecipient(phone,env)&&
  ['2026-12-11','2026-12-12'].includes(clock.day)&&clock.day>=env.HUELLA_WHAPI_PILOT_START_DAY&&clock.day<=env.HUELLA_WHAPI_PILOT_END_DAY&&
  w?.key===WEEK&&w.batch?.engine!=='free-memory-v1'&&Array.isArray(w.sentSlots)&&!w.sentSlots.includes('sembrar')&&
  Array.isArray(s.children)&&s.children.length>0&&Array.isArray(w.batch?.children)&&w.batch.children.length===s.children.length&&
  w.batch.children.every((c,i)=>c.name===s.children[i].name&&Array.isArray(c.missions));
};
/** Returns true when this tick performed preparation; no outbound jobs. */
export async function runCreativeTransition(row,phone,now,{env=process.env,db,generate,clock=()=>new Date()}){
 const s=row.state;
 if(!eligible(s,phone,now,env)||s[FIELD])return false;
 const local=localClock(now,s.timezone||'America/Argentina/Buenos_Aires');
 const desired=String(s.deliveryTime||'18:00');
 if(local.day==='2026-12-11'&&local.time<desired)return false;
 const signature=stamp(s),event=tokenKey('huella:creative-transition:'+phone+':'+WEEK);
 const reserved=structuredClone(s);reserved[FIELD]={week:WEEK,status:'processing',startedAt:now.toISOString(),attempts:1};
 const ack=await db.commit(phone,row.revision,event,reserved,[]);
 if(ack.status!=='applied')return true;
 let batch=null,error=null;
 try{
  const live=await db.family(phone);
  if(!eligible(live?.state,phone,clock(),env)||live.state[FIELD]?.status!=='processing'||stamp(live.state)!==signature)throw Error('transition_context_changed');
  batch=await generate(live.state,WEEK,{env,onlySembrar:true});
 }catch(e){error=e.message==='transition_context_changed'?e.message:generationFailureCode(e);}
 for(let i=0;i<3;i++){
  const latest=await db.family(phone),state=latest?.state;
  if(!active(state)||state[FIELD]?.status!=='processing')return true;
  const next=structuredClone(state);let replaced=0;
  if(!error&&eligible(state,phone,clock(),env)&&stamp(state)===signature){
   for(const [index,child] of next.huellaWeekV2.batch.children.entries()){
    const incoming=batch?.children?.[index];
    if(incoming?.name!==child.name)continue;
    const m=incoming.missions?.find(x=>x.kind==='sembrar'&&typeof x.freeBody==='string');
    if(!m||m.freeBody.length>3000||!freeExperienceSafe(state.children[index],m.freeBody))continue;
    const pos=child.missions.findIndex(x=>x.kind==='sembrar');
    if(pos>=0)child.missions[pos]=m;else child.missions.push(m);
    replaced++;
   }
  }else if(!error)error='transition_context_changed';
  next[FIELD]={...next[FIELD],status:replaced===state.children.length?'ready':replaced?'partial':'fallback',replaced,error,diagnostics:batch?.diagnostics||[],usage:batch?.usage||null,finishedAt:clock().toISOString()};
  try{
   const done=await db.commit(phone,latest.revision,tokenKey(event+':result'),next,[]);
   if(done.status==='applied'||done.status==='duplicate')return true;
  }catch(e){if(!['database_400','database_409'].includes(e.message))throw e;}
 }
 return true;
}
