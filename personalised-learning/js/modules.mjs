import { mountLesson } from './lesson.mjs';
import { checkpointSets, isMixed, usesTransactions } from './l01.mjs';

export const moduleRegistry = {
  l01: {
    mount: mountLesson,
    setIds: variant => checkpointSets(variant).map(set => set.id),
    activities(variant) {
      const forecast = !usesTransactions(variant);
      return {
        Learn: forecast ? 'Hear a model forecast and find its clue' : 'Find the clue in a worked recording',
        Practise: 'Complete two guided recordings',
        Play: forecast ? 'Complete three forecast cards' : isMixed(variant) ? 'Complete three forecast or organiser cards' : 'Complete three organiser cards',
        Apply: 'Answer one announcement in English',
        Checkpoint: 'Pass two fresh listening sets'
      };
    }
  }
};
export const isAvailable = id => Object.prototype.hasOwnProperty.call(moduleRegistry,id);
