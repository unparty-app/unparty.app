import type { EditorialArticle } from '../types';

// Component portfolio (#1433): the home of InkWeeks. Write the TODO. parts, then
// set published: true. That publishes it and completes its MAKE. step
export const COMPONENT_INK_WEEKS_ARTICLE: EditorialArticle = {
  slug: 'component-ink-weeks',
  title: 'INK WEEKS.',
  subtitle: 'TODO.',
  description: 'TODO.',
  category: 'MAKE.',
  date: '2026-11-29',
  published: false,
  coverColor: 'theme',
  coverStyle: 'kaleidoscope',
  // needs: none found (npm run create:component-article -- --needs). Add DependConfig.json ids if it runs on any
  presents: { component: 'InkWeeks', needs: [] },
  author: 'justin-murry',
  tags: ['Component', 'Make', 'Ink Weeks'],
  sections: [
    {
      id: 'hero',
      type: 'hero',
      content: 'ink weeks.'
    },
    {
      id: 'what-it-does',
      type: 'paragraph',
      content: 'TODO. What it does, in a sentence or two.'
    },
    {
      id: 'component',
      type: 'component',
      metadata: { componentName: 'InkWeeks', componentProps: {} }
    },
    {
      id: 'make-it-yours',
      type: 'heading',
      content: 'make it yours.'
    },
    {
      id: 'how-to-use',
      type: 'paragraph',
      content: 'TODO. When to use it, and what to change.'
    },
    {
      id: 'embed',
      type: 'code',
      content: '{ type: \'component\', metadata: { componentName: \'InkWeeks\', componentProps: {} } }',
      metadata: { language: 'ts', caption: 'Add this section to any article to embed Ink Weeks.' }
    },
    {
      id: 'where-heading',
      type: 'heading',
      content: 'try it where it lives.'
    },
    // /article/theunpartycrawler-action_items_timeline · How to create a PLAN.
    {
      id: 'where-article-theunpartycrawler-action-items-timeline',
      type: 'personal',
      content: 'TODO.',
      metadata: { avatar: '/svgs/unparty/founders-rocket-avatar.webp', storyLink: '/article/theunpartycrawler-action_items_timeline' },
    }
  ]
};
