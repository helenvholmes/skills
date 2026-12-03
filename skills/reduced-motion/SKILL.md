---
name: reduced-motion
description: "Check that a website respects people who are made unwell or distracted by motion — with prefers-reduced-motion emulated, movement, scaling, parallax, loops, cursor-following and scroll-linked effects stop while helpful fades stay, JavaScript animations read the setting and listen for it changing, and anything that moves on its own for more than five seconds can be paused or stops by itself (WCAG 2.2.2). Use this whenever the user asks about reduced motion, prefers-reduced-motion, vestibular or motion sensitivity, autoplaying or looping animation, marquees or carousels that won't stop, or a pause button for motion."
---

# Reduced motion

Some people get dizzy or nauseous from motion on screen, and others can't read next to something that keeps moving. Their operating system has a setting for it; this check makes sure the site listens, and that nothing moves forever without a way to stop it. Read `../audit/references/principles.md` first if it's there. One of its rules shapes this check: reduced motion means gentler, not none.

This is the reduced-motion check for `accessibility-audit` and `motion-review` too, which leave it to you.

## 1. Find the motion

If `motion-review` has run, use its inventory. Otherwise list every source of motion: CSS `transition` and `@keyframes` (including Tailwind's `transition-*` and `animate-*`), `requestAnimationFrame` loops, the Web Animations API and animation libraries, canvas and WebGL, page transitions, and anything that follows the cursor or reacts to scroll. Note which ones check `prefers-reduced-motion`, in CSS or in script.

## 2. Walk the site with reduced motion on

With `prefers-reduced-motion: reduce` emulated, walk the whole site:

- Movement, scaling, parallax and rotation stop.
- Fades can stay: a short fade still helps people follow what changed. Removing *all* animation is acceptable but not required; removing fades that carry meaning (something appearing) is a slight loss.
- Infinite and looping animations stop.
- Cursor-following and scroll-linked effects stop or become static.
- JavaScript animations check the setting too. CSS media queries don't reach them. They should also listen for it changing (`matchMedia(...).addEventListener("change", ...)`): a script that reads it once at load ignores someone who turns reduced motion on mid-visit. Test it by switching the emulation mid-visit.

If your browser tool can't emulate reduced motion, review the `prefers-reduced-motion` queries and every script that animates instead, and say under "Not checked" that it was reviewed in code, not watched.

## 3. Motion that never stops

Anything that moves on its own for more than five seconds alongside other content (a looping animation, a marquee, a carousel, an autoplaying video) needs a way to pause or stop it, or should stop by itself (WCAG 2.2.2 Pause, Stop, Hide). That holds with reduced motion off, and even when the motion is a deliberate design choice: report it as one, with the smallest fix that keeps it, such as stopping after a few cycles or a pause control.

## 4. Report

Use the shape in `../audit/SKILL.md` when running inside an audit, under `Motion`, or `Accessibility` when `accessibility-audit` runs you. Reduced motion ignored (movement that keeps going with the setting on) is **serious**; motion that never stops with no way to pause it is **serious** too. A script that reads the setting only at load, or a fade removed that carried meaning, is **minor**. On its own, use the headings Serious, Moderate, Minor, Already good, Not checked.

## 5. Proposing changes

Keep the author's motion for everyone who hasn't asked for less: the fix is a `prefers-reduced-motion: reduce` branch that stops movement and keeps fades, not removing the animation. Give the exact CSS or script change, make each one on its own and leave it uncommitted so the author can try it and revert it.
