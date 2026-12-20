---
name: replies
description: "Sort the comments under the author's own Instagram, TikTok, Threads or YouTube posts and draft replies to the ones worth answering, in order of value: leads, substance, questions worth a whole video, then support, skipping trolls. Use when someone pastes or screenshots their comments, says reply to these, handle my comments, someone said X on my video, or is dealing with a critic, a troll, a lead or a question in their comments."
---

# Replies

_Adapted from `ig-reply` in Jake Schincariol's [instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill) (MIT). See [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md)._

The comments under the author's own post are where its reach is decided. Every
reply is another interaction, replies in the first hour do most of the work,
and on Instagram and TikTok a reply can be a whole new video. But comments
aren't equal, so this sorts before it writes.

## Input

The comments, pasted or as screenshots, ideally with handles and like counts.
Never read the thread by logging in or scraping it. Read the voice file first,
as [../humanize/references/voice.md](../humanize/references/voice.md) says:
replies are the most conversational thing the author writes, and the voice has
to match.

## Sort first

Put every comment in one bucket and say the counts:

| bucket | what it is | what it gets |
| --- | --- | --- |
| **KEYWORD** | the word the post asked people to comment, if it asked | the promised thing, sent by hand or by the platform's own tools |
| **LEAD** | someone describing the problem the author solves | a real answer in public, then a door |
| **SUBSTANCE** | adds a fact, disagrees, extends the idea | the longest reply on the thread |
| **QUESTION** | a question lots of people have | a video reply, not just a text one |
| **SUPPORT** | an emoji, "love this," a tag | a like, and three to eight words at most |
| **NOISE** | spam, a pitch, bad faith, bait | nothing, or one line and out |

Write in that order and stop when the value stops.

## The move most people miss

When a question is one thirty other people also have, **reply with a video**.
Instagram and TikTok both attach the comment to the new video as a sticker, the
person who asked gets notified, and the question becomes a post whose hook is
already written. Flag each QUESTION that qualifies (likes on the comment are
the tell) and hand it to `short-form` or the project's video ideas list.

## How to reply

- **Answer the actual question,** in the reply. Don't send people to DMs for an
  answer they could have had in public.
- **Match their length.** A four-word comment doesn't get a four-line reply.
- **Sound like the author,** with their words from the voice file: their warmth,
  their jokes, their honesty about what went wrong.
- **To a critic:** concede the true part first, in their words, then hold the
  line. Never get defensive, never reply twice on the same thread.
- **To a troll:** nothing. A reply is reach, and reach is what they came for.
  Hide or filter abusive comments; the controls exist and using them isn't
  losing.
- **To a lead:** answer fully in public. The door is one sentence at the end,
  an offer of help, not a pitch.
- **Never invent** an experience, a number or a result the author didn't give.

## Keyword comments

If the post asked people to comment a word, each of those is a person who
raised their hand. Reply to each, then send what was promised. Automated
keyword replies through the platform's own tools or an approved partner are
fine. Never message people who didn't comment.

## Output

One block, grouped by bucket, each reply copy-ready and already run through
`humanize`:

```
REPLIES  ·  31 comments  ·  1 LEAD, 2 SUBSTANCE, 1 QUESTION, 25 SUPPORT, 2 NOISE

LEAD
@handle: "I have to log into six banks every morning for my mom"
> Honestly the bookmarks folder is the place to start. Right-click, open all.
> Happy to help if her logins are weirder than that.

QUESTION -> VIDEO
@handle: "can it do this on an iPhone?"
  18 likes. That's a video reply, not a text one.

NOISE (2): skipped.
```

Nothing is posted until the author says yes. They paste the replies.
