---
name: motion-performance
description: "Find a website's animations that drop frames or keep working when nobody can see them — properties that force layout or paint every frame (width, height, top, left, margin, box-shadow), libraries that run transforms on the main thread, requestAnimationFrame loops that never sleep, and effects for off-screen or hidden elements that keep running — and fix them without changing how the motion looks. Use this whenever the user says an animation is janky, choppy, stutters, drops frames or drains the battery, asks which properties are safe to animate, or why a page uses CPU while idle."
---

# Motion performance

An animation that drops frames looks broken however well it's designed, and one that keeps running when nobody can see it costs battery for nothing. This check finds both and fixes them so the motion looks the same, only smoother. It doesn't judge timing or easing: the author's choices stand. Read `../audit/references/principles.md` first if it's there.

## 1. Find the motion

If `motion-review` has run, use its inventory. Otherwise list every source of motion: CSS `transition` and `@keyframes`, `requestAnimationFrame` loops, the Web Animations API and animation libraries (note their versions), canvas and WebGL, and scroll and pointer listeners that move things.

## 2. Frame drops

Properties other than `transform` and `opacity` (and `filter`, with care) make the browser redo layout or paint every frame. Animating `width`, `height`, `top`, `left`, `margin` or `box-shadow` on large areas is the usual cause. Some libraries run `x`/`y`/`scale` on the main thread rather than handing them to the compositor; check the version.

Record a performance trace while the animation runs, with CPU throttling at 4× or more, and look for long frames and layout or paint inside them. The fix animates `transform` or `opacity` instead: a `scale` for a size change, a `translate` for a move, a pseudo-element's `opacity` for a shadow that grows.

## 3. Off-screen and idle work

Animations and listeners for things nobody can see should sleep: a `requestAnimationFrame` loop should stop when nothing is moving, and effects for elements off screen (including the contents of fixed footers that are hidden until scrolled to) should pause, for example behind an `IntersectionObserver`. Test it: put the pointer where the hidden element sits and count the updates, and leave the page idle and watch whether anything is still scheduling frames.

## 4. Report

Use the shape in `../audit/SKILL.md` when running inside an audit, under `Motion`. Frame drops and off-screen work are **moderate**. Say what you verified in the browser and what you inferred from code, and that a fast laptop hides problems a mid-range phone will show. On its own, use the headings Serious, Moderate, Minor, Already good, Not checked, and list real devices, especially a mid-range phone, under "Not checked".

## 5. Proposing changes

Give the exact change (property, the transform that replaces it, where the loop should stop) and say what it fixes. The motion should look the same afterwards; if it can't, say what changes and let the author decide. Make each change on its own and leave it uncommitted so the author can try it and revert it. After fixing, record the trace again and give the frame times before and after.
