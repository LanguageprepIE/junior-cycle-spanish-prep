import { clipInfo } from './l01.mjs';
import { recordings } from './extended.mjs';

const packs = new Map();
const urls = new Map();

async function asset(id) {
  if (urls.has(id)) return urls.get(id);
  const number = (recordings[id] ?? clipInfo(id)).pack;
  if (!packs.has(number)) {
    const file = new URL('../assets/audio-' + number + '.json', import.meta.url);
    packs.set(number, fetch(file).then(response => {
      if (!response.ok) throw new Error('Audio unavailable');
      return response.json();
    }).catch(error => {
      packs.delete(number);
      throw error;
    }));
  }
  const bytes = atob((await packs.get(number))[id]);
  const data = Uint8Array.from(bytes, c => c.charCodeAt(0));
  const result = URL.createObjectURL(new Blob([data], { type: 'audio/mpeg' }));
  urls.set(id, result);
  return result;
}

let active = null;
export function stopAudio() { active?.pause(); }

export function attachAudio(panel, id, options = {}) {
  const player = panel.querySelector('audio');
  const play = panel.querySelector('[data-play]');
  const pause = panel.querySelector('[data-pause]');
  const info = panel.querySelector('[data-audio-info]');
  const retry = panel.querySelector('[data-retry]');
  const speed = panel.querySelector('[data-speed]');
  const limit = options.limit ?? Infinity;
  let opens = options.starts ?? 0;
  let started = false;
  let pending = false;
  let ready = false;
  const text = () => Number.isFinite(limit) ? opens + ' of ' + limit + ' plays used' : 'Replay as needed';
  const refresh = () => {
    play.disabled = !ready || pending || !player.paused || (!started && opens >= limit);
    play.textContent = started ? 'Resume audio' : opens ? 'Replay audio' : 'Play audio';
    pause.disabled = player.paused;
  };
  async function load() {
    ready = false;
    refresh();
    retry.hidden = true;
    info.textContent = 'Loading audio…';
    try {
      player.src = await asset(id);
      ready = true;
      info.textContent = text();
    } catch { failure(); }
    refresh();
  }
  function failure() {
    ready = false;
    info.textContent = 'Audio did not load. Try again.';
    retry.hidden = false;
    refresh();
  }
  play.addEventListener('click', async () => {
    if (!ready || pending || (!started && opens >= limit)) return;
    if (active && active !== player) active.pause();
    pending = true;
    refresh();
    try {
      await player.play();
      active = player;
      if (!started) {
        opens += 1;
        started = true;
        options.onStart?.(opens);
      }
      info.textContent = text();
    } catch {
      info.textContent = 'Could not play audio. Tap Play again or reload the clip.';
      retry.hidden = false;
    } finally {
      pending = false;
      refresh();
    }
  });
  player.addEventListener('ended', () => { started = false; refresh(); });
  player.addEventListener('error', failure);
  player.addEventListener('pause', refresh);
  pause.addEventListener('click', () => player.pause());
  retry.addEventListener('click', load);
  speed?.addEventListener('change', () => { player.playbackRate = Number(speed.value); });
  load();
}
