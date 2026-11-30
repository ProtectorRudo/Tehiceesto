import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../src/flow.mjs';
import {isMessagingReady} from '../src/scheduler.mjs';
import {weeklyEnabled,prepareWeeklyDispatch} from '../src/huella-weekly.mjs';

const PHONE='5492211234567';
const env={
 CERCA_PROVIDER:'whapi',CERCA_SEND_MODE:'test',CERCA_TEST_WA_IDS:PHONE,
 HUELLA_WEEKLY_V2_ENABLED:'true',HUELLA_SOLO_PILOT_ENABLED:'true',
 HUELLA_WHAPI_SCHEDULED_ALLOWED:'true',HUELLA_WHAPI_PILOT_START_DAY:'2026-11-30',
 HUELLA_WHAPI_PILOT_END_DAY:'2026-12-30',
 WHAPI_TOKEN:'mock-token-for-recovery-123456789000',
 WHAPI_WEBHOOK_SECRET:'mock-secret-for-recovery-123456789000',
 WHAPI_CHANNEL_ID:'CAPTAM-NWK3P',OPENAI_API_KEY:'mock-no-network'
};
const profile=()=>{
 const s=initialState();
 s.status='active';s.flow='idle';s.consentAt='2026-11-20T11:00:00Z';
 s.deliveryTime='08:00';s.timezone='America/Argentina/Buenos_Aires';
 s.huellaRegisteredDay='2026-11-20';s.huellaPilotStartDay='2026-11-21';
 s.children=[{name:'Mayor',age:9,interests:['dibujar'],goal:'Escucha'}];
 return s;
};
const generate=async()=>({
 children:[{name:'Mayor',missions:[]}],
 weekly:{title:'Nuestro rato compartido',intro:'Un rato para compartir',
  steps:['Elegimos juntos un juego familiar','Respetamos si no queremos jugar'],
  why:'Darnos atención entre todos',observe:'Cómo fue la experiencia'}
});
test('previously authorized pilot can be extended for up to 31 days but not indefinitely',()=>{
 assert.equal(weeklyEnabled(env),true);
 assert.equal(isMessagingReady(env),true);
 assert.equal(weeklyEnabled({...env,HUELLA_WHAPI_PILOT_END_DAY:'2027-01-02'}),false);
 assert.equal(isMessagingReady({...env,HUELLA_WHAPI_PILOT_END_DAY:'2027-01-02'}),false);
 assert.equal(weeklyEnabled({...env,CERCA_SEND_MODE:'production'}),false);
 assert.equal(weeklyEnabled({...env,CERCA_TEST_WA_IDS:PHONE+',5492219876543'}),false);
});
test('Monday family mission recovers at 09:55 after missed 08:00, without duplicating or replaying previous days',async()=>{
 const s=profile();
 const before=await prepareWeeklyDispatch(s,PHONE,new Date('2026-11-30T10:59:00Z'),{env,generate});
 assert.equal(before,null);
 const t=new Date('2026-11-30T12:55:00Z');
 const current=await prepareWeeklyDispatch(s,PHONE,t,{env,generate});
 assert.ok(current);
 assert.equal(current.slot,'family');
 assert.equal(current.day,'2026-11-30');
 assert.equal(current.weekKey,'2026-11-30');
 assert.equal(current.jobs.length,1);
 assert.equal(current.jobs[0].payload.name,'HUELLA_WHAPI_PILOT');
 assert.equal(current.jobs[0].expires_at,new Date('2026-11-30T23:59:59-03:00').toISOString());
 assert.equal(await prepareWeeklyDispatch(current.updated,PHONE,t,{env,generate}),null);
 assert.equal(await prepareWeeklyDispatch(s,PHONE,new Date('2026-11-30T15:01:00Z'),{env,generate}),null);
 assert.equal(await prepareWeeklyDispatch(s,PHONE,new Date('2026-11-29T11:00:00Z'),{env,generate}),null);
});
test('a family remains eligible more than 30 days after its original first pilot message',async()=>{
 const later=await prepareWeeklyDispatch(profile(),PHONE,new Date('2026-12-28T11:00:00Z'),{env,generate});
 assert.ok(later);
 assert.equal(later.day,'2026-12-28');
 assert.equal(later.slot,'family');
 assert.equal(later.jobs.length,1);
});
test('no delivery for different adult number or family without consent',async()=>{
 const t=new Date('2026-11-30T12:55:00Z');
 assert.equal(await prepareWeeklyDispatch(profile(),'5492215678901',t,{env,generate}),null);
 assert.equal(await prepareWeeklyDispatch({...profile(),consentAt:null},PHONE,t,{env,generate}),null);
});
