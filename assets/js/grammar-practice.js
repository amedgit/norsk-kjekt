/* Norsk Kjekt — ejercicios de gramática escritos a mano.
   Se añaden a los dos ejercicios originales de cada tema. No se generan
   automáticamente: cada frase y cada distractor están pensados para el tema. */

window.GRAMMAR_PRACTICE = {
  pronomen: [
    { type: 'mcq', prompt: '¿Qué pronombre sustituye a «Lucía»?', options: ['Jeg', 'Hun', 'Han', 'Vi'], answer: 1, explain: '«Hun» = ella. «Han» = él.' },
    { type: 'gap', prompt: 'Completa con «yo»:', sentence: '___ er lærer.', answers: ['Jeg'], bank: ['Jeg', 'Du', 'Hun'], es: 'Yo soy profesor.', explain: '«Jeg» es la forma de sujeto para «yo».' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Hun', 'er', 'fra', 'Norge.'], es: 'Ella es de Noruega.', explain: 'Sujeto + verbo + origen.' },
    { type: 'odd', prompt: '¿Cuál NO es un pronombre de sujeto?', options: ['jeg', 'du', 'meg', 'vi'], answer: 2, explain: '«Meg» es pronombre objeto; como sujeto se usa «jeg».' },
    { type: 'match', prompt: 'Empareja cada pronombre con su significado:', pairs: [{ a: 'jeg', b: 'yo' }, { a: 'du', b: 'tú' }, { a: 'han', b: 'él' }, { a: 'hun', b: 'ella' }], explain: 'Los cuatro pronombres de sujeto más frecuentes.' },
    { type: 'fix', prompt: 'Toca la palabra que sobra:', sentence: 'Jeg heter er Lucía.', wrong: 2, correct: 'Jeg heter Lucía.', es: 'Me llamo Lucía.', explain: '«Å hete» ya significa «llamarse»; no necesita «er».' }
  ],

  'vaere-ha': [
    { type: 'mcq', prompt: 'Jeg ___ 28 år.', options: ['er', 'har', 'heter'], answer: 0, explain: 'La edad se dice con «er»: Jeg er 28 år.' },
    { type: 'gap', prompt: 'Completa con el verbo correcto:', sentence: 'Hun ___ en bil.', answers: ['har'], bank: ['har', 'er', 'bor'], es: 'Ella tiene un coche.', explain: '«Å ha» = tener. «Hun har» = ella tiene.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Vi', 'er', 'i', 'Norge.'], es: 'Estamos en Noruega.', explain: '«Er» es la forma de «være» para todas las personas.' },
    { type: 'mcq', prompt: '¿Qué significa «Jeg har en hund»?', options: ['Tengo un perro', 'Soy un perro', 'Estoy en casa', 'Me llamo Hund'], answer: 0, explain: '«Har» viene de «å ha», tener.' },
    { type: 'odd', prompt: '¿Cuál NO completa la frase con «er»?', options: ['student', 'i Norge', '28 år', 'en bil'], answer: 3, explain: 'Para poseer un coche se usa «har»: Jeg har en bil.' },
    { type: 'memory', prompt: 'Encuentra las parejas:', pairs: [{ a: 'Jeg er', b: 'yo soy' }, { a: 'Jeg har', b: 'yo tengo' }, { a: 'Hun er', b: 'ella es' }], explain: 'Dos verbos básicos, dos significados.' }
  ],

  ordstilling: [
    { type: 'mcq', prompt: 'Elige la frase correcta:', options: ['I dag leser jeg en bok.', 'I dag jeg leser en bok.', 'I dag leser en bok jeg.'], answer: 0, explain: 'El verbo va en segunda posición: I dag leser jeg...' },
    { type: 'gap', prompt: 'Completa la frase:', sentence: 'Nå ___ hun i Oslo.', answers: ['bor'], bank: ['bor', 'bo', 'bodde'], es: 'Ahora ella vive en Oslo.', explain: '«Nå» ocupa la primera posición y el verbo va justo después.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Kanskje', 'kommer', 'han', 'senere.'], es: 'Quizá venga más tarde.', explain: '«Kanskje» + verbo + sujeto.' },
    { type: 'mcq', prompt: '¿Dónde va el verbo en una frase principal?', options: ['Antes del sujeto', 'Después del sujeto', 'Al final', 'Siempre antes del objeto directo'], answer: 1, explain: 'En una frase normal, sujeto + verbo. Si algo va delante, el verbo pasa a segunda posición.' },
    { type: 'match', prompt: 'Empareja los adverbios:', pairs: [{ a: 'I dag', b: 'hoy' }, { a: 'Nå', b: 'ahora' }, { a: 'Kanskje', b: 'quizá' }, { a: 'senere', b: 'más tarde' }], explain: 'Todos pueden abrir la frase y provocar la regla V2.' },
    { type: 'transform', prompt: 'Corrige el orden:', source: 'I dag jeg leser en bok.', answers: ['I dag leser jeg en bok.'], hint: 'El verbo va en segunda posición.', es: 'Hoy leo un libro.', explain: 'Cuando «I dag» abre la frase, el verbo pasa delante del sujeto.' }
  ],

  sporsmal: [
    { type: 'mcq', prompt: 'Elige la pregunta correcta:', options: ['Hvor bor du?', 'Hvor du bor?', 'Bor du hvor?'], answer: 0, explain: 'En las preguntas, el verbo va antes del sujeto.' },
    { type: 'gap', prompt: 'Completa la pregunta:', sentence: '___ heter du?', answers: ['Hva'], bank: ['Hva', 'Hvor', 'Hvem'], es: '¿Cómo te llamas?', explain: '«Hva heter du?» es la pregunta fija para el nombre.' },
    { type: 'order', prompt: 'Ordena la pregunta:', words: ['Hvorfor', 'lærer', 'du', 'norsk?'], es: '¿Por qué aprendes noruego?', explain: 'Palabra interrogativa + verbo + sujeto.' },
    { type: 'match', prompt: 'Empareja las palabras interrogativas:', pairs: [{ a: 'hva', b: 'qué' }, { a: 'hvor', b: 'dónde' }, { a: 'hvorfor', b: 'por qué' }, { a: 'hvem', b: 'quién' }], explain: 'Cuatro preguntas que aparecen todo el tiempo.' },
    { type: 'odd', prompt: '¿Cuál NO es una palabra interrogativa?', options: ['hva', 'hvor', 'hvem', 'heter'], answer: 3, explain: '«Heter» es un verbo: llamarse.' },
    { type: 'transform', prompt: 'Corrige la pregunta:', source: 'Hvor du bor?', answers: ['Hvor bor du?'], hint: 'Verbo antes del sujeto.', es: '¿Dónde vives?', explain: 'La pregunta correcta invierte sujeto y verbo.' }
  ],

  negasjon: [
    { type: 'mcq', prompt: 'Elige la frase correcta:', options: ['Jeg bor ikke her.', 'Jeg ikke bor her.', 'Jeg bor her ikke.'], answer: 0, explain: '«Ikke» va después del verbo.' },
    { type: 'gap', prompt: 'Completa con «nunca»:', sentence: 'Jeg har ___ vært der.', answers: ['aldri'], bank: ['aldri', 'ikke', 'ingen'], es: 'Nunca he estado allí.', explain: '«Aldri» = nunca; «ikke» = no.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Jeg', 'bor', 'ikke', 'i', 'Oslo.'], es: 'No vivo en Oslo.', explain: 'Sujeto + verbo + ikke + lugar.' },
    { type: 'mcq', prompt: '¿Qué significa «Hun snakker ikke norsk»?', options: ['Ella no habla noruego', 'Ella habla noruego', 'Ella nunca habla noruego', 'Ella no entiende noruego'], answer: 0, explain: '«Ikke» niega el verbo: no habla.' },
    { type: 'match', prompt: 'Empareja las negaciones:', pairs: [{ a: 'ikke', b: 'no' }, { a: 'aldri', b: 'nunca' }, { a: 'ingen', b: 'nadie/ninguno' }, { a: 'ikke noe', b: 'nada' }], explain: 'Cada palabra niega de una manera distinta.' },
    { type: 'transform', prompt: 'Corrige el orden:', source: 'Jeg ikke bor her.', answers: ['Jeg bor ikke her.'], hint: '«Ikke» va después del verbo.', es: 'No vivo aquí.', explain: 'El orden es sujeto + verbo + ikke.' }
  ],

  artikler: [
    { type: 'mcq', prompt: 'Elige el artículo correcto:', options: ['en hus', 'et hus', 'ei hus'], answer: 1, explain: '«Hus» es neutro: et hus.' },
    { type: 'gap', prompt: 'Completa con el artículo:', sentence: 'Jeg har ___ bil.', answers: ['en'], bank: ['en', 'et', 'ei'], es: 'Tengo un coche.', explain: '«Bil» es masculino: en bil.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Huset', 'er', 'stort.'], es: 'La casa es grande.', explain: 'El sufijo -et marca definido neutro.' },
    { type: 'odd', prompt: '¿Cuál NO lleva «et»?', options: ['hus', 'barn', 'eple', 'bil'], answer: 3, explain: '«Bil» es masculino: en bil.' },
    { type: 'match', prompt: 'Empareja artículo y significado:', pairs: [{ a: 'en bil', b: 'un coche' }, { a: 'et hus', b: 'una casa' }, { a: 'bilen', b: 'el coche' }, { a: 'huset', b: 'la casa' }], explain: 'El artículo y el sufijo definido van juntos.' },
    { type: 'memory', prompt: 'Encuentra las parejas:', pairs: [{ a: 'en', b: 'un/una (común)' }, { a: 'et', b: 'un/una (neutro)' }, { a: 'bilen', b: 'el coche' }, { a: 'huset', b: 'la casa' }], explain: 'Género y forma definida.' }
  ],

  flertall: [
    { type: 'mcq', prompt: 'Elige el plural correcto:', options: ['to biler', 'to bils', 'to bile'], answer: 0, explain: '«Bil» hace el plural en -er: biler.' },
    { type: 'gap', prompt: 'Completa el plural:', sentence: 'Det er mange ___ her.', answers: ['hus'], bank: ['hus', 'huser', 'huset'], es: 'Hay muchas casas aquí.', explain: '«Hus» no cambia en plural: et hus, mange hus.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Barna', 'leker', 'ute.'], es: 'Los niños juegan fuera.', explain: '«Barna» es el plural definido irregular de «barn».' },
    { type: 'odd', prompt: '¿Cuál NO es plural?', options: ['biler', 'bøker', 'barn', 'bil'], answer: 3, explain: '«Bil» es singular; «barn» puede ser plural.' },
    { type: 'match', prompt: 'Empareja los plurales:', pairs: [{ a: 'biler', b: 'coches' }, { a: 'hus', b: 'casas' }, { a: 'barn', b: 'niños' }, { a: 'bøker', b: 'libros' }], explain: 'Tres formas distintas de plural.' },
    { type: 'fix', prompt: 'Toca la palabra equivocada:', sentence: 'to bils', wrong: 1, correct: 'to biler', es: 'Dos coches.', explain: 'El plural de «bil» es «biler», no «bils».' }
  ],

  presens: [
    { type: 'mcq', prompt: 'Jeg ___ en bok.', options: ['leser', 'les', 'lese'], answer: 0, explain: 'La forma de presente es «leser» para todas las personas.' },
    { type: 'gap', prompt: 'Completa el presente:', sentence: 'Vi ___ mat.', answers: ['kjøper'], bank: ['kjøper', 'kjøpe', 'kjøpte'], es: 'Compramos comida.', explain: '«Kjøper» es presente; «kjøpte» es pasado.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Hun', 'bor', 'i', 'Oslo.'], es: 'Ella vive en Oslo.', explain: 'Presente regular en -r.' },
    { type: 'odd', prompt: '¿Cuál NO está en presente?', options: ['leser', 'bor', 'kjøper', 'kjøpte'], answer: 3, explain: '«Kjøpte» es pasado.' },
    { type: 'match', prompt: 'Empareja los verbos:', pairs: [{ a: 'leser', b: 'leo' }, { a: 'bor', b: 'vivo' }, { a: 'kjøper', b: 'compro' }, { a: 'snakker', b: 'hablo' }], explain: 'Todos están en presente.' },
    { type: 'fix', prompt: 'Toca la palabra que sobra:', sentence: 'Jeg er leser.', wrong: 1, correct: 'Jeg leser.', es: 'Leo.', explain: 'El presente no necesita «er» delante del verbo.' }
  ],

  modaler: [
    { type: 'mcq', prompt: 'Jeg kan ___.', options: ['svømme', 'å svømme', 'svømmer'], answer: 0, explain: 'Después de un modal, el verbo va en infinitivo sin «å».' },
    { type: 'gap', prompt: 'Completa la frase:', sentence: 'Du må ___.', answers: ['vente'], bank: ['vente', 'venter', 'å vente'], es: 'Tienes que esperar.', explain: '«Må» + infinitivo sin «å».' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Vi', 'skal', 'reise', 'i', 'morgen.'], es: 'Vamos a viajar mañana.', explain: '«Skal» expresa futuro o intención.' },
    { type: 'odd', prompt: '¿Cuál NO es un verbo modal?', options: ['kan', 'må', 'skal', 'reiser'], answer: 3, explain: '«Reiser» es un verbo normal: viajar.' },
    { type: 'match', prompt: 'Empareja los modales:', pairs: [{ a: 'kan', b: 'puedo/sé' }, { a: 'må', b: 'tengo que' }, { a: 'skal', b: 'voy a' }, { a: 'vil', b: 'quiero' }], explain: 'Cuatro modales básicos.' },
    { type: 'fix', prompt: 'Toca la palabra que sobra:', sentence: 'Jeg kan å svømme.', wrong: 2, correct: 'Jeg kan svømme.', es: 'Sé nadar.', explain: 'Con los modales no se usa «å» delante del infinitivo.' }
  ],

  eiendomsord: [
    { type: 'mcq', prompt: 'Elige el posesivo correcto:', options: ['Min hus er gammelt.', 'Mitt hus er gammelt.', 'Mine hus er gammelt.'], answer: 1, explain: '«Hus» es neutro: mitt hus.' },
    { type: 'gap', prompt: 'Completa con «mi»:', sentence: 'Det er ___ bil.', answers: ['min'], bank: ['min', 'mitt', 'mine'], es: 'Es mi coche.', explain: '«Bil» es masculino: min bil.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Bøkene', 'mine', 'er', 'nye.'], es: 'Mis libros son nuevos.', explain: 'Con plural se usa «mine».' },
    { type: 'odd', prompt: '¿Cuál NO es correcto con «hus»?', options: ['mitt hus', 'et hus', 'store hus', 'en hus'], answer: 3, explain: '«Hus» es neutro: et hus, no en hus.' },
    { type: 'match', prompt: 'Empareja los posesivos:', pairs: [{ a: 'min bil', b: 'mi coche' }, { a: 'mitt hus', b: 'mi casa' }, { a: 'mine bøker', b: 'mis libros' }, { a: 'din bil', b: 'tu coche' }], explain: 'El posesivo cambia según género y número.' },
    { type: 'memory', prompt: 'Encuentra las parejas:', pairs: [{ a: 'min', b: 'mi (masc.)' }, { a: 'mitt', b: 'mi (neutro)' }, { a: 'mine', b: 'mis' }, { a: 'din', b: 'tu' }], explain: 'Tres formas de «mi» y una de «tu».' }
  ],

  preposisjoner: [
    { type: 'mcq', prompt: 'Jeg bor ___ Norge.', options: ['i', 'på', 'til'], answer: 0, explain: 'Con países se usa «i»: i Norge.' },
    { type: 'gap', prompt: 'Completa con la preposición:', sentence: 'Vi reiser ___ Oslo.', answers: ['til'], bank: ['til', 'i', 'på'], es: 'Viajamos a Oslo.', explain: '«Til» indica destino.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Hun', 'går', 'på', 'jobb.'], es: 'Ella va al trabajo.', explain: '«På jobb» es una colocación fija.' },
    { type: 'odd', prompt: '¿Cuál NO es una preposición?', options: ['i', 'på', 'til', 'jobb'], answer: 3, explain: '«Jobb» es un sustantivo: trabajo.' },
    { type: 'match', prompt: 'Empareja las preposiciones:', pairs: [{ a: 'i', b: 'en' }, { a: 'på', b: 'en/sobre' }, { a: 'til', b: 'a' }, { a: 'fra', b: 'de' }], explain: 'Las cuatro preposiciones más frecuentes.' },
    { type: 'memory', prompt: 'Encuentra las parejas:', pairs: [{ a: 'i Norge', b: 'en Noruega' }, { a: 'på jobb', b: 'en el trabajo' }, { a: 'til Oslo', b: 'a Oslo' }, { a: 'fra Spania', b: 'de España' }], explain: 'Preposición + lugar.' }
  ],

  preteritum: [
    { type: 'mcq', prompt: 'I går ___ jeg hjemme.', options: ['jobbet', 'jobber', 'jobbe'], answer: 0, explain: '«I går» pide pasado: jobbet.' },
    { type: 'gap', prompt: 'Completa en pasado:', sentence: 'Hun ___ en bok.', answers: ['kjøpte'], bank: ['kjøpte', 'kjøper', 'kjøpe'], es: 'Ella compró un libro.', explain: '«Kjøpte» es el pasado de «kjøpe».' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Vi', 'var', 'i', 'Oslo.'], es: 'Estuvimos en Oslo.', explain: '«Var» es el pasado de «være».' },
    { type: 'odd', prompt: '¿Cuál NO está en pasado?', options: ['kjøpte', 'jobbet', 'var', 'kjøper'], answer: 3, explain: '«Kjøper» es presente.' },
    { type: 'match', prompt: 'Empareja los pasados:', pairs: [{ a: 'gikk', b: 'fui' }, { a: 'kjøpte', b: 'compró' }, { a: 'var', b: 'estuve/fue' }, { a: 'jobbet', b: 'trabajé' }], explain: 'Pasados regulares e irregulares.' },
    { type: 'fix', prompt: 'Toca la palabra equivocada:', sentence: 'Jeg gådde hjem.', wrong: 1, correct: 'Jeg gikk hjem.', es: 'Fui a casa.', explain: 'El pasado de «gå» es «gikk», no «gådde».' }
  ],

  perfektum: [
    { type: 'mcq', prompt: 'Jeg har ___ i Norge i to år.', options: ['bodd', 'bo', 'bodde'], answer: 0, explain: 'El perfecto usa el participio: har bodd.' },
    { type: 'gap', prompt: 'Completa el perfecto:', sentence: 'Hun har ___ en ny jakke.', answers: ['kjøpt'], bank: ['kjøpt', 'kjøper', 'kjøpte'], es: 'Ella ha comprado una chaqueta nueva.', explain: '«Har kjøpt» = ha comprado.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Vi', 'har', 'vært', 'i', 'Oslo.'], es: 'Hemos estado en Oslo.', explain: '«Har vært» es el perfecto de «være».' },
    { type: 'odd', prompt: '¿Cuál NO es un participio?', options: ['bodd', 'kjøpt', 'vært', 'kjøper'], answer: 3, explain: '«Kjøper» es presente.' },
    { type: 'match', prompt: 'Empareja los perfectos:', pairs: [{ a: 'har bodd', b: 'he vivido' }, { a: 'har kjøpt', b: 'he comprado' }, { a: 'har vært', b: 'he estado' }, { a: 'har gått', b: 'he ido' }], explain: 'Todos usan har + participio.' },
    { type: 'fix', prompt: 'Toca la palabra equivocada:', sentence: 'Jeg har gådd hjem.', wrong: 2, correct: 'Jeg har gått hjem.', es: 'He ido a casa.', explain: 'El participio de «gå» es «gått».' }
  ],

  futurum: [
    { type: 'mcq', prompt: 'Jeg ___ begynne på norskkurs.', options: ['skal', 'skal å', 'kommer'], answer: 0, explain: '«Skal» + infinitivo sin «å».' },
    { type: 'gap', prompt: 'Completa la frase:', sentence: 'Det kommer til å ___ kaldt.', answers: ['bli'], bank: ['bli', 'blir', 'ble'], es: 'Va a hacer frío.', explain: '«Kommer til å» + infinitivo.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Vi', 'reiser', 'på', 'fredag.'], es: 'Viajamos el viernes.', explain: 'El presente puede expresar futuro con una marca temporal.' },
    { type: 'odd', prompt: '¿Cuál NO expresa futuro?', options: ['skal', 'kommer til å', 'reiser på fredag', 'gjorde'], answer: 3, explain: '«Gjorde» es pasado.' },
    { type: 'match', prompt: 'Empareja las expresiones de futuro:', pairs: [{ a: 'skal', b: 'voy a' }, { a: 'kommer til å', b: 'va a' }, { a: 'i morgen', b: 'mañana' }, { a: 'på fredag', b: 'el viernes' }], explain: 'Futuro con modal, con «kommer til å» o con presente.' },
    { type: 'fix', prompt: 'Toca la palabra que sobra:', sentence: 'Jeg skal å reise.', wrong: 2, correct: 'Jeg skal reise.', es: 'Voy a viajar.', explain: 'Con «skal» no se usa «å».' }
  ],

  refleksiv: [
    { type: 'mcq', prompt: 'Hun føler ___ hjemme.', options: ['seg', 'sin', 'hun'], answer: 0, explain: '«Føle seg» es reflexivo: hun føler seg.' },
    { type: 'gap', prompt: 'Completa con el reflexivo:', sentence: 'Jeg setter ___ ned.', answers: ['meg'], bank: ['meg', 'seg', 'mine'], es: 'Me siento.', explain: 'Con «jeg» el reflexivo es «meg».' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Vi', 'gleder', 'oss', 'til', 'ferien.'], es: 'Tenemos ganas de las vacaciones.', explain: '«Glede seg til» = tener ganas de.' },
    { type: 'odd', prompt: '¿Cuál NO es reflexivo?', options: ['setter meg', 'føler seg', 'gleder oss', 'kjøper mat'], answer: 3, explain: '«Kjøper mat» no lleva pronombre reflexivo.' },
    { type: 'match', prompt: 'Empareja los verbos reflexivos:', pairs: [{ a: 'føler seg', b: 'se siente' }, { a: 'setter seg', b: 'se sienta' }, { a: 'gleder seg', b: 'tiene ganas' }, { a: 'vasker seg', b: 'se lava' }], explain: 'El pronombre cambia con la persona.' },
    { type: 'transform', prompt: 'Corrige la frase:', source: 'Hun føler hjemme.', answers: ['Hun føler seg hjemme.'], hint: 'El verbo reflexivo necesita «seg».', es: 'Ella se siente en casa.', explain: 'Sin «seg», la frase no está completa.' }
  ],

  objektpronomen: [
    { type: 'mcq', prompt: 'Jeg ser ___.', options: ['ham', 'han', 'hun'], answer: 0, explain: 'Como objeto se usa «ham», no «han».' },
    { type: 'gap', prompt: 'Completa con el pronombre objeto:', sentence: 'Hun hjelper ___.', answers: ['meg'], bank: ['meg', 'jeg', 'mine'], es: 'Ella me ayuda.', explain: '«Meg» es objeto de «hjelper».' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Vi', 'kjenner', 'dem.'], es: 'Los conocemos.', explain: '«Dem» es el objeto plural.' },
    { type: 'odd', prompt: '¿Cuál NO es pronombre objeto?', options: ['meg', 'ham', 'dem', 'hun'], answer: 3, explain: '«Hun» es sujeto; como objeto se usa «henne».' },
    { type: 'match', prompt: 'Empareja los pronombres objeto:', pairs: [{ a: 'meg', b: 'me/a mí' }, { a: 'deg', b: 'te/a ti' }, { a: 'ham', b: 'lo/a él' }, { a: 'henne', b: 'la/a ella' }], explain: 'Sujeto y objeto no siempre coinciden.' },
    { type: 'memory', prompt: 'Encuentra las parejas:', pairs: [{ a: 'ser meg', b: 'me ve' }, { a: 'ser deg', b: 'te ve' }, { a: 'ser ham', b: 'lo ve' }, { a: 'ser henne', b: 'la ve' }], explain: 'El pronombre va después del verbo.' }
  ],

  subordinater: [
    { type: 'mcq', prompt: 'Completa con el presente:', options: ['Jeg vet at han bor i Oslo.', 'Jeg vet at han bo i Oslo.', 'Jeg vet at han bodde i Oslo.'], answer: 0, explain: 'Presente: bor. «Bodde» es pasado.' },
    { type: 'gap', prompt: 'Completa la subordinada:', sentence: 'Jeg blir hjemme fordi jeg ___ syk.', answers: ['er'], bank: ['er', 'ikke', 'at'], es: 'Me quedo en casa porque estoy enfermo.', explain: '«Fordi» introduce la causa.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Hvis', 'det', 'regner,', 'tar', 'jeg', 'bussen.'], es: 'Si llueve, cojo el autobús.', explain: 'La subordinada puede ir delante; después, verbo + sujeto.' },
    { type: 'odd', prompt: '¿Cuál NO es conjunción subordinante?', options: ['at', 'fordi', 'hvis', 'og'], answer: 3, explain: '«Og» es una conjunción coordinante: y.' },
    { type: 'match', prompt: 'Empareja las conjunciones:', pairs: [{ a: 'at', b: 'que' }, { a: 'fordi', b: 'porque' }, { a: 'hvis', b: 'si' }, { a: 'når', b: 'cuando' }], explain: 'Cada una introduce un tipo de subordinada.' },
    { type: 'transform', prompt: 'Corrige el orden:', source: 'Fordi jeg er ikke hjemme.', answers: ['Fordi jeg ikke er hjemme.'], hint: '«Ikke» va antes del verbo en la subordinada.', es: 'Porque no estoy en casa.', explain: 'En una subordinada, «ikke» se coloca antes del verbo.' }
  ],

  relativsetninger: [
    { type: 'mcq', prompt: 'Mannen ___ bor der, er lærer.', options: ['som', 'hvem', 'hva'], answer: 0, explain: 'El relativo es «som»: el hombre que vive allí.' },
    { type: 'gap', prompt: 'Completa con el relativo:', sentence: 'Boken ___ jeg leser, er god.', answers: ['som'], bank: ['som', 'hvem', 'hvor'], es: 'El libro que leo es bueno.', explain: '«Som» sirve para personas y cosas.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Folk', 'som', 'lærer', 'norsk,', 'øver', 'hver', 'dag.'], es: 'La gente que aprende noruego practica cada día.', explain: 'La relativa va justo después del sustantivo.' },
    { type: 'match', prompt: 'Empareja las palabras:', pairs: [{ a: 'som', b: 'que (relativo)' }, { a: 'mannen', b: 'el hombre' }, { a: 'boken', b: 'el libro' }, { a: 'folk', b: 'la gente' }], explain: 'Vocabulario de las oraciones de relativo.' },
    { type: 'fix', prompt: 'Toca la palabra equivocada:', sentence: 'Mannen hvem bor der.', wrong: 1, correct: 'Mannen som bor der.', es: 'El hombre que vive allí.', explain: '«Hvem» es interrogativo; el relativo es «som».' },
    { type: 'memory', prompt: 'Encuentra las parejas:', pairs: [{ a: 'Mannen som bor der', b: 'El hombre que vive allí' }, { a: 'Boken som jeg leser', b: 'El libro que leo' }, { a: 'Folk som lærer norsk', b: 'La gente que aprende noruego' }], explain: 'Frases completas con «som».' }
  ],

  passiv: [
    { type: 'mcq', prompt: 'Huset blir ___ i år.', options: ['bygget', 'bygge', 'bygger'], answer: 0, explain: 'Pasiva con «bli» + participio: blir bygget.' },
    { type: 'gap', prompt: 'Completa la pasiva:', sentence: 'Brevet ble ___ i går.', answers: ['sendt'], bank: ['sendt', 'sender', 'sende'], es: 'La carta fue enviada ayer.', explain: '«Ble» + participio: ble sendt.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Problemet', 'diskuteres', 'ofte.'], es: 'El problema se discute a menudo.', explain: 'La pasiva en -s también es frecuente.' },
    { type: 'odd', prompt: '¿Cuál NO es pasiva?', options: ['blir bygget', 'ble sendt', 'diskuteres', 'bygger'], answer: 3, explain: '«Bygger» es activa: construye.' },
    { type: 'match', prompt: 'Empareja las pasivas:', pairs: [{ a: 'blir bygget', b: 'se construye' }, { a: 'ble sendt', b: 'fue enviado' }, { a: 'diskuteres', b: 'se discute' }, { a: 'ble gjort', b: 'fue hecho' }], explain: 'Dos formas de pasiva: bli + participio y -s.' },
    { type: 'fix', prompt: 'Toca la palabra equivocada:', sentence: 'Huset blir bygge i år.', wrong: 2, correct: 'Huset blir bygget i år.', es: 'La casa se construye este año.', explain: 'Después de «blir» va el participio «bygget».' }
  ],

  'adjektiv-definit': [
    { type: 'mcq', prompt: 'Den ___ bilen er min.', options: ['røde', 'rød', 'rødt'], answer: 0, explain: 'Con artículo definido, el adjetivo lleva -e: den røde bilen.' },
    { type: 'gap', prompt: 'Completa el adjetivo:', sentence: 'Det ___ huset er fint.', answers: ['gamle'], bank: ['gamle', 'gammel', 'gammelt'], es: 'La casa vieja es bonita.', explain: 'Doble definición: det gamle huset.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['De', 'små', 'barna', 'leker', 'ute.'], es: 'Los niños pequeños juegan fuera.', explain: 'Plural definido: de små barna.' },
    { type: 'odd', prompt: '¿Cuál NO es correcto?', options: ['den store bilen', 'det gamle huset', 'de små barna', 'den stor bilen'], answer: 3, explain: 'Con «den» el adjetivo lleva -e: den store bilen.' },
    { type: 'match', prompt: 'Empareja las frases:', pairs: [{ a: 'den røde bilen', b: 'el coche rojo' }, { a: 'det gamle huset', b: 'la casa vieja' }, { a: 'de små barna', b: 'los niños pequeños' }, { a: 'den store byen', b: 'la ciudad grande' }], explain: 'Artículo + adjetivo en -e + sustantivo definido.' },
    { type: 'fix', prompt: 'Toca la palabra equivocada:', sentence: 'den stor bilen', wrong: 1, correct: 'den store bilen', es: 'El coche grande.', explain: 'El adjetivo definido necesita la -e.' }
  ],

  partikkelverb: [
    { type: 'mcq', prompt: 'Jeg kommer ___ i morgen.', options: ['tilbake', 'til', 'bake'], answer: 0, explain: '«Komme tilbake» = volver.' },
    { type: 'gap', prompt: 'Completa el verbo con partícula:', sentence: 'Hun ga ___ etter en time.', answers: ['opp'], bank: ['opp', 'ut', 'inn'], es: 'Ella se rindió después de una hora.', explain: '«Gi opp» = rendirse.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Vi', 'må', 'finne', 'ut', 'hva', 'som', 'skjedde.'], es: 'Tenemos que averiguar qué pasó.', explain: '«Finne ut» = averiguar.' },
    { type: 'odd', prompt: '¿Cuál NO es un verbo con partícula?', options: ['komme tilbake', 'gi opp', 'finne ut', 'lese en bok'], answer: 3, explain: '«Lese en bok» es una frase normal, sin partícula.' },
    { type: 'match', prompt: 'Empareja los verbos con partícula:', pairs: [{ a: 'komme tilbake', b: 'volver' }, { a: 'gi opp', b: 'rendirse' }, { a: 'finne ut', b: 'averiguar' }, { a: 'se etter', b: 'buscar' }], explain: 'La partícula cambia el significado del verbo.' },
    { type: 'transform', prompt: 'Corrige el orden:', source: 'Jeg ser bilen etter.', answers: ['Jeg ser etter bilen.'], hint: 'La partícula va antes del objeto.', es: 'Busco el coche.', explain: '«Se etter» + objeto: la partícula no se separa al final.' }
  ],

  kondisjonal: [
    { type: 'mcq', prompt: 'Hvis jeg hadde tid, ___ jeg reise.', options: ['ville', 'vil', 'skal'], answer: 0, explain: 'Condicional irreal: hadde + ville + infinitivo.' },
    { type: 'gap', prompt: 'Completa la condicional:', sentence: 'Hvis det regner, ___ jeg bussen.', answers: ['tar'], bank: ['tar', 'tok', 'ta'], es: 'Si llueve, cojo el autobús.', explain: 'Condición real: presente en las dos partes.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Dersom', 'du', 'trenger', 'hjelp,', 'kan', 'du', 'ringe.'], es: 'Si necesitas ayuda, puedes llamar.', explain: '«Dersom» es una variante más formal de «hvis».' },
    { type: 'odd', prompt: '¿Cuál NO introduce una condición?', options: ['hvis', 'dersom', 'om', 'fordi'], answer: 3, explain: '«Fordi» introduce una causa, no una condición.' },
    { type: 'match', prompt: 'Empareja las piezas:', pairs: [{ a: 'hvis', b: 'si' }, { a: 'dersom', b: 'en caso de que' }, { a: 'ville reise', b: 'viajaría' }, { a: 'kan ringe', b: 'puede llamar' }], explain: 'Vocabulario de las condicionales.' },
    { type: 'transform', prompt: 'Corrige el orden:', source: 'Hvis jeg hadde tid, jeg ville reise.', answers: ['Hvis jeg hadde tid, ville jeg reise.'], hint: 'En la segunda parte, verbo antes del sujeto.', es: 'Si tuviera tiempo, viajaría.', explain: 'Tras la coma, el verbo va antes del sujeto.' }
  ],

  indirekte: [
    { type: 'mcq', prompt: 'Completa con el presente:', options: ['Hun sier at hun bor i Oslo.', 'Hun sier at hun bo i Oslo.', 'Hun sier at hun bodde i Oslo.'], answer: 0, explain: 'El verbo introductor está en presente, así que mantenemos «bor».' },
    { type: 'gap', prompt: 'Completa el pasado:', sentence: 'Han sa at han ___ syk.', answers: ['var'], bank: ['var', 'er', 'være'], es: 'Él dijo que estaba enfermo.', explain: 'El pasado de «er» es «var».' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['De', 'fortalte', 'at', 'de', 'skulle', 'reise', 'dagen', 'etter.'], es: 'Contaron que viajarían al día siguiente.', explain: '«Skulle» marca el futuro dentro del pasado.' },
    { type: 'odd', prompt: '¿Qué NO cambia en el estilo indirecto?', options: ['pronombres', 'tiempos verbales', 'adverbios de tiempo', 'el alfabeto'], answer: 3, explain: 'El alfabeto no cambia al contar algo.' },
    { type: 'match', prompt: 'Empareja las fórmulas:', pairs: [{ a: 'hun sier', b: 'ella dice' }, { a: 'han sa', b: 'él dijo' }, { a: 'de fortalte', b: 'ellos contaron' }, { a: 'dagen etter', b: 'al día siguiente' }], explain: 'Verbos introductores y marcadores de tiempo.' },
    { type: 'transform', prompt: 'Corrige el orden:', source: 'Hun sier at hun er ikke hjemme.', answers: ['Hun sier at hun ikke er hjemme.'], hint: '«Ikke» va antes del verbo en la subordinada.', es: 'Ella dice que no está en casa.', explain: 'La negación se coloca antes del verbo.' }
  ],

  leddsetning: [
    { type: 'mcq', prompt: 'Completa con «no»:', options: ['Jeg vet at han ikke kommer.', 'Jeg vet at han aldri kommer.', 'Jeg vet at han ingen kommer.'], answer: 0, explain: '«Ikke» es la negación básica; «aldri» significa nunca.' },
    { type: 'gap', prompt: 'Completa la subordinada:', sentence: 'Vi blir hjemme fordi det ___.', answers: ['regner'], bank: ['regner', 'regne', 'regnet'], es: 'Nos quedamos en casa porque llueve.', explain: 'Presente: regner.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Hun', 'sier', 'at', 'hun', 'alltid', 'tar', 'bussen.'], es: 'Ella dice que siempre coge el autobús.', explain: 'El adverbio «alltid» va antes del verbo en la subordinada.' },
    { type: 'odd', prompt: '¿Dónde va «ikke» en una subordinada?', options: ['Antes del verbo', 'Después del verbo', 'Al final', 'Antes del sujeto'], answer: 0, explain: 'En la subordinada, «ikke» va antes del verbo.' },
    { type: 'match', prompt: 'Empareja las palabras:', pairs: [{ a: 'at', b: 'que' }, { a: 'fordi', b: 'porque' }, { a: 'alltid', b: 'siempre' }, { a: 'aldri', b: 'nunca' }], explain: 'Conjunciones y adverbios de frecuencia.' },
    { type: 'transform', prompt: 'Corrige el orden:', source: 'Jeg vet at han kommer ikke.', answers: ['Jeg vet at han ikke kommer.'], hint: '«Ikke» va antes del verbo.', es: 'Sé que él no viene.', explain: 'La negación se coloca antes del verbo en la subordinada.' }
  ],

  substantivering: [
    { type: 'mcq', prompt: 'Elige la forma correcta:', options: ['Lesing er viktig for læring.', 'Å lesing er viktig for læring.', 'Lese er viktig for læring.'], answer: 0, explain: 'El sustantivo verbal es «lesing», sin «å» delante.' },
    { type: 'gap', prompt: 'Completa la frase:', sentence: 'Byggingen ___ skolen tar tid.', answers: ['av'], bank: ['av', 'på', 'til'], es: 'La construcción de la escuela lleva tiempo.', explain: '«Byggingen av» = la construcción de.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Vi', 'trenger', 'mer', 'åpenhet.'], es: 'Necesitamos más transparencia.', explain: '«Åpenhet» es un sustantivo abstracto.' },
    { type: 'odd', prompt: '¿Cuál NO es un sustantivo verbal?', options: ['lesing', 'bygging', 'åpenhet', 'leser'], answer: 3, explain: '«Leser» es un verbo conjugado: lee.' },
    { type: 'match', prompt: 'Empareja los sustantivos:', pairs: [{ a: 'lesing', b: 'lectura' }, { a: 'bygging', b: 'construcción' }, { a: 'læring', b: 'aprendizaje' }, { a: 'åpenhet', b: 'transparencia' }], explain: 'Sustantivos acabados en -ing y -het.' },
    { type: 'fix', prompt: 'Toca la palabra que sobra:', sentence: 'Å lesing er viktig.', wrong: 0, correct: 'Lesing er viktig.', es: 'La lectura es importante.', explain: '«Lesing» ya es un sustantivo; no lleva «å».' }
  ],

  'avanserte-konnektorer': [
    { type: 'mcq', prompt: 'Han var trøtt; ___ gikk han på jobb.', options: ['likevel', 'derfor', 'fordi'], answer: 0, explain: '«Likevel» = aun así, a pesar de eso.' },
    { type: 'gap', prompt: 'Completa el conector:', sentence: 'Det regnet, ___ tok vi bussen.', answers: ['derfor'], bank: ['derfor', 'fordi', 'likevel'], es: 'Llovía, por eso cogimos el autobús.', explain: '«Derfor» introduce una consecuencia.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['I', 'tillegg', 'til', 'norsk', 'lærer', 'hun', 'engelsk.'], es: 'Además de noruego, aprende inglés.', explain: '«I tillegg til» + sustantivo.' },
    { type: 'odd', prompt: '¿Cuál NO es un conector?', options: ['likevel', 'derfor', 'i tillegg', 'regnet'], answer: 3, explain: '«Regnet» es el verbo: llovía.' },
    { type: 'match', prompt: 'Empareja los conectores:', pairs: [{ a: 'likevel', b: 'aun así' }, { a: 'derfor', b: 'por eso' }, { a: 'i tillegg', b: 'además' }, { a: 'fordi', b: 'porque' }], explain: 'Contraste, consecuencia y causa.' },
    { type: 'transform', prompt: 'Corrige el orden:', source: 'I tillegg hun lærer engelsk.', answers: ['I tillegg lærer hun engelsk.'], hint: 'Después de «i tillegg» va el verbo.', es: 'Además, ella aprende inglés.', explain: 'El conector ocupa la primera posición y provoca la inversión.' }
  ],

  kloyving: [
    { type: 'mcq', prompt: 'Det er Lucía ___ bor her.', options: ['som', 'hvem', 'hva'], answer: 0, explain: 'La estructura enfática usa «som».' },
    { type: 'gap', prompt: 'Completa la frase:', sentence: 'Det var i Oslo jeg ___ henne.', answers: ['møtte'], bank: ['møtte', 'møter', 'møte'], es: 'Fue en Oslo donde la conocí.', explain: 'Pasado: møtte.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Den', 'boken', 'har', 'jeg', 'allerede', 'lest.'], es: 'Ese libro ya lo he leído.', explain: 'El objeto se coloca al principio para enfatizarlo.' },
    { type: 'odd', prompt: '¿Cuál NO es una estructura enfática?', options: ['Det er Lucía som bor her.', 'Det var i Oslo jeg møtte henne.', 'Den boken har jeg lest.', 'Jeg bor her.'], answer: 3, explain: 'La última es una frase neutra, sin énfasis.' },
    { type: 'match', prompt: 'Empareja las piezas:', pairs: [{ a: 'Det er ... som', b: 'es ... quien' }, { a: 'Det var ... jeg', b: 'fue ... donde' }, { a: 'allerede', b: 'ya' }, { a: 'møtte', b: 'conocí' }], explain: 'Fórmulas para destacar información.' },
    { type: 'transform', prompt: 'Corrige la frase:', source: 'Det er Lucía bor her.', answers: ['Det er Lucía som bor her.'], hint: 'La estructura enfática necesita «som».', es: 'Es Lucía quien vive aquí.', explain: 'Sin «som», la frase queda incompleta.' }
  ],

  register: [
    { type: 'mcq', prompt: '¿Cuál es más formal para pedir una respuesta?', options: ['Jeg vil ha svar nå.', 'Jeg ber om svar så snart som mulig.', 'Svar meg.', 'Hva skjer?'], answer: 1, explain: '«Jeg ber om svar så snart som mulig» es la opción formal.' },
    { type: 'gap', prompt: 'Completa la petición formal:', sentence: 'Vennligst ___ søknaden innen fredag.', answers: ['send'], bank: ['send', 'sender', 'sendte'], es: 'Por favor, envía la solicitud antes del viernes.', explain: '«Vennligst» + imperativo.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Kan', 'du', 'hjelpe', 'meg?'], es: '¿Puedes ayudarme?', explain: 'Petición cotidiana y educada.' },
    { type: 'odd', prompt: '¿Cuál es informal?', options: ['Kan du hjelpe meg?', 'Vennligst send søknaden.', 'Jeg ber om svar.', 'Svar nå!'], answer: 3, explain: '«Svar nå!» es una orden directa y brusca.' },
    { type: 'match', prompt: 'Empareja el registro formal:', pairs: [{ a: 'vennligst', b: 'por favor' }, { a: 'søknad', b: 'solicitud' }, { a: 'innen', b: 'antes de' }, { a: 'så snart som mulig', b: 'lo antes posible' }], explain: 'Vocabulario típico de correos formales.' },
    { type: 'transform', prompt: 'Hazlo más formal:', source: 'Jeg vil ha svar nå.', answers: ['Jeg ber om svar så snart som mulig.', 'Kan du svare så snart som mulig?'], hint: 'Usa «Jeg ber om...» o «Kan du...».', es: 'Solicito una respuesta lo antes posible.', explain: 'El registro formal evita «vil ha» y las órdenes directas.' }
  ],

  idiomer: [
    { type: 'mcq', prompt: '«Nå er du helt på bærtur» significa...', options: ['Estás equivocado', 'Vas al bosque', 'Tienes hambre', 'Estás de viaje'], answer: 0, explain: '«På bærtur» = estar equivocado, ir desencaminado.' },
    { type: 'gap', prompt: 'Completa la expresión:', sentence: 'Hun tok seg ___ og fortsatte.', answers: ['sammen'], bank: ['sammen', 'opp', 'ut'], es: 'Se recompuso y continuó.', explain: '«Ta seg sammen» = recomponerse.' },
    { type: 'order', prompt: 'Ordena la expresión:', words: ['De', 'kastet', 'inn', 'håndkleet.'], es: 'Se rindieron.', explain: '«Kaste inn håndkleet» = tirar la toalla.' },
    { type: 'odd', prompt: '¿Cuál NO es una expresión idiomática?', options: ['på bærtur', 'ta seg sammen', 'kaste inn håndkleet', 'lese en bok'], answer: 3, explain: '«Lese en bok» es literal: leer un libro.' },
    { type: 'match', prompt: 'Empareja las expresiones:', pairs: [{ a: 'på bærtur', b: 'equivocado' }, { a: 'ta seg sammen', b: 'recomponerse' }, { a: 'kaste inn håndkleet', b: 'rendirse' }, { a: 'ha det bra', b: 'estar bien' }], explain: 'Cuatro expresiones muy noruegas.' },
    { type: 'memory', prompt: 'Encuentra las parejas:', pairs: [{ a: 'Jeg har det bra', b: 'Estoy bien' }, { a: 'Nå er du på bærtur', b: 'Estás equivocado' }, { a: 'De ga opp', b: 'Se rindieron' }], explain: 'Significado real de tres expresiones.' }
  ],

  kohesjon: [
    { type: 'mcq', prompt: 'Riktignok regnet det, ___ vi gikk ut.', options: ['men', 'fordi', 'derfor'], answer: 0, explain: '«Riktignok ... men» = cierto que... pero.' },
    { type: 'gap', prompt: 'Completa el contraste:', sentence: 'Hun er ikke bare flink, ___ også tålmodig.', answers: ['men'], bank: ['men', 'og', 'fordi'], es: 'No solo es buena, sino también paciente.', explain: '«Ikke bare ... men også» = no solo... sino también.' },
    { type: 'order', prompt: 'Ordena la frase:', words: ['Dette', 'viser', 'at', 'språket', 'endrer', 'seg.'], es: 'Esto muestra que la lengua cambia.', explain: '«Dette» recoge lo dicho antes.' },
    { type: 'odd', prompt: '¿Cuál NO es un conector de contraste?', options: ['men', 'likevel', 'riktignok', 'derfor'], answer: 3, explain: '«Derfor» expresa consecuencia, no contraste.' },
    { type: 'match', prompt: 'Empareja los conectores:', pairs: [{ a: 'riktignok', b: 'cierto que' }, { a: 'men', b: 'pero' }, { a: 'likevel', b: 'aun así' }, { a: 'derfor', b: 'por eso' }], explain: 'Matices para unir ideas.' },
    { type: 'transform', prompt: 'Corrige el orden:', source: 'Hun er ikke bare flink, men også hun er tålmodig.', answers: ['Hun er ikke bare flink, men også tålmodig.'], hint: 'Después de «men også» no se repite el sujeto.', es: 'No solo es buena, sino también paciente.', explain: 'La segunda parte comparte el sujeto de la primera.' }
  ]
};
