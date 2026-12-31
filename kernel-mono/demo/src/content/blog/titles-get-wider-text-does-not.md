---
title: Titles get wider, text does not
date: '2026-12-04'
summary: Martian Mono can stretch. Kernel Mono uses its widest letters for big headings and its normal ones for reading.
tags: [Type]
---

Kernel Mono has one typeface, so a title can't stand out by changing fonts. It gets wider.

Martian Mono is a variable font. One file holds every width from 75% to 112.5%, and CSS picks the one it wants. The kit uses three.

- **112.5% for big headings.** This is the widest the font goes. A title at this width fills its line and reads as a block.
- **100% for everything else.** Text, labels and code all use the normal width.
- **75% for one line on a phone.** The site's name shares the top bar with three buttons, so on a small screen its letters go narrow to make room.

Wide letters leave wide gaps between them. The kit pulls the letters of a big heading closer together to close the gaps.

```css
.display, .h2 {
  font-stretch: 112.5%;
  letter-spacing: -0.04em;
}
```

Leave paragraphs at 100%. Wider letters mean fewer words on a line, and your reader changes lines more often.
