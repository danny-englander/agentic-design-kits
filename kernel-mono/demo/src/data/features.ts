import type { Feature } from '@agentic-design-kits/kernel-mono/types';

/**
 * What the kit and this demo can do, newest first, for the Features tab in the menu. One entry
 * per thing a visitor would notice, dated the day it went live. Adding an entry at the top
 * shows the "new" dot on the menu button for returning visitors until they open the tab.
 */
export const features: Feature[] = [
  {
    date: '2026-12-01',
    title: 'Kernel Mono',
    body: 'A new theme on the Swiss Minimal kit: everything in Martian Mono, headings at its widest, black and white with one yellow, a slab of color for the hero and the open menu, and a set of line icons. No capitals anywhere.',
    details: [
      'In the dark theme yellow is the voice: text, icons, the focus ring and whole slabs. In the light theme it only ever sits on black.',
      'Icon tiles on the home page, and square icon buttons in the top bar, the theme toggle among them.',
    ],
  },
];

/** The newest feature's date; the "new" dot compares against it. */
export const latestFeatureDate = features[0].date;
