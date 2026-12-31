---
title: Fitting wide letters on a small phone
date: '2026-12-31'
summary: Martian Mono is a wide typeface, and a phone's top bar is short. Here is what gives way as the screen gets smaller.
tags: [Layout, Phones]
---

A label nobody could see made pages on this site slide sideways on a phone.

The label belongs to the menu button. It appears when you rest a mouse on the button, and it stays hidden the rest of the time. Hidden things still take up room. When the menu had news to show, the label grew past the edge of the screen and the page grew with it.

Fixing that meant looking hard at the top bar. It holds the site's name and three buttons, in a typeface with wide letters.

## What gives way, in order

1. **The letters.** Below 640 pixels, the site's name switches to narrow letters, 75% of the normal width.
2. **The mark.** Below 375 pixels, the small square before the name goes away. The name matters more.
3. **The row.** If you use large text in your browser and the buttons no longer fit, they drop below the name.

## What never gives way

The menu and theme buttons stay 44 pixels square. That is a comfortable size for a thumb, and a small phone doesn't come with smaller thumbs.

## Try it on your own site

Open your site at 320 pixels wide and swipe left. If the page moves, something is too wide. Check the hidden things first.
