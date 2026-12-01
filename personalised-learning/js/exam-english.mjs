import { recordings } from './extended.mjs';
import { attachAudio, stopAudio } from './audio.mjs?v=full-20261201';
import { moduleRoute, checkpointStatus } from './journey.mjs?v=full-20261201';

const guide=[
 ['Who? / Where?','A person / a location','Cine? / Unde? Persoană / loc.','Ko? / Gde? Osoba / mesto.'],
 ['When? / What time?','A day, date or period / a clock time','Când? / La ce oră? Zi, dată sau perioadă / oră exactă.','Kada? / U koliko sati? Dan, datum ili period / tačno vreme.'],
 ['How many? / How much does it cost?','A quantity / a price','Câți? Câte? / Cât costă? Cantitate / preț.','Koliko? / Koliko košta? Količina / cena.'],
 ['Why? / How?','A reason / a method','De ce? / Cum? Motiv / mod.','Zašto? / Kako? Razlog / način.'],
 ['Name / Give / State / Explain','Name gives an item. Explain asks you to say why or how.','Numește / dă / precizează / explică. La „explică”, spune de ce sau cum.','Navedi / daj / preciziraj / objasni. Za „objasni”, reci zašto ili kako.'],
 ['Give two details / both','Supply two distinct details, one per answer box.','Dă două detalii / pe amândouă. Scrie câte un detaliu în fiecare câmp.','Navedi dva detalja / oba. Upiši po jedan detalj u svako polje.'],
 ['At least / more than / at most','Keep the qualifier with the number.','Cel puțin / mai mult de / cel mult. Păstrează expresia lângă număr.','Najmanje / više od / najviše. Zadrži izraz uz broj.'],
 ['Before / after / until / from','Use the time relationship to select the right event.','Înainte de / după / până la / de la. Identifică momentul corect.','Pre / posle / do / od. Pronađi pravi trenutak.']
];
const t=(source,question,type,...answers)=>({source,question,type,answers});
const a=(clip,question,type,...answers)=>({clip,question,type,answers});
const learning=[
 t('La visita empieza el viernes a las nueve.','What day is the visit?','Day or date','Friday'),
 t('La visita empieza el viernes a las nueve.','At what time does the visit start?','Clock time','nine|9|9:00'),
 t('Para entrar hay que comprar una entrada en recepción.','How do you get in?','Method','buy a ticket at reception|buy a ticket from reception'),
 t('Los talleres serán el martes y el jueves.','Give both days when the workshops take place.','Two distinct details','Tuesday','Thursday'),
 t('Hay más de cuarenta plazas.','How many places are there?','Quantity','more than forty|more than 40|over 40'),
 t('Habrá un concierto después de la entrega de premios.','What takes place after the awards?','Event or activity','a concert|concert'),
 a('ext4','What did the volunteers mainly collect?','Event or activity','plastic bottles'),
 a('ext11','Where can visitors park their bikes?','Place','behind the building')
];
const applying=[
 t('El mercado abre a las diez y el museo a las once.','At what time does the museum open?','Clock time','eleven|11|11:00'),
 t('El taller se ha trasladado porque están pintando el aula.','Why has the workshop moved?','Reason','the classroom is being painted|they are painting the classroom'),
 t('Se ofrecen al menos treinta plazas y se puede reservar hasta el martes.','How many places are offered?','Quantity','at least 30|at least thirty|a minimum of 30'),
 a('ext17','Where does the group meet at four?','Place','in front of the cathedral|outside the cathedral'),
 t('Antes del recreo repartimos mapas y folletos. Después empieza el concierto.','Give two things handed out before break.','Two distinct details','maps','leaflets|brochures'),
 t('La recogida de ropa empieza el martes y termina el jueves.','On what day does the collection finish?','Day or date','Thursday'),
 t('Se puede reservar por internet o por teléfono.','Give both ways to book.','Two distinct details','online|on the internet','by phone|over the phone'),
 a('ext22','Where is the laundry?','Place','behind the showers')
];
const checks=[
 [
 t('La cafetería está detrás del ayuntamiento.','Where is the café?','Place','behind the town hall'),
 t('El museo admite como máximo sesenta personas a la vez.','How many people can the museum admit at one time?','Quantity','at most sixty|at most 60|no more than 60|a maximum of 60'),
 t('Después del partido se venden bocadillos y zumo.','Give two things sold after the match.','Two distinct details','sandwiches|sandwich','juice'),
 t('La clase se canceló porque no había electricidad.','Explain why the class was cancelled.','Reason','there was no electricity|there was a power cut|no electricity'),
 a('ext5','On what day will the market close?','Day or date','Wednesday')
 ],[
 t('El autobús sale a las ocho y media y vuelve a las seis.','At what time does the bus leave?','Clock time','half past eight|8:30|eight thirty'),
 t('La excursión cuesta dieciocho euros.','How much does the trip cost?','Price','eighteen euros|18 euros|€18'),
 t('Después de comer visitamos el museo. Antes, hicimos fotos en el puente.','What did the group do before lunch?','Event or activity','took photos on the bridge|took pictures on the bridge'),
 t('La profesora de música organiza el concierto.','Who is organising the concert?','Person','the music teacher|music teacher'),
 a('ext20','Where are the showers?','Place','on the ground floor|ground floor')
 ]
];
const types=['Person','Place','Day or date','Clock time','Quantity','Price','Reason','Method','Event or activity','Two distinct details'];
export const englishSetIds=['E01-ENG-A','E01-ENG-B'];
export const englishActivities={Learn:'Learn English question words and exam instructions',Practise:'Decode English prompts with optional language support',Play:'Sort questions by the detail they request',Apply:'Find the requested detail in Spanish texts and audio',Checkpoint:'Complete two independent English question sets'};
const norm=s=>s.toLowerCase().trim().replace(/[^a-z0-9€]+/g,' ').trim();
const accepted=(value,keys)=>keys.split('|').some(x=>norm(x)===norm(value));
const matches=(entered,answers)=>answers.every((key,i)=>accepted(entered[i],key)) ||
  answers.length===2 && accepted(entered[1],answers[0]) && accepted(entered[0],answers[1]);
const player='<div class="listen"><audio preload="metadata"></audio><button type="button" data-play disabled>Play recording</button> <button type="button" data-pause disabled>Pause</button> <button type="button" data-retry hidden>Reload</button><p data-audio-info role="status"></p></div>';

export function mountExamEnglish(root,{variant,stage,progress,save,legacy}) {
 const box=root.querySelector('[data-lesson]');
 const guided=['Learn','Practise','Play'].includes(stage);
 const next=['Learn','Practise','Play','Apply','Checkpoint'][['Learn','Practise','Play','Apply','Checkpoint'].indexOf(stage)+1];
 const tag=()=>'<h2 tabindex="-1">English for Spanish Exams · '+stage+'</h2>';
 let language='';
 let round=0;
 try{language=sessionStorage.getItem('jc-e01-support')??'';}catch{}
 const links=()=>'<div class="actions"><button type="button" data-old>'+ (variant==='dual'?'Mixed English and Spanish practice':'Original E01 practice')+'</button></div>';
 const bindLegacy=()=>{box.querySelector('[data-old]').onclick=()=>{stopAudio();legacy();};};
 const complete=()=>{if(!progress.stages.includes(stage))progress.stages.push(stage);save(progress);};
 const transition=()=>next?'<a class="button" href="'+moduleRoute('e01',variant,next)+'">Continue to '+next+'</a>':'';
 function support(){
   return '<label>Optional explanation language<select data-language><option value="">English</option><option value="ro">Română</option><option value="sr">Srpski</option></select></label><div data-glossary></div>';
 }
 function bindSupport(full){
   const select=box.querySelector('[data-language]');
   select.value=language;
   const refresh=()=>{
     box.querySelector('[data-glossary]').innerHTML=(full?'<h3>Question words and instructions</h3>':'')+'<ul>'+guide.map(([en,hint,ro,sr])=>'<li><b>'+en+'</b> — '+hint+(language==='ro'?'<br><span lang="ro">'+ro+'</span>':language==='sr'?'<br><span lang="sr-Latn">'+sr+'</span>':'')+'</li>').join('')+'</ul>';
   };
   select.onchange=()=>{language=select.value;try{sessionStorage.setItem('jc-e01-support',language);}catch{}refresh();};
   refresh();
 }
 function run(items,set=null,review=false){
   let n=0,accurate=0,attempted=0;
   function step(){
     stopAudio();
     const q=items[n];
     box.innerHTML=tag()+'<p>Question '+(n+1)+' of '+items.length+'</p><p><strong>'+q.question+'</strong></p><form><label>What kind of information is requested?<select required><option value="">Choose…</option>'+types.map(x=>'<option>'+x+'</option>').join('')+'</select></label><button>Continue to the source</button></form><div data-evidence></div>'+(guided?'<details><summary>Question guide and optional translations</summary>'+support()+'</details>':'')+links();
     bindLegacy();if(guided)bindSupport(false);
     const first=box.querySelector('form');
     first.onsubmit=e=>{
       e.preventDefault();
       const selected=first.querySelector('select').value;
       first.querySelectorAll('select,button').forEach(x=>x.disabled=true);
       const pane=box.querySelector('[data-evidence]');
       pane.innerHTML=(guided?'<p class="hint">'+(selected===q.type?'Yes. ':'Look for ')+q.type.toLowerCase()+'. Return to the wording to confirm the exact detail.</p>':'')+
         (q.clip?player:'<p lang="es">'+q.source+'</p>')+
         '<p>Answer in English.</p><form>'+q.answers.map((_,i)=>'<label>Detail '+(i+1)+' <input autocomplete="off" maxlength="160" name="d'+i+'"></label>').join('')+'<button>Check response</button></form><p data-note role="status"></p>';
       let heard=!q.clip;
       if(q.clip)attachAudio(pane.querySelector('.listen'),q.clip,{limit:guided?undefined:3,onStart:()=>{heard=true;}});
       const answer=pane.querySelector('form');
       answer.querySelector('input').focus();
       answer.onsubmit=event=>{
         event.preventDefault();
         const note=pane.querySelector('[data-note]');
         if(!heard){note.textContent='Play the recording before submitting.';return;}
         const values=[...new FormData(answer).values()];
         const hit=selected===q.type && matches(values,q.answers);
         if(values.some(x=>x.trim()))attempted++;
         if(hit)accurate++;
         if(guided||!set||review){
           note.textContent=(hit?'Correct. ':'Review. ')+'The question asks for '+q.type.toLowerCase()+'. Expected: '+q.answers.map(x=>x.split('|')[0]).join(' and ')+'.';
         }else note.textContent='Response recorded.';
         answer.querySelectorAll('input,button').forEach(x=>x.disabled=true);
         const button=document.createElement('button');button.textContent=n+1<items.length?'Next question':'Finish set';
         pane.append(button);button.focus();
         button.onclick=()=>{
           n++;
           if(n<items.length){step();return;}
           stopAudio();
           if(set&&!review){progress.results.push({set,mode:'independent',correct:accurate,attempted,total:5,date:new Date().toISOString().slice(0,10)});}
           if(!set||checkpointStatus(progress.results.filter(r=>englishSetIds.includes(r.set)),4).achieved)complete();else save(progress);
           box.innerHTML=tag()+'<p>'+accurate+' of '+items.length+' decoded and answered accurately. '+attempted+' attempted.</p>'+
             (set?'<details><summary>Review the expected detail types and answers</summary><ol>'+items.map(x=>'<li>'+x.type+': '+x.answers.map(a=>a.split('|')[0]).join(' and ')+'</li>').join('')+'</ol></details>':'')+
             '<div class="actions"><button data-return>'+ (set?'Back to checks':'Practise another set')+'</button>'+transition()+'</div>'+links();
           bindLegacy();box.querySelector('[data-return]').onclick=()=>{round++;show();};
         };
       };
     };
     box.querySelector('h2').focus();
   }
   step();
 }
 function show(){
   if(stage==='Learn'){
     box.innerHTML=tag()+'<p>Read the instruction. Identify the detail. Then find it in Spanish.</p><p lang="es">Lee la instrucción. Identifica el dato que pide. Después búscalo en el texto o audio en español.</p><div class="hint"><b>Worked example</b><p>What time does the train leave? asks for a clock time.</p><p lang="es">El tren sale a las nueve y llega a las diez.</p><p>The departure is at nine. Ten is the arrival time.</p></div>'+support()+'<div class="actions"><button data-complete>Mark Learn complete</button>'+transition()+'</div>'+links();
     bindSupport(true);bindLegacy();box.querySelector('[data-complete]').onclick=e=>{complete();e.currentTarget.textContent='Learn complete';e.currentTarget.disabled=true;};return;
   }
   if(stage==='Checkpoint'){
     const used=new Set(progress.results.map(r=>r.set));
     const status=checkpointStatus(progress.results.filter(r=>englishSetIds.includes(r.set)),4);
     box.innerHTML=tag()+'<p>Identify the requested detail and answer in English. Target: 4/5 on two fresh sets.</p><p>'+status.checks+'/2 English for Spanish Exams checks passed.</p>'+englishSetIds.map((id,i)=>'<button data-set="'+i+'">'+(used.has(id)?'Review':'Start')+' set '+(i+1)+'</button>').join(' ')+links();
     bindLegacy();box.querySelectorAll('[data-set]').forEach(button=>button.onclick=()=>{const i=Number(button.dataset.set);run(checks[i],englishSetIds[i],used.has(englishSetIds[i]));});return;
   }
   const pool=stage==='Apply'?applying:learning;
   run(Array.from({length:stage==='Apply'?4:3},(_,i)=>pool[(i+(stage==='Play'?3:0)+round*2)%pool.length]));
 }
 show();
}
