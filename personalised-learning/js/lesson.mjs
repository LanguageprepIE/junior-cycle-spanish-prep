import { clipInfo, activityPool, checkpointSets, clipQuestions, isMixed, usesTransactions, scoreResponse, weatherWords } from './l01.mjs';
import { stages, supportFor } from './catalogue.mjs';
import { checkpointStatus, moduleRoute } from './journey.mjs?v=full-20261201';
import { attachAudio, stopAudio } from './audio.mjs?v=full-20261201';

const biling = (en, es) => `<p>${en}<strong class="es-line" lang="es">${es}</strong></p>`;
const transcript = id => `<details><summary>Transcript / <span lang="es">Transcripción</span></summary><p lang="es">${clipInfo(id).script}</p></details>`;
const player = adjustable => `<div class="listen"><audio preload="metadata"></audio><div class="actions">
  <button type="button" data-play disabled>Play audio</button><button type="button" class="secondary" data-pause disabled>Pause</button>
  <button type="button" class="secondary" data-retry hidden>Reload audio</button></div><p data-audio-info role="status" class="meta">Loading audio…</p>
  ${adjustable ? '<label>Playback speed / <span lang="es">Velocidad</span><select data-speed><option value="1">Normal</option><option value="0.8">0.8×</option></select></label>' : ''}</div>`;
const stageIntro = {
  Learn: ['Learn which clue to listen for.', 'Aprende qué pista debes escuchar.'],
  Practise: ['Choose the kind of detail you need, then listen.', 'Elige el tipo de dato que necesitas y luego escucha.'],
  Play: ['Listen and complete the organiser’s card.', 'Escucha y completa la ficha de organización.'],
  Apply: ['Listen to the announcement. Answer in English.', 'Escucha el aviso. Contesta en inglés.'],
  Checkpoint: ['Read the questions first. Then listen and answer in English.', 'Lee primero las preguntas. Después escucha y contesta en inglés.']
};
const kindOf = question => question.label.includes('weather') ? 'Weather' : question.label.includes('date') ? 'Date'
  : question.label.includes('time') ? 'Time' : question.label.includes('name') ? 'Name' : 'Order';
const dateControl = (i, label) => `<input id="q${i}" name="q${i}" type="text" maxlength="60" autocomplete="off" spellcheck="false" aria-label="${label}">`;
function fields(questions, choices, bilingual, card = false) {
  return `<div class="inputs">${questions.map((q,i) => {
    const options = [...q.options];
    const shift = (q.answer.length + i) % options.length;
    const rotated = options.slice(shift).concat(options.slice(0, shift));
    const label = card ? kindOf(q) + (kindOf(q)==='Weather' ? (q.label.includes('morning') ? ' · morning' : ' · afternoon') : '') : q.label;
    return `<fieldset><legend>${label}${bilingual ? `<span class="es-line" lang="es">${q.spanish}</span>` : ''}</legend>
      ${choices ? `<select name="q${i}" aria-label="${label}"><option value="">Choose an answer</option>${rotated.map(value => `<option>${value}</option>`).join('')}</select>` : dateControl(i, label)}
      </fieldset>`;
  }).join('')}</div>`;
}
const choicesKind = '<label>What kind of detail? / <span lang="es">¿Qué tipo de dato?</span><select data-kind><option value="">Choose</option><option>Weather</option><option>Date</option><option>Time</option><option>Name</option><option>Order</option></select></label>';
const evaluate = (form, qs) => {
  const data = new FormData(form);
  return qs.map((q, i) => scoreResponse(data.get('q' + i), q));
};
function feedback(qs, results) {
  return qs.map((q,i) => {
    const result = results[i];
    const label = result === 'correct' ? 'Correct' : result === 'blank' ? 'Blank' : 'Review';
    return `<div class="feedback ${result === 'correct' ? '' : 'error'}"><p><b>${label}:</b> ${q.answer}.</p>${biling(q.clue, q.clueEs)}</div>`;
  }).join('');
}
function glossary(variant) {
  const wx = Object.values(weatherWords).map(([es,en]) => `<li><strong lang="es">${es}</strong> — ${en}</li>`).join('');
  const tx = '<li><strong lang="es">me llamo</strong> — my name is</li><li><strong lang="es">para mí / quiero</strong> — for me / I’d like</li><li><strong lang="es">sale a las nueve y cuarto</strong> — it leaves at a quarter past nine</li><li><strong lang="es">a las nueve menos cuarto</strong> — at a quarter to nine</li>';
  return `<details><summary>Vocabulary / <span lang="es">Vocabulario</span></summary><ul>${usesTransactions(variant) ? tx : ''}${!usesTransactions(variant) || isMixed(variant) ? wx : ''}</ul></details>`;
}

export function mountLesson(root, { variant, stage, progress, save }) {
  const card = root.querySelector('[data-lesson]');
  const support = supportFor('l01', variant);
  const guided = support.level === 'Guided';
  const intro = biling(...stageIntro[stage]);
  const next = stages[stages.indexOf(stage)+1];
  const nextLink = next ? `<a class="button" href="${moduleRoute('l01',variant,next)}">Continue to ${next}</a>` : '';
  const focusCard = () => card.querySelector('h2')?.focus();
  function complete() {
    if (!progress.stages.includes(stage)) progress.stages.push(stage);
    save(progress);
    const currentTab = root.querySelector('.stage-tabs [aria-current]');
    currentTab?.classList.add('done');
  }
  const audio = (id, opts = {}) => attachAudio(card.querySelector('.listen'), id, opts);
  function learn() {
    const ids = activityPool(variant, 'Learn');
    let example = 0;
    function model() {
      const id = ids[example];
      const qs = clipQuestions(id,variant,'Learn');
      const q = qs[0].label.includes('date') ? qs[1] : qs[0];
      card.innerHTML = `<h2 tabindex="-1">Learn</h2>${intro}
        <ol><li>Read the question. Is it asking for a date, weather, a name, an order or a time?</li>
        <li>Listen once for the situation. On the next listen, find the words around the clue.</li>
        <li>Check you have both parts if the question asks for the day and month.</li></ol>
        <div class="hint" lang="es">Lee la pregunta. Escucha primero para entender la situación. Vuelve a escuchar para localizar el dato exacto.</div>
        <h3>Worked example ${example+1} of ${ids.length}</h3>${biling(q.label,q.spanish)}
        ${player(true)}<details><summary>See the worked answer / <span lang="es">Ver la respuesta explicada</span></summary>${feedback([q],['correct'])}</details>
        ${transcript(id)}${glossary(variant)}
        <div class="actions"><button type="button" data-next> ${example+1<ids.length ? 'Next example' : 'Mark Learn complete'}</button><span data-next-stage></span></div>`;
      audio(id);
      card.querySelector('[data-next]').addEventListener('click', event => {
        if (example+1<ids.length) { stopAudio(); example++; model(); focusCard(); return; }
        complete();
        event.currentTarget.disabled = true;
        event.currentTarget.textContent = 'Learn complete';
        card.querySelector('[data-next-stage]').innerHTML = nextLink;
        card.querySelector('[data-next-stage] a')?.focus();
      });
    }
    model();
  }

  function activity() {
    const ids = activityPool(variant, stage);
    const counter = progress.rounds[stage] ?? 0;
    const id = ids[counter % ids.length];
    const qs = clipQuestions(id, variant, stage);
    const practise = stage === 'Practise';
    const play = stage === 'Play';
    const withChoices = play || (practise && (counter % ids.length === 0 || guided && counter % ids.length === 1));
    const playTitle = clipInfo(id).date ? 'Play · Forecast desk' : 'Play · Organiser’s desk';
    card.innerHTML = `<h2 tabindex="-1">${play ? playTitle : stage}</h2>${intro}
      <p class="meta">Clip ${counter % ids.length + 1} of ${ids.length}</p>
      ${practise ? choicesKind + '<p data-kind-note class="meta" role="status"></p>' : ''}
      ${player(practise || play)}${practise && (withChoices || guided) ? glossary(variant) : ''}
      <form>${fields(qs, withChoices, practise || play, play)}<button type="submit">${play ? 'Check my card' : 'Check my answers'}</button></form>
      <div data-feedback aria-live="polite"></div><div class="actions" data-next-stage></div>`;
    audio(id);
    card.querySelector('[data-kind]')?.addEventListener('change', e => {
      const guess = e.currentTarget.value;
      card.querySelector('[data-kind-note]').textContent = guess
        ? (guess === kindOf(qs[0]) ? 'That is the right kind of detail for question 1.' : 'Read the first question again. What exactly does it ask for?') : '';
    });
    let tries = 0;
    const form = card.querySelector('form');
    form.addEventListener('submit', event => {
      event.preventDefault();
      tries += 1;
      const results = evaluate(form, qs);
      const note = card.querySelector('[data-feedback]');
      const total = results.filter(x => x==='correct').length;
      if (!results.some(x => x !== 'blank')) {
        note.textContent = 'Try at least one answer before checking. / Intenta responder al menos una pregunta.';
        return;
      }
      if ((practise || play) && total !== qs.length && tries === 1) {
        note.innerHTML = results.map((x,i) => x==='correct' ? '' :
          `<div class="hint"><b>Question ${i+1} · Listen again</b>${biling(qs[i].clue,qs[i].clueEs)}</div>`).join('');
        return;
      }
      note.innerHTML = `<h3>${total} of ${qs.length} details</h3>${feedback(qs,results)}${transcript(id)}`;
      form.querySelectorAll('input,select,button').forEach(node => { node.disabled = true; });
      const rounds = counter+1;
      progress.rounds[stage] = rounds;
      const minimum = stage === 'Apply' ? 1 : stage === 'Play' ? Math.min(ids.length,3) : Math.min(ids.length,2);
      if (rounds >= minimum) complete(); else save(progress);
      card.querySelector('[data-next-stage]').innerHTML = `<button data-new>${rounds >= minimum ? 'Try another clip' : 'Next clip'}</button>${rounds >= minimum ? nextLink : ''}`;
      card.querySelector('[data-new]').addEventListener('click', () => { stopAudio(); activity(); focusCard(); });
    });
  }

  function checkpoints() {
    const sets = checkpointSets(variant);
    const used = new Set(progress.results.map(r => r.set));
    const status = checkpointStatus(progress.results, support.target);
    card.innerHTML = `<h2 tabindex="-1">Checkpoint</h2>${intro}
      <p>Get at least <b>${support.target} of 6</b> details on two different independent sets. Each clip allows three plays. A transcript-supported check is available for learning and is recorded separately.</p>
      <p class="status ${status.achieved ? 'good' : ''}">${status.achieved ? 'Objective achieved' : status.checks + ' of 2 independent checks passed'}</p>
      <div class="stack">${sets.map((set,index) => `<div class="panel"><h3>Set ${index+1}</h3>
        ${used.has(set.id) ? '<button data-review="'+index+'" class="secondary">Review set '+(index+1)+'</button>' :
          '<button data-check="'+index+'">Start set '+(index+1)+'</button>'}</div>`).join('')}</div>
      <div class="settings"><label><input type="checkbox" data-assisted> Use transcripts during this check</label></div>`;
    card.querySelectorAll('[data-check], [data-review]').forEach(button => button.addEventListener('click', () => {
      const review = button.hasAttribute('data-review');
      const set = sets[Number(review ? button.dataset.review : button.dataset.check)];
      runSet(set, review ? 'review' : card.querySelector('[data-assisted]').checked ? 'supported' : 'independent');
    }));
  }
  function runSet(set, mode) {
    let n=0;
    const collected = [];
    function step() {
      const id = set.clips[n];
      const questions = clipQuestions(id,variant,'Checkpoint');
      card.innerHTML = `<h2 tabindex="-1">Checkpoint · recording ${n+1} of 2</h2>${intro}
        <p class="meta">${mode === 'independent' ? 'Independent listening · three plays per clip' : mode === 'supported' ? 'Transcript-supported practice' : 'Review · no new checkpoint result'}</p>
        <form>${fields(questions, false, false)}${player(mode !== 'independent')}
        ${mode === 'independent' ? '' : transcript(id)}
        <button type="submit">${n===0 ? 'Continue to recording 2' : 'Submit checkpoint'}</button>
        <div data-listen-first role="status" class="meta"></div></form>`;
      let heard = false;
      audio(id,{limit: mode === 'independent' ? 3 : undefined, onStart(){ heard = true; }});
      focusCard();
      card.querySelector('form').addEventListener('submit', event => {
        event.preventDefault();
        if (mode === 'independent' && !heard) {
          card.querySelector('[data-listen-first]').innerHTML = biling('Play the recording before submitting.', 'Escucha la grabación antes de entregar.');
          card.querySelector('[data-play]:not(:disabled)')?.focus();
          return;
        }
        collected.push({ id, questions, results: evaluate(event.currentTarget, questions) });
        stopAudio();
        if (n===0) { n++; step(); return; }
        const all = collected.flatMap(c => c.results);
        const correct = all.filter(x => x==='correct').length;
        const attempted = all.filter(x => x!=='blank').length;
        if (mode!=='review' && !progress.results.some(r=>r.set===set.id)) {
          progress.results.push({set:set.id,mode,correct,attempted});
          if (checkpointStatus(progress.results, support.target).achieved) complete(); else save(progress);
        }
        card.innerHTML = `<h2 tabindex="-1">${correct} of 6 details</h2>
          <p>Attempted ${attempted} of 6. Blank answers and incorrect answers are shown separately below.</p>
          ${collected.map((r,i) => `<h3>Recording ${i+1}</h3>${feedback(r.questions,r.results)}${transcript(r.id)}`).join('')}
          <div class="actions"><button data-return>Back to checkpoints</button><a class="button secondary" href="#/journey">My journey</a></div>`;
        card.querySelector('[data-return]').addEventListener('click', () => { checkpoints(); focusCard(); });
        focusCard();
      });
    }
    step();
  }
  if (stage === 'Learn') learn();
  else if (stage === 'Checkpoint') checkpoints();
  else activity();
}
