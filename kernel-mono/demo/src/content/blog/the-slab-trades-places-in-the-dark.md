---
title: The slab trades places in the dark
date: '2026-12-17'
summary: The big block of color is black in the light theme and gold in the dark one. It carries the home page's title, the featured post and the open menu.
tags: [Color, Layout]
---

Switch this site from light to dark and the biggest thing on the page flips. The black block turns gold.

The kit calls that block the slab. It holds the title on the home page, the newest post on the [blog page](/blog/) and the open menu.

## Light and dark

- **In light,** the slab is black, with white text and yellow marks.
- **In dark,** the slab is gold, `#cfac00`, with black text and black marks.

Black text on the gold has a contrast of 8.9:1. The accessibility minimum for text is 4.5:1.

## Why gold and not yellow

The kit's yellow is `#f7d117`. It works for a word or a button. A whole block of it glares on a dark page, so the slab uses a deeper shade.

## One word in reverse

One word on the slab can sit on a small block with the colors swapped. On the home page, that word is "Mono".

```html
<h1 class="display">Kernel <span class="slab-mark">Mono</span></h1>
```

Mark one word. Mark two and neither stands out.
