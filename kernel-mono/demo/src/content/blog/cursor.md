---
title: Why the cursor stops blinking
date: '2026-11-28'
summary: A cursor that blinks forever pulls the eye from what you are reading. Here it blinks three times, then holds still.
tags: [Motion]
---

A blinking cursor says "type here". On a page nobody types into, it only says "look at me", again and again, while you try to read.

Swiss Minimal's rule covers it: nothing you read moves forever, and nothing moves at all when the reader has asked for less motion. So a cursor in Kernel Mono blinks three times and then stays on.

```css
.cursor {
  animation: blink 1s steps(1) 3 forwards;
}
@media (prefers-reduced-motion: reduce) {
  .cursor { animation: none; }
}
```

The `steps(1)` keeps the blink a hard on and off, like a terminal, rather than a fade.
