---
name: keyboard-pass
description: "Test a website with a real keyboard, the way someone who can't use a mouse does — pressing Tab one key at a time through every page and every open menu, dialog and form, logging each focus stop, and finding focus that's invisible, focus hidden under a sticky header or fixed footer, a tab order that doesn't follow the reading order, duplicate stops, keyboard traps, and focus that isn't returned when a dialog closes. Use this whenever the user asks about keyboard navigation, keyboard accessibility, focus rings or focus states, :focus-visible, tab order, focus traps, or \"can I use this without a mouse?\"."
---

# Keyboard pass

Automated scans can't tell whether focus is visible, where it lands or whether it can get out again. Only pressing the keys can. Read `../audit/references/principles.md` first if it's there: deliberate design choices get reported differently.

`scripts/focus-log.js` is a snippet for the page itself: paste it into whatever runs JavaScript in the page for you (a browser automation tool, or the devtools console).

## 1. Map what to test

- Every page, including the 404 page, and any page reachable only by URL.
- Every theme and colour scheme: a focus ring that shows in light can vanish in dark.
- Every menu, dialog, carousel and form, opened, as well as closed.

## 2. Press Tab for real

Press Tab one key at a time; don't call `.focus()` from a script. Programmatic focus doesn't trigger `:focus-visible`, so you'd be testing a state real users never see.

1. Run `scripts/focus-log.js` on the page. It records each element that receives focus, whether it's on screen, and whether it's actually the topmost thing at its own position.
2. Press Tab through the whole page, then Shift+Tab back. Open each menu and dialog with Enter or Space, move through it, and close it with Escape. The log reads each stop the moment focus arrives, so speed doesn't matter.
3. Read the log back, and take a screenshot at any stop it flags.

## 3. What to look for

- **Focus that's invisible.** No ring, or a ring the same colour as the background, or focus shown only by a fill that fails 3:1. Measure doubtful ones with `contrast-check`.
- **Focus that lands somewhere hidden.** Sticky headers covering the focused element, and especially fixed or "reveal" footers: if a footer's contents are `position: fixed` and uncovered by scrolling, the browser counts a focused link inside as already on screen and won't scroll to it. The log's `onTop: false` catches this. The fix is to scroll the container into view on `focusin`.
- **Order.** Does the order follow the reading order? Are there duplicate stops (an image link and a text link to the same place)? Make the redundant one `tabindex="-1"` and `aria-hidden="true"`.
- **Traps and dead ends.** Menus, dialogs and carousels that focus can't leave, or that don't return focus to the control that opened them when closed.
- **Things you can click but not reach.** Anything that responded to a click and never showed up in the log. `semantic-html` covers why and the fix.
- **Odd focus boxes.** A focus ring far wider than its text usually means a link stretched by flex layout, so clicking empty space activates it too.

Severity follows who is blocked. Focus that's invisible, hidden or trapped, or a control that can't be reached, is **serious**. A confusing order or duplicate stops is **moderate**. An odd focus box is **minor**.

## 4. Report

Use the shape in `../audit/SKILL.md` if you're running as part of an audit; otherwise the headings Serious, Moderate, Minor, Already good, Not checked. Give every finding its page, theme and the stop number from the log, with a cropped screenshot of the stop. Under "Not checked", list what only a person can test: a screen reader (VoiceOver: Cmd+F5 on macOS, triple-click the side button on iPhone), and voice control.
