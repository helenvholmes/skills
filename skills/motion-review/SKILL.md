---
name: motion-review
description: Review a website's animations and transitions for the problems people actually feel — flicker, content that moves under the pointer, motion that makes them wait, hover that sticks on touch — then run the focused checks in turn, reduced-motion (the setting, and motion that never stops) and motion-performance (dropped frames, work off screen), while leaving the author's deliberate timing, easing and effects alone. Use this whenever the user asks to review, audit, check or improve animations, transitions, hover effects, page transitions or motion, or says something "flickers", "feels slow" or "feels off". For only reduced motion or only jank, use that skill directly.
---

# Motion review

This review looks for motion that *fails* someone. It isn't a taste pass: if the author picked a timing, an easing curve or an effect on purpose, it stays, even if you'd have chosen differently. Read `../audit/references/principles.md` first if it's there.

This skill looks for what people feel at the pointer, and runs two focused checks, one at a time: `reduced-motion` for people who've asked for less, and `motion-performance` for frames that drop.

How to tell a choice was deliberate: a code comment giving the reason, a value matching a design file, a note in the README or CLAUDE.md, or the author having said so. When in doubt, ask rather than "fix".

## 1. Inventory

Find every source of motion before judging any of it:

- CSS `transition` and `@keyframes` (including Tailwind classes like `transition-*`, `duration-*`, `animate-*`)
- JavaScript: `requestAnimationFrame` loops, the Web Animations API, animation libraries, scroll and pointer listeners that move things, canvas and WebGL
- Page transitions, entrances and exits
- Anything that follows the cursor or reacts to scroll

For each, note what triggers it, what it changes, how long it runs, and what the code says about why. The focused checks use this inventory, so make it once and pass it along.

## 2. What to look for

**Flicker and jumps.** Move the pointer slowly from one interactive item to the next (list rows, cards, nav links) and watch for anything that disappears and reappears, shrinks and regrows, or snaps. Common causes: a gap between items that briefly counts as "not hovering"; an effect that restarts from zero on every new target; two transitions on the same element fighting. A *hard cut* the author chose is not flicker: a flicker is a change nobody intended.

**Content moving inside a row.** When the pointer is over a row, card or link, its own text and layout should stay where they are. Colour can change, and something can appear (a thumbnail, an icon), but existing text shouldn't slide, nudge or grow.

**Making people wait.** Navigation that waits for an exit animation should skip the wait for keyboard activation (Enter on a focused link reports `event.detail === 0`). Nothing should block input while it animates. An entrance that staggers a long list should cap its total delay, so item 40 doesn't arrive seconds late.

**Hover on touch.** Hover styles should apply only where hover exists (`@media (hover: hover)`), so a tapped item on a phone doesn't stay highlighted.

## 3. The focused checks

Run each in turn, following its own instructions and the inventory from step 1. Finish one before starting the next:

1. `reduced-motion`: with the setting on, movement stops and fades stay; scripts listen for the setting; nothing moves forever without a way to pause it.
2. `motion-performance`: frame drops from properties that force layout or paint, and animations and listeners that keep working off screen or when idle.

Collect their findings into this report rather than reporting per skill.

## 4. What not to report

- Durations, easing curves or effects the author chose on purpose, unless they cause one of the failures above. Then report the failure, not the taste: "this 300ms fade flickers when crossing the 4px gap between rows", not "300ms is too slow for hover".
- Smoothing a hard cut with a crossfade or blur, unless asked.
- "This would feel more alive with..." Adding motion is a different job; offer it only if the user asks for opportunities.

## 5. Proposing changes

When you do propose a change, give the exact values (property, duration, easing) and say what problem it fixes. Make changes one at a time and leave them uncommitted so the author can try each one and revert it. If the author tries a change and doesn't like it, revert it fully, including anything you bundled with it, and say what went back.

## 6. Report

Use the shape in `../audit/SKILL.md` when running inside an audit; otherwise: Serious (flicker, waiting, and what the focused checks mark serious), Moderate (content moving under the pointer, and what the focused checks mark moderate), Minor (hover that sticks on touch), Already good, and Not checked (real devices, especially a mid-range phone, for anything performance-related).
