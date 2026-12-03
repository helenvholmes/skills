---
name: semantic-html
description: "Check that a website uses the right HTML element for each job and names it properly — buttons for actions and links for destinations, native elements before ARIA, nothing clickable that the keyboard can't reach, state on the control, real headings, lists, tables and landmarks, labelled form fields with the right input type, alt text, aria-label only where it counts, lang and titles. Use this whenever the user asks about semantic HTML, ARIA, headings, landmarks, alt text, form labels, screen reader names, a clickable div, or whether something should be a button or a link."
---

# Semantic HTML

A `<div>` with a click handler passes axe and still can't be reached by keyboard or announced as a control. HTML's own elements bring focus, keys, states and meaning for free, and each hand-built copy has to rebuild all of it. This check asks whether each element is the right one, and whether it's named. Read `../audit/references/principles.md` first if it's there.

`scripts/elements.js` is a snippet for the page itself: paste it into whatever runs JavaScript in the page for you (a browser automation tool, or the devtools console).

## 1. Find the leads

Run `scripts/elements.js` on every page, and again with each menu, dialog and form open. It lists elements doing a job another element was made for, with a reason for each. Treat its list as leads: look at each one, and confirm the clickable ones by clicking and tabbing. It can't see everything, so read the rendered markup and the accessibility tree as well for what's below.

## 2. The right element for the job

Each rule, with the concept to name in the finding:

- **Action or destination.** A `<button>` does something on this page; an `<a href>` goes somewhere with a URL. Watch for `<a href="#">` or a link with no `href` that opens a menu, and a `<button>` whose only job is to navigate (it can't be opened in a new tab or copied).
- **Native before ARIA.** If an HTML element has the role built in, use it: `<button>` over `<div role="button" tabindex="0">`, `<dialog>` over a `role="dialog"` overlay, `<details>`/`<summary>` for a show-and-hide section, `<select>` or radios for a fixed set of options, `<input type="checkbox">` over `role="checkbox"`. A custom widget is only right when no element does the job, and then it needs the full keyboard pattern from the ARIA Authoring Practices.
- **Controls you can click are controls you can reach.** Anything that responds to a click is a button or link, or sits inside one. A card that's clickable all over keeps one real link (the title) and stretches its hit area with a pseudo-element, rather than a click handler on the card.
- **State on the control.** `aria-expanded` and `aria-pressed` go on the button that changes them, not on the panel or a wrapper.
- **Structure carries meaning.** Headings for anything people skim by, not bold text. `<ul>`/`<ol>` for lists, including nav links and card grids, not bullet characters or stacked `<div>`s. `<table>` with `<th>` and `scope` for data with rows and columns, and CSS grid, not a table, for layout. Landmarks once each where they fit: `<header>`, `<nav>`, `<main>`, `<footer>`, with `<article>` for self-contained items and `<aside>` for asides.
- **Forms say what they ask.** Every field has a `<label>`, not just a placeholder. Related radios or checkboxes sit in a `<fieldset>` with a `<legend>` that asks the question. The input type matches the data (`email`, `tel`, `url`, `number`, `search`), with `autocomplete` where it applies, so phones bring up the right keyboard and browsers can fill it in.
- **Smaller meanings.** `<time datetime>` for dates, `<figure>`/`<figcaption>` for captioned images, `<blockquote>` and `<cite>` for quotes, `<abbr title>` the first time an abbreviation appears, `<address>` for contact details. These are minor, so report them only when they're clearly missing, not one by one.

## 3. Structure and names

- One `<h1>` per page, and headings that let someone skim. A list of items with names usually wants each name as a heading.
- `aria-label` only on elements that can take a name. On a plain `<p>`, `<span>` or `<div>` it's ignored, and if the visible text is also `aria-hidden`, nothing is announced at all. Use visually hidden text instead.
- Links that open a new tab say so to screen readers ("(opens in a new tab)" in visually hidden text).
- Decorative symbols in link text (← → ↗) wrapped in `aria-hidden`, so "← Back" isn't read as "left arrow Back".
- Images: alt text that says what the image shows, and `alt=""` for decoration. When a link wraps only an image, the link needs the name.
- `lang` on `<html>`, a distinct `<title>` per page.

## 4. Severity and fixes

Severity follows who is blocked. A control that keyboard users can't reach, or that's announced as plain text, is **serious**. A fake heading or list, ungrouped choices, a placeholder label or a missing name is **moderate**. A generic input type or a missing `<time>` is **minor**.

In the fix, swap the element and remove what the native one makes redundant (`tabindex="0"`, the role, the keydown handler), and check that the styles still apply: buttons bring their own font, padding, border and background, so reset them. Confirm each swapped control by clicking it and tabbing to it.

## 5. Report

Use the shape in `../audit/SKILL.md` if you're running as part of an audit; otherwise the headings Serious, Moderate, Minor, Already good, Not checked. Give every finding its file and line, the element as it is and as it should be. Under "Not checked", list what only a person can test: a screen reader (VoiceOver: Cmd+F5 on macOS, triple-click the side button on iPhone), and voice control.
