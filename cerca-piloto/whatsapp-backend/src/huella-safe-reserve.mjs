/**
 * Offline editorial reserve for a SINGLE failed mission slot.
 *
 * These activities are intentionally concrete and use no hazardous props,
 * child-development tests, diagnoses, or assumed milestones. They are not
 * hallucinated AI output: source is explicitly marked curated_safe_alternative.
 * The AI's remaining original safe missions are preserved unchanged.
 *
 * Age bands describe which instructions can be offered, never which abilities
 * a child is presumed to have. Adult supervision is always required.
 */
const missions={
 'baby-early':{
  conectar:{
   title:'Una canción con tu voz de todos los días',
   intro:'Van a compartir un fragmento de una canción conocida, en un momento tranquilo, sin preparar nada ni buscar una reacción especial.',
   setup:'Elegí un momento en que tu bebé esté a gusto, en una postura segura y con su cabeza bien sostenida si está en brazos. No necesitás materiales.',
   opening:'«Estoy acá con vos. Te canto un poquito y compartimos este ratito.»',
   steps:['Acercate con calma y tarareá una estrofa corta a un volumen suave, sin cantar cerca del oído.','Cuando termine, quedate cerca en silencio un momento. Si necesita descanso o atención, terminá y acompañá esa necesidad.'],
   example:'Por ejemplo, cantá una parte de una canción que ya conozcas. No cambies el volumen para conseguir que te mire; lo importante es compartir tu voz.',
   why:'Escuchar tu voz en un encuentro cotidiano ofrece un momento de compañía; vos podés estar presente sin convertir la canción en una prueba.',
   observe:'Quedate con lo que disfrutaron de estar juntos, aunque no haya señales visibles.',
   ifNo:'Si necesita dormir, alimentarse o estar en calma, dejá la canción para otro momento.',
   skill:'no aplica'
  },
  comprender:{
   title:'Un cuento dicho a tu manera',
   intro:'Le contarás una historia muy corta con tu voz, acompañando el ritmo de ese momento y deteniéndote si necesita una pausa.',
   setup:'Sentate en un lugar cómodo con el bebé en una postura segura y sostenida. No necesitás libros ni objetos especiales.',
   opening:'«Te voy a contar algo cortito sobre nuestro día, acá cerquita.»',
   steps:['Contá con palabras sencillas un pequeño momento real del día, por ejemplo cómo entraba la luz por una ventana.','Hacé una pausa natural; si el bebé necesita otra cosa, dejá la historia y atendé primero sus necesidades.'],
   example:'Podés decir «Hoy vimos una nube muy grande». Hacé una pausa breve y seguí solamente si el momento sigue siendo cómodo para ambos.',
   why:'Al adaptar la duración y tu presencia al momento real, practicás acompañar sin imponer un ritmo propio ni necesitar respuestas del bebé.',
   observe:'Tené presente si el momento fue cómodo; no hace falta interpretar cada movimiento.',
   ifNo:'Si hay cansancio o incomodidad, terminá sin volver a empezar para obtener una reacción.',
   skill:'no aplica'
  },
  sembrar:{
   title:'Las palabras de nuestra pequeña canción',
   intro:'Vas a nombrar dos cosas familiares con una melodía suave, ofreciendo un encuentro de lenguaje cotidiano sin pedir imitaciones.',
   setup:'Buscá unos minutos de tranquilidad, con el bebé en una posición segura y acompañado. Todo lo necesario es tu voz.',
   opening:'«Te canto sobre dos cosas que conocemos: mi voz y esta luz.»',
   steps:['Elegí dos palabras sencillas relacionadas con lo que realmente están compartiendo, como «luz» y «voz».','Cantá las palabras en una melodía propia y terminá con una pausa tranquila; no pidas que repita sonidos ni gestos.'],
   example:'Podés cantar muy suavemente «Luz de la mañana, voz que te acompaña», dejando que la canción termine sin esperar nada a cambio.',
   why:'Las palabras repetidas naturalmente en una canción ofrecen una oportunidad de familiaridad con sonidos del lenguaje durante un momento compartido.',
   observe:'Disfrutá de cantar; cualquier respuesta del bebé es opcional y no demuestra un aprendizaje.',
   ifNo:'Si necesita dormir o consuelo, suspendé la canción y priorizá sus cuidados.',
   skill:'Escucha de palabras y ritmos del lenguaje'
  }
 },
 'baby-middle':{
  conectar:{
   title:'Nuestro estribillo pequeño',
   intro:'Compartirán una canción conocida con una pausa tranquila en el medio, para disfrutar tu voz y el rato juntos.',
   setup:'Elegí un lugar tranquilo y una postura segura en la que tu bebé esté cómodo. No necesitás música grabada ni materiales.',
   opening:'«Tengo ganas de cantarte un poquito nuestra canción. ¿La escuchamos juntos?»',
   steps:['Cantá unas líneas cortas de una canción conocida con voz suave, mirándolo solo si mantiene la mirada naturalmente.','Detené la canción un instante y terminá con otra línea si el momento sigue siendo agradable; si necesita pausa, dejala ahí.'],
   example:'Por ejemplo, tarareá una canción de cuna breve, sonreí y terminá con una frase suave. No intentes provocar una sonrisa ni comprobar si te imita.',
   why:'Un encuentro sin exigencias permite disfrutar la compañía y prestar atención a la comodidad del bebé sin convertir el juego en un examen.',
   observe:'Recordá si el momento resultó tranquilo y agradable, no si respondió de una manera específica.',
   ifNo:'Si aparece cansancio, hambre o malestar, dejá la canción y atendé sus necesidades.',
   skill:'no aplica'
  },
  comprender:{
   title:'Una página y lo que despierta curiosidad',
   intro:'Van a mirar juntos una imagen grande y sencilla, dejando que el momento dure lo que resulte cómodo, sin buscar señales ni aciertos.',
   setup:'Tomá un libro infantil de imágenes grandes y páginas resistentes, sostenido por el adulto. Sentate con el bebé en una postura segura y cómoda.',
   opening:'«Mirá, acá hay un dibujo. Te cuento qué veo y compartimos un ratito.»',
   steps:['Mostrá una sola imagen del libro a una distancia cómoda y nombrá algo que ves, sin mover el libro deprisa.','Si el bebé dirige naturalmente la atención a otro lado, acompañá esa pausa; cerrá el libro cuando el momento termine.'],
   example:'Si aparece un dibujo de un perro, podés decir «Acá hay un perro con orejas grandes». Después guardá el libro si ya prefiere descansar.',
   why:'Observar qué momentos se sienten cómodos ayuda a acompañar su ritmo cotidiano, sin suponer que una mirada aislada revela una preferencia estable.',
   observe:'Notá si ambos disfrutaron el encuentro; evitá convertir las miradas en resultados.',
   ifNo:'Si el libro no interesa o hay cansancio, guardalo y quedate cerca sin insistir.',
   skill:'no aplica'
  },
  sembrar:{
   title:'La historia de dos imágenes',
   intro:'Contarás una historia muy breve usando dos dibujos grandes de un libro adecuado, para ofrecer palabras y atención compartida de forma natural.',
   setup:'Elegí un libro infantil de imágenes grandes, sostenido por el adulto. Buscá un momento tranquilo y una posición cómoda y segura.',
   opening:'«Te cuento un cuento pequeñito: primero pasa esto y después aquello.»',
   steps:['Mostrá una imagen y narrá una acción sencilla que veas, como «El pájaro está en el árbol», sin pedir respuestas.','Pasá a otra imagen solo si el momento sigue siendo agradable y agregá una segunda frase. Cerrá con tranquilidad.'],
   example:'Podés señalar dos dibujos y contar «El perrito encuentra una flor. Después se queda a descansar». No importa si el bebé mira otra cosa.',
   why:'Escuchar una narración breve durante un momento compartido ofrece exposición natural a palabras y secuencias, sin evaluar capacidades ni exigir imitación.',
   observe:'Quedate con el momento de lectura, sin medir cuánto tiempo miró el libro.',
   ifNo:'Si necesita una pausa o descanso, cerrá el libro y retomá otro día si se da naturalmente.',
   skill:'Escucha de palabras y secuencias narrativas'
  }
 },
 'baby-late':{
  conectar:{
   title:'Una canción con tu gesto favorito',
   intro:'Vas a cantar algo conocido e incorporar un gesto suave propio, sin pedir que el bebé lo imite ni intentar provocar una reacción.',
   setup:'Sentate cerca del bebé en una postura estable y segura. No uses objetos ni hagas movimientos sobre su cuerpo.',
   opening:'«Te canto un poquito y hago este gesto con mi mano.»',
   steps:['Elegí una canción breve y acompañá una línea con un gesto lento de tu propia mano, sin tocar ni dirigir las manos del bebé.','Terminá con una sonrisa o una frase suave y dejá que el momento se cierre cuando sea natural.'],
   example:'Podés tararear una melodía y dibujar un círculo en el aire con tu mano. No acerques la mano a su cara ni pidas que copie el círculo.',
   why:'El juego ofrece un momento alegre de tu voz y tu presencia, sin medir destrezas ni convertir la interacción en una tarea.',
   observe:'Valorá si el encuentro fue cómodo, incluso cuando prefirió mirar otra cosa.',
   ifNo:'Si aparece incomodidad o sueño, dejá el gesto y acompañá lo que necesite.',
   skill:'no aplica'
  },
  comprender:{
   title:'Tu historia de las cosas de hoy',
   intro:'Le contarás con palabras sencillas algo que compartieron durante el día, dejando espacio para que el encuentro siga su ritmo.',
   setup:'Buscá un momento en que el bebé esté cómodo y acompañado. No necesitás objetos ni modificar su postura.',
   opening:'«¿Sabés qué hicimos hoy? Te lo cuento en una historia cortita.»',
   steps:['Recordá una escena cotidiana sencilla que realmente hayan compartido y contala con una o dos frases.','Hacé una pausa natural y terminá si el bebé necesita descanso o atención. No repitas la historia para comprobar una respuesta.'],
   example:'Podés decir «Hoy entró el sol por la ventana y la habitación quedó iluminada». Después quedate cerca y dejá que la historia termine.',
   why:'Elegir el momento y adaptar su duración a la comodidad del bebé te ayuda a acompañar su ritmo sin interpretar señales aisladas como conclusiones.',
   observe:'Recordá qué forma de acompañamiento resultó cómoda para ambos, sin buscar evidencias.',
   ifNo:'Si hoy prefiere otra cosa, dejá el cuento sin insistir.',
   skill:'no aplica'
  },
  sembrar:{
   title:'Una pequeña narración de lo cotidiano',
   intro:'Vas a unir dos acciones familiares en una historia hablada, ofreciendo palabras y secuencias sin pedir que el bebé las repita.',
   setup:'Elegí un momento tranquilo con el bebé seguro y acompañado. No necesitás materiales especiales.',
   opening:'«Te cuento una historia de dos momentos: primero y después.»',
   steps:['Narrá una acción cotidiana que ocurrió de verdad, en una frase sencilla y con voz natural.','Agregá una segunda frase con «después» y cerrá; no busques una reacción ni evalúes si comprendió.'],
   example:'Podés contar «Primero abrimos la ventana. Después escuchamos la lluvia». Si nada de eso pasó, elegí otra situación real y sencilla.',
   why:'Escuchar frases ligadas a hechos familiares ofrece oportunidades naturales de exposición al lenguaje y a una secuencia, en un momento de compañía.',
   observe:'Disfrutá el intercambio sin interpretar gestos como una prueba de comprensión.',
   ifNo:'Si necesita descansar, dejá el relato para otra oportunidad.',
   skill:'Escucha de frases y secuencias de acciones'
  }
 },
 'toddler':{
  conectar:{
   title:'Un paseo con dos descubrimientos',
   intro:'Van a recorrer un rincón conocido y elegir juntos dos cosas agradables para mirar, sin apuro ni obligación de continuar.',
   setup:'Elegí un espacio cotidiano seguro, dentro de casa o en un lugar tranquilo, con supervisión cercana. No necesitás materiales.',
   opening:'«¿Vemos juntos dos cosas lindas de este lugar? Podemos parar cuando quieras.»',
   steps:['Mostrá algo sencillo que esté a la vista, como una ventana o una planta fuera de su alcance, y nombralo.','Dejá espacio para que señale o mire lo que prefiera, si tiene ganas; acompañá ese interés sin forzarlo.'],
   example:'Podés decir «A mí me gusta cómo entra la luz por acá». Si quiere mirar otra cosa, acompañalo y nombrá esa elección.',
   why:'Compartir una exploración guiada por su interés ofrece presencia y oportunidad de elegir sin convertir el paseo en una prueba.',
   observe:'Disfrutá alguna elección espontánea si surge, sin esperar que ocurra.',
   ifNo:'Si necesita descanso o no quiere recorrer, quedate a compartir el lugar sin proponer más cosas.',
   skill:'no aplica'
  },
  comprender:{
   title:'La página que elegimos hoy',
   intro:'Van a compartir un libro de imágenes, dejando que decida si quiere continuar, cambiar de página o simplemente escuchar.',
   setup:'Elegí un libro infantil de páginas resistentes apropiado para su edad y sostenelo con supervisión en un lugar cómodo.',
   opening:'«¿Querés que veamos este libro? Vos podés elegir por dónde empezamos.»',
   steps:['Ofrecé mirar una página y nombrá un detalle del dibujo sin pedir que lo encuentre o lo señale.','Si manifiesta ganas de pasar de página o detenerse, acompañá esa elección. Cerrá el libro con calma cuando termine.'],
   example:'En una página con animales, podés decir «Hay una vaca entre las flores». Si elige otra página, seguí sin devolverlo a la anterior.',
   why:'Responder a una elección cotidiana te permite conocer qué le interesa en ese momento, sin exigir explicaciones ni respuestas.',
   observe:'Fijate si surge una elección espontánea, sin convertirla en un resultado.',
   ifNo:'Si no tiene ganas del libro, guardalo y elegí otro momento de compañía.',
   skill:'no aplica'
  },
  sembrar:{
   title:'La historia que empieza con un dibujo',
   intro:'Van a inventar una historia corta mirando un dibujo conocido, ofreciendo la posibilidad de agregar una palabra, gesto o idea si quiere.',
   setup:'Buscá un libro con imágenes grandes y seguras para su edad. El adulto sostiene el libro y acompaña todo el tiempo.',
   opening:'«Mirá esta imagen. Yo cuento un pedacito y vos podés agregar algo si querés.»',
   steps:['Elegí una página y empezá un relato breve nombrando un personaje y una acción.','Hacé una pausa natural; si aparece una idea, incorporala. Si no, cerrá la historia con una segunda frase sencilla.'],
   example:'Podés decir «Un perrito salió a pasear y encontró una hoja». Si hace un sonido o señala algo, seguí esa idea sin pedirle repetirla.',
   why:'Escuchar y, si desea, contribuir a una historia sencilla ofrece una oportunidad de expresión espontánea, sin transformar el juego en un examen.',
   observe:'Disfrutá la historia que compartieron, tenga o no una intervención propia.',
   ifNo:'Si no quiere mirar el libro, guardalo sin insistir.',
   skill:'Expresión espontánea de ideas o sonidos'
  }
 },
 'child-early':{
  conectar:{
   title:'Dos personajes y un encuentro inesperado',
   intro:'Van a inventar dos personajes que se cruzan y descubrir juntos qué sucede, dejando que la historia cambie según sus ideas.',
   setup:'Buscá una hoja y dos lápices en la mesa, o jueguen hablando si no hay papel. Reservá unos diez minutos.',
   opening:'«¿Inventamos dos personajes, uno cada quien, y vemos qué pasa cuando se encuentran?»',
   steps:['Dejá que elija su personaje y contale cuál elegís vos. Pueden dibujarlos o simplemente describirlos.','Hacé que tu personaje salude y seguí lo que proponga, sin corregir sus ideas. Denle juntos un final breve.'],
   example:'Si inventa un gato que vive en una nave, tu personaje puede preguntarle «¿Puedo visitar tu planeta?». Dejá que decida qué ocurre.',
   why:'Seguir su imaginación sin decidir por él abre un momento de juego compartido en el que sus decisiones tienen lugar.',
   observe:'Recordá una ocurrencia que te haya sorprendido, sin pedir que explique por qué la eligió.',
   ifNo:'Si prefiere otro juego o no tiene ganas, dejá la propuesta y acompañá una elección suya.',
   skill:'no aplica'
  },
  comprender:{
   title:'Una elección con una buena razón',
   intro:'Van a escoger entre dos pequeños planes cotidianos y charlar sobre qué los hace atractivos, sin tratar de convencer a nadie.',
   setup:'Elegí dos opciones posibles y gratuitas para compartir, como escuchar música o dibujar un rato en casa.',
   opening:'«Tenemos dos opciones para compartir: ¿cuál te gustaría más hoy?»',
   steps:['Presentá las dos opciones como invitación, no como examen, y dejá que elija o proponga una tercera.','Si tiene ganas de contarlo, escuchá qué le gusta de esa elección y hagan juntos el plan durante unos minutos.'],
   example:'Si elige dibujar en vez de escuchar música, podés responder «Me gusta esa idea; ¿querés empezar vos o empiezo yo?»',
   why:'Escuchar una preferencia real sin discutirla te ayuda a descubrir cómo quiere compartir tiempo y le muestra que sus elecciones importan.',
   observe:'Quedate con una preferencia que haya expresado espontáneamente.',
   ifNo:'Si no quiere elegir ahora, ofrecé compartir simplemente un rato tranquilo.',
   skill:'no aplica'
  },
  sembrar:{
   title:'Un plan en dos pasos para nuestra aventura',
   intro:'Van a inventar una miniaventura de dos pasos y probar el orden, permitiendo que cambie su idea cuando quiera.',
   setup:'Usen una hoja y un lápiz, o simplemente sus voces. No hace falta salir de casa ni preparar materiales.',
   opening:'«¿Inventamos una aventura que tenga dos pasos? Vos elegís qué pasa primero.»',
   steps:['Invitá a elegir un personaje y dos acciones sencillas para su aventura. Podés dibujarlas o contarlas en voz alta.','Seguí los pasos en el orden que propuso y preguntá si quiere cambiar algo; aceptá el final que elija.'],
   example:'Puede inventar «Primero el dragón cruza el puente y después encuentra una flor». Si quiere cambiar el orden, recontá la historia como decidió.',
   why:'Organizar una secuencia pequeña y modificarla si desea ofrece una práctica lúdica de planificación e iniciativa, sin puntajes ni aciertos.',
   observe:'Disfrutá cómo construye la historia, sin exigir que ordene nada de una manera específica.',
   ifNo:'Si quiere contar otra historia libremente, acompañala sin imponer pasos.',
   skill:'Planificación de una secuencia de dos acciones'
  }
 },
 'child-middle':{
  conectar:{
   title:'Dos personajes construyen una historia',
   intro:'Van a imaginar un encuentro entre dos personajes elegidos por ustedes y a construir juntos una aventura breve con un giro inesperado.',
   setup:'Una hoja y dos lápices alcanzan; también pueden hacerlo sin materiales, contando la escena de manera oral.',
   opening:'«Elegí un personaje que te guste; yo invento otro y vemos qué aventura nos sale entre los dos.»',
   steps:['Dejá que elija un personaje de alguna historia o invente uno, y elegí otro sin imponer un escenario.','Proponé un encuentro entre ambos y dejá que agregue el siguiente giro; cerrá siguiendo su idea o acordando un final juntos.'],
   example:'Si elige una criatura de un videojuego, tu personaje puede aparecer pidiendo ayuda para encontrar un camino. Su idea decide qué sucede después.',
   why:'Cuando su propuesta cambia tu parte de la historia, compartís una creación en la que su imaginación influye realmente en lo que hacés.',
   observe:'Guardá un detalle de la historia que hayan disfrutado, sin pedir un balance.',
   ifNo:'Si hoy prefiere otra actividad, no insistas con este juego.',
   skill:'no aplica'
  },
  comprender:{
   title:'Tu versión de nuestro próximo plan',
   intro:'Van a comparar dos maneras de pasar un rato juntos y elegir cuál encaja mejor con lo que tiene ganas de hacer hoy.',
   setup:'Pensá dos propuestas simples y posibles, como dibujar juntos diez minutos o dar una vuelta corta a pie.',
   opening:'«¿Qué te gustaría más hoy: crear algo juntos o salir un rato? También podés proponer otra idea.»',
   steps:['Ofrecé las opciones sin apurar una respuesta y escuchá su propuesta, aunque sea diferente de las dos iniciales.','Si quiere, preguntale qué le atrae de ese plan y hacé espacio para compartirlo, sin convertir la elección en debate.'],
   example:'Puede responder «Prefiero quedarme y dibujar». En vez de preguntar muchas veces por qué, podés decir «Perfecto, ¿dónde empezamos?»',
   why:'Conocer cómo elige pasar tiempo con vos permite adaptar la compañía a su momento real, en lugar de adivinar lo que prefiere.',
   observe:'Notá alguna elección espontánea, sin usarla como preferencia definitiva.',
   ifNo:'Si no tiene ganas de elegir, dejá las opciones para otro momento.',
   skill:'no aplica'
  },
  sembrar:{
   title:'Una misión con un problema para resolver',
   intro:'Van a inventar un pequeño obstáculo para un personaje y pensar juntos dos soluciones posibles, sin decidir cuál es la correcta.',
   setup:'Pueden jugar hablando en la mesa o dibujar en una hoja. Reservá unos diez minutos.',
   opening:'«Inventemos un personaje que tiene un problema. ¿Qué dos ideas podríamos probar?»',
   steps:['Dejá que invente un personaje y un desafío imaginario fácil de entender. Preguntá por una primera solución.','Proponé buscar otra alternativa y conversen qué podría pasar con cada una, sin premiar ni corregir respuestas.'],
   example:'Un personaje quiere cruzar un río imaginario. Puede buscar un puente o pedir ayuda a otro personaje. Su idea define el final.',
   why:'Inventar alternativas y anticipar lo que podría suceder permite practicar flexibilidad y creatividad sin convertir el encuentro en una tarea escolar.',
   observe:'Disfrutá una solución inesperada, incluso si parece extravagante.',
   ifNo:'Si no quiere resolver problemas, dejen que los personajes jueguen libremente.',
   skill:'Imaginar y comparar dos soluciones posibles'
  }
 },
 'teen':{
  conectar:{
   title:'Una canción que dice algo de nosotros',
   intro:'Van a compartir una canción o un fragmento que cada persona elija, sin juzgar gustos ni pedir explicaciones personales.',
   setup:'Busquen diez minutos en un lugar tranquilo. Si no quieren reproducir música, pueden simplemente nombrar una canción o artista.',
   opening:'«¿Te pinta mostrarme una canción que te guste? Yo después elijo una que me acompañó esta semana.»',
   steps:['Invitá a elegir una canción, un artista o una frase musical, sin exigir que muestre su teléfono o cuentas.','Compartí también una elección propia y escuchá la suya con respeto; cerrá sin calificar cuál es mejor.'],
   example:'Si nombra una banda que no conocés, podés decir «No la tenía; me interesa saber qué te gusta de ese sonido», sin interrogatorio.',
   why:'Compartir gustos por decisión propia abre una conversación de igual a igual y demuestra interés sin invadir su intimidad.',
   observe:'Recordá algo que hayas descubierto sin convertirlo en una pregunta de seguimiento obligatoria.',
   ifNo:'Si prefiere no compartir música, respetá la decisión y dejá la invitación abierta.',
   skill:'no aplica'
  },
  comprender:{
   title:'La forma de compartir que te resulta cómoda',
   intro:'Van a conversar brevemente sobre qué tipo de compañía prefiere en un momento cotidiano, sin pedir explicaciones íntimas.',
   setup:'Buscá un momento sin apuro, como una merienda o una caminata corta; evitá hacerlo frente a otras personas.',
   opening:'«Quiero acompañarte de una manera que te resulte cómoda. ¿Hoy preferís charla, hacer algo juntos o un rato de espacio?»',
   steps:['Ofrecé las tres opciones sin presionar una respuesta ni interpretar el silencio como rechazo.','Acompañá la opción que elija si es posible, o acordá otro momento; no transformes la elección en una discusión.'],
   example:'Si responde «Prefiero estar por mi cuenta», podés decir «Dale, gracias por decírmelo. Estoy disponible cuando quieras».',
   why:'Respetar su manera de pedir compañía o espacio puede fortalecer la confianza porque su decisión tiene consecuencias reales.',
   observe:'Fijate si pudiste respetar su respuesta sin volver a insistir.',
   ifNo:'Si no quiere hablar del tema, aceptalo y seguí con normalidad.',
   skill:'no aplica'
  },
  sembrar:{
   title:'Un plan posible con dos caminos',
   intro:'Van a elegir un objetivo cotidiano pequeño y pensar dos caminos viables para intentarlo, sin convertirlo en una obligación.',
   setup:'Reservá diez minutos en un momento tranquilo. No hace falta una planilla ni entrar a ninguna aplicación.',
   opening:'«Si te sirve, podemos pensar dos maneras de hacer algo que tengas ganas de probar. Vos elegís el tema.»',
   steps:['Invitá a elegir un objetivo pequeño y voluntario, como organizar un rato libre o preparar una salida económica.','Piensen dos caminos, con ventajas diferentes. Escuchá cuál le parece más realista y dejá la decisión en sus manos.'],
   example:'Si quiere organizar un encuentro con amistades, una opción es proponer un día; otra es preguntar primero quién puede. No decidas por él.',
   why:'Comparar alternativas sobre un objetivo que realmente eligió ofrece una práctica de autonomía y planificación sin control adulto excesivo.',
   observe:'Valorá su decisión, aunque no quiera ejecutar el plan hoy.',
   ifNo:'Si no quiere planificar, cambiá de tema sin insistir.',
   skill:'Planificación autónoma y evaluación de alternativas'
  }
 }
};

const families={
 withBabyOnly:{
  title:'Un estribillo tranquilo para compartir',
  intro:'Van a compartir una canción breve con el bebé en un momento cómodo, sin esperar respuestas ni sumar una actividad exigente.',
  setup:'Elegí un lugar tranquilo donde puedas acompañarlo en una postura segura y cómoda. No necesitás música grabada ni materiales.',
  opening:'«Hoy tenemos un ratito para cantar juntos. Te voy a tararear nuestra canción.»',
  steps:['Elegí una canción sencilla que conozcas y cantá un fragmento con voz suave.','Cuando termine, quedate cerca en silencio. Si el bebé necesita cuidados, atendelos primero y cerrá el momento.'],
  example:'Podés tararear una estrofa de una canción familiar mientras lo acompañás en brazos con el sostén que necesita. No busques que imite ningún gesto.',
  why:'Compartir una canción en un momento de calma permite estar presentes en familia sin convertir las señales del bebé en resultados.',
  observe:'Recordá si fue un momento cómodo para ambos, sin medir respuestas.',
  ifNo:'Si necesita dormir, alimentarse o estar tranquilo, terminá la canción y acompañá su necesidad.'
 },
 withBaby:{
  title:'Una canción que elegimos en familia',
  intro:'Van a elegir una canción conocida para compartir unos minutos. Quienes sean mayores pueden decidir cuál; el bebé simplemente acompaña con comodidad.',
  setup:'Busquen un lugar tranquilo para sentarse. Asegurá una postura cómoda y segura para el bebé. No hace falta pantalla ni preparar objetos.',
  opening:'«¿Qué canción podríamos compartir hoy? Podemos elegir entre todos, sin apuro.»',
  steps:['Ofrecé que alguien de los mayores proponga una canción que conozcan y aceptá otra idea si surge.','Cantá un fragmento con quien tenga ganas; el bebé puede escuchar de manera tranquila y terminar cuando necesite cuidados.'],
  example:'Una persona mayor elige una canción de una película y vos empezás a tararearla. Si el bebé necesita atención, bajás la voz y lo cuidás primero.',
  why:'Compartir una decisión auténtica de quienes tienen ganas de participar ofrece una experiencia familiar sencilla, sin exigirle al bebé cumplir un papel.',
  observe:'Recordá alguna elección o momento que hayan disfrutado juntos.',
  ifNo:'Si nadie tiene ganas de cantar, podés dejar la propuesta para otro momento sin insistir.'
 },
 noBaby:{
  title:'Tres ideas para una aventura en casa',
  intro:'Van a inventar juntos una aventura breve con una idea de cada persona, sin competir por quién propone la mejor.',
  setup:'Busquen un lugar cómodo para compartir diez o quince minutos. Si quieren, tengan una hoja para dibujar; no es necesaria.',
  opening:'«¿Inventamos una aventura donde cada quien agregue una idea? Puede ser cualquier cosa que nos divierta.»',
  steps:['Invitá a cada persona a proponer un lugar, personaje o situación, y anotá las ideas solo si lo desean.','Construyan una historia corta usando las ideas que quieran y ciérrenla cuando el grupo sienta que terminó.'],
  example:'Alguien imagina una ciudad bajo el mar y otra persona agrega un tren que la recorre. Acompañá las ideas sin decidir vos toda la historia.',
  why:'Inventar algo juntos y aceptar aportes distintos ofrece un momento compartido donde cada voz puede tener lugar sin presión.',
  observe:'Guardá una ocurrencia que haya hecho sonreír a alguien.',
  ifNo:'Si alguien prefiere mirar o escuchar, puede hacerlo sin obligación de participar.'
 }
};
const safeText=value=>String(value||'').replace(/[<>{}\n\r]/g,' ').trim().slice(0,120);
export const stageFor=child=>{
 if(Number(child?.age)<2){
  const months=Number.isInteger(child.ageMonths)?child.ageMonths:Number(child.age)*12;
  if(months<4)return 'baby-early';
  if(months<12)return 'baby-middle';
  if(months<18)return 'baby-late';
  return 'toddler';
 }
 if(Number(child?.age)<6)return 'child-early';
 if(Number(child?.age)<10)return 'child-middle';
 return 'teen';
};
// Alternate safe experiences for the infant stage: no repeated book activity.
const babyMiddleUnderstand=[
 {
  title:'El pequeño noticiero de tu casa',
  intro:'En un rato tranquilo, vas a ser comentarista de las cosas que llamen naturalmente la atención de tu bebé: la luz, tu voz o lo que pasa alrededor.',
  setup:'Elegí un lugar cotidiano, con el bebé en una postura segura y cómoda. Todo lo que necesitás es tu voz y unos minutos juntos.',
  opening:'«Buenas tardes, tenemos noticias de nuestro pequeño mundo.»',
  steps:['Compartí una frase sobre algo que esté ocurriendo de verdad, como la luz que entra por la ventana.','Si su atención cambia, acompañá ese momento con calma y nombrá lo que corresponda. Cerrá el noticiero cuando sea natural.'],
  example:'Si mira hacia la ventana, podés decir «Último momento: salió el sol». Si prefiere descansar, el noticiero termina con tu compañía.',
  why:'Seguir lo que ya llama su atención te invita a descubrir cómo vive un momento cotidiano, mientras comparte tu voz y tu cercanía.',
  observe:'Notá qué situación cotidiana disfrutaron compartir hoy.',
  ifNo:'Si necesita un cuidado o descanso, priorizalo y guardá la idea para otro día.',
  skill:'no aplica'
 },
 {
  title:'El paisaje sonoro de nuestro día',
  intro:'Van a disfrutar un momento de tranquilidad escuchando los sonidos cotidianos que aparezcan, mientras le contás al bebé qué sucede.',
  setup:'Sentate en un lugar familiar con el bebé en una postura segura y cómoda. No hace falta reproducir música ni agregar sonidos.',
  opening:'«Escuchemos qué está pasando en nuestra casa hoy.»',
  steps:['Cuando aparezca un sonido cotidiano suave, nombralo en voz baja, por ejemplo si alguien habla en otra habitación.','Si el momento sigue siendo agradable, compartí otro sonido que aparezca naturalmente. Si prefiere silencio, quedate cerca.'],
  example:'Si se escucha un pájaro desde afuera, podés decir «Hay un pajarito cerca». Después seguí acompañando con tu voz o en silencio.',
  why:'Compartir el ambiente cotidiano te permite prestar atención al ritmo y la comodidad de tu bebé, sin preparar una actividad complicada.',
  observe:'Recordá qué momento de compañía les resultó agradable.',
  ifNo:'Si hay ruido molesto, cansancio o incomodidad, buscá tranquilidad y atendé lo que necesite.',
  skill:'no aplica'
 }
];
// Short, playable baby experiences. The adult performs every action; no
// equipment, forced response, physical challenge or assumed milestone.
const babyPremium={
 conectar:[
 {title:'La radio de nuestra casa',intro:'Hoy hay una radio con una sola persona invitada de honor: tu bebé. Vos sos quien presenta el programa.',
 setup:'En un momento de calma, sostené a tu bebé de forma segura y cómoda. Usá tu voz habitual, suave.',opening:'«Bienvenidos a nuestra radio: ¡hoy tenemos un programa muy especial!»',
 steps:['Contale una noticia linda y verdadera de tu día.','Inventá un saludo cantado de una línea con su nombre. Hacé una pausa natural antes de despedirte.'],
 example:'«Último momento: hoy salió el sol y tenía muchas ganas de verte». Cerrá con el saludo que inventaste.',why:'Escuchar una voz familiar en un momento agradable ofrece oportunidades de cercanía y comunicación temprana. Las pausas dejan lugar a una respuesta espontánea, si aparece.',
 adultGrowth:'Practicás hacer espacio para tu bebé en tu día y escuchar sin apurarte. La radio convierte tu presencia en un encuentro disfrutado por ambos, en lugar de una actividad que deba producir una respuesta.',
 observe:'Disfrutá el encuentro sin medir respuestas.',ifNo:'Si necesita atención o descanso, cerrá el programa y priorizá sus cuidados.',skill:'no aplica'},
 {title:'Una postal hablada de hoy',intro:'Imaginá que le mandás una postal desde este mismo día, pero en vez de escribirla se la contás a tu bebé.',
 setup:'Compartí el relato con tu bebé en una posición segura y cómoda, con voz tranquila.',opening:'«Querida personita, hoy quiero contarte algo que me hizo feliz.»',
 steps:['Elegí una escena real que quieras compartir: algo que viste o una pequeña alegría.','Contale qué disfrutaste de esa escena y qué te gusta de tener este rato juntos. Cerrá con un saludo propio.'],
 example:'«Hoy vi el cielo lleno de nubes. Y ahora mi momento favorito es estar acá con vos».',why:'Tu voz y tus expresiones cariñosas ofrecen una experiencia cotidiana de compañía y familiaridad. El vínculo se nutre de estos intercambios repetidos.',
 adultGrowth:'Practicás detenerte a reconocer pequeñas alegrías y expresar afecto con tus propias palabras. Vas haciendo de la cercanía un hábito, incluso en días ocupados.',
 observe:'Quedate con una alegría real.',ifNo:'Si necesita otra cosa, guardá la postal para otro día.',skill:'no aplica'}
 ],
 comprender:[
 {title:'El paseo de las pequeñas maravillas',intro:'Convertite en guía del pequeño mundo de tu bebé. No hay un recorrido obligatorio: lo interesante es acompañar lo que sucede naturalmente.',
 setup:'Quedate en un lugar familiar, con tu bebé en una posición segura y cómoda. Si ya está en brazos, podés compartir la vista que tengan.',opening:'«Hoy tenemos una visita especial por nuestro pequeño mundo.»',
 steps:['Nombrá un detalle real que esté a la vista, como la luz de la ventana.','Si su atención cambia espontáneamente, acompañá esa dirección con una palabra o una pausa. Terminá cuando necesite otra cosa.'],
 example:'«Mirá, qué linda luz». Si prefiere quedarse en calma, no busques otro estímulo: disfrutá ese rato.',why:'Compartir lo que ocurre alrededor ofrece oportunidades de atención compartida y comunicación. Seguir su ritmo respeta que su interés cambia de un momento a otro.',
 adultGrowth:'Practicás notar qué atrae su atención sin decidir de antemano qué debería interesarle. Así aprendés a acompañar sus preferencias y sus pausas sin interpretar una sola mirada como una conclusión.',
 observe:'Recordá una situación de compañía agradable.',ifNo:'Si necesita descansar o alimentarse, terminá la visita.',skill:'no aplica'},
 {title:'La crónica de los sonidos cotidianos',intro:'Juntos van a escuchar el ambiente tranquilo de casa mientras vos le ponés palabras a lo que ocurre naturalmente.',
 setup:'Elegí un espacio tranquilo y una posición segura. No hace falta reproducir ni provocar sonidos.',opening:'«¿Qué historias nos cuenta nuestra casa hoy?»',
 steps:['Nombrá un sonido cotidiano suave cuando aparezca naturalmente, como un pájaro afuera.','Si prefiere silencio, quedate cerca sin buscar otro sonido. Cerrá con un saludo cariñoso.'],
 example:'«Escuchamos un pajarito; ahora estamos acá tranquilos».',why:'Asociar palabras a sonidos cotidianos ofrece oportunidades de familiaridad con el lenguaje y atención compartida, sin pedir una respuesta.',
 adultGrowth:'Practicás observar el ambiente y reconocer cuándo tu bebé necesita calma en vez de más estímulos. Esa capacidad de ajustar tu acompañamiento es una herramienta de crianza sensible.',
 observe:'Notá qué contexto les resultó cómodo.',ifNo:'Si aparece incomodidad, priorizá la tranquilidad y sus cuidados.',skill:'no aplica'}
 ],
 sembrar:[
 {title:'Nuestro primer programa a dos voces',intro:'Hoy el programa es un pequeño intercambio de voces en el que vos también podés disfrutar del silencio.',
 setup:'Compartí un momento tranquilo con el bebé despierto y en posición segura, sin materiales.',opening:'«Acá estamos los dos. Yo te cuento un poquito y te escucho.»',
 steps:['Decí una frase corta sobre lo que están haciendo juntos y hacé una pausa natural.','Si aparece un sonido espontáneo, respondé con cariño a ese sonido; si no, cerrá el momento con tu voz suave.'],
 example:'«Estamos juntos en casa». Si balbucea, podés responder «Te escucho» o repetir suavemente el sonido.',why:'Alternar tu voz con una pausa ofrece oportunidades de intercambio comunicativo temprano. Responder a sonidos espontáneos ayuda a que la comunicación sea una experiencia compartida.',
 adultGrowth:'Practicás conversar sin ocupar todo el espacio. Aprender a esperar una respuesta sin exigirla te ayuda a reconocer iniciativas pequeñas y a acompañar la comunicación a su ritmo.',
 observe:'Disfrutá el intercambio, tenga o no sonidos.',ifNo:'Si necesita un cuidado o descansar, atendé eso primero.',skill:'Intercambio vocal y atención compartida'},
 {title:'El cuento de lo que pasa acá',intro:'Vas a narrar dos momentos reales de su pequeño mundo como si fueran el comienzo de un cuento familiar.',
 setup:'En un momento cotidiano de compañía, con tu bebé en una postura segura, usá tu voz natural.',opening:'«Había una vez un día como el de hoy.»',
 steps:['Contá una acción que hayan compartido de verdad con una frase sencilla.','Agregá una segunda frase sobre lo que pasó después. Dejá una pausa natural y cerrá con cariño.'],
 example:'«Primero entró la luz por la ventana. Después nos quedamos juntos un ratito», si eso realmente ocurrió.',why:'Escuchar palabras relacionadas con hechos cotidianos ofrece oportunidades de familiaridad con el lenguaje y las secuencias. No hace falta que pueda entender el relato completo.',
 adultGrowth:'Practicás poner palabras a lo que tu bebé vive y dejar espacio a su atención. Es una manera de incluirlo en la vida cotidiana en lugar de hacer de cada aprendizaje una tarea.',
 observe:'Valorá el rato compartido.',ifNo:'Si necesita otra cosa, dejá el cuento para otro momento.',skill:'Familiaridad con palabras y secuencias'}
 ]
};

function rotatingReserve(options,recent){
 const history=Array.isArray(recent)?recent:[];
 const lastIndex=option=>history.findLastIndex(m=>m?.title===option.title);
 return options.reduce((best,option)=>lastIndex(option)<lastIndex(best)?option:best);
}
const allowedKind=new Set(['conectar','comprender','sembrar']);
export function curatedMission(child,kind,monthlyGoal,recent=[]){
 if(!allowedKind.has(kind))throw Error('huella_fallback_invalid_kind');
 const stage=stageFor(child);
 let source=missions[stage]?.[kind];
 if(stage==='baby-early'||stage==='baby-middle'){
  // Prefer the more playful reserve; continue rotating based on prior titles.
  const options=[...babyPremium[kind],...(stage==='baby-middle'&&kind==='comprender'?babyMiddleUnderstand:[])];
  source=rotatingReserve(options,recent);
 }
 if(!source)throw Error('huella_fallback_missing_stage');
 const target=safeText(child?.goal)||safeText(child?.interests?.[0])||safeText(monthlyGoal)||'compartir tiempo';
 return {...structuredClone(source),kind,target,source:'curated_safe_alternative'};
}
export function curatedFamily(children){
 const withBaby=children.some(c=>Number(c.age)<2);
 const hasOlder=children.some(c=>Number(c.age)>=2);
 const key=withBaby?(hasOlder?'withBaby':'withBabyOnly'):'noBaby';
 return {...structuredClone(families[key]),kind:'familiar',source:'curated_safe_alternative'};
}


 // A small reviewed reserve of genuinely different mechanics. No objects or
 // assumptions about infant motor abilities; older children choose participation.
const noveltyReserve={
 infant:{
  conectar:{
   title:'Un abrazo con palabras para hoy',
   intro:'Compartí un ratito de cercanía y contale una cosa concreta que disfrutás de tener a tu bebé en tu vida.',
   setup:'Elegí un momento tranquilo y una postura segura con el sostén habitual.',
   opening:'«Qué lindo compartir este ratito con vos.»',
   steps:['Nombrá algo real de hoy que quieras recordar, con voz suave.','Quedate cerca un momento y seguí con los cuidados que necesite.'],
   example:'Podés decir «Me encanta tenerte cerca cuando llego a casa».',
   why:'Poner en palabras tu cariño hace de un momento habitual una ocasión para estar presente.',
   observe:'Guardá para vos algo lindo de ese rato.',
   ifNo:'Si necesita un cuidado, atendelo primero.',skill:'no aplica'
  },
  comprender:{
   title:'El rincón tranquilo de nuestro día',
   intro:'Elegí un momento habitual de descanso compartido para descubrir qué ambiente les resulta agradable.',
   setup:'Sentate cerca del bebé en un lugar cómodo y seguro, sin cambiar su postura.',
   opening:'«Hoy nos quedamos acá cerquita un ratito.»',
   steps:['Compartí unos minutos de calma en un ambiente familiar, sin preparar un juego.','Acompañá sus necesidades habituales y pensá qué momento del día les permite estar más tranquilos.'],
   example:'Quizás disfruten estar cerca después de un cuidado cotidiano.',
   why:'Reconocer qué momentos cotidianos resultan cómodos ayuda a hacer lugar a la cercanía.',
   observe:'Recordá el contexto que les resultó agradable.',
   ifNo:'Si necesita otra cosa, acompañá ese cuidado.',skill:'no aplica'
  },
  sembrar:{
   title:'Las palabras de nuestro pequeño ritual',
   intro:'En un cuidado habitual, nombrá con palabras sencillas lo que están haciendo juntos.',
   setup:'Elegí un momento cotidiano en el que puedas dedicarle atención sin distraerte.',
   opening:'«Ahora estamos acá juntos, te cuento lo que hacemos.»',
   steps:['Mientras realizás el cuidado habitual con seguridad, nombrá una acción familiar en voz suave.','Dejá una pausa natural y continuá con lo que necesite, compartiendo otras palabras si el momento se presta.'],
   example:'Al prepararse para salir, podés decir «Acá está tu ropa, nos preparamos».',
   why:'Escuchar palabras vinculadas a una situación real ofrece oportunidades de familiaridad con el lenguaje.',
   observe:'Disfrutá ese intercambio cotidiano.',
   ifNo:'Si hay cansancio o malestar, priorizá sus cuidados.',skill:'Familiaridad con el lenguaje cotidiano'
  }
 },
 older:{
  conectar:{
   title:'El premio absurdo del día',
   intro:'Entréguense mutuamente un premio imaginario por una cosa graciosa o admirable que realmente haya pasado.',
   setup:'Busquen unos minutos juntos, sin preparar materiales ni comprar nada.',
   opening:'«Hoy tenemos una ceremonia de premios, ¿inventamos dos categorías?»',
   steps:['Cada quien inventa una categoría divertida y cuenta por qué se la entregaría a la otra persona.','Cierren con un discurso de agradecimiento de una frase, si les divierte.'],
   example:'Premio a la mejor ocurrencia en la mesa o a quien hizo reír a alguien.',
   why:'Reconocer pequeños detalles reales permite expresar cariño y compartir humor.',
   observe:'Quedate con alguna cualidad que valoraron.',
   ifNo:'Si no hay ganas de jugar, compartí un reconocimiento sincero.',skill:'no aplica'
  },
  comprender:{
   title:'El menú de una tarde perfecta',
   intro:'Cada quien inventa un menú de momentos para una tarde libre, con actividades que de verdad disfrutaría.',
   setup:'Conversen en un lugar cómodo; no hace falta escribir ni hacer los planes hoy.',
   opening:'«Si pudiéramos elegir una tarde para nosotros, ¿qué tendría?»',
   steps:['Propongan un comienzo, una actividad central y un cierre que les gusten.','Escuchá qué elegiría la otra persona y compartí tu propio menú.'],
   example:'Una merienda, un paseo corto y un rato de tranquilidad pueden ser tres platos.',
   why:'Descubrir qué compañía y momentos prefiere abre oportunidades para compartir de una manera que le importe.',
   observe:'Recordá una preferencia que no conocías.',
   ifNo:'Si hoy no quiere conversar, compartí tu idea sin pedir una respuesta.',skill:'no aplica'
  },
  sembrar:{
   title:'La redacción de buenas noticias',
   intro:'Inventen un breve boletín con una noticia real y positiva de su día, cada quien con su propio enfoque.',
   setup:'Reservá unos minutos para conversar; no hace falta grabar ni publicar.',
   opening:'«Hoy somos una redacción: ¿qué buena noticia merece aparecer?»',
   steps:['Cada quien elige una situación real que quiera contar y le pone un título.','Compartan el titular y una explicación breve, dejando que la otra persona elija cómo contar la suya.'],
   example:'Una noticia podría ser que alguien ayudó a otra persona o terminó algo que quería hacer.',
   why:'Elegir una noticia y explicarla en sus propias palabras ofrece práctica de comunicación y selección de ideas.',
   observe:'Valorá cómo decidió contar su noticia.',
   ifNo:'Si no quiere jugar, contá tu propia buena noticia y seguí con el día.',skill:'Comunicación de ideas propias'
  }
 }
};
export function noveltyMissionCandidates(child,kind,monthlyGoal,recent=[]){
 const stage=stageFor(child);
 const target=safeText(child?.goal)||safeText(child?.interests?.[0])||safeText(monthlyGoal)||'compartir tiempo';
 const extra=noveltyReserve[Number(child.age)<2?'infant':'older'][kind];
 const alternatives=[curatedMission(child,kind,monthlyGoal,recent),missions[stage]?.[kind],extra];
 if(stage==='baby-early'||stage==='baby-middle')alternatives.push(...babyPremium[kind]);
 if(stage==='baby-middle'&&kind==='comprender')alternatives.push(...babyMiddleUnderstand);
 return alternatives.filter(Boolean).map(m=>({...structuredClone(m),kind,target,source:'curated_safe_alternative'}));
}
export function noveltyFamilyCandidates(children){
 return [curatedFamily(children),{
  kind:'familiar',source:'curated_safe_alternative',
  title:'La gala de las pequeñas alegrías',
  intro:'Celebren un pequeño momento real del día con un reconocimiento divertido para cada integrante que quiera participar.',
  setup:'Compartan unos minutos en un lugar cómodo; el bebé puede acompañar en una postura segura con sus cuidados habituales.',
  opening:'«Hoy celebramos las pequeñas cosas lindas que pasaron.»',
  steps:['Invitá a quienes quieran a contar algo agradable del día, por pequeño que sea.','Inventen un reconocimiento gracioso o cariñoso para ese momento; el bebé puede simplemente compartir la cercanía.'],
  example:'Alguien puede recibir el reconocimiento a la sonrisa más contagiosa de la tarde.',
  why:'Celebrar detalles reales permite compartir afecto y conocer qué valoró cada integrante.',
  observe:'Quédense con una alegría que quieran recordar.',
  ifNo:'Si hoy no se da, compartí una alegría propia en el momento oportuno.'
 }];
}
