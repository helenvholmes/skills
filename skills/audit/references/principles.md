# Principles

How this author wants their work audited. Where these disagree with generic advice, including other people's design or animation skills, these win. Each rule comes from a real decision on a real project.

## Decisions made on purpose are not findings

If the author chose a value deliberately, don't recommend changing it. Evidence of a decision: a code comment giving a reason, a value that matches a design file, a README or CLAUDE.md note, a commit message, or the author having said so.

Examples of what this rules out:

- Suggesting a 300ms hover colour transition become 200ms because "hover should feel instant". The author picked 300ms so the colour change is seen happening.
- Adding a crossfade or blur to smooth a hard cut between two images. A hard cut can be the intended effect.
- Swapping an easing curve for a "better" one when the current one was chosen.

What you *should* still report about a deliberate choice: anything that makes it fail for someone. A deliberate colour that fails contrast, a deliberate animation that flickers, a deliberate target too small to hit. Report the failure and its cost, and offer the smallest change that fixes it while keeping the intent (the closest passing colour, not a new palette). Say plainly that it's a deliberate choice and the call is theirs.

## A finding needs evidence and a name

Every finding rests on something you measured or saw: a number, a screenshot, a tool's output. A finding without evidence is a guess. Either verify it, or list it under "needs checking".

Every finding also names the concept it breaks, and that concept's rule. "The corners look off" leaves whoever applies the fix to guess; "the nested radius isn't concentric: inner radius is outer radius minus padding" tells them exactly what to change. Use the term a designer or engineer would search for (concentric radii, optical alignment, type scale, measure, focus order, layout shift, cache busting), then state the rule precisely enough that the fix follows from it. If you can't name a concept, the finding may be a preference rather than a problem: say so, or drop it.

## Test with the real content

The author hand-writes their content. Invented worst cases — a 300-character title, an empty list, a name in a script the site will never contain — aren't findings for content the author controls. What matters is that the real content works at every width.

Worst-case testing still applies where other people supply the content: forms, comments, user profiles, anything from a CMS someone else edits, anything from an API.

## Inside a row, the content stays still

When the pointer moves over a list row, card or link, the row's own text and layout shouldn't move: no sliding, nudging or growing text. Colour can change, and an element can appear (a thumbnail wiping in, an arrow), but what was already there stays where it was. Moving from one row to the next shouldn't flicker either: if something disappears and reappears while the pointer crosses between rows, that's a bug.

## Text follows the reader's text size

Every font size is set in `rem`, so text grows when someone raises their browser's default text size. Fluid sizes keep both ends in `rem` (`clamp(2.25rem, 5vw, 4rem)`): a `px` floor or ceiling stops the text at that size. Line heights are unitless, so they grow with the text. A `font-size` on `html` in `px` stops the whole page scaling.

Text in `px` is a finding even when the size matches a design file, and it isn't the author's call: converting (`px ÷ 16`) keeps every size identical at the default setting, so the design is untouched and only the reader's setting starts working. `px` stays right for borders, shadows, icons and other non-text sizes.

## Respect the person, not just the guideline

- **Reduced motion means gentler, not none.** Keep fades, drop movement and scaling. A soft fade still helps people follow what changed.
- **Keyboard actions never wait for animation.** If a click plays an exit animation before navigating, Enter on a focused link should go immediately.
- **Hidden things don't run.** An animation or listener for something off screen should sleep until it's visible.

## Fix the cause, at the smallest scale

- Prefer the closest fix that passes over a redesign: the nearest AA colour, one extra attribute, one CSS rule.
- Prune before measuring. Unused pages, fonts, assets and packages distort every performance number; remove them (with redirects for old URLs) and then measure.
- The author is open to changing the stack when the framework itself is the floor. Say so with numbers when it is.

## A video keeps its maker's voice

The maker's cut is the draft that ships. How they tell it (the order, the opening, the asides and jokes, the length) is a decision made on purpose, and a video that sounds like them is worth more than one that matches a formula. Work inside their telling:

- **Trims in place.** Cut dead air, false starts, filler words and a tangent where they sit, keeping the order. A trim leaves the video sounding like them, only tighter.
- **Openers from their own words.** When the opening needs help, point to lines they already say that could lead (quoted, with timestamps) and on-screen text written the way they talk. Their own phrasing ("Straight to jail.") carries their voice; a stock line built from a hook archetype reads as someone else's.
- **Restructures on request.** Reordering the video, a recut built from pieces, or a hook from a formula is something you offer in one line and make only when they ask.
- **Length is theirs.** Name the trade-off once (where a stranger is likely to drop off) and leave the call with them.

Hook archetypes, retention rules and platform lengths are tools for diagnosing where attention drops. The fix still sounds like the maker.

## A video is weighed on proof, what's only theirs, and a fast hook

Three things decide whether a stranger stays with a short video. Weigh an idea, a script, a hook or a finished cut on all three:

- **Social proof.** A reason to believe it beyond the maker saying so: the result on screen, a count or a cost, a real comment asking for it, someone else's words, years spent doing it. With no audience yet, showing the thing working is proof. It's real or it isn't there: never invent a number, a comment or a testimonial, or write "everyone keeps asking" when nobody has.
- **Unique.** Something another maker in the niche couldn't have posted: their own object, mistake, number, job, opinion or way of putting it. Test it with a swap: give the line to someone else in the niche, and if it still works word for word, it isn't unique yet. A familiar topic is fine; a familiar angle isn't.
- **A fast hook.** The first word starts right away, the line lands in under two seconds, and it resolves by second three. Cut the run-up first, then close the gaps, then speed up the opening itself (1.1× to 1.25×).

Name the weakest of the three and the smallest change that would lift it. Proof and speed can usually be added in the edit. Unique has to be in the idea, so check it before anything is filmed. Where a fix would cost the maker's voice, the voice wins: a slow opening they meant stays slow.

_The three come from a TikTok creator's "dynamic 3 of good content"; the tests and limits are this repo's._

## Work so it can be undone

Show changes before committing them. Make each fix separately so any one can be reverted. Don't leave test scaffolding behind. Don't commit or push unasked.
