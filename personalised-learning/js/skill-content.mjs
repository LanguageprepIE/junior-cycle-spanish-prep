const rows = text => text.trim().split('\n').map(line => line.split('|'));

export const phrases = rows(`
Ayer ___ al cine con mi prima.|fui|voy|iré|Ayer places a completed event in the past.|Ayer sitúa una acción terminada en el pasado.
Todos los viernes ___ al baloncesto.|juego|jugué|jugaré|Todos los viernes describes a repeated habit.|Todos los viernes indica una costumbre.
El próximo verano ___ en un camping.|trabajaré|trabajé|trabajaba|El próximo verano points forward.|El próximo verano señala el futuro.
¿___ venir a cenar el sábado?|Te gustaría|Te duele|Te toca|Venir a cenar is an invitation.|Venir a cenar es una invitación.
Esta mañana me he caído y ___.|me duele la rodilla|me gusta la rodilla|me lavo la rodilla|The fall explains why the knee hurts.|La caída explica el dolor de rodilla.
La película ___ a las seis y media.|empieza|termino|empezamos|The subject is la película, singular.|El sujeto es la película, en singular.
El domingo pasado ___ una tarta.|hice|hago|haré|Pasado makes this a completed event.|Pasado sitúa la acción en el pasado.
Después de clase normalmente ___ a casa.|vuelvo|volví|volveré|Normalmente describes a routine.|Normalmente indica una rutina.
Mañana por la tarde ___ una exposición.|visitaré|visité|visitaba|Mañana gives the future time frame.|Mañana fija el momento en el futuro.
¿Te apetece ___ un helado?|tomar|tomo|tomé|An invitation with te apetece takes the infinitive.|Tras te apetece se usa el infinitivo.
Tengo fiebre y ___ la cabeza.|me duele|me gustan|me despierto|Duele agrees with the singular la cabeza.|Duele concuerda con la cabeza, en singular.
¿A qué hora ___ los trenes?|salen|sale|salgo|Los trenes requires a third-person plural verb.|Los trenes exige un verbo en tercera persona del plural.
El año pasado ___ a mis abuelos en julio.|visité|visito|visitaré|El año pasado anchors the action in the past.|El año pasado sitúa la acción en el pasado.
Los miércoles ___ música en la academia.|estudio|estudié|estudiaré|Los miércoles here describes a weekly habit.|Los miércoles indica aquí una costumbre semanal.
El curso que viene ___ teatro.|haré|hice|hacía|El curso que viene refers to the future.|El curso que viene se refiere al futuro.
¿Quieres ___ conmigo al mercado?|venir|vienes|vine|After quieres, use an infinitive to complete the invitation.|Después de quieres se usa el infinitivo.
Me he torcido el tobillo y ___ caminar.|me cuesta|me encanta|me toca|An injured ankle makes walking difficult.|Un tobillo torcido dificulta caminar.
¿A qué hora ___ la tienda hoy?|abre|abren|abro|The shop is the singular subject of abre.|La tienda es el sujeto singular de abre.
Anoche ___ una película en casa.|vi|veo|veré|Anoche asks for a completed action.|Anoche indica una acción terminada.
Casi siempre ___ los deberes antes de cenar.|termino|terminé|terminaré|Casi siempre indicates a habitual action.|Casi siempre indica una acción habitual.
Dentro de dos semanas ___ un concurso.|organizaré|organicé|organizaba|Dentro de dos semanas puts the action later.|Dentro de dos semanas sitúa la acción en el futuro.
¿Podríamos ___ después de clase?|quedar|quedamos|quedé|The conditional podríamos introduces an infinitive.|El condicional podríamos introduce un infinitivo.
Tengo agujetas y ___ las piernas.|me duelen|me duele|me duele las|The plural las piernas requires duelen.|Las piernas, en plural, exige duelen.
¿A qué hora ___ tu autobús?|llega|llegan|llego|Tu autobús is singular and third person.|Tu autobús está en singular y es tercera persona.
`);

export const shops = rows(`
el pan|la panadería|la frutería|la farmacia|bread
las naranjas|la frutería|la carnicería|la librería|oranges
las aspirinas|la farmacia|la pescadería|la panadería|aspirin
las gambas|la pescadería|la frutería|la joyería|prawns
el abrigo|la tienda de ropa|la papelería|la farmacia|coat
los pendientes|la joyería|la carnicería|la librería|earrings
las botas|la zapatería|la panadería|la frutería|boots
el cuaderno|la papelería|la pescadería|la joyería|notebook
el atún rojo|la pescadería|la farmacia|la carnicería|bluefin tuna
el pescado frito|la pescadería|la zapatería|la librería|fried fish
las fresas|la frutería|la farmacia|la papelería|strawberries
la falda|la tienda de ropa|la panadería|la pescadería|skirt
la pulsera|la joyería|la carnicería|la papelería|bracelet
las sandalias|la zapatería|la pescadería|la librería|sandals
el pollo|la carnicería|la joyería|la farmacia|chicken
las revistas|el quiosco|la zapatería|la frutería|magazines
los calamares|la pescadería|la carnicería|la librería|squid
las cerezas|la frutería|la papelería|la farmacia|cherries
la bufanda|la tienda de ropa|la panadería|la frutería|scarf
el collar|la joyería|la zapatería|la pescadería|necklace
las zapatillas|la zapatería|la farmacia|la carnicería|trainers
el lápiz|la papelería|la joyería|la librería|pencil
el bacalao|la pescadería|la frutería|la zapatería|cod
las chuletas|la carnicería|la pescadería|la panadería|chops
`);

export const details = rows(`
El club tiene más de cincuenta socios y se reúne los sábados por la mañana.|How many members?|¿Cuántos socios?|quantity|more than fifty|50|exactly fifty
El sábado participarán al menos treinta voluntarios, aunque el año pasado solo vinieron veinte.|How many volunteers are expected?|¿Cuántos voluntarios se esperan?|quantity|at least thirty|exactly thirty|twenty
La tienda abre los jueves y los sábados; los dos días cierra a las cinco.|Which days does the shop open?|¿Qué días abre la tienda?|days|Thursday and Saturday|Thursday|five o’clock
El autobús sale a las ocho y media del ayuntamiento y llega al mercado a las nueve.|When does the bus leave?|¿A qué hora sale el autobús?|clock time|half past eight|nine o’clock|the town hall
El puerto está junto a la lonja, detrás de la estación.|Where is the harbour?|¿Dónde está el puerto?|place|next to the fish market and behind the station|next to the station|at the market
No iremos al parque porque están arreglando el puente y han cortado el camino.|Why won’t we go to the park?|¿Por qué no iremos al parque?|reason|the bridge is being repaired and the path is closed|the park is being repaired|they crossed the bridge
En la costa sirven atún rojo y pescado frito; en el interior es más común el pollo.|Which two dishes are served on the coast?|¿Qué dos platos sirven en la costa?|food|bluefin tuna and fried fish|fish and chicken|fried fish
En mi tiempo libre dibujo y juego al voleibol. Hoy hace sol.|What do I do in my free time?|¿Qué hago en mi tiempo libre?|activities|draw and play volleyball|it’s sunny|play volleyball
La asociación reúne casi cien socios, pero la sala solo tiene sitio para ochenta.|How many members belong to the association?|¿Cuántos socios tiene la asociación?|quantity|almost one hundred|one hundred|eighty
El cine abre los viernes por la noche y los domingos por la tarde.|When does the cinema open? Give both periods.|¿Cuándo abre el cine? Indica los dos momentos.|days and times|Friday evenings and Sunday afternoons|Friday and Sunday|Sunday evenings
La excursión a la cueva sale el martes a las nueve y cuarto, antes de que abra la cafetería.|When does the outing leave? Give the day and time.|¿Cuándo sale la excursión? Indica el día y la hora.|day and time|Tuesday at quarter past nine|Tuesday|quarter to nine
El restaurante italiano está frente a la playa, en la esquina de la plaza.|Where is the Italian restaurant? Give both details.|¿Dónde está el restaurante italiano? Da dos detalles.|place|opposite the beach and on the corner of the square|on the beach|in the square
Muchos compran allí porque la ropa es resistente y los precios son bajos.|Why do people shop there?|¿Por qué compra allí la gente?|reason|the clothes are hard-wearing and prices are low|there are clothes|prices are low
Además de camisetas, venden botas y artículos para el hogar. Las botas negras están rebajadas.|What two different categories do they sell besides T-shirts?|¿Qué dos categorías venden además de camisetas?|products|boots and homeware|boots and black boots|T-shirts and boots
El desfile empieza al mediodía. Se verán trajes tradicionales y carrozas, y habrá música al final.|Name two things you can see.|Nombra dos cosas que se pueden ver.|things to see|traditional costumes and floats|traditional costumes and music|at midday
En verano nado y hago fotos. Esta tarde está nublado.|What do I do in my free time in summer?|¿Qué hago en mi tiempo libre en verano?|activities|swim and take photos|it is cloudy|take photos
La nueva sala tiene más de cuarenta sillas y diez mesas.|How many chairs are there?|¿Cuántas sillas hay?|quantity|more than forty|forty|ten
La clase de baile empieza el miércoles a las seis de la tarde en la segunda planta.|When does the class start? Give the day and time.|¿Cuándo empieza la clase? Indica el día y la hora.|day and time|Wednesday at six in the evening|Wednesday at six in the morning|Wednesday
El circuito comienza detrás del museo y termina delante del teatro.|Where does the route end?|¿Dónde termina el recorrido?|place|in front of the theatre|behind the museum|behind the theatre
Reservamos la visita por internet porque era más barata y no había que hacer cola.|Why did they book online?|¿Por qué reservaron por internet?|reason|it was cheaper and there was no need to queue|it was cheaper|the queue was short
Hoy se esperan como máximo sesenta personas, aunque la última vez vinieron setenta.|How many people are expected today?|¿Cuántas personas se esperan hoy?|quantity|at most sixty|at least sixty|seventy
El viernes por la mañana reparten folletos y mapas; por la tarde hay un concierto.|What two things will they hand out?|¿Qué dos cosas van a repartir?|things to collect|leaflets and maps|leaflets and a concert|maps
Recorro el parque en bici los martes, incluso cuando hace viento.|What do I do on Tuesdays?|¿Qué hago los martes?|activity|cycle around the park|it is windy|walk in the park
La frutería ofrece melocotones y cerezas, pero el puesto de al lado solo vende manzanas.|Which two fruits can you get from the fruit shop?|¿Qué dos frutas puedes comprar en la frutería?|food|peaches and cherries|apples and peaches|cherries
`);

export const scenes = rows(`
A school exchange|Un intercambio escolar|la ciudad es tranquila|visité el museo|practico español con mi familia anfitriona|aprendí a hacer una tortilla|quiero volver el año que viene
A sports weekend|Un fin de semana deportivo|el polideportivo es moderno|jugué un partido|entreno los martes con mi equipo|conocí a una jugadora del club|voy a practicar más
A coastal trip|Una excursión a la costa|la playa es pequeña|vi el faro|saco fotos por la tarde|probé pescado frito|voy a volver en verano
A music festival|Un festival de música|el ambiente es animado|escuché a un grupo local|toco la guitarra los jueves|compré una entrada en la plaza|quiero aprender otra canción
A visit to a market|Una visita a un mercado|los puestos son pequeños|compré cerezas|ayudo a cocinar los sábados|hice una tarta con mi prima|voy a probar otra receta
A day in the mountains|Un día en la sierra|el pueblo es bonito|subí al mirador|salgo a caminar los domingos|hice fotos al lado del río|quiero volver con mi familia
A school arts project|Un proyecto artístico de clase|el aula es luminosa|pinté un paisaje|dibujo después de clase|enseñé mi dibujo al grupo|voy a visitar una exposición
A youth club outing|Una salida con el club juvenil|el centro es muy amplio|jugué al voleibol|voy al club dos veces a la semana|monté en bici con mis amigos|quiero participar en un torneo
`);

export const newProducts = rows(`
la baguete|la panadería|la frutería|la papelería|baguette
las peras|la frutería|la pescadería|la farmacia|pears
el jarabe|la farmacia|la panadería|la librería|syrup
los mejillones|la pescadería|la carnicería|la joyería|mussels
el jersey|la tienda de ropa|la papelería|la farmacia|jumper
el anillo|la joyería|la carnicería|la librería|ring
los botines|la zapatería|la panadería|la frutería|ankle boots
la carpeta|la papelería|la pescadería|la joyería|folder
el pulpo|la pescadería|la farmacia|la carnicería|octopus
la merluza|la pescadería|la zapatería|la librería|hake
los albaricoques|la frutería|la farmacia|la papelería|apricots
las almejas|la pescadería|la panadería|la frutería|clams
el cinturón|la tienda de ropa|la farmacia|la librería|belt
las ciruelas|la frutería|la papelería|la zapatería|plums
las alpargatas|la zapatería|la pescadería|la librería|espadrilles
el rotulador|la papelería|la frutería|la joyería|marker
las costillas|la carnicería|la papelería|la farmacia|ribs
los pasteles|la pastelería|la carnicería|la librería|cakes
las tiritas|la farmacia|la pescadería|la zapatería|plasters
los diamantes|la joyería|la panadería|la farmacia|diamonds
las sardinas|la pescadería|la carnicería|la papelería|sardines
las uvas|la frutería|la zapatería|la joyería|grapes
los langostinos|la pescadería|la panadería|la librería|king prawns
el melón|la frutería|la carnicería|la zapatería|melon
`);

const quantities = [
 ['más de','more than','exactly'], ['al menos','at least','at most'], ['casi','almost','exactly'],
 ['como máximo','at most','at least'], ['unos','about','exactly']
];
const quantityContexts = rows(`
En el club hay|socios|treinta|thirty
En el aula caben|alumnos|veinte|twenty
Para la excursión quedan|plazas|quince|fifteen
La entrada cuesta|euros|doce|twelve
En la plaza había|vecinos|cuarenta|forty
La biblioteca tiene|libros infantiles|cien|one hundred
El albergue dispone de|camas|sesenta|sixty
En el polideportivo han instalado|taquillas|setenta|seventy
Para la feria se prepararon|puestos|ochenta|eighty
El cine vende|entradas al día|noventa|ninety
La organización busca|voluntarios|dieciséis|sixteen
La tienda recibe|cajas a la semana|cincuenta|fifty
En la salida se utilizan|bicicletas|veinticinco|twenty-five
El museo recibe|visitantes por la mañana|doscientos|two hundred
El restaurante dispone de|mesas|dieciocho|eighteen
La escuela compra|cuadernos|cuarenta y cinco|forty-five
En cada taller participan|estudiantes|trece|thirteen
La empresa prepara|paquetes cada día|setenta y cinco|seventy-five
El mercado vende|kilos de fruta|treinta y cinco|thirty-five
El concurso ofrece|premios|once|eleven
El grupo espera|participantes|veintisiete|twenty-seven
En el jardín plantan|árboles|veintidós|twenty-two
El autobús transporta|pasajeros|cuarenta y dos|forty-two
En la sala se necesitan|sillas|treinta y dos|thirty-two
`);
export const qualifierDetails = quantityContexts.map(([context,thing,n,english],i)=>{
  const [modifier,expected,wrong] = quantities[i%quantities.length];
  const spanish=modifier==='unos'&&['plazas','camas','taquillas','cajas a la semana','bicicletas','entradas al día','mesas','sillas'].includes(thing)?'unas':modifier;
  return [context+' '+spanish+' '+n+' '+thing+'.','Give the qualified amount in English.','Da la cantidad con su matiz.','quantity',expected+' '+english,wrong+' '+english,english];
});

newProducts.push(...rows(`
las magdalenas|la pastelería|la papelería|la carnicería|small sponge cakes
la lechuga|la frutería|la farmacia|la joyería|lettuce
el antiséptico|la farmacia|la pescadería|la panadería|antiseptic
la lubina|la pescadería|la panadería|la papelería|sea bass
el vestido|la tienda de ropa|la frutería|la farmacia|dress
el broche|la joyería|la frutería|la zapatería|brooch
los mocasines|la zapatería|la papelería|la librería|loafers
la goma de borrar|la papelería|la carnicería|la joyería|eraser
las anchoas|la pescadería|la farmacia|la carnicería|anchovies
las vieiras|la pescadería|la zapatería|la joyería|scallops
el pepino|la frutería|la farmacia|la librería|cucumber
la sandía|la frutería|la panadería|la papelería|watermelon
`));
