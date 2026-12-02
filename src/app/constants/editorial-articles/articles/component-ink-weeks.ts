import type { EditorialArticle } from '../types';
import type { PlanWeek } from '../../../components/resume/types';

// Component portfolio (#1433): the home of InkWeeks. Its weeks are an example
// plan, since InkWeeks draws nothing without them: a builder's first month
// with their copy
const WEEKS: PlanWeek[] = [
  {
    label: '1',
    planned: 'get your copy live and put your name on it',
    days: 3,
    status: 'done',
    shipped: 'the site is live, with your name, your colors and your avatar',
  },
  {
    label: '2',
    planned: 'connect sign-in and a database',
    days: 5,
    status: 'partial',
    shipped: 'sign-in works. the database waits for next week',
    instead: ['a cover photo for the home page'],
    short: 'cover',
  },
  {
    label: '3',
    planned: 'write your first article',
    days: 4,
    status: 'skipped',
    shipped: 'nothing from the plan',
    instead: ['a story about why you started'],
    short: 'story',
  },
  {
    label: '4',
    planned: 'share it with five people and ask what they think',
    days: 2,
    status: 'mostly',
    shipped: 'shared with four, and two wrote back',
  },
];

export const COMPONENT_INK_WEEKS_ARTICLE: EditorialArticle = {
  slug: 'component-ink-weeks',
  title: 'INK WEEKS.',
  subtitle: 'plan the weeks. see what landed.',
  description: "Your plan's weeks along one pen line, each filled as far as it landed, with what you did instead hanging below. Tap a week to read it.",
  category: 'MAKE.',
  date: '2026-11-29',
  updated: '2026-12-01',
  published: true,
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
      id: 'cols-1', type: 'columns', metadata: { layout: '1:1' },
      leftSections: [{
        id: 'component',
        type: 'component',
        metadata: {
          componentName: 'InkWeeks',
          componentProps: { label: 'an example: your first month with your copy', weeks: WEEKS, from: 'WEEK 1', to: 'WEEK 4' }
        }
      }],
      rightSections: [{
        id: 'what-it-does',
        type: 'personal',
        content: "Each week is a circle, as big as the days you planned for it and filled as far as it landed: full when it's done, half when part of it shipped, empty when it didn't happen. What you did instead hangs below. Tap a week to read what you planned, what shipped and what came instead, so you can see where your time really goes."
      }]
    },
    {
      id: 'make-it-yours',
      type: 'heading',
      content: 'make it yours.'
    },
    {
      id: 'how-to-use',
      type: 'paragraph',
      content: 'write your own weeks into the section: what each one planned, how many days, how far it landed (done, mostly, partial or skipped), what shipped, and anything you did instead.'
    },
    {
      id: 'embed',
      type: 'code',
      content: "{ type: 'component', metadata: { componentName: 'InkWeeks', componentProps: { label: 'my plan', weeks: [{ label: '1', planned: 'get my copy live', days: 3, status: 'done', shipped: 'live, with my name on it', instead: ['a cover photo'], short: 'cover' }] } } }",
      metadata: { language: 'ts', caption: 'Add this section to any article to embed Ink Weeks with your own weeks.' }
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
      content: 'How to create a PLAN.',
      metadata: { avatar: '/svgs/unparty/founders-rocket-avatar.webp', storyLink: '/article/theunpartycrawler-action_items_timeline' },
    }
  ]
};
