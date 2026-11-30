import test from 'node:test';
import assert from 'node:assert/strict';
import {probeWhapiChannel} from '../src/whapi.mjs';
const env={WHAPI_TOKEN:'sandbox-token-12345678901234567890',WHAPI_WEBHOOK_SECRET:'safe-secret-12345678901234567890123',WHAPI_CHANNEL_ID:'CAPTAM-NWK3P'};
test('read-only Whapi probe never sends messages, alters channel or exposes token and identity',async()=>{
 let req=null;
 const status=await probeWhapiChannel({env,fetcher:async(url,options)=>{
  req={url,method:options.method,auth:options.headers.authorization};
  return new Response(JSON.stringify({status:'connected',phone:'5492210000001',token:'private'}),{status:200});
 }});
 assert.equal(req.url,'https://gate.whapi.cloud/health?wakeup=false');
 assert.equal(req.method,'GET');
 assert.equal(req.auth,'Bearer '+env.WHAPI_TOKEN);
 assert.deepEqual(status,{reachable:true,httpStatus:200,channelState:'connected'});
 assert.doesNotMatch(JSON.stringify(status),/549221|sandbox-token|private/);
});
test('official Whapi health payload reports STOP without disclosing a number',async()=>{
 const status=await probeWhapiChannel({env,fetcher:async()=>new Response(JSON.stringify({
  health:{status:{code:0,text:'STOP'},session_phone:'5492219876543'}
 }),{status:200})});
 assert.deepEqual(status,{reachable:true,httpStatus:200,channelState:'stop'});
 assert.doesNotMatch(JSON.stringify(status),/549221/);
});
test('unpaired channel and errors remain private, no provider raw body is leaked',async()=>{
 const status=await probeWhapiChannel({env,fetcher:async()=>new Response(JSON.stringify({state:'unpaired',details:'secret'}),{status:200})});
 assert.deepEqual(status,{reachable:true,httpStatus:200,channelState:'unpaired'});
 const expired=await probeWhapiChannel({env,fetcher:async()=>new Response(JSON.stringify({error:'billing private response'}),{status:402})});
 assert.deepEqual(expired,{reachable:false,httpStatus:402,channelState:'unreported'});
 const timed=await probeWhapiChannel({env,fetcher:async()=>{
  const e=new Error('private URL');e.name='AbortError';throw e;
 }});
 assert.deepEqual(timed,{reachable:false,reason:'provider_timeout'});
 const off=await probeWhapiChannel({env:{...env,WHAPI_TOKEN:''}});
 assert.deepEqual(off,{reachable:false,reason:'not_configured'});
});
