import { mountExamEnglish, englishSetIds, englishActivities } from './exam-english.mjs';
import { catalogue } from './catalogue.mjs';
import { mountSkill, settings, identifiers, isWriting } from './skill-lessons.mjs';
import { mountLesson } from './lesson.mjs?v=full-20261201';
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

for(const id of Object.keys(catalogue).filter(id=>id!=='l01')){
  moduleRegistry[id]={
    mount(root, options){
      const legacy=()=>mountSkill(root,{id,...options});
      if(id==='e01'&&['dual','english'].includes(options.variant))mountExamEnglish(root,{...options,legacy});
      else legacy();
    },
    setIds: variant=>[...identifiers(id,variant),...(id==='e01'&&['dual','english'].includes(variant)?englishSetIds:[])],
    settings: variant=>settings(id,variant),
    activities(variant) {
      if(id==='e01'&&['dual','english'].includes(variant))return englishActivities;
      const reading = id==='e01'||id==='e02'||id==='e03'||id==='f04'||id==='f01';
      const audio = id==='l02'||id==='b01'&&variant==='listening';
      return { Learn:'Study the bilingual strategy and worked example', Practise:'Try a set with strategy cues and feedback',
        Play:audio?'Complete a listening challenge':reading?'Complete a three-detail challenge':'Spot which sentence fits each prompt',
        Apply:audio?'Find details in an exam-style recording':reading?'Apply the strategy to fresh items':'Write an independent response',
        Checkpoint:id==='b01'?'Collect your starting sample':isWriting(id)?'Write fresh samples for teacher review':'Complete fresh independent sets' };
    }
  };
}
