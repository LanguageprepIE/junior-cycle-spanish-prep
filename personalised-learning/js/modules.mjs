import { mountLesson } from './lesson.mjs';
import { checkpointSets } from './l01.mjs';

export const moduleRegistry = {
  l01: {
    mount: mountLesson,
    setIds: variant => checkpointSets(variant).map(set => set.id)
  }
};
export const isAvailable = id => Object.prototype.hasOwnProperty.call(moduleRegistry,id);
