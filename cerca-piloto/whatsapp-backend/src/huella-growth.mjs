// The adult is practicing a skill, not receiving a diagnosis or a score.
const skills={
 infant:{
 conectar:'presencia afectuosa y sensibilidad a las señales',
 comprender:'escucha de señales y respeto por el ritmo',
 sembrar:'acompañamiento paciente del aprendizaje espontáneo'
 },
 older:{
 conectar:'presencia y participación en el mundo de tu hijo',
 comprender:'escucha sin adelantarte a sus respuestas',
 sembrar:'acompañamiento de la iniciativa sin resolver todo'
 }
};
export function growthSkill(kind,child){
 return (Number(child?.age)<2?skills.infant:skills.older)[kind]||null;
}
const fallback={
 infant:{
 conectar:'Practicás estar presente y responder a sus señales con cariño. No necesitás provocar una sonrisa: al compartir un momento a su ritmo, aprendés a disfrutar la cercanía sin medirla por una reacción.',
 comprender:'Practicás escuchar antes de intervenir, aun cuando todavía no haya palabras. Al hacer lugar a sus señales y a sus pausas, vas aprendiendo a distinguir cuándo seguir acompañando y cuándo necesita otra cosa.',
 sembrar:'Practicás ofrecer una oportunidad de aprendizaje sin dirigir cada respuesta. Tu paciencia y las pausas le dejan espacio para explorar a su ritmo, y te ayudan a acompañar sin convertir el juego en una prueba.'
 },
 older:{
 conectar:'Practicás participar con atención en un momento compartido, en vez de dirigirlo todo. Hacer lugar a sus ideas te permite conocer una parte de su mundo y disfrutar de la compañía mutua.',
 comprender:'Practicás escuchar con curiosidad antes de responder o corregir. Darle espacio para mostrar sus preferencias te ayuda a conocer mejor su perspectiva, incluso cuando es diferente de la tuya.',
 sembrar:'Practicás acompañar una decisión o un desafío sin hacerlo todo por tu hijo. Dejar espacio para probar sus ideas y ofrecer ayuda cuando la necesita te permite ejercitar paciencia y respeto por su iniciativa.'
 }
};
export function defaultAdultGrowth(kind,child,{family=false}={}){
 if(family)return 'Practicás dar lugar a cada integrante y compartir decisiones en vez de organizar todo por tu cuenta. Al escuchar ideas distintas y participar en el juego, ejercitás una manera de construir momentos que todos puedan sentir propios.';
 return (Number(child?.age)<2?fallback.infant:fallback.older)[kind]||fallback.older.conectar;
}
export function growthHeading(role){
 const r=String(role||'').trim().toLocaleLowerCase('es-AR');
 return r==='papá'||r==='padre'?'¿En qué estás creciendo como papá?':r==='mamá'||r==='madre'?'¿En qué estás creciendo como mamá?':'¿En qué estás creciendo como adulto que acompaña?';
}
// A conservative editorial signal, not a safety gate. Do not reject real affection.
export function needsInfantEditorialUpgrade(child,mission){
 if(!(Number(child?.age)<2&&Number.isInteger(child?.ageMonths)&&child.ageMonths<12))return false;
 const title=String(mission?.title||'');
 const mechanics=[title,mission?.intro,...(mission?.steps||[])].join(' ');
 return /cosquill|caricia[^.]{0,90}manga|manga[^.]{0,90}caricia|pausa entre manga|palabras de nuestro pequeño ritual/i.test(mechanics);
}
