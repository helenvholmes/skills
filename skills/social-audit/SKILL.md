---
name: social-audit
description: "Post-mortem on what an account has already posted on Instagram, TikTok or YouTube Shorts: rank posts by how far each beat the account's own median and by shares per reach rather than raw views, separate hook problems from profile problems, and say what to make more of and what to stop, with how confident the data allows. Use when someone pastes or screenshots their analytics or Insights, or asks what's working, why did this flop, read my analytics, audit my content, or what should I do more of."
---

# Social audit

_Adapted from `ig-audit` in Jake Schincariol's [instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill) (MIT). See [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md)._

The only honest source of what works for an account is that account. Every
rule in every guide, including the ones in these skills, is a starting guess.
The author's own last thirty posts are the evidence.

## Input

Ask for whatever they have, as screenshots or pasted numbers, per post:

- views, reach, likes, comments, shares (sends), saves, follows, average watch
  time, and the share of views from non-followers
- the retention graph for the best and worst recent videos: this one screenshot
  is worth more than the rest put together
- or just each post with its view count, which is enough for a first pass

Also read what the project already records: a list of finalized or posted
videos, a marketing log, the hook each video used. Never log in to the platform
to collect numbers.

## What to measure

Raw views is the least useful number, because it mostly reflects how many
people already follow. Compute these and show the working:

| metric | how | what it says |
| --- | --- | --- |
| **Outlier multiple** | views ÷ the account's own median views | a real hit, or a normal day |
| **Non-follower share** | % of views or reach from non-followers | whether it travelled at all |
| **Hold at 3 seconds** | still watching at 3s ÷ started | whether the hook worked |
| **Average watch time** | from the analytics, against the video's length | whether the middle worked |
| **Shares per reach** | shares ÷ reach | the strongest signal a post can earn |
| **Follows per reach** | follows ÷ reach | whether the profile turned attention into follows |

Rank by outlier multiple and shares per reach, not views. A video with 4,000
views and 90 shares beat one with 60,000 views and 11.

## Find the pattern

Put the top five and bottom five side by side and look for what separates
them, in this order:

1. **Hold at 3 seconds.** If top and bottom differ here, it's the opening and
   nothing else matters yet.
2. **Topic and format:** a build, a life-admin video, a talking head, a screen
   recording, a series entry.
3. **Length:** under 30s, 30 to 60s, 60 to 90s, over 90s.
4. **Whether the author replied to comments in the first hour.**
5. **Day and time,** last, and only if nothing else shows. It's almost never
   the cause and it's where people want it to be.

State each finding as a claim with its evidence and how confident it is. With
thirty posts a pattern can show. With six it can't, and saying so beats
inventing one.

## Hook problem or profile problem

**A video with views and no follows is a profile problem, not a failed video.**
One with no views is an opening problem. Separate the two before recommending
anything: if non-follower share is high and follows per reach is low, stop
changing openings and run `social-profile`.

When the finding is about the opening, point to the specific seconds in the
author's own cut. Don't rewrite their hook to a template; suggest trims and
fixes inside their structure, and ask before proposing a restructure.

## Output

```
AUDIT  ·  TikTok  ·  24 posts  ·  Dec 13 - Feb 2  ·  median views 1,900

TOP 5 BY OUTLIER MULTIPLE
  9.4x  Kindle ads           17,800 views  71% non-follower  hold@3s 68%  140 shares
  ...

BOTTOM 5
  0.3x  Synth firmware          560 views  12% non-follower  hold@3s 29%    1 share
  ...

WHAT THE DATA SAYS
1. Openings that show the finished thing first hold 68% at 3s; the rest 34%. n=24.
2. Life-admin videos bring follows; builds bring views and few follows.
3. Day of week shows nothing. Stop worrying about it.

MORE OF: the finished thing in the first second, then the story.
LESS OF: gear builds without a hand-off line to the viewer's own life.
```

Then hand the conclusions to whatever plans the next batch of videos, so it's
built on the account's own evidence instead of defaults.
