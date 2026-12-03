import {createHash} from 'node:crypto';

// Compact, family-local fingerprints: no raw titles, names or free-text history
// in the durable ledger. A similar mechanic is an editorial signal, not safety.
const normal=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const digest=v=>createHash('sha256').update(v).digest('hex').slice(0,32);
const rules=[
 ['drawing',/\b(dibuj\w*|ilustr\w*|pint\w*|colore\w*)\b/],
 ['book',/\b(libro\w*|pagina\w*|lectura|revista\w*)\b/],
 ['song',/\b(cancion\w*|cantar|cantale|canta|tarare\w*|estribillo\w*|melodia\w*)\b/],
 ['vocal_turns',/\b(balbuce\w*|intercambio vocal|turnos de voz|dos voces|imita\w* (?:su|sus) sonido\w*)\b/],
 ['audio_keepsake',/\b(grab\w* (?:un |el |tu )?(?:audio|mensaje|voz)|mensaje\w* para el futuro)\b/],
 ['business',/\b(empresa\w*|fundador\w*|negocio\w*|emprend\w*|publicidad)\b/],
 ['interview',/\b(detective\w*|entrevista\w*|investigador\w*|interrog\w*|preguntas de (?:la|tu) infancia)\b/],
 ['imaginary_roles',/\b(hagan de|hacer de|jugar a ser|personaje\w*|represent\w*|refugio de animales)\b/],
 ['story_create',/\b(invent\w* (?:una |un )?(?:historia|cuento)|cre\w* (?:una |un )?(?:historia|cuento))\b/],
 ['soundscape',/\b(paisaje sonoro|sonidos cotidianos|escuch\w* los sonidos|sonidos de (?:la|tu|nuestra) casa)\b/],
 ['tour',/\b(guia turistico|recorr\w* la casa|paseo por la casa|noticiero)\b/],
 ['map',/\b(mapa\w*|busqueda del tesoro|pistas escondidas)\b/],
 ['future_plan',/\b(plan\w* (?:de |para )?(?:una |un )?(?:salida|aventura)|dos caminos|organizar un encuentro)\b/],
 ['memory_exchange',/\b(restaurante de los recuerdos|compart\w* (?:un |los |sus )?recuerdo\w*|recuerdo\w* de la semana)\b/],
 ['choice',/\b(elegi\w* (?:entre|dos opciones)|dos opciones|tres opciones|compar\w* alternativas)\b/],
 ['inventions',/\b(invento\w*|usos disparatados|invent\w* (?:un |una )?producto)\b/]
];
export function fingerprint(m){
 const title=normal(m?.title);
 const intro=normal(m?.intro||m?.idea);
 const steps=normal(Array.isArray(m?.steps)?m.steps.join(' '):'');
 // Exclude examples and fallback instructions: they often mention unrelated activities.
 const tags=rules.filter(([,re])=>re.test(title)||re.test(intro)||re.test(steps)).map(([tag])=>tag);
 return {title:title?digest(title):null,body:intro&&steps?digest(intro+' '+steps):null,tags};
}
const childKey=(name,index,children)=>digest(normal(name)+(children.filter(c=>normal(c.name)===normal(name)).length>1?':'+index:''));
const iso=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)?v:null;
const days=(later,earlier)=>(Date.parse(later+'T12:00:00Z')-Date.parse(earlier+'T12:00:00Z'))/86400000;
const row=(m,day)=>({...fingerprint(m),day:iso(day),kind:m?.kind||'familiar'});
const unique=rows=>{
 const map=new Map();
 for(const r of rows){if(!r||(!r.title&&!r.body&&!r.tags?.length))continue;const k=JSON.stringify([r.day,r.kind,r.title,r.body]);map.set(k,r);}
 return [...map.values()];
};
export function editorialHistory(state,index){
 const family=index===null;
 const child=family?null:state.children?.[index];
 if(!family&&!child)return [];
 const key=family?'family':childKey(child.name,index,state.children);
 const stored=state.huellaEditorialMemory?.[key];
 const prior=Array.isArray(stored)?stored:[];
 const history=(state.history||[]).flatMap(h=>{
  if(family)return h.weekly?[row(h.weekly,h.day)]:[];
  // Ambiguous duplicate names in legacy history cannot be reliably attributed.
  if(state.children.filter(c=>normal(c.name)===normal(child.name)).length!==1)return [];
  return (h.children||[]).filter(c=>c.name===child.name).flatMap(c=>(c.missions||[]).map(m=>row(m,h.day)));
 });
 const old=state.huellaWeekV2;
 const familySeed=family&&old?.sentSlots?.includes('family')&&old.batch?.weekly?[row(old.batch.weekly,old.key)]:[];
 return unique([...prior,...history,...familySeed]);
}
export function archiveEditorial(state){
 const next={...(state.huellaEditorialMemory||{})};
 for(let i=0;i<(state.children||[]).length;i++){
  const key=childKey(state.children[i].name,i,state.children);
  const entries=editorialHistory(state,i);
  if(entries.length)next[key]=entries;
 }
 const family=editorialHistory(state,null);
 if(family.length)next.family=family;
 if(Object.keys(next).length)state.huellaEditorialMemory=next;
}
export function rememberEditorial(state,index,mission,day){
 const key=index===null?'family':childKey(state.children[index].name,index,state.children);
 const entries=unique([...editorialHistory(state,index),row(mission,day)]);
 // Retain compact lifetime fingerprints, not complete messages. Deletion of
 // the family state also deletes this ledger.
 state.huellaEditorialMemory={...(state.huellaEditorialMemory||{}),[key]:entries};
}
export function repetition(m,history,day){
 const f=fingerprint(m);
 let score=0;
 for(const h of history){
  if((f.title&&f.title===h.title)||(f.body&&f.body===h.body)){score=Math.max(score,3);continue;}
  const elapsed=iso(day)&&iso(h.day)?days(day,h.day):0;
  if(elapsed<0||elapsed>56)continue;
  if(f.tags.some(t=>(h.tags||[]).includes(t)))score=Math.max(score,1);
 }
 return score;
}
export function recentMechanics(history,day){
 return [...new Set(history.filter(h=>!iso(day)||!iso(h.day)||(days(day,h.day)>=0&&days(day,h.day)<=56)).flatMap(h=>h.tags||[]))];
}
export function chooseNovel(original,candidates,history,day){
 const score=repetition(original,history,day);
 if(!score)return original;
 // Prefer safe alternatives only if genuinely more novel. If the finite
 // reserve is exhausted, keep the safe original rather than dropping a slot.
 return candidates.find(m=>repetition(m,history,day)===0)||
  candidates.find(m=>repetition(m,history,day)<score)||original;
}
