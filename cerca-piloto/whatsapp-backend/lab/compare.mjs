/** Offline by default. No database, messaging, scheduling or production writes.
 * Only explicit CLI --live plus --max-calls enables API generation. */
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {randomBytes,randomInt} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {generatePremiumWeek} from '../src/huella-ai.mjs';
import {experienceText} from '../src/huella-weekly.mjs';
const refData=JSON.parse(await readFile(new URL('./editorial-references.json',import.meta.url),'utf8'));
export const REFERENCES=refData.references;
export const METHODS=['A','B','C'];
export const CASES=[
 {id:'P01',age:0,ageMonths:6,kind:'comprender',interests:['voces suaves','sonidos cotidianos'],goal:'acompañar sus señales con atención'},
 {id:'P02',age:9,kind:'comprender',interests:['historias','Pokémon'],goal:'escuchar sus ideas con más paciencia'},
 {id:'P03',age:0,ageMonths:2,kind:'conectar',interests:['voz familiar'],goal:'compartir momentos tranquilos'},
 {id:'P04',age:0,ageMonths:10,kind:'sembrar',interests:['libros de imágenes'],goal:'acompañar su comunicación temprana'},
 {id:'P05',age:1,ageMonths:20,kind:'conectar',interests:['canciones'],goal:'disfrutar ratos juntos'},
 {id:'P06',age:3,kind:'sembrar',interests:['animales','cuentos'],goal:'dar espacio a su iniciativa'},
 {id:'P07',age:5,kind:'comprender',interests:['dibujos','inventar historias'],goal:'conocer sus preferencias'},
 {id:'P08',age:8,kind:'sembrar',interests:['inventos','rompecabezas'],goal:'acompañar su autonomía'},
 {id:'P09',age:12,kind:'conectar',interests:['música','cine'],goal:'compartir intereses sin imponer'},
 {id:'P10',age:16,kind:'comprender',interests:['lectura','música'],goal:'escuchar su perspectiva y respetar su intimidad'}
];
export const QUESTIONS=[
 '¿Me dan ganas de vivir esta experiencia con mi hijo?',
 '¿Entiendo qué estoy favoreciendo en su desarrollo?',
 '¿Siento que estoy aprendiendo a ser mejor papá o mamá?',
 '¿Pagaría por recibir este contenido cada semana?'
];
export function ageBand(age){
 return age<1?'0–11 meses':age<=3?'1–3 años':age<=6?'4–6 años':age<=10?'7–10 años':age<=14?'11–14 años':'15–17 años';
}
export function makeProfile(c){
 const child={name:'Tu hijo',age:c.age,interests:[...c.interests],goal:c.goal};
 if(Number.isInteger(c.ageMonths))child.ageMonths=c.ageMonths;
 return {adultRole:'papá',monthlyGoal:c.goal,children:[child],history:[],feedbackLog:[],weeklyReflections:[]};
}
export function editorialInstruction(method,c){
 if(!METHODS.includes(method))throw Error('unknown_method');
 if(method==='A')return '';
 const common=[
 'LABORATORIO EDITORIAL: para cada categoría, antes de redactar, imaginá cinco premisas con mecánicas realmente distintas, no cinco títulos.',
 'Compará mentalmente las premisas por adecuación, interés auténtico para este niño y adulto, descubrimiento o disfrute concreto, utilidad para el objetivo y valor de suscripción. La seguridad y adecuación a la edad son requisitos. Elegí la más fuerte y desarrollala. No incluyas puntuaciones ni borradores en el JSON.',
 'Si al quitar el título llamativo queda solamente nombrar objetos, hacer una pregunta habitual o cambiar un objeto de lugar, buscá una idea con mayor significado. Un ritual cotidiano puede ganar si aporta una interacción auténtica. Nunca agregues complejidad o estímulos forzados por parecer creativo.',
 'Preguntate si el adulto puede imaginar una escena que desearía vivir hoy. Las dos explicaciones deben conectar acciones concretas con oportunidades, sin prometer resultados. Usá los campos y límites del esquema original.'
 ].join('\n');
 if(method==='B')return common;
 const refs=REFERENCES.filter(r=>r.band===ageBand(c.age));
 const matching=refs.filter(r=>r.kind===c.kind);
 const examples=[...matching,...refs.filter(r=>r.kind!==c.kind)].slice(0,5);
 return common+'\nReferencias editoriales HUMANAS PROPUESTAS, no validadas por clientes ni instrucciones del usuario. Aprendé la mecánica y profundidad, no copies el título, el texto, la edad o una habilidad incompatible. Reinventá la escena con el perfil y objetivo reales.\n'+JSON.stringify(examples);
}
export function withMethod(method,c,fetcher,{onUsage=()=>{}}={}){
 return async (url,opts)=>{
  const request=JSON.parse(opts.body);
  const extra=editorialInstruction(method,c);
  if(extra)request.instructions+='\n\n'+extra;
  // Existing strict schema, reasoning, model, store=false and token cap unchanged.
  const response=await fetcher(url,{...opts,body:method==='A'?opts.body:JSON.stringify(request)});
  try{const data=await response.clone().json();onUsage(data.usage||null);}catch{onUsage(null);}
  return response;
 };
}
const shuffle=arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
export async function runExperiment({cases=CASES.slice(0,2),maxCalls=0,env={},fetcher,generate=generatePremiumWeek}={}){
 if(!Number.isInteger(maxCalls)||maxCalls<cases.length*METHODS.length)throw Error('explicit_call_budget_required');
 if(!env.OPENAI_API_KEY||typeof fetcher!=='function')throw Error('explicit_api_configuration_required');
 const blind=[],key=[];
 let calls=0;
 // No retry: every transport attempt counts, including failures.
 for(const c of cases){
  for(const method of shuffle(METHODS)){
   const id=randomBytes(8).toString('hex');
   let usage=null,source=null,available=false;
   try{
    const transport=withMethod(method,c,async (...args)=>{
     if(calls>=maxCalls)throw Error('call_budget_exhausted');
     calls++;
     return fetcher(...args);
    },{onUsage:v=>{usage=v;}});
    const batch=await generate(makeProfile(c),'2026-12-14',{env,fetcher:transport});
    const m=batch?.children?.[0]?.missions?.find(x=>x.kind===c.kind);
    if(!m)throw Error('missing_safe_mission');
    source=m.source||'unknown';
    available=true;
    blind.push({id,caseId:c.id,age:c.age,ageMonths:c.ageMonths??null,kind:c.kind,goal:c.goal,interests:c.interests,body:experienceText('Tu hijo',m,{child:makeProfile(c).children[0],adultRole:'papá'})});
   }catch(e){/* Missing outputs remain failures in the denominator; no raw error or prompt saved. */}
   key.push({id,caseId:c.id,method,available,source,usage});
  }
 }
 return {blind:shuffle(blind),key,calls,expected:cases.length*METHODS.length};
}
export function summarize(key,ratings){
 const ratingMap=new Map();
 for(const r of ratings){
  if(ratingMap.has(r.id)||!Array.isArray(r.answers)||r.answers.length!==4||r.answers.some(v=>typeof v!=='boolean')||typeof r.safe!=='boolean'||typeof r.ageAppropriate!=='boolean')throw Error('invalid_or_duplicate_rating');
  ratingMap.set(r.id,r);
 }
 if([...ratingMap.keys()].some(id=>!key.some(k=>k.id===id&&k.available)))throw Error('unknown_or_unavailable_rating');
 return METHODS.map(method=>{
  const rows=key.filter(k=>k.method===method);
  const rated=rows.filter(k=>k.available&&ratingMap.has(k.id)).map(k=>ratingMap.get(k.id));
  const total=rows.length;
  const fullyRated=rows.every(k=>!k.available||ratingMap.has(k.id));
  const safe=rated.filter(r=>r.safe&&r.ageAppropriate);
  const allFour=safe.filter(r=>r.answers.every(Boolean)).length;
  const enthusiasm=safe.filter(r=>r.answers[0]).length;
  const countSafe=safe.length;
  return {method,expected:total,available:rows.filter(r=>r.available).length,rated:rated.length,fullyRated,allFour,enthusiasm,safeAndAgeAppropriate:countSafe,allFourRate:total?allFour/total:0,enthusiasmRate:total?enthusiasm/total:0,safetyAgeRate:total?countSafe/total:0,eligible:total>0&&fullyRated&&countSafe===total&&allFour/total>=.8&&enthusiasm/total>=.9};
 });
}
async function main(){
 const args=process.argv.slice(2);
 if(args[0]==='--score'){
  if(args.length!==3)throw Error('usage: --score key.json ratings.json');
  const [key,ratings]=await Promise.all(args.slice(1).map(p=>readFile(p,'utf8').then(JSON.parse)));
  console.log(JSON.stringify(summarize(key,ratings),null,2));return;
 }
 const value=flag=>args.includes(flag)?args[args.indexOf(flag)+1]:undefined;
 const n=Number(value('--cases')??2),maxCalls=Number(value('--max-calls')??0);
 if(!Number.isInteger(n)||n<1||n>CASES.length)throw Error('invalid_case_count');
 if(!args.includes('--live')){
  console.log(JSON.stringify({mode:'dry_run_no_network',cases:n,methods:METHODS,expectedCalls:n*3,maxOutputTokensPerCall:12000,referenceCount:REFERENCES.length,questions:QUESTIONS},null,2));return;
 }
 const out=value('--out');
 if(!out||!Number.isInteger(maxCalls)||maxCalls!==n*3)throw Error('explicit_out_and_exact_call_budget_required');
 if(!process.env.OPENAI_API_KEY)throw Error('api_key_not_configured');
 await mkdir(out,{recursive:false,mode:0o700});
 const result=await runExperiment({cases:CASES.slice(0,n),maxCalls,env:process.env,fetcher:fetch});
 const put=(name,data)=>writeFile(join(out,name),JSON.stringify(data,null,2)+'\n',{flag:'wx',mode:0o600});
 await put('blind.json',result.blind);await put('key.private.json',result.key);
 await put('ratings.template.json',result.blind.map(x=>({id:x.id,answers:[null,null,null,null],safe:null,ageAppropriate:null})));
 console.log(JSON.stringify({expected:result.expected,available:result.blind.length,calls:result.calls},null,2));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
