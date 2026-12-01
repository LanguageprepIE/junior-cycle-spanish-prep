import { clips } from './clips.mjs';

export const weatherWords = {
  sunny: ['hace sol / hará sol / saldrá el sol', 'sunny', ['sun', 'sunshine', 'the sun will come out', 'it will be sunny']],
  rain: ['llueve / lloverá', 'rain', ['raining', 'rainy', 'it will rain']],
  cloudy: ['está nublado / estará nublado', 'cloudy', ['cloud', 'clouds', 'overcast', 'it will be cloudy']],
  windy: ['hace viento / hará viento', 'windy', ['wind', 'it will be windy']],
  foggy: ['hay niebla / habrá niebla', 'foggy', ['fog', 'mist', 'there will be fog']],
  snow: ['nieva / nevará', 'snow', ['snowy', 'snowing', 'it will snow']]
};
const question = (label, spanish, answer, accepted, clue, clueEs, options) => ({
  label, spanish, answer, accepted, clue, clueEs, options
});
const pool = Object.keys(weatherWords);
const Wx = (slot, word, place = '') => {
  const part = slot === 'morning' ? ['morning', 'por la mañana'] : ['afternoon', 'por la tarde'];
  const [phrase, answer, forms] = weatherWords[word];
  const whereEn = place ? ' in ' + place : '';
  const whereEs = place ? ' en ' + (place === 'the town' ? 'el pueblo' : 'la sierra') : '';
  return question('What will the weather be like in the ' + part[0] + whereEn + '?',
    '¿Qué tiempo hará ' + part[1] + whereEs + '?', answer, forms,
    'Listen for ' + part[1] + ' and the weather phrase around it' + (place ? ' in the correct location.' : '.'),
    'Busca ' + part[1] + ' y la expresión del tiempo' + (place ? ' en el lugar indicado.' : '.'), pool.map(k => weatherWords[k][1]));
};
const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const shortMonths = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
function dateQ(date) {
  const [day, month] = date.split(' ');
  const alias = shortMonths[months.indexOf(month)];
  return question('On what date is the event? Give the day and month.', '¿En qué fecha es el evento? Indica el día y el mes.',
    date, [month+' '+day, day+' '+alias, alias+' '+day, day+' '+month+'th', day+' de '+month].slice(0,3),
    'Keep both the number and month. The little word de often joins them.',
    'Incluye el número y el mes. La palabra de suele unir los dos datos.',
    [date, `${Number(day) - 2} ${month}`, `${day} ${months[(months.indexOf(month)+1)%12]}`]);
}
const orderQ = order => question('What does the speaker order?', '¿Qué pide la persona?',
  order, ['a '+order, 'an '+order, order.replace('omelette','omelet'), order.replace('bottle of water','water bottle')],
  'The order comes after quiero, para mí or voy a pedir.', 'Busca lo que va después de quiero, para mí o voy a pedir.',
  [order, 'coffee', order === 'lemonade' ? 'orange juice' : 'lemonade']);
const nameQ = name => question('What is the speaker’s first name?', '¿Cómo se llama la persona?', name, [],
  'The name follows me llamo.', 'El nombre viene después de me llamo.', [name, 'Julia', 'Carlos']);
function timeQ(time) {
  const [hour, mins] = time.split(':');
  const h = Number(hour);
  const hh = h % 12 || 12;
  const period = h >= 12 ? 'pm' : 'am';
  return question('At what time does the bus leave?', '¿A qué hora sale el autobús?', time,
    [hh+':'+mins, hh+':'+mins+' '+period, hh+'.'+mins, hh+'.'+mins+' '+period],
    'Sale introduces the departure time. Y cuarto means quarter past, y media means half past, and menos cuarto means quarter to.',
    'Sale indica la hora de salida. Fíjate en y cuarto, y media y menos cuarto.',
    [time, hour+':00', hour+(mins==='30'?':15':':30')]);
}
const normalBank = [
  ['beach','race'], ['garden','hills'], ['town','island'], ['market','route']
];
const mixedBank = [
  ['beach','paseo'], ['garden','barrio'], ['town','puerto'], ['market','patio']
];
const otherBank = [
  ['paseo','barrio'], ['puerto','patio'], ['feria','taller'], ['teatro','viaje']
];
const stretchBank = [
  ['stretch','race'], ['garden','stretch2'], ['town','island'], ['market','hills']
];
const mixed = ['cafe-weather', 'accessible', 'personal-weather', '2023-personal-weather', '2023-weather-transport'];
const transactionOnly = ['cafe', 'cafe-transfer', 'accessible-personal'];
export function isMixed(v) { return mixed.includes(v); }
export function usesTransactions(v) { return isMixed(v) || transactionOnly.includes(v); }
const txFocus = variant => variant.includes('cafe') || variant === 'accessible' ? 'order'
  : variant.includes('transport') ? 'time' : 'name';
export function clipQuestions(id, variant, stage) {
  const c = clips[id];
  if (c.date) {
    const where = id === 'stretch' ? 'the town' : id === 'stretch2' ? 'the mountains' : '';
    const qs = [dateQ(c.date), Wx('morning', c.morning, where), Wx('afternoon', c.afternoon, where)];
    return stage === 'Practise' ? [qs[1], qs[2]] : qs;
  }
  const qs = { name: nameQ(c.name), order: orderQ(c.order), time: timeQ(c.time) };
  const focus = txFocus(variant);
  const order = [focus, ...Object.keys(qs).filter(key => key !== focus)];
  return (stage === 'Practise' ? order.slice(0,2) : order).map(key => qs[key]);
}
export function activityPool(variant, stage) {
  const w = { Learn: ['learn'], Practise: ['lake','park'], Play: ['match','museum','farm'], Apply: ['camp','fair'] };
  const tx = { Learn: ['aula'], Practise: ['plaza','centro','puente'], Play: ['estacion','aula','plaza'], Apply: ['puente','centro','estacion'] };
  if (transactionOnly.includes(variant)) return tx[stage];
  if (!isMixed(variant)) return w[stage];
  const result = [];
  for (let n=0; n<Math.max(w[stage].length,tx[stage].length); n++) {
    if (w[stage][n]) result.push(w[stage][n]);
    if (tx[stage][n]) result.push(tx[stage][n]);
  }
  return result;
}
export function checkpointSets(variant) {
  const bank = variant === 'stretch' ? stretchBank : isMixed(variant) ? mixedBank : transactionOnly.includes(variant) ? otherBank : normalBank;
  return bank.map((ids,i) => ({
    id: 'L01-' + (variant === 'stretch' ? 'S' : isMixed(variant) ? 'M' : transactionOnly.includes(variant) ? 'T' : 'W') + (i+1),
    clips: ids
  }));
}
const normalize = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/(\d)(st|nd|rd|th)\b/g, '$1').replace(/^0(?=\d)/, '')
  .replace(/\ba\.m\./g, 'am').replace(/\bp\.m\./g, 'pm')
  .replace(/[^a-z0-9: .-]/g, ' ').replace(/[.]+$/,'').replace(/\s+/g,' ').trim();
export function scoreResponse(value, q) {
  if (!String(value ?? '').trim()) return 'blank';
  const normalized = normalize(value);
  return [q.answer, ...q.accepted].some(answer => normalize(answer) === normalized) ? 'correct' : 'incorrect';
}
export const clipInfo = id => clips[id];
