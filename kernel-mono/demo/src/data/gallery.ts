import type { GalleryItem } from '@agentic-design-kits/kernel-mono/types';
import turningRibbon from '../assets/gallery/turning-ribbon.jpg';
import smokeRings from '../assets/gallery/smoke-rings.jpg';
import brim from '../assets/gallery/brim.jpg';
import closedEyes from '../assets/gallery/closed-eyes.jpg';
import threeLobes from '../assets/gallery/three-lobes.jpg';
import looseKnot from '../assets/gallery/loose-knot.jpg';
import cutShapes from '../assets/gallery/cut-shapes.jpg';
import threeProfiles from '../assets/gallery/three-profiles.jpg';
import oneLine from '../assets/gallery/one-line.jpg';
import standingWave from '../assets/gallery/standing-wave.jpg';
import longFolds from '../assets/gallery/long-folds.jpg';
import stackedFolds from '../assets/gallery/stacked-folds.jpg';

// Artwork by Danny Englander. The alt text and captions were written by hand, and the files carry
// no metadata. Portrait, square and landscape are mixed, and dark grounds with light ones, so both
// layouts have something to do in either theme.
export const gallery: GalleryItem[] = [
  {
    src: turningRibbon,
    alt: 'A broad ribbon of fine grey lines turns over on itself against white, dark in its folds.',
    caption: 'Turning ribbon',
  },
  {
    src: smokeRings,
    alt: 'Loops of thin white line drift like smoke on a near-black ground.',
    caption: 'Smoke rings',
  },
  {
    src: brim,
    alt: 'A wide, thin disc with a domed center rises on a narrow stem from a floor of dotted rings, white on black.',
    caption: 'The brim',
  },
  {
    src: closedEyes,
    alt: 'A woman’s face with closed eyes and dark red lips, built from black shapes, grey circles and loose line.',
    caption: 'Closed eyes',
  },
  {
    src: threeLobes,
    alt: 'Three rounded lobes of fine black line meet at a point on pale grey, with the words Kernel Mono in a corner.',
    caption: 'Three lobes',
  },
  {
    src: looseKnot,
    alt: 'Pale rings of fine line cross in a loose knot on black, with fainter loops behind them.',
    caption: 'Loose knot',
  },
  {
    src: cutShapes,
    alt: 'Tall curved shapes in black, cream and charcoal stand side by side on mottled beige.',
    caption: 'Cut shapes',
  },
  {
    src: threeProfiles,
    alt: 'Three heads in profile, drawn only in loose bands of light on black, the farthest one almost gone.',
    caption: 'Three profiles',
  },
  {
    src: oneLine,
    alt: 'Black loops, grey shapes and one long thin line wander across cream paper.',
    caption: 'One line, wandering',
  },
  {
    src: standingWave,
    alt: 'A tall, twisting veil of fine cream and orange lines on deep teal.',
    caption: 'Standing wave',
  },
  {
    src: longFolds,
    alt: 'Long grey folds hang side by side like heavy cloth, every surface ruled with fine lines.',
    caption: 'Long folds',
  },
  {
    src: stackedFolds,
    alt: 'Dark, rounded folds of fine line stack into a leaning column on beige, with the words Kernel Mono in a corner.',
    caption: 'Stacked folds',
  },
];
