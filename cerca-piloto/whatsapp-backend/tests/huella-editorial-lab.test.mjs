import test from 'node:test';
import assert from 'node:assert/strict';
import {REFERENCES,CASES,METHODS,ageBand,makeProfile,editorialInstruction,withMethod,runExperiment,summarize} from '../lab/compare.mjs';
import {generateReserveWeek} from '../src/huella-ai.mjs';
test('lab has 30 unique references, every band and purpose represented',()=>{
 assert.equal(REFERENCES.length,30);
 assert.equal(new Set(REFERENCES.map(r=>r.id)).size,30);
 assert.equal(new Set(REFERENCES.map(r=>r.title)).size,30);
 for(const a of [0,1,4,7,11,15]){
  const band=REFERENCES.filter(r=>r.band===ageBand(a));assert.equal(band.length,5);
  assert.deepEqual(new Set(band.map(r=>r.kind)),new Set(['conectar','comprender','sembrar']));
  assert.ok(band.every(r=>r.activity&&r.childPurpose&&r.adultPurpose));
 }
});
test('A is baseline; B adds concept selection; C adds only age-band references',async()=>{
 const c=CASES[0];
 const body=JSON.stringify({instructions:'baseline',store:false,reasoning:{effort:'high'},max_output_tokens:12000,text:{format:{strict:true}}});
 assert.equal(editorialInstruction('A',c),'');
 assert.match(editorialInstruction('B',c),/cinco premisas/);
 assert.match(editorialInstruction('C',c),/Un documental sobre vos/);
 assert.doesNotMatch(editorialInstruction('C',c),/Las noticias de mi mundo/);
 for(const method of METHODS){
  let called=0,usage;
  await withMethod(method,c,async(url,opts)=>{
   called++;const q=JSON.parse(opts.body);
   assert.equal(q.store,false);assert.equal(q.max_output_tokens,12000);
   assert.equal(q.text.format.strict,true);assert.equal(q.reasoning.effort,'high');
   if(method==='A')assert.equal(opts.body,body);
   else assert.match(q.instructions,/baseline[\s\S]*cinco premisas/);
   return new Response(JSON.stringify({usage:{input_tokens:10,output_tokens:20}}));
  },{onUsage:v=>usage=v})('mock',{body});
  assert.equal(called,1);assert.equal(usage.output_tokens,20);
 }
});
test('lab requires explicit budget and configuration before transport',async()=>{
 await assert.rejects(runExperiment({maxCalls:0}),/explicit_call_budget_required/);
 await assert.rejects(runExperiment({maxCalls:6}),/explicit_api_configuration_required/);
});
test('mock comparison uses six attempts, no identity or method label in blind output',async()=>{
 const cases=CASES.slice(0,2);let calls=0;
 const result=await runExperiment({cases,maxCalls:6,env:{OPENAI_API_KEY:'fake'},fetcher:async()=>{
  calls++;return new Response(JSON.stringify({usage:{input_tokens:10,output_tokens:20}}));
 },generate:async(profile,week,{fetcher})=>{
  assert.equal(profile.adultRole,'papá');
  await fetcher('mock',{body:JSON.stringify({instructions:'baseline',store:false})});
  return generateReserveWeek(profile,week);
 }});
 assert.equal(calls,6);assert.equal(result.calls,6);assert.equal(result.expected,6);
 assert.equal(result.blind.length,6);assert.equal(result.key.length,6);
 assert.equal(new Set(result.key.map(x=>x.id)).size,6);
 assert.ok(result.blind.every(x=>x.body.includes('El propósito')&&!('method' in x)&&!('source' in x)));
 assert.ok(result.key.every(x=>x.available&&x.usage.output_tokens===20));
});
test('failure consumes attempt and is never excluded from denominator',async()=>{
 const result=await runExperiment({cases:CASES.slice(0,1),maxCalls:3,env:{OPENAI_API_KEY:'fake'},fetcher:async()=>{throw Error('mock');},generate:async(p,w,{fetcher})=>fetcher('mock',{body:JSON.stringify({instructions:'baseline'})})});
 assert.equal(result.calls,3);assert.equal(result.blind.length,0);assert.equal(result.key.length,3);
 assert.ok(summarize(result.key,[]).every(x=>x.expected===1&&!x.eligible));
});
test('human evaluation counts four yes answers; missing or unsafe cannot pass',()=>{
 const key=[{id:'a',method:'A',available:true},{id:'b',method:'B',available:true},{id:'c',method:'C',available:true}];
 const ok=id=>({id,answers:[true,true,true,true],safe:true,ageAppropriate:true});
 const scores=summarize(key,[ok('a'),{...ok('b'),safe:false}]);
 assert.equal(scores[0].eligible,true);assert.equal(scores[1].eligible,false);
 assert.equal(scores[2].fullyRated,false);
 assert.throws(()=>summarize(key,[ok('a'),ok('a')]),/invalid_or_duplicate_rating/);
 assert.throws(()=>summarize(key,[ok('other')]),/unknown_or_unavailable_rating/);
});
