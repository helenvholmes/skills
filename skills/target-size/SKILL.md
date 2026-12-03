---
name: target-size
description: "Measure every link, button, field and control on a website against WCAG 2.2's minimum pointer target size (24×24 CSS px, or spaced so a 24px circle touches nothing else), at desktop and phone widths and with menus and dialogs open, sort out the exceptions (inline links, untouched native controls, an equivalent control, essential sizes), and fix failures by growing the hit area without changing how the target looks. Use this whenever the user asks about tap or click target size, touch targets, small icons or buttons that are hard to hit, crowded links, or WCAG 2.5.8."
---

# Target size

The concept is **target size**: the smaller a pointer target, the harder it is to hit, especially with a tremor, a finger, or a mouse held in a cramped hand. Read `../audit/references/principles.md` first if it's there: a small size the author chose on purpose is still reported, but differently.

`scripts/target-size.js` is a snippet for the page itself: paste it into whatever runs JavaScript in the page for you (a browser automation tool, or the devtools console).

## 1. The rule

WCAG 2.2 criterion 2.5.8 Target Size (Minimum), AA: every pointer target is at least 24×24 CSS px, or is spaced so that a 24px circle centred on it touches no other target and no other small target's circle. The criterion lets these through:

- **Inline:** a link in a sentence or paragraph, whose size the line height sets.
- **User agent:** a native control the browser sizes and the author hasn't restyled, like an unstyled checkbox.
- **Equivalent:** another control on the same page does the same thing and meets the size.
- **Essential:** the size or position is the information, like a pin on a map.

## 2. Measure

Run `scripts/target-size.js` on every page, at a desktop width and at a phone width, and again with each menu, dialog and form open. It measures every link, button, field and other control, and lists the ones under 24×24 with their rendered size and a verdict: `fail`, `pass: spacing`, `exception: inline`, or `check: user-agent`. A target under 24 whose real hit area is bigger (padding on a child, or a `::before`/`::after` stretched across it) isn't listed: the script probes a 24×24 square around each small target to find those.

For each `check: user-agent`, look at the styles to confirm the author hasn't set its size. For each `fail`, look for an equivalent control or an essential reason before reporting it.

## 3. Severity

Report each failure as **moderate**, with the target, its size, and what's too close. Make it **serious** when the target is an icon-only control under 16px for something people need to do (closing a dialog, opening the menu) and nothing else on the page does the same job. Small targets that pass by spacing or an exception aren't findings, though crowded inline links (several in one line) are worth a design note.

## 4. Fix without changing the look

The smallest fix grows the hit area without changing how the target looks, so a small icon the author chose stays small: `min-width`/`min-height: 24px` on a control whose box can grow, padding with an equal negative margin, or a `::before` with `inset: -4px` (or whatever reaches 24) on a positioned element. Where the targets are fine on their own but crowded, adding `gap` between them is the fix. If the small size is deliberate, report it all the same, say it's a deliberate choice, offer the invisible hit-area fix, and leave the call to the author.

After fixing, run the script again at both widths and report what's left.

## 5. Report

Use the shape in `../audit/SKILL.md` if you're running as part of an audit; otherwise the headings Serious, Moderate, Minor, Already good, Not checked. A table of each failing target with its page, width, size and what's too close is clearer than prose. Under "Not checked", list a real phone, which only a person holding one can judge.
