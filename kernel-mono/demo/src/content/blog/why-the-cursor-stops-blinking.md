---
title: Why the cursor stops blinking
date: '2026-11-28'
summary: The blog page has a small terminal window with a block cursor in it. The block blinks three times, then stays on. Here is why.
tags: [Motion]
---

The cursor on this site blinks three times. Then it stops for good.

You can see it on the [blog page](/blog/). The newest post sits beside a drawing of a terminal, the window where programmers type commands. A small solid block sits on its last line. That block is the cursor. In a real terminal, it marks where your next letter will go.

## Ours is a drawing

You can't type into our terminal. The cursor is there to make the drawing look right, and three blinks are enough for that. After three, the blinking only pulls your eye off the words you came to read. So the block stays on and holds still.

If your device is set to reduce motion, the block never blinks at all.

## Forms are different

Click into a text box on the [Forms page](/forms/) and you get a thin blinking line. Your browser draws that one, and it does a real job: it shows you where you are typing. Kernel Mono leaves it alone.

## The code

```css
.terminal-cursor {
  animation: terminal-blink 1s steps(1) 3;
}
@keyframes terminal-blink {
  50% { opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .terminal-cursor { animation: none; }
}
```

The `3` is the number of blinks. `steps(1)` switches the block on and off with no fade, the way a terminal does.
