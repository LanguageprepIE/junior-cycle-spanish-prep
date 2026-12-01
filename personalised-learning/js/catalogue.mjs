export const stages = ['Learn', 'Practise', 'Play', 'Apply', 'Checkpoint'];

const item = (title, objective, variants, route = 'Foundations') => ({ title, objective, variants, route });
export const catalogue = {
  l01: item('Short audio for precise details', 'Pick out the exact detail a listening question asks for.', {
    weather: 'Weather and dates', 'cafe-weather': 'Café orders, weather and dates', accessible: 'Weather, dates and café orders',
    '2023-personal-weather': 'Personal details, weather and dates', 'personal-weather': 'Personal details, weather and dates',
    cafe: 'Café orders and requests', 'accessible-personal': 'Names, numbers and personal details',
    '2023-weather-transport': 'Weather, dates and transport', 'cafe-transfer': 'Café orders and requests', stretch: 'Forecast changes and distractors'
  }, 'Listening Support'),
  l02: item('Extended listening', 'Find event, place or facility details in a longer recording.', {
    news: 'News reports', 'news-place': 'Events and places', place: 'Place details', '2023-facilities': 'Facilities and quantities', 'trip-place': 'Trips and places'
  }, 'Listening Support'),
  e01: item('Decode the prompt', 'Identify the detail requested and the language to answer in.', {
    dual: 'English and Spanish prompts', spanish: 'Spanish prompts', english: 'English prompts', listening: 'Listening prompts', 'language-free-time': 'Free time and weather'
  }, 'Exam Language'),
  e02: item('Give every detail', 'Keep the quantity qualifier and include every distinct part of an answer.', {
    qualifiers: 'Quantifiers', 'complete-details': 'Complete answers', 'distinct-details': 'Distinct details', 'english-details': 'Details in English'
  }, 'Exam Language'),
  e03: item('Attempt, return and check', 'Make a start on each question and return to anything skipped.', {
    reading: 'Reading', 'writing-reading': 'Reading and writing'
  }, 'Exam Language'),
  f01: item('Everyday phrases in context', 'Use a time cue and meaning to choose a phrase that fits.', {
    'time-cues': 'Time cues', contrast: 'Similar phrases'
  }),
  f02: item('Familiar sentences and personal replies', 'Write complete clauses and give a relevant time or frequency detail.', {
    core: 'Sentence building', start: 'Start a sentence', replies: 'Personal replies'
  }),
  f03: item('Five-point blog', 'Cover the five prompts using short, relevant sentences.', {
    blog: 'Blog planning', 'independent-blog': 'Independent blog', 'start-blog': 'Start a blog'
  }),
  f04: item('Shops, products and local food', 'Recognise specific foods and find the shops that sell them.', {
    'shops-food': 'Shops and food'
  }),
  c01: item('Extend a successful response', 'Develop a response with a specific detail, reason or example.', {
    'blog-replies': 'Blog and replies', replies: 'Personal replies', blog: 'Blog'
  }, 'Challenge'),
  b01: item('First skills check', 'Gather a short independent sample to choose the next learning goal.', {
    'reading-writing': 'Reading and writing', listening: 'Listening'
  }, 'Baseline')
};

export const defaultPlan = [['l01', 'weather']];
export const demoPlans = [
  { title: 'Guided listening', order: [['l01', 'accessible'], ['f02', 'core'], ['e01', 'dual']] },
  { title: 'Mixed priorities', order: [['e02', 'complete-details'], ['l01', '2023-weather-transport'], ['f01', 'time-cues']] },
  { title: 'Stretch listening', order: [['l01', 'stretch'], ['c01', 'blog'], ['l02', 'news']] }
];

export function supportFor(module, variant) {
  if (module === 'l01') {
    if (variant.startsWith('accessible')) return { level: 'Guided', explanation: 'Visual cues, slower replay and extra examples', target: 4 };
    if (['cafe-transfer', 'stretch'].includes(variant)) return { level: 'Stretch', explanation: 'More precise details and fewer hints', target: 5 };
  }
  if (module === 'c01') return { level: 'Stretch', explanation: 'More detail and greater independence' };
  if (module === 'b01' || ['f01', 'f02', 'f03', 'f04'].includes(module)) return { level: 'Guided', explanation: 'Examples first, then independent practice' };
  return { level: 'Core', explanation: 'Strategy prompts followed by independent practice', target: 4 };
}
