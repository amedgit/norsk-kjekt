/* Norsk Kjekt — segunda tanda de ejercicios de gramática escritos a mano.
   Cada tema recibe un cloze y una traducción para completar ocho ejercicios
   nuevos, sin reutilizar los ejercicios antiguos. */

window.GRAMMAR_PRACTICE_EXTRA = {
  pronomen: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Jeg ___ fra Spania, og hun ___ i Oslo.', answers: [['er'], ['bor']], bank: ['er', 'bor', 'har', 'heter'], es: 'Yo soy de España y ella vive en Oslo.', explain: '«Er» viene de «være»; «bor» viene de «bo».' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Ella vive en Oslo.', answers: ['Hun bor i Oslo.'], hint: 'Ella = hun; vive = bor.', noAudio: true, explain: 'Sujeto + verbo + lugar.' }
  ],

  'vaere-ha': [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Jeg ___ student, og hun ___ en bil.', answers: [['er'], ['har']], bank: ['er', 'har', 'bor', 'heter'], es: 'Yo soy estudiante y ella tiene un coche.', explain: '«Er» para ser/estar; «har» para tener.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Tengo un coche.', answers: ['Jeg har en bil.'], hint: 'Tener = å ha; yo tengo = jeg har.', noAudio: true, explain: '«Har» sirve para todas las personas.' }
  ],

  ordstilling: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'I dag ___ jeg en bok, og nå ___ hun i Oslo.', answers: [['leser'], ['bor']], bank: ['leser', 'bor', 'les', 'bo'], es: 'Hoy leo un libro y ahora ella vive en Oslo.', explain: 'Después de «I dag» y «nå», el verbo va en segunda posición.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Hoy leo un libro.', answers: ['I dag leser jeg en bok.'], hint: '«I dag» abre la frase; el verbo pasa delante del sujeto.', noAudio: true, explain: 'Regla V2: el verbo ocupa la segunda posición.' }
  ],

  sporsmal: [
    { type: 'cloze', prompt: 'Completa las preguntas:', text: 'Hva ___ du, og hvorfor ___ du norsk?', answers: [['heter'], ['lærer']], bank: ['heter', 'lærer', 'bor', 'kommer'], es: '¿Cómo te llamas y por qué aprendes noruego?', explain: '«Hva heter du?» y «Hvorfor lærer du norsk?».' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: '¿Dónde vives?', answers: ['Hvor bor du?'], hint: 'En las preguntas, el verbo va antes del sujeto.', noAudio: true, explain: '«Hvor» + verbo + sujeto.' }
  ],

  negasjon: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Jeg ___ ikke i Oslo, og hun snakker ___ norsk.', answers: [['bor'], ['ikke']], bank: ['bor', 'ikke', 'aldri', 'har'], es: 'No vivo en Oslo y ella no habla noruego.', explain: '«Ikke» va después del verbo.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'No vivo en Oslo.', answers: ['Jeg bor ikke i Oslo.'], hint: 'Sujeto + verbo + ikke + lugar.', noAudio: true, explain: 'La negación no se pone delante del verbo.' }
  ],

  artikler: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Jeg har ___ bil, og ___ er stort.', answers: [['en'], ['huset']], bank: ['en', 'et', 'huset', 'bilen'], es: 'Tengo un coche y la casa es grande.', explain: '«En bil» es indeterminado; «huset» es definido neutro.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'La casa es grande.', answers: ['Huset er stort.'], hint: 'La casa = huset; grande = stort.', noAudio: true, explain: 'El sufijo -et marca el neutro definido.' }
  ],

  flertall: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Jeg har to ___, og det er mange ___ her.', answers: [['biler'], ['hus']], bank: ['biler', 'hus', 'bils', 'huser'], es: 'Tengo dos coches y hay muchas casas aquí.', explain: '«Biler» es plural en -er; «hus» no cambia.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Hay muchas casas aquí.', answers: ['Det er mange hus her.'], hint: 'Hay = det er; muchas casas = mange hus.', noAudio: true, explain: '«Hus» es igual en singular y plural.' }
  ],

  presens: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Jeg ___ en bok, og vi ___ mat.', answers: [['leser'], ['kjøper']], bank: ['leser', 'kjøper', 'les', 'kjøpte'], es: 'Leo un libro y compramos comida.', explain: 'El presente acaba en -r en las dos formas.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Compramos comida.', answers: ['Vi kjøper mat.'], hint: 'Comprar = å kjøpe; nosotros compramos = vi kjøper.', noAudio: true, explain: 'La misma forma para todas las personas.' }
  ],

  modaler: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Jeg kan ___, og du må ___.', answers: [['svømme'], ['vente']], bank: ['svømme', 'vente', 'svømmer', 'venter'], es: 'Sé nadar y tienes que esperar.', explain: 'Después del modal, infinitivo sin «å».' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Tienes que esperar.', answers: ['Du må vente.'], hint: 'Tener que = må; esperar = vente.', noAudio: true, explain: '«Må» + infinitivo sin «å».' }
  ],

  eiendomsord: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Det er ___ bil, og ___ hus er gammelt.', answers: [['min'], ['mitt']], bank: ['min', 'mitt', 'mine', 'din'], es: 'Es mi coche y mi casa es vieja.', explain: '«Bil» es masculino; «hus» es neutro.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Mi casa es vieja.', answers: ['Huset mitt er gammelt.'], hint: 'Mi casa = huset mitt.', noAudio: true, explain: 'Con la forma definida, el posesivo va detrás: huset mitt.' }
  ],

  preposisjoner: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Jeg bor ___ Norge, og vi reiser ___ Oslo.', answers: [['i'], ['til']], bank: ['i', 'til', 'på', 'fra'], es: 'Vivo en Noruega y viajamos a Oslo.', explain: '«I» para ubicación; «til» para destino.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Vivo en Noruega.', answers: ['Jeg bor i Norge.'], hint: 'En un país se usa «i».', noAudio: true, explain: '«I Norge», no «på Norge».' }
  ],

  preteritum: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'I går ___ jeg hjemme, og hun ___ en bok.', answers: [['jobbet'], ['kjøpte']], bank: ['jobbet', 'kjøpte', 'jobber', 'kjøper'], es: 'Ayer trabajé en casa y ella compró un libro.', explain: 'Dos pasados: uno regular y uno irregular.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Ayer trabajé en casa.', answers: ['I går jobbet jeg hjemme.'], hint: 'Ayer = i går; el verbo va después.', noAudio: true, explain: 'Con «I går» al inicio, el verbo pasa a segunda posición.' }
  ],

  perfektum: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Jeg har ___ i Norge, og hun har ___ en jakke.', answers: [['bodd'], ['kjøpt']], bank: ['bodd', 'kjøpt', 'bo', 'kjøpe'], es: 'He vivido en Noruega y ella ha comprado una chaqueta.', explain: 'Har + participio: bodd, kjøpt.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'He vivido en Noruega durante dos años.', answers: ['Jeg har bodd i Norge i to år.'], hint: 'He vivido = jeg har bodd.', noAudio: true, explain: '«I to år» indica duración.' }
  ],

  futurum: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Jeg skal ___ på norskkurs, og det kommer til å ___ kaldt.', answers: [['begynne'], ['bli']], bank: ['begynne', 'bli', 'begynner', 'blir'], es: 'Voy a empezar un curso de noruego y va a hacer frío.', explain: '«Skal» y «kommer til å» van con infinitivo.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Voy a empezar un curso de noruego.', answers: ['Jeg skal begynne på norskkurs.'], hint: 'Voy a = jeg skal; empezar = begynne.', noAudio: true, explain: '«Skal» + infinitivo sin «å».' }
  ],

  refleksiv: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Hun føler ___ hjemme, og jeg setter ___ ned.', answers: [['seg'], ['meg']], bank: ['seg', 'meg', 'sin', 'mine'], es: 'Ella se siente en casa y yo me siento.', explain: 'El reflexivo cambia con la persona.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Ella se siente en casa.', answers: ['Hun føler seg hjemme.'], hint: 'Sentirse = føle seg.', noAudio: true, explain: '«Seg» acompaña a «hun».' }
  ],

  objektpronomen: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Jeg ser ___, og hun hjelper ___.', answers: [['ham'], ['meg']], bank: ['ham', 'meg', 'han', 'jeg'], es: 'Lo veo a él y ella me ayuda.', explain: 'Como objeto: ham, meg.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Ella me ayuda.', answers: ['Hun hjelper meg.'], hint: 'Me = meg como objeto.', noAudio: true, explain: '«Meg» va después del verbo.' }
  ],

  subordinater: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Jeg vet at han ___ i Oslo, og jeg blir hjemme fordi jeg ___ syk.', answers: [['bor'], ['er']], bank: ['bor', 'er', 'bo', 'være'], es: 'Sé que él vive en Oslo y me quedo en casa porque estoy enfermo.', explain: 'Dos subordinadas con presente.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Me quedo en casa porque estoy enfermo.', answers: ['Jeg blir hjemme fordi jeg er syk.'], hint: 'Porque = fordi.', noAudio: true, explain: '«Fordi» introduce la causa.' }
  ],

  relativsetninger: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Mannen ___ bor der, er lærer, og boken jeg leser, ___ god.', answers: [['som'], ['er']], bank: ['som', 'er', 'hvem', 'være'], es: 'El hombre que vive allí es profesor y el libro que leo es bueno.', explain: '«Som» es el relativo; «er» es el verbo.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'El hombre que vive allí es profesor.', answers: ['Mannen som bor der, er lærer.'], hint: 'Que = som.', noAudio: true, explain: '«Som» une el sustantivo con la relativa.' }
  ],

  passiv: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Huset blir ___ i år, og brevet ble ___ i går.', answers: [['bygget'], ['sendt']], bank: ['bygget', 'sendt', 'bygge', 'sende'], es: 'La casa se construye este año y la carta fue enviada ayer.', explain: 'Bli + participio en presente y pasado.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'La carta fue enviada ayer.', answers: ['Brevet ble sendt i går.'], hint: 'Fue enviada = ble sendt.', noAudio: true, explain: '«Ble» es el pasado de «blir».' }
  ],

  'adjektiv-definit': [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Den ___ bilen er min, og det ___ huset er fint.', answers: [['røde'], ['gamle']], bank: ['røde', 'gamle', 'rød', 'gammel'], es: 'El coche rojo es mío y la casa vieja es bonita.', explain: 'Con artículo definido, el adjetivo lleva -e.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'El coche rojo es mío.', answers: ['Den røde bilen er min.'], hint: 'El coche rojo = den røde bilen.', noAudio: true, explain: 'Doble definición: den + adjetivo en -e + sustantivo definido.' }
  ],

  partikkelverb: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Jeg kommer ___ i morgen, og hun ga ___ etter en time.', answers: [['tilbake'], ['opp']], bank: ['tilbake', 'opp', 'ut', 'inn'], es: 'Vuelvo mañana y ella se rindió después de una hora.', explain: '«Komme tilbake» y «gi opp».' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Vuelvo mañana.', answers: ['Jeg kommer tilbake i morgen.'], hint: 'Volver = komme tilbake.', noAudio: true, explain: 'La partícula «tilbake» forma parte del verbo.' }
  ],

  kondisjonal: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Hvis det ___, tar jeg bussen, og hvis jeg hadde tid, ___ jeg reise.', answers: [['regner'], ['ville']], bank: ['regner', 'ville', 'regnet', 'vil'], es: 'Si llueve, cojo el autobús; y si tuviera tiempo, viajaría.', explain: 'Condición real y condicional irreal.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Si tuviera tiempo, viajaría.', answers: ['Hvis jeg hadde tid, ville jeg reise.'], hint: 'Tuviera = hadde; viajaría = ville reise.', noAudio: true, explain: '«Ville» va antes del sujeto en la segunda parte.' }
  ],

  indirekte: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Hun sier at hun ___ i Oslo, og han sa at han ___ syk.', answers: [['bor'], ['var']], bank: ['bor', 'var', 'bo', 'er'], es: 'Ella dice que vive en Oslo y él dijo que estaba enfermo.', explain: 'Presente en la primera; pasado en la segunda.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Ella dice que vive en Oslo.', answers: ['Hun sier at hun bor i Oslo.'], hint: 'Dice que = sier at.', noAudio: true, explain: 'El verbo introductor es «sier», así que «bor» se mantiene.' }
  ],

  leddsetning: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Jeg vet at han ikke ___, og hun sier at hun alltid ___ bussen.', answers: [['kommer'], ['tar']], bank: ['kommer', 'tar', 'komme', 'ta'], es: 'Sé que él no viene y ella dice que siempre coge el autobús.', explain: 'En la subordinada, «ikke» va antes del verbo.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Sé que él no viene.', answers: ['Jeg vet at han ikke kommer.'], hint: 'No viene = ikke kommer.', noAudio: true, explain: '«Ikke» va antes del verbo en la subordinada.' }
  ],

  substantivering: [
    { type: 'cloze', prompt: 'Completa el texto:', text: '___ er viktig for læring, og byggingen ___ skolen tar tid.', answers: [['Lesing'], ['av']], bank: ['Lesing', 'av', 'Å lesing', 'på'], es: 'La lectura es importante para el aprendizaje y la construcción de la escuela lleva tiempo.', explain: '«Lesing» es sustantivo verbal; «byggingen av» = la construcción de.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'La lectura es importante para el aprendizaje.', answers: ['Lesing er viktig for læring.'], hint: 'Lectura = lesing; aprendizaje = læring.', noAudio: true, explain: '«Lesing» no lleva «å» delante.' }
  ],

  'avanserte-konnektorer': [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Han var trøtt; ___ gikk han på jobb, og det regnet, ___ tok vi bussen.', answers: [['likevel'], ['derfor']], bank: ['likevel', 'derfor', 'fordi', 'men'], es: 'Estaba cansado; aun así fue al trabajo, y llovía, por eso cogimos el autobús.', explain: '«Likevel» contrasta; «derfor» expresa consecuencia.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Estaba cansado; aun así fue al trabajo.', answers: ['Han var trøtt; likevel gikk han på jobb.'], hint: 'Aun así = likevel.', noAudio: true, explain: '«Likevel» va seguido del verbo.' }
  ],

  kloyving: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Det er Lucía ___ bor her, og det var i Oslo jeg ___ henne.', answers: [['som'], ['møtte']], bank: ['som', 'møtte', 'hvem', 'møter'], es: 'Es Lucía quien vive aquí y fue en Oslo donde la conocí.', explain: 'La estructura enfática usa «som» y el pasado «møtte».' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Es Lucía quien vive aquí.', answers: ['Det er Lucía som bor her.'], hint: 'Es ... quien = det er ... som.', noAudio: true, explain: '«Som» es obligatorio en esta estructura.' }
  ],

  register: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Vennligst ___ søknaden innen fredag, og jeg ber om svar så snart som ___.', answers: [['send'], ['mulig']], bank: ['send', 'mulig', 'sender', 'mulighet'], es: 'Por favor, envía la solicitud antes del viernes y solicito una respuesta lo antes posible.', explain: '«Vennligst» + imperativo; «så snart som mulig» = lo antes posible.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Solicito una respuesta lo antes posible.', answers: ['Jeg ber om svar så snart som mulig.'], hint: 'Solicitar = be om.', noAudio: true, explain: 'Fórmula formal para correos y cartas.' }
  ],

  idiomer: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Nå er du helt på ___, og hun tok seg ___ og fortsatte.', answers: [['bærtur'], ['sammen']], bank: ['bærtur', 'sammen', 'tur', 'opp'], es: 'Ahora estás totalmente equivocado y ella se recompuso y continuó.', explain: '«På bærtur» y «ta seg sammen» son expresiones fijas.' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'Ahora estás totalmente equivocado.', answers: ['Nå er du helt på bærtur.'], hint: 'Estar equivocado = være på bærtur.', noAudio: true, explain: 'La expresión es «på bærtur», no «på tur».' }
  ],

  kohesjon: [
    { type: 'cloze', prompt: 'Completa el texto:', text: 'Riktignok ___ det, men vi gikk ut, og hun er ikke bare flink, men også ___.', answers: [['regnet'], ['tålmodig']], bank: ['regnet', 'tålmodig', 'regner', 'tålmodighet'], es: 'Cierto que llovía, pero salimos; y no solo es buena, sino también paciente.', explain: '«Riktignok ... men» y «ikke bare ... men også».' },
    { type: 'transform', prompt: 'Traduce al noruego:', source: 'No solo es buena, sino también paciente.', answers: ['Hun er ikke bare flink, men også tålmodig.'], hint: 'No solo... sino también = ikke bare... men også.', noAudio: true, explain: 'La segunda parte comparte el sujeto.' }
  ]
};
