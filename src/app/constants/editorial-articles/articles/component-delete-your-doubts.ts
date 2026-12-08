import type { EditorialArticle } from '../types';

// Component portfolio (#1433): the home of DeleteYourDoubts. Write the TODO. parts, then
// set published: true. That publishes it and completes its MAKE. step
export const COMPONENT_DELETE_YOUR_DOUBTS_ARTICLE: EditorialArticle = {
  slug: 'component-delete-your-doubts',
  title: 'DELETE YOUR DOUBTS.',
  subtitle: 'pick a time. write them. delete them.',
  description: 'Pick a time, write down every doubt, then delete them one at a time with a stroke of the pen.',
  category: 'MAKE.',
  date: '2026-10-15',
  updated: '2026-12-07',
  published: true,
  // The demo: 720p, no audio (2.3 MB), shipped to copies in public-keep.txt
  coverVideo: '/delete-your-doubts-demo.mp4',
  coverColor: 'theme',
  coverStyle: 'tile',
  presents: { component: 'DeleteYourDoubts', needs: ['clerk'] },
  author: 'justin-murry',
  tags: ['Component', 'Make', 'Delete Your Doubts'],
  sections: [
    {
      id: 'hero',
      type: 'hero',
      content: 'delete your doubts.'
    },
    {
      id: 'cols-1', type: 'columns', metadata: { layout: '1:1'},
      leftSections: [{
      id: 'component',
      type: 'component',
      metadata: { componentName: 'DeleteYourDoubts', componentProps: {} }
    },],
    rightSections: [
      {
      id: 'what-it-does',
      type: 'personal',
      content: 'Start by picking a length of time for you to focus. Next write down whatever doubts you have that may be holding you back. When your time is up your doubts show up as a cloud, from there you can let them go or keep them and track where they show up in your writing.'
    },
    

    ]

    },
    
    
    {
      id: 'make-it-yours',
      type: 'heading',
      content: 'make it yours.'
    },
    {
      id: 'how-to-use',
      type: 'paragraph',
      content: 'your doubts stay yours unless you are the owner and choose to keep them.'
    },
    {
      id: 'embed',
      type: 'code',
      content: '{ type: \'component\', metadata: { componentName: \'DeleteYourDoubts\', componentProps: {} } }',
      metadata: { language: 'ts', caption: 'Add this section to any article to embed Delete Your Doubts.' }
    },
    {
      id: 'where-heading',
      type: 'heading',
      content: 'try it where it lives.'
    },
    // /article/unparty-unppp-story · do you unppp?
    {
      id: 'where-article-unparty-unppp-story',
      type: 'personal',
      content: 'do you unppp?.',
      metadata: { avatar: '/svgs/unparty/founders-rocket-avatar.webp', storyLink: '/article/setup-start-here' },
    }
  ]
};
