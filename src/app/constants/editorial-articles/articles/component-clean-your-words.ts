import type { EditorialArticle } from '../types';

// Component portfolio (#1433): the home of CleanYourWords. Write the TODO. parts, then
// set published: true. That publishes it and completes its MAKE. step
export const COMPONENT_CLEAN_YOUR_WORDS_ARTICLE: EditorialArticle = {
  slug: 'component-clean-your-words',
  title: 'CLEAN YOUR WORDS.',
  subtitle: 'what does your writing actually say?',
  description: 'Clean your own writing the way a researcher cleans data before training on it: gather it, set the noise aside, see how it falls, trace a word back, then read it. Then try it on yours.',
  category: 'MAKE.',
  date: '2026-11-18',
  published: false,
  coverColor: 'theme',
  coverStyle: 'tile',
  // needs: none found (npm run create:component-article -- --needs). Add DependConfig.json ids if it runs on any
  presents: { component: 'CleanYourWords', needs: [] },
  author: 'justin-murry',
  tags: ['Component', 'Make', 'Clean Your Words'],
  sections: [
    {
      id: 'hero',
      type: 'hero',
      content: 'clean your words.'
    },
    {
      id: 'what-it-does',
      type: 'paragraph',
      content: 'before anyone trains a model, they sit with the data: gather it, take the noise out, look at how it falls and trace the odd parts back to where they came from. this does that with your writing, by hand. tap a word that isn\'t you and everything after it changes.'
    },
    {
      id: 'component',
      type: 'component',
      metadata: { componentName: 'CleanYourWords', componentProps: {} }
    },
    {
      id: 'grew-heading',
      type: 'heading',
      content: 'how this grew.'
    },
    {
      id: 'grew-2025',
      type: 'paragraph',
      content: '**march 2025.** a creativity score for journal entries: how many different words you used, and how often you leaned on the same one.'
    },
    {
      id: 'grew-2026',
      type: 'paragraph',
      content: '**march 2026.** the same idea on a year of claude conversations, pulled out by theunpartycrawler and graded out of 100.'
    },
    {
      id: 'grew-2026-score',
      type: 'component',
      metadata: { componentName: 'CreativityScore', componentProps: {} }
    },
    {
      id: 'grew-now',
      type: 'paragraph',
      content: '**now.** no grade. the cleaning is the point: you see what comes out, decide what else isn’t you, and read what’s left.'
    },
    {
      id: 'make-it-yours',
      type: 'heading',
      content: 'make it yours.'
    },
    {
      id: 'how-to-use',
      type: 'paragraph',
      content: 'nothing to set up: it cleans whatever you publish, stories and articles. visitors switch to yours and it cleans what they’ve answered on your site, without it leaving their tab. set `from` to `stories` or `articles` to start on one.'
    },
    {
      id: 'embed',
      type: 'code',
      content: '{ type: \'component\', metadata: { componentName: \'CleanYourWords\', componentProps: {} } }',
      metadata: { language: 'ts', caption: 'Add this section to any article to embed Clean Your Words.' }
    },
    {
      id: 'where-heading',
      type: 'heading',
      content: 'try it where it lives.'
    },
    // /theunpartyinvite · Semantic Search, Explained
    {
      id: 'where-theunpartyinvite',
      type: 'personal',
      content: 'under the invite, where search starts with your own words.',
      metadata: { avatar: '/covers/cover-005.png', storyLink: '/article/setup-start-here' },
    },
    // /founders · WORDS.
    {
      id: 'where-founders',
      type: 'personal',
      content: 'in WORDS., under the words the founder keeps coming back to.',
      metadata: { storyLink: '/founders' },
    }
  ]
};
