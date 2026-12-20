---
name: social-profile
description: "Score an Instagram or TikTok profile and rewrite the parts that lose followers: the searchable name field, the bio (150 characters on Instagram, 80 on TikTok), the link (including TikTok's locked link under 1,000 followers), highlights, the three pinned posts, the first grid row, the photo and the handle. Use when someone is setting up a new account, says optimize my profile, fix my bio, score my Instagram or TikTok, what should I pin, what should my highlights be, or why don't people follow me, or pastes or screenshots their profile."
---

# Social profile

_Adapted from `ig-profile` in Jake Schincariol's [instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill) and `ig-profile-optimizer` and `tt-profile-optimizer` in Serge Bulaev's [instagram-skills](https://github.com/sergebulaev/instagram-skills) and [tiktok-skills](https://github.com/sergebulaev/tiktok-skills) (all MIT). See [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md)._

Almost everybody optimizes the wrong thing here. A profile isn't a storefront
people browse. It's a decision screen, reached from one video, with about three
seconds to answer one question: is there more of that here, and is it for me?

## Before you start

1. **Read the voice file,** as [../humanize/references/voice.md](../humanize/references/voice.md)
   says. The bio has to sound like the person, and the voice file says who
   they're talking to, what they sell and where the link goes.
2. **Get the profile.** Ask for a screenshot of the top of the profile plus the
   first two grid rows, or the pasted name, handle, bio, link, highlight names
   and what's pinned. For a brand-new account, ask for the handle and goal and
   score what exists. Never log in on their behalf or ask for a password. If the
   project has notes on the account (a plan, decisions about the bio or the
   link), read those too: a decision already made there wins over a rule here.
3. **Ask the goal** if it isn't clear: grow a following, get signups, sell a
   product. The bio line, the link and the pins change with it.

## Score it

- **Instagram:** the twelve items in [references/instagram-rubric.json](references/instagram-rubric.json),
  100 points. Show the table and the total.
- **TikTok:** the seven parts in [references/tiktok.md](references/tiktok.md),
  pass, needs work or fail, plus the link rules under 1,000 followers.
- **Both:** score each, then check they match: the same photo, handle and first
  bio line, so people can tell it's one person.

Be honest. Most first passes land in the 30s and 40s on Instagram, and a new
account will fail on posts that don't exist yet. That's expected; say what
fills it.

```
INSTAGRAM  38/100

  name field       2/12   name only, no words anyone searches
  bio first line   3/12   three nouns and a coffee emoji
  pinned three     0/10   nothing pinned yet
  ...
```

## Then rewrite, in this order

Fix in order of points lost. The author changes each field by hand, so don't
dump everything at once.

1. **The name field (30 characters).** The bold line under the photo, which
   both apps' search matches. `{Name} | {what they do, in searched words}`.
   Give three options, using the plain words people search ("AI for beginners,"
   "mental load"), not clever ones.
2. **Bio line one.** Who it's for and what changes for them, in the author's
   words. Not a job title, not a pipe-separated list of identities. On TikTok
   the whole bio is 80 characters, so this line is nearly all of it.
3. **The rest of the bio.** One piece of proof or one plain offer, then where
   the link goes.
4. **The pinned three.** Three slots, three jobs: the best proof, the clearest
   picture of what a follower gets every week, the best introduction to the
   person. If the videos don't exist yet, say which ones to make first.
5. **The link.** One destination matching what the bio promised, tagged so
   visits can be counted if the project tags links. TikTok under 1,000
   followers: see [references/tiktok.md](references/tiktok.md).
6. **Highlights (Instagram).** Four to six, named for the questions a new
   visitor asks: Start here, what they make, the offer, About. None is fine on
   day one.
7. **The first grid row and covers.** Choose each Reel's cover; a few words of
   text on a cover makes the grid readable at a glance.
8. **Photo and handle.** A face that fills the circle; the same handle
   everywhere.

## Output

The score, then each rewrite as a copy-ready block in fix-first order, with its
character count against the limit (name 30, Instagram bio 150, TikTok bio 80).
Run every rewrite through `humanize` before showing it. Re-score at the end and
show the change honestly: if the rewrite reaches 72 and not 98, say 72, and say
what the rest needs, which is usually posts, pins and a habit, not words.

Nothing is changed on the platform by this skill. The author edits each field.

## Related skills

- `social-kit` makes the profile photo and highlight covers at the right sizes.
- `captions` writes the captions for the pinned posts.
- `humanize` cleans every rewrite and holds the voice file's rules.
