# The voice file

Every skill that writes words the author has to say or post (scripts,
captions, bios, comments, replies, DMs) reads the author's voice file first. A
line in the wrong voice is unusable: they'd have to say it out loud.

## Where it lives

Look in this order and use the first one found:

1. `marketing/voice.md` in the current project
2. `voice.md` or `docs/voice.md` in the current project
3. `~/.claude/social/voice.md`

The project copy wins, because one person can run more than one account. Keep
the file in a private place: it describes a real person. Never copy it into a
public repo.

## If there isn't one

Don't hand the author a blank form. Write it from their own words, then show it
for corrections:

1. Ask for three of their own videos, transcripts or captions. A transcript is
   best, because it's how they actually talk. If the videos are local files and
   `video-edit` is installed, its `scripts/transcribe.py` gives a transcript.
2. Read anything the project already says about them: a business plan's
   positioning, captions they posted, notes on how they talk.
3. Fill in the template below. Quote them; don't paraphrase them into
   marketing copy. Leave a section empty rather than guess.
4. Show it, ask what's wrong, and save it to the first location above.

## Template

```markdown
# {Name}'s voice

The rule above all the others: start from what {Name} said or wrote. Trim,
tighten, fix a fact. Don't reorder their story or swap in stock hook lines.

## Who I am
- Name, handle, what I do in one sentence
- Who I'm talking to (specific, in their words)
- What I sell, if anything

## What I sound like
- On camera I am:
- How I open (quote two real openings):
- My introduction line, if I use one:
- Habits (lists, jokes, asides), with a quoted example each:
- Words I actually use:
- Words I'd never say:
- Swearing, emoji, face on camera, pace (words a minute):

## How my written captions look
## My positions (three to five things I believe that some of my audience doesn't)
## Off limits (people, topics, claims)
## Proof I can use (real outcomes and numbers; skills never invent one)
## The ask (call to action, where the link goes)
## Learned from my edits
- (none yet)
```

## Learning from the author's edits

Adapted from the learn-from-edits mode in Serge Bulaev's instagram-skills
(MIT). After the author posts something a skill drafted, compare the draft with
what they actually posted. Their changes are the best evidence of their voice
there is.

1. **Get both texts.** The draft (from this conversation, or a doc that keeps
   "unused drafts") and the posted version, pasted by the author or read from
   where they keep posted captions. Never fetch it by logging into a platform.
2. **No change:** say so and stop.
3. **List what changed as observations first:** "cut the last sentence," "kept
   the first line, dropped the explanation," "replaced 'utilize' with 'use'."
   Only then offer a reason, labelled as a guess.
4. **Propose rules only for what looks like a habit,** not a one-off. One edit
   is evidence, not a law. Skip anything the voice file already says.
5. **Ask before writing.** Show them as numbered proposals:

   ```
   From your edits to the Light Phone caption:
   1. Keep captions to two sentences. (observed: cut 3 of 5)
   2. Don't explain the setup in the caption; the video does. (observed: cut the III vs II line)
   Add them to voice.md? (yes / yes 1 / no)
   ```

6. **Only on a yes** that names them, add the rules under "Learned from my
   edits" with the date. "Sure, but..." is not a yes: ask again.
