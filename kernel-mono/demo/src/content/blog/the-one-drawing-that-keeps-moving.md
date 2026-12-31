---
title: The one drawing that keeps moving
date: '2026-12-19'
summary: Almost everything in Kernel Mono moves once and stops. The curly braces on the home page are the exception, and they follow four rules.
tags: [Motion]
---

Look at the curly braces on the [home page](/) for a few seconds. They are moving.

Each brace is drawn as a band of fine wavy lines. The brace stays put while the waves slide along it, from the hooked ends to the point. One wave takes about 40 seconds to get there.

Everything else in the kit moves once and stops, or repeats a few times and stops. The braces keep going, so they have rules of their own.

1. **Slow.** You can read the title beside them without looking up.
2. **No sudden starts.** The motion speeds up and slows down gently.
3. **Off when out of view.** Scroll past the braces and they rest.
4. **Off when you ask.** If your device is set to reduce motion, the braces hold still.

The braces also have no words in them. Nobody has to read a moving target.

## The rule CSS can't enforce

CSS can switch off its own animations when a reader asks for less motion. A script redraws the braces, so CSS has no say. The script has to check the setting itself:

```js
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
if (!reduce.matches) startDrawing();
```

If you add moving art of your own, start with that check.
