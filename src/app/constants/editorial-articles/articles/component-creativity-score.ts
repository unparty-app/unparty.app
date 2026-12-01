import type { EditorialArticle } from '../types';

// Component portfolio (#1433): the home of CreativityScore. Write the TODO. parts, then
// set published: true. That publishes it and completes its MAKE. step
export const COMPONENT_CREATIVITY_SCORE_ARTICLE: EditorialArticle = {
  slug: 'component-creativity-score',
  title: 'CREATIVITY SCORE.',
  subtitle: 'the version before clean your words.',
  description: 'The creativity score as it was in March 2026: Claude conversations from theunpartycrawler, graded out of 100. Kept as the earlier version of Clean Your Words.',
  category: 'MAKE.',
  date: '2026-11-18',
  published: false,
  coverColor: 'theme',
  // needs: none found (npm run create:component-article -- --needs). Add DependConfig.json ids if it runs on any
  presents: { component: 'CreativityScore', needs: [] },
  author: 'justin-murry',
  tags: ['Component', 'Make', 'Creativity Score'],
  sections: [
    {
      id: 'hero',
      type: 'hero',
      content: 'creativity score.'
    },
    {
      id: 'what-it-does',
      type: 'paragraph',
      content: 'march 2026: a year of claude conversations, pulled out by theunpartycrawler and graded out of 100 on topic diversity, engagement depth and discussion breadth. it grades. it doesn\u2019t show you how it got there.'
    },
    {
      id: 'component',
      type: 'component',
      metadata: { componentName: 'CreativityScore', componentProps: {} }
    },
    {
      id: 'make-it-yours',
      type: 'heading',
      content: 'make it yours.'
    },
    {
      id: 'how-to-use',
      type: 'paragraph',
      content: 'it\u2019s kept as history. on your site it shows a still of itself, since the conversations it read are unparty\u2019s. for your own writing, use clean your words: it shows the cleaning, and reads instead of grading.'
    },
    {
      id: 'embed',
      type: 'code',
      content: '{ type: \'component\', metadata: { componentName: \'CreativityScore\', componentProps: {} } }',
      metadata: { language: 'ts', caption: 'Add this section to any article to embed Creativity Score.' }
    }
  ]
};
