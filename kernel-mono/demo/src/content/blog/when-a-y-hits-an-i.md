---
title: When a y hits an i
date: '2026-12-29'
summary: A blog title on this site had two letters touching. The fix was one number, and the font's own measurements gave the answer.
tags: [Type]
---

A title on this blog had a small crash in it. In "Why the cursor stops blinking", the tail of the "y" ran into the dot of an "i" on the line below.

Big titles look best with their lines close together. Martian Mono's letters limit how close.

## The measurements

Take a letter size of 1.

- The tail of a "y" hangs 0.22 below the line the letters sit on.
- The dot of an "i" rises 0.884 above that line.

Add them and you get 1.104. Set the lines closer than that and the two letters can touch.

## The fix

The kit sets every big heading at 1.2. That clears the crash and leaves a little air.

```css
:root {
  --leading-title: 1.2;
}
```

One value covers every big heading. If you change the typeface, measure its "y" and its "i" and change that value too.

Test a title with two lines. A title on one line never shows the problem.
