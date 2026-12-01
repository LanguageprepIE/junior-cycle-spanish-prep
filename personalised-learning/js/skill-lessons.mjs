import { catalogue, stages, supportFor } from './catalogue.mjs';
import { checkpointStatus, moduleRoute } from './journey.mjs?v=full-20261201';
import { phrases, shops, details, scenes, newProducts, qualifierDetails } from './skill-content.mjs';
import { recordings, listeningBank } from './extended.mjs';
import { clipInfo } from './l01.mjs';
import { attachAudio, stopAudio } from './audio.mjs?v=full-20261201';

const labels = {
  f01: ['Look for the time cue, then check the meaning of the whole sentence.', 'Localiza el marcador temporal y comprueba el sentido de toda la frase.', 'Choose the phrase that fits'],
  f02: ['Start with a verb that tells us who is doing the action. Add one useful detail.', 'Empieza con un verbo que indique quién realiza la acción. Añade un detalle útil.', 'Build a complete personal reply'],
  f03: ['Plan one line for each point. Switch time frame when you move from describing to recounting.', 'Prepara una línea para cada punto. Cambia de tiempo al pasar de describir a contar lo que pasó.', 'Plan and write a five-point blog'],
  f04: ['Notice the exact product and the shop that normally specialises in it. Keep the article with the word.', 'Fíjate en el producto concreto y en la tienda especializada. Aprende cada palabra con su artículo.', 'Match shops, products and food'],
  e01: ['Find the question word, decide what kind of detail you need, and check the required answer language.', 'Localiza el interrogativo, identifica el tipo de dato y comprueba en qué idioma debes responder.', 'Decode the question before answering'],
  e02: ['Keep any word that changes the quantity. Count separate ideas without repeating the same category.', 'Conserva las palabras que cambian la cantidad. Cuenta ideas distintas sin repetir una categoría.', 'Keep the qualifier and all distinct details'],
  e03: ['Answer what you can on the first pass. Set aside one item, then return and attempt it before you finish.', 'Responde lo que puedas en la primera vuelta. Deja una pregunta para después y vuelve a intentarla antes de terminar.', 'Attempt, return and check'],
  l02: ['Read for the target detail. Listen once for the topic, again for key words and once more to verify.', 'Identifica el dato pedido. Escucha para captar el tema, localizar las palabras clave y verificar el dato.', 'Follow longer recordings'],
  c01: ['Start with the exact point asked for. Develop two different ideas with a reason, example or reaction.', 'Responde primero al punto pedido. Desarrolla dos ideas distintas con una razón, un ejemplo o una reacción.', 'Extend a reply with distinct details'],
  b01: ['Try each task and leave a blank if you are unsure. Record evidence of what you can do independently.', 'Intenta cada tarea y deja la respuesta en blanco si tienes dudas. Registra lo que sabes hacer sin ayuda.', 'Collect an independent starting sample']
};
const writing = new Set(['f02','f03','c01']);
export const isWriting = id => writing.has(id);
const pairs = (en,es) => `<p>${en}<strong lang="es" class="es-line">${es}</strong></p>`;
const player = id => `<div class="listen" data-player="${id}"><audio preload="metadata"></audio><div class="actions">
<button type="button" data-play disabled>Play audio</button><button type="button" class="secondary" data-pause disabled>Pause</button>
<button type="button" data-retry hidden>Reload audio</button></div><p data-audio-info role="status" class="meta">Loading audio…</p></div>`;
const shuffle = (list,n) => list.slice(n%list.length).concat(list.slice(0,n%list.length));
const normal = value => String(value??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const numbers=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
function numberWords(n){
  if(n<20)return numbers[n];
  if(n<100)return ['', '', 'twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'][Math.floor(n/10)]+(n%10?' '+numbers[n%10]:'');
  return numbers[Math.floor(n/100)]+' hundred'+(n%100?' '+numberWords(n%100):'');
}
const readable = value => normal(value).replace(/\b(\d{1,3})\b/g,n=>numberWords(Number(n)));
const objectiveTypes = ['quantity','days','clock time','place','reason','food','activities','days and times','day and time','products','things to see','things to collect','activity'];
const make = (prompt, answer, choices, why, es, context = '') => ({prompt,answer,choices,why,es,context});
const variants = (id,v) => Object.keys(catalogue[id].variants).indexOf(v);
const examplePhrase = ['Ayer fui al cine.', 'Yesterday I went to the cinema.'];
const examples = {
  f01: examplePhrase, f02: ['Entreno los martes con mi equipo.', 'I train with my team on Tuesdays.'],
  f03: ['El pueblo es bonito. El sábado subí al mirador.', 'The village is pretty. On Saturday I walked up to the viewpoint.'],
  f04: ['Compré las gambas en la pescadería.', 'I bought the prawns at the fish shop.'],
  e01: ['¿A qué hora sale el tren? → a las nueve', 'What time does the train leave? → at nine.'],
  e02: ['Más de cuarenta sillas y diez mesas.', 'More than forty chairs and ten tables.'],
  e03: ['Vuelvo a la segunda pregunta al final.', 'I return to question two at the end.'],
  l02: ['Se anunció el martes, pero abrirá el lunes.', 'Tuesday was announced, but it will open on Monday.'],
  c01: ['Me gustó el viaje porque aprendí a cocinar. Además, conocí a mi familia anfitriona.', 'I liked the trip because I learnt to cook. I also met my host family.'],
  b01: ['No estoy seguro de esta respuesta. Sigo y vuelvo al final.', 'I am unsure about this answer. I move on and return at the end.']
};
export function settings(id,v) {
  if (id==='b01') return {target:0,total:v==='listening'?6:8,required:1,baseline:true};
  if (id==='l02') return {target:['news','place','2023-facilities'].includes(v)?5:4,total:6,required:2};
  if (id==='f04') return {target:9,total:12,required:2};
  if (id==='e03') return {target:4,total:4,required:2};
  if (isWriting(id)) return {target:5,total:5,required:2,review:true};
  return {target:4,total:5,required:2};
}
export function identifiers(id,v) {
  return Array.from({length:id==='b01'?1:id==='l02'?4:3},(_,i)=>id.toUpperCase()+'-'+(variants(id,v)+1)+'-'+(i+1));
}
function phraseQ(i) {
  const [sentence,answer,a,b,why,es]=phrases[i];
  return make('Complete the sentence / Completa la frase',answer,[answer,a,b],why,es,sentence);
}
function shopQ(i, food=false, pool=shops) {
  const [product,shop,a,b,english]=pool[i];
  const options = food ? [english,pool[(i+2)%pool.length][4],pool[(i+5)%pool.length][4]] : [shop,a,b];
  return make(food?'Choose the meaning / Elige el significado':'Which shop sells this? / ¿En qué tienda se vende?',options[0],options,
    product+' means '+english+'. The usual match is '+shop+'.',product+' se vende normalmente en '+shop+'.',product);
}
function detailQ(i,id,variant,n) {
  const [source,en,es,type,answer,a,b]=details[i];
  if(id==='e01') {
    const spanishPrompt=variant==='spanish'||(variant==='dual'&&n%2===0);
    const language=variant==='spanish'||(variant==='dual'&&n%3===0)?'Spanish':'English';
    const spanishAnswers=['más de cincuenta','al menos treinta','los jueves y los sábados','a las ocho y media','junto a la lonja, detrás de la estación','están arreglando el puente y han cortado el camino','atún rojo y pescado frito','dibujo y juego al voleibol','casi cien','los viernes por la noche y los domingos por la tarde','el martes a las nueve y cuarto','frente a la playa, en la esquina de la plaza','la ropa es resistente y los precios son bajos','botas y artículos para el hogar','trajes tradicionales y carrozas','nado y hago fotos','más de cuarenta','el miércoles a las seis de la tarde','delante del teatro','era más barata y no había que hacer cola','como máximo sesenta','folletos y mapas','recorro el parque en bici','melocotones y cerezas'];
    const response=language==='Spanish'?spanishAnswers[i]:answer;
    return { ...make(spanishPrompt?es:en,type+' · '+language+' · '+response,null,
      'The wording asks for '+type+'. The instruction requires '+language+'. The relevant information is '+answer+'.',
      'Identifica el tipo de dato y sigue la instrucción del idioma.',source),
      parts:[['Detail type',objectiveTypes],['Answer language',['English','Spanish']],['Relevant detail',[response,language==='Spanish'?answer:a,language==='Spanish'?spanishAnswers[(i+1)%24]:b]]], instruction:'Answer the original question in '+language+'.' };
  }
  return make(en,answer,[answer,a,b],
    'The relevant complete detail is “'+answer+'”. Check the exact amount, position or distinct pieces asked for.',
    'Comprueba que has incluido el dato exacto y todas las partes solicitadas.',source);
}
function sentenceQ(scene,i,id,v) {
  const [topic,es,description,past,routine,experience,plan]=scene;
  const samples = id==='f02' ? [routine,description,plan,past,experience] : [description,past,routine,experience,plan];
  const n=i%5, answer=samples[n];
  const cues=id==='f02'
    ? ['Give a routine with a time or frequency.','Give a description.','Say what you plan to do.','Give a completed event.','Give a specific experience.']
    : ['Describe the place or atmosphere.','Say what you did.','Give a routine or ongoing detail.','Add a different completed event.','Give a future plan.'];
  const wrong=samples[(n+2)%5];
  const short=answer.split(' ').slice(0,2).join(' ');
  return make(cues[n]+' / Elige una frase que cumpla la consigna.',answer,[answer,wrong,short],
    '“'+answer+'” answers this point with a verb and a relevant detail. A sentence for a different point leaves this prompt unanswered.',
    'La frase responde a este punto con un verbo y un dato relevante.',es+' · '+topic);
}
function selectedDetail(variant,offset,count) {
  const groups={
    qualifiers:[0,1,8,16,20], 'language-free-time':[7,15,22], spanish:[2,3,4,10,11,17,18],
    listening:[0,3,10,17,18,20], 'distinct-details':[2,4,6,9,12,13,14,19,21,23]
  };
  const main=groups[variant]??[];
  const all=[...main,...details.map((_,i)=>i).filter(i=>!main.includes(i))];
  return Array.from({length:count},(_,n)=>all[(offset+n)%all.length]);
}
function fromAudio(id) {
  const rec=recordings[id];
  if (rec) return rec.qs.map(([q,a])=>make(q,a,null,'Listen again for the part of the recording that gives “'+a+'”.','Vuelve a escuchar el fragmento que da el dato pedido.'));
  const c=clipInfo(id);
  const words={sunny:'sunny',rain:'rain',cloudy:'cloudy',windy:'windy',foggy:'fog',snow:'snow'};
  return [make('What date is mentioned?',c.date,null,'Listen for the number and month.','Escucha el número y el mes.'),
    make('What is the weather in the morning?',words[c.morning],null,'Listen after por la mañana.','Escucha después de por la mañana.'),
    make('What is the weather in the afternoon?',words[c.afternoon],null,'Listen after por la tarde.','Escucha después de por la tarde.')];
}
export function bank(id,v,stage,index) {
  if (id==='l02'||id==='b01'&&v==='listening') {
    const audio = id==='l02' ? listeningBank(v,stage,index) : stage==='Checkpoint'?['lake','market']:[['learn','park','camp'][index%3]];
    return {audio,items:audio.flatMap(fromAudio)};
  }
  const check=stage==='Checkpoint';
  const base=(check?9+index*5:(({Learn:0,Practise:1,Play:4,Apply:6}[stage])+index)%7);
  const count=check?settings(id,v).total:stage==='Learn'?1:3;
  const offsets=Array.from({length:count},(_,i)=>(base+i)%24);
  if(id==='f01') {
    const reordered=v==='contrast'?[3,4,5,0,1,2,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]:phrases.map((_,i)=>i);
    return {items:offsets.map(i=>phraseQ(reordered[i]))};
  }
  if(id==='f04') {
    const indexes=check?Array.from({length:12},(_,i)=>index*12+i):offsets;
    return {items:indexes.map((i,n)=>shopQ(i,check?n>=8:n===1,check?newProducts:shops))};
  }
  if(isWriting(id)) {
    const n=check?5+index:(({Learn:0,Practise:1,Play:2,Apply:3}[stage])+index)%5;
    return {items:offsets.map((_,i)=>sentenceQ(scenes[n],i,id,v)),scene:scenes[n]};
  }
  if(id==='e02'&&v==='qualifiers')return {items:offsets.map(i=>{
    const [source,en,es,type,answer,a,b]=qualifierDetails[i];
    return make(en,answer,[answer,a,b],'Keep the qualifier and the number: '+answer+'.','Escribe tanto el matiz como el número.',source);
  })};
  return {items:selectedDetail(v,base,count).map((i,n)=>detailQ(i,id,v,n))};
}
export function correct(raw,q) {
  const a=readable(raw), b=readable(q.answer);
  if(a===b)return true;
  if((a.startsWith('the ')&&a.slice(4)===b)||(b.startsWith('the ')&&b.slice(4)===a))return true;
  const weather={sun:'sunny',clouds:'cloudy',cloud:'cloudy',foggy:'fog',wind:'windy',rainy:'rain'};
  return weather[a]===b;
}
function fields(items,choose) {
  return items.map((q,i)=>{
    const question=q.parts?q.parts.map(([label,opts],j)=>`<label>${label}<select name="q${i}-${j}"><option value="">Choose…</option>${shuffle(opts,i+j+q.answer.length).map(o=>`<option>${o}</option>`).join('')}</select></label>`).join('')
      : choose&&q.choices?`<select name="q${i}" aria-label="Answer ${i+1}"><option value="">Choose…</option>${shuffle(q.choices,i+q.answer.length).map(x=>`<option>${x}</option>`).join('')}</select>`
      :`<input name="q${i}" maxlength="160" autocomplete="off" aria-label="Answer ${i+1}">`;
    return `<fieldset data-item="${i}"><legend>${i+1}. ${q.prompt}</legend>${q.instruction?`<p>${q.instruction}</p>`:''}${q.context?`<p lang="es">${q.context}</p>`:''}${question}</fieldset>`;
  }).join('');
}
function writingTask(id,v,scene,index) {
  const [topic,es,description,past,routine,event,plan]=scene;
  const prompts=id==='f02'
    ? (v==='start'?['Introduce yourself or someone fictional. / Preséntate o presenta a alguien ficticio.','Say what you do and when. / Di qué haces y cuándo.','Say what you did once. / Di qué hiciste una vez.']
      :v==='replies'?['Introduce yourself and someone in your family. / Preséntate y presenta a alguien de tu familia.','Describe a routine and when you do it. / Describe una rutina y di cuándo la haces.','Say what you like doing in your free time and how often. / Di qué te gusta hacer en tu tiempo libre y con qué frecuencia.','Describe your school or one of your subjects. / Describe tu instituto o una asignatura.']
      :['Say what you normally do and when. / Di qué haces normalmente y cuándo.','Describe a person or place. / Describe a una persona o un lugar.','Add a future plan. / Añade un plan.','Give a specific example. / Da un ejemplo concreto.'])
    : id==='c01'&&(v==='replies'||v==='blog-replies'&&index%2===1)?['Answer the question about an activity. / Responde sobre una actividad.','Say what happened. / Di qué pasó.','Give a reason or reaction. / Da una razón o reacción.','Add a second, different detail. / Añade otro detalle distinto.']
    :['Describe the place or atmosphere. / Describe el lugar o el ambiente.','Say what you did. / Di qué hiciste.','Give a routine or current detail. / Añade una rutina o detalle actual.','Add another event, reason or reaction. / Añade otro suceso, razón o reacción.','End with a future plan. / Termina con un plan.'];
  const rubric=id==='f02'?['The replies address the prompts.','There is a finite verb in each complete sentence.','A time or frequency detail fits the activity.']
    :id==='f03'?['At least four of the five points are addressed.','A present description is clear.','A completed event is in an appropriate past form.']
    :['Each required point is addressed.','Two distinct ideas are developed with a reason, example or reaction.','Verbs and time reference support the intended meaning.'];
  return {topic,es,prompts,rubric,model:[description,past,routine,event,plan].map(s=>s[0].toUpperCase()+s.slice(1)+'.').join(' ')};
}
export function mountSkill(root,{id,variant:v,stage,progress,save}) {
  const box=root.querySelector('[data-lesson]');
  const [baseStrategy,baseEs,label]=labels[id];
  const strategies={
    'f01~contrast':['Read the words around the gap. Check whether it is an invitation, a symptom or a schedule before choosing.','Lee las palabras que rodean el hueco. Decide si se trata de una invitación, un síntoma o un horario.'],
    'e01~language-free-time':['Tiempo libre asks about activities. Qué tiempo hace asks about weather.','Tiempo libre pregunta por actividades. Qué tiempo hace pregunta por el clima.'],
    'e01~listening':['Before pressing Play, decide whether to listen for a time, number, place or action.','Antes de escuchar, identifica si necesitas una hora, un número, un lugar o una acción.'],
    'f02~start':['Begin with a short clause. Tengo, estudio and vivo let you start without a separate subject pronoun.','Empieza con una frase corta. Puedes usar tengo, estudio o vivo sin escribir el pronombre.'],
    'f02~replies':['Match each reply to its topic and add a time or frequency where it fits.','Relaciona cada respuesta con su tema y añade la hora o la frecuencia cuando encaje.'],
    'f03~independent-blog':['Write one line for every point in your own words. Use the model to notice structure before you write.','Escribe una línea para cada punto con tus propias palabras. Fíjate primero en cómo se organiza el modelo.']
  };
  const [strategy,es]=strategies[id+'~'+v]??[baseStrategy,baseEs];
  const [model,translation]=id==='e01'&&v==='language-free-time'?['En mi tiempo libre dibujo. Hoy hace sol.','In my free time I draw. It is sunny today.']:examples[id];
  const rule=settings(id,v);
  const check=stage==='Checkpoint';
  const ids=identifiers(id,v);
  const next=stages[stages.indexOf(stage)+1];
  const headline=()=>`<h2 tabindex="-1">${stage} · ${label}</h2>`;
  const advance=()=>next?`<a class="button" href="${moduleRoute(id,v,next)}">Continue to ${next}</a>`:'';
  const complete=()=>{if(!progress.stages.includes(stage))progress.stages.push(stage);save(progress);root.querySelector('[aria-current="step"]')?.classList.add('done');};
  function show(again=false) {
    stopAudio();
    const round=progress.rounds[stage]??0;
    const index=check?0:round%3;
    const used=new Set(progress.results.map(r=>r.set));
    if(check) {
      box.innerHTML=headline()+pairs(rule.review?'Write a fresh sample and use the review criteria.':'Use fresh material and finish independently.',
        rule.review?'Escribe una muestra nueva y usa los criterios de revisión.':'Trabaja con material nuevo y termina sin ayuda.')+
        `<p>${rule.review?'Your teacher reviews the writing. A submitted draft is recorded separately from an achieved objective.':rule.baseline?'This is a starting sample, not a mastery score.':`Target: ${rule.target}/${rule.total} on two distinct sets.`}</p>
        ${id==='l02'?'<p>Core: 4/6 per set. Stretch: 5/6 per set. Both milestones are visible in your progress report.</p>':id==='f04'?'<p>On each set, aim for at least 6/8 shop matches and 3/4 vocabulary meanings.</p>':''}<div class="actions">${ids.map((x,i)=>`<button data-index="${i}">${used.has(x)?'Review':'Start'} set ${i+1}</button>`).join('')}</div>
        ${rule.review&&used.size?`<details class="settings"><summary>Record teacher feedback (optional)</summary><p>Use these boxes after your teacher confirms that a sample meets the criteria. This is a learner-entered record.</p>
        ${progress.results.filter(r=>r.mode==='draft'&&r.attempted>=(id==='f03'?4:id==='c01'?r.total:3)).map(r=>`<label><input type="checkbox" data-reviewed="${r.set}" ${r.reviewed?'checked':''}> Teacher confirmed objectives for ${r.set}</label>`).join('')}</details>`:''}`;
      box.querySelectorAll('[data-reviewed]').forEach(input=>input.onchange=()=>{
        const result=progress.results.find(r=>r.set===input.dataset.reviewed);
        result.reviewed=input.checked;save(progress);
      });
      box.querySelectorAll('[data-index]').forEach(button=>button.onclick=()=>{
        const i=Number(button.dataset.index); exercise(i,used.has(ids[i]));
      });
    } else if(stage==='Learn') {
      const first=bank(id,v,stage,0);
      const q=first.items[0];
      box.innerHTML=headline()+pairs(strategy,es)+`<div class="hint">${pairs(translation,model)}</div>
        <h3>Worked example</h3>${first.audio?.map(player).join('')??''}
        ${q.context?`<p lang="es">${q.context}</p>`:''}<p>${q.prompt}</p>
        <details><summary>Show the worked answer / <span lang="es">Ver la respuesta explicada</span></summary>
        <p><b>${q.answer}</b></p>${pairs(q.why,q.es)}
        ${first.audio?.map(a=>`<p lang="es">${(recordings[a]??clipInfo(a)).script}</p>`).join('')??''}</details>
        <div class="actions"><button type="button" data-learn>Mark Learn complete</button><span data-next></span></div>`;
      bindAudio(first.audio,false);
      box.querySelector('[data-learn]').onclick=e=>{complete();e.currentTarget.disabled=true;box.querySelector('[data-next]').innerHTML=advance();};
    } else exercise(index,false);
    if(again)box.querySelector('h2')?.focus();
  }
  function bindAudio(list,limit,heard=new Set()) {
    for(const a of list??[])attachAudio(box.querySelector('[data-player="'+a+'"]'),a,{limit:limit?3:undefined,onStart:()=>heard.add(a)});
  }
  function exercise(index,review) {
    const data=bank(id,v,stage,index);
    const openWriting=data.scene&&stage==='Apply'||data.scene&&check;
    const baselineWriting=id==='b01'&&v==='reading-writing'&&check;
    const deferred=id==='e03'&&stage!=='Practise';
    const mixedWriting=id==='e03'&&v==='writing-reading';
    const starters=['Write one Spanish sentence about something you do after school. / Escribe una frase sobre lo que haces después de clase.','Say what you did last Saturday in one Spanish sentence. / Di qué hiciste el sábado pasado en una frase.','Write one sentence about a plan for the holidays. / Escribe una frase sobre un plan para las vacaciones.'];
    const items=baselineWriting?data.items.slice(0,5):data.items;
    if(mixedWriting)items[items.length-1]={...make(starters[index%3],'Teacher review',null,'Check that your sentence has a usable verb and a relevant action.','Comprueba que hay un verbo y una acción relevante.'),open:true};
    const formWriting=openWriting?writingTask(id,v,data.scene,index):null;
    const heard=new Set();
    box.innerHTML=headline()+pairs(
      openWriting?'Write in Spanish using your own words.':'Read each prompt and give the requested detail.',
      openWriting?'Escribe en español con tus propias palabras.':'Lee cada pregunta y da el dato que se pide.')+
      (stage==='Practise'?'<div class="hint">'+pairs(strategy,es)+(v==='start-blog'?pairs('Start with three prompts. Use a short description, one past event and a plan. The Apply stage will ask for all five.','Empieza por tres puntos: una descripción, una acción pasada y un plan. En Apply trabajarás los cinco.'):'')+'</div>':'')+
      (id==='e02'&&stage!=='Practise'&&stage!=='Play'?'<p class="meta">Use English. If your wording expresses the same detail, ask your teacher to review an unexpected mismatch.</p>':'')+
      (stage==='Play'?'<p class="status">Three-detail challenge · Try to complete the card</p>':'')+
      `<form>
      ${formWriting?`<h3>${formWriting.topic}</h3><div class="inputs">${formWriting.prompts.map((prompt,i)=>`<label>${prompt}<textarea name="w${i}" maxlength="600"></textarea></label>`).join('')}</div>`:
        data.audio?data.audio.map((clip,i)=>`<section class="panel"><h3>Recording ${i+1}</h3><div class="inputs">${fields(items.slice(i*3,i*3+3),false).replace(/name="q(\d)"/g,(_,n)=>'name="q'+(i*3+Number(n))+'"')}</div>${player(clip)}
        ${stage==='Practise'||review?`<details><summary>Transcript / <span lang="es">Transcripción</span></summary><p lang="es">${(recordings[clip]??clipInfo(clip)).script}</p></details>`:''}</section>`).join(''):
        `<div class="inputs">${fields(items,stage==='Play'||stage==='Practise'||id==='f01'||id==='f04')}</div>`}
      ${baselineWriting?'<h3>Writing sample</h3><label>Introduce yourself or an invented character. <textarea name="w0" maxlength="500"></textarea></label><label>Write one routine with a time. <textarea name="w1" maxlength="500"></textarea></label><label>Write one completed activity. <textarea name="w2" maxlength="500"></textarea></label>':''}
      ${deferred?'<p>Set aside question 2 now. After attempting the others, choose Return to question 2.</p><div class="actions"><button type="button" data-return>Return to question 2</button></div>':''}
      <div class="actions"><button type="submit">${check?'Submit checkpoint':openWriting?'Review my draft':'Check my answers'}</button></div>
      <div aria-live="polite" data-feedback></div>
      </form><div class="actions" data-next></div>`;
    bindAudio(data.audio,check&&!review,heard);
    const form=box.querySelector('form');
    const note=form.querySelector('[data-feedback]');
    let returned=!deferred, tries=0;
    if(deferred){
      const deferredField=form.querySelector('[data-item="1"]');
      deferredField.hidden=true;
      form.querySelector('[data-return]').onclick=e=>{returned=true;deferredField.hidden=false;e.currentTarget.disabled=true;deferredField.querySelector('input,select').focus();};
    }
    form.onsubmit=event=>{
      event.preventDefault();
      if(data.audio&&!review&&check&&heard.size!==data.audio.length){note.innerHTML=pairs('Play both recordings before submitting.','Escucha las dos grabaciones antes de entregar.');return;}
      if(!returned){note.innerHTML=pairs('Return to the deferred question before submitting.','Vuelve a la pregunta aplazada antes de entregar.');return;}
      const answers=new FormData(form);
      const submitted=items.map((q,i)=>q.parts?q.parts.map((_,j)=>answers.get('q'+i+'-'+j)).filter(Boolean).join(' · '):answers.get('q'+i));
      const written=[...answers.entries()].filter(([name])=>name.startsWith('w')).map(([,value])=>String(value).trim());
      const answered=formWriting?written.filter(Boolean).length:submitted.filter(x=>normal(x)).length;
      const scores=items.map((q,i)=>correct(submitted[i],q));
      const hits=formWriting?0:scores.filter(Boolean).length;
      const clusters=check&&id==='f04'?[scores.slice(0,8).filter(Boolean).length,scores.slice(8).filter(Boolean).length]:null;
      const attempted=answered+(baselineWriting?written.filter(Boolean).length:0);
      if(!attempted&&(!check||rule.review||rule.baseline)){note.innerHTML=pairs('Try one response first.','Intenta responder al menos una vez.');return;}
      if(stage==='Practise'&&tries++===0&&hits<items.length){
        note.innerHTML=items.map((q,i)=>scores[i]?'':`<div class="hint">${pairs(q.why,q.es)}</div>`).join('');return;
      }
      stopAudio();
      if(check&&!review){
        const mode=rule.review?'draft':rule.baseline?'baseline':'independent';
        progress.results.push({set:ids[index],mode,correct:id==='e03'?attempted:hits,attempted,total:formWriting?formWriting.prompts.length:rule.total,
          ...(id==='e03'?{accuracy:hits}:{}),...(baselineWriting?{reading:answered,writing:written.filter(Boolean).length}:{}),
          ...(clusters?{eligible:clusters[0]>=6&&clusters[1]>=3,clusters}:{}),date:new Date().toISOString().slice(0,10)});
        if(rule.review&&progress.results.filter(r=>r.mode==='draft').length>=rule.required||rule.baseline||checkpointStatus(progress.results,rule.target,rule.required).achieved)complete();else save(progress);
      }
      if(!check){progress.rounds[stage]=(progress.rounds[stage]??0)+1;complete();}
      for(const field of form.querySelectorAll('input,select,button'))field.disabled=true;
      for(const field of form.querySelectorAll('textarea'))field.readOnly=true;
      note.innerHTML=formWriting?`<h3>Draft ready for review</h3><p>${answered} prompts attempted. You can copy your draft from the boxes before leaving.</p>
        <ul>${formWriting.rubric.map(r=>`<li>${r}</li>`).join('')}</ul>${check?'':`<details><summary>Compare with one possible model</summary><p lang="es">${formWriting.model}</p></details>`}`:
        `<h3>${answered} attempted · ${hits} accurate</h3>${items.map((q,i)=>`<div class="feedback ${scores[i]?'':'error'}"><p><b>${!submitted[i]?'Blank':q.open?'Teacher review':scores[i]?'Correct':'Review'}:</b> ${q.answer}</p>${pairs(q.why,q.es)}</div>`).join('')}`;
      if(formWriting||baselineWriting){
        const copy=written.map((line,i)=>(i+1)+'. '+(line||'[blank]')).join('\n');
        const link=document.createElement('a');
        link.className='button secondary';link.textContent='Download writing sample';
        link.download=id+'-writing-sample.txt';
        link.href=URL.createObjectURL(new Blob([copy],{type:'text/plain;charset=utf-8'}));
        note.append(link);
      }
      const audioReveal=data.audio?.map(a=>`<details><summary>Transcript / <span lang="es">Transcripción</span></summary><p lang="es">${(recordings[a]??clipInfo(a)).script}</p></details>`).join('')??'';
      note.insertAdjacentHTML('beforeend',audioReveal);
      box.querySelector('[data-next]').innerHTML=`<button data-again>${check?'Back to checkpoints':'Try another activity'}</button>${check?'':advance()}`;
      box.querySelector('[data-again]').onclick=()=>show(true);
    };
    box.querySelector('h2')?.focus();
  }
  show();
}
