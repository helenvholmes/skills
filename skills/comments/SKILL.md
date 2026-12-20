---
name: comments
description: "Write comments on other people's Instagram, TikTok or Threads posts that read as a person with something to say, not a bot or a pitch: two options of different types, one recommended. Use when someone pastes or screenshots a post and asks for a comment, says comment on this, engage with this, what do I say here, or wants a batch for their daily round of commenting on accounts their audience follows."
---

# Comments

_Adapted from `ig-comment` in Jake Schincariol's [instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill) (MIT). See [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md)._

A comment near the top of a video with forty thousand views is seen by more
people than most accounts' own posts, and it's the one place a stranger can tap
straight through to the author's profile. A generic comment is worse than none:
it marks the account as a bot to the one person whose opinion mattered, the
creator.

## Input

The post's text or a screenshot, with the account name. If there's a link you
can't open, ask them to paste it. Never browse a feed to collect posts and
never post anything. Read the voice file first, as
[../humanize/references/voice.md](../humanize/references/voice.md) says.

## The nine types

Pick by what the post is. Never default to the first.

| # | type | when | shape |
| --- | --- | --- | --- |
| 1 | **Add a fact** | the post makes a claim the author can back with their own number | "Same for me: it took a day, not a month." |
| 2 | **The missing case** | the post is right but incomplete | "This holds until {condition}." |
| 3 | **Respectful disagree** | the author genuinely thinks it's wrong | agree with the true part first, then the fork |
| 4 | **Build on one line** | one line in it is the good one | quote it, build on it |
| 5 | **The real question** | the post skipped the hard part | one specific question |
| 6 | **The receipt** | the author has done the thing described | what happened, two sentences |
| 7 | **The correction** | there's a factual error | be right, brief, kind and sure |
| 8 | **The reframe** | right facts, wrong frame | "Another way to read this:" |
| 9 | **The one-liner** | the post needs nothing, but presence helps | under ten words, funny or true |

## Rules

- **One to three sentences.** Comments sit in a narrow column under a video. A
  paragraph gets folded away.
- **Never open with** "Great post," "Love this," "So true," "Needed this
  today," or the creator's name and an exclamation mark.
- **No emoji-only comments,** and no emoji as the first character.
- **Don't restate the post.** Everyone reading just watched it.
- **One idea.** Two points reads as taking over the thread.
- **Say the specific thing.** If it could sit under any post on the topic, it's
  noise.
- **Never pitch.** Not the course, not the link, not "check out my page."
- **Never invent** a receipt, a number or an experience. Type 1 and 6 need the
  author's real ones, from the voice file's proof or from them.
- **Early beats perfect.** A comment in a post's first hour travels with it.

## Output

Two options of different types, labelled, plus one line on which to post and
why. Run both through `humanize` first: comments are short, so one stock phrase
is loud.

```
COMMENT OPTIONS  (on @acct's video about the mental load of holidays)

[6 · Receipt]
I put every family birthday into one calendar feed last year and haven't
missed one since. The setup took an afternoon.

[5 · Real question]
What's the one task you'd hand off first if you could?

Post the first. It's specific and it's yours.
```

## Batch mode

For a daily round, take five to ten posts in one message and return one comment
each in a single block. Note who's been commented on this week, wherever the
project keeps its marketing notes: commenting on the same three accounts every
day looks like exactly what it is.

Never automate comments or post on the author's behalf; automated engagement
breaks every platform's terms and gets accounts restricted. This skill writes;
the author posts.
