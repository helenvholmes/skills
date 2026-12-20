---
name: humanize
description: "Strip the machine fingerprint out of a draft before the author sees it (em dashes, stock AI words and phrases, invisible characters) and score what's left on five local checks, then learn from the author's own edits to keep their voice file current. Use before showing any caption, script, bio, comment, reply or DM that Claude drafted, and whenever someone says humanize, de-slop this, does this sound like AI, this sounds like ChatGPT, remove the em dashes, or pastes what they actually posted after Claude drafted it."
---

# Humanize

_Adapted from `ig-human` in Jake Schincariol's [instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill) and the learn-from-edits mode in Serge Bulaev's [instagram-skills](https://github.com/sergebulaev/instagram-skills) (both MIT). See [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md)._

Makes a draft sound like the person who has to post it, not like a model. Two
scripts do the mechanical part; the judgement part is yours.

```bash
python3 scripts/humanize.py draft.txt -o clean.txt --report   # clean it, show every change
python3 scripts/detect.py clean.txt                            # score it, five checks
python3 scripts/detect.py draft.txt clean.txt                  # show the before and after
```

Both read `scripts/slop.json`: about 150 stock words and phrases with plain
replacements, invisible character classes, typographic swaps and structural
tells. It's meant to be edited. When the author uses a word the lexicon strips
("hack" for someone who hacks devices, "in essence"), take it out of the file.

## First, read the voice file

Find and read the author's voice file as
[references/voice.md](references/voice.md) says. It overrides the lexicon:
a word in "Words I actually use" stays, even if `slop.json` lists it. If there's
no voice file, offer to write one from their own videos or captions.

## What gets fixed automatically

1. **Invisible characters.** Zero-width spaces and joiners, word joiners, soft
   hyphens, byte-order marks, tag characters, non-breaking and narrow spaces.
2. **Typography.** Em dash to comma, en dash to hyphen, curly quotes to
   straight, ellipsis to three dots. Social copy is typed on a phone; a
   typographically perfect caption reads as generated. (Website copy is
   different: there, the `typographic-marks` skill wants the curly marks.)
3. **The lexicon.** delve, leverage, seamless, crucial, testament to, plus the
   social block: "stop scrolling," "in today's video," "follow for more," "tag
   someone who needs this," "the algorithm loves." Each swapped for a plain word
   or deleted.

## What gets flagged, not fixed

Changing the shape of a sentence needs judgement, so these come back for you to
rewrite by hand:

- "It's not just X, it's Y" and "not only X but also Y"
- Rule-of-three triads
- One-word reveal questions: "The result?"
- The video preamble: "in this video I'm going to show you"
- Emoji bullet lists, three shouted words in a row, hashtag walls
- Reflex bait: "follow for more," "double tap if"

Rewrite each one toward how the voice file says the author talks. Don't insert
a punchline or a hook line they didn't write.

## The five checks

`detect.py` scores five signals from 0 to 100, higher is more human:

| check | what it measures | machine looks like |
| --- | --- | --- |
| BURSTINESS | sentence-length variation | every sentence the same length |
| SPECIFICITY | numbers, names, concrete markers per 100 words | abstract nouns, no figures |
| SLOP DENSITY | lexicon hits per 100 words | stock vocabulary |
| FINGERPRINT | invisible characters, em dashes, curly quotes | typographically perfect |
| VOICE | contractions, person, structural tells | no contractions, staged reveals |

PASS needs 70 overall with no check under 55. These are local heuristics; they
don't call GPTZero or any detector and can't promise a detector's verdict.
Never tell the author their text is "undetectable."

## Order of operations

1. Read the voice file.
2. `humanize.py draft.txt -o clean.txt --report`.
3. Rewrite the flagged lines yourself.
4. `detect.py draft.txt clean.txt`. If it isn't PASS, fix the weakest check and
   go again. Two rounds is normal. Five means the draft was written by formula:
   start a new draft from the author's own words instead.
5. Show the cleaned text, then the score. Never the score alone.

## After they post: learn from their edits

When the author pastes what they actually posted, or a project keeps Claude's
"unused drafts" beside the posted captions, compare the two and propose voice
rules, as "Learning from the author's edits" in
[references/voice.md](references/voice.md) says. Nothing is added to the voice
file until they say yes.

## Related skills

`captions`, `social-profile`, `replies` and `comments` run their drafts through
this skill before showing them.
