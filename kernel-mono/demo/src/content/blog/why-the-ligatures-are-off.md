---
title: Why the ligatures are off
date: '2026-12-09'
summary: Some code fonts draw two characters as one sign. Kernel Mono shows you the characters you would type.
tags: [Type, Code]
---

Some code fonts change what you typed. Type `!` and then `=`, and the font draws a single "not equal" sign. That is a ligature: two characters drawn as one.

Kernel Mono turns ligatures off, in code and in text.

## What you see is what you type

Many people reading code on a web page are about to type it themselves. A joined sign makes them stop and work out which keys made it. Two plain characters answer the question.

## Every letter keeps its place

In a monospace font, each character takes the same width. That is why columns of code line up, and why you can count characters by eye. With ligatures off, two characters always look like two.

```css
body {
  font-variant-ligatures: none;
}
```

One line on `body` covers the whole site.
