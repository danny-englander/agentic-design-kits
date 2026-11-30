import type { MenuItem } from '@agentic-design-kits/swiss-minimal/types';

// Every page address ends in a slash, as the built site serves it, so a link never costs a
// redirect.
const menu: MenuItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Agentic Driven Development', href: '/agentic-driven-development/' },
  { label: 'Components', href: '/components/' },
  { label: 'Gallery', href: '/gallery/' },
  { label: 'Forms', href: '/forms/' },
  { label: 'Type and color', href: '/type-and-color/' },
  { label: 'Beautiful Code', href: '/beautiful-code/' },
  { label: 'Blog', href: '/blog/' },
  {
    label: 'Work',
    children: [
      { label: 'All work', href: '/work/' },
      {
        label: 'Projects',
        children: [
          { label: 'Field notes', href: '/work/field-notes/' },
        ],
      },
    ],
  },
  { label: 'About', href: '/about/' },
];

/** "/about/" and "/about" are the same page. */
const same = (a: string, b: string) => (a.replace(/\/$/, '') || '/') === (b.replace(/\/$/, '') || '/');

/** The menu with the current page marked, and the accordions around it opened. */
export function menuFor(pathname: string): MenuItem[] {
  const mark = (items: MenuItem[]): MenuItem[] =>
    items.map((item) => {
      if (item.children) {
        const children = mark(item.children);
        const open = children.some((c) => c.current || c.open);
        return { ...item, children, open };
      }
      return { ...item, current: item.href !== undefined && same(item.href, pathname) };
    });
  return mark(menu);
}
