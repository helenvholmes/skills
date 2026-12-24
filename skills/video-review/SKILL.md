---
name: video-review
description: "Review a finished short-form video (TikTok, Instagram Reels, YouTube Shorts) before it's posted, from the file itself: the hook in the first three seconds on all three layers (what's seen, what's said, what's written), how fast the hook lands, whether there's real proof and something only its maker could post, whether the video pays off what the hook promises, pacing and dead air, whether it works on mute, text inside the safe zone, sound, length and frame for the platform, and the caption and call to action. Scores each with timestamps, gives a verdict (post, post after small edits, re-edit, reshoot), and puts fixes that don't need a re-record first. Use whenever someone asks to check, review, critique or get feedback on a video, reel, TikTok or short before posting, asks \"is this good?\" or \"will this do well?\" about one, or wants to know whether they have to re-record."
---

# Video review

Watch the video the way a stranger scrolling past would, then tell its maker, briefly, what will hold them and what to change before posting. The goal is a video that earns its first three seconds and pays them off, fixed with as little reshooting as possible.

_The eight-dimension scorecard and verdict rules are adapted from Archive.com's [video-content-reviewer](https://github.com/archive-dot-com/creator-marketing-skills) (MIT), rewritten for reviewing your own video rather than a creator's brand deliverable; the hook, structure, delivery and CTA breakdown from bradautomates' [video-content-analyzer](https://github.com/bradautomates/head-of-content) (MIT), done locally with ffmpeg rather than an outside API. The `proof` and `unique` scores and the hook-speed measure are this repo's own. See [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md)._

## How to work

Read `../audit/references/principles.md` first if it's there. The rules that matter most here: a video keeps its maker's voice, decisions they made on purpose are theirs, and every note rests on something you saw or measured.

- **Their cut is the draft.** Review the video they made, in the order they made it. Notes are trims in place and small additions; a reorder or recut is offered in one line and made only if they ask.
- **Fix in the edit before the camera.** Most problems in a finished video can be fixed without reshooting: trim dead air and false starts, add or change on-screen text, captions, a cover, the caption. Say which notes need a reshoot and keep those to a minimum. Ask before recommending a reshoot.
- **Timestamps or it didn't happen.** "The energy dips" is a guess. "0:07–0:11 is a silent pause while you reach for the Kindle" is a note.
- **Their voice stays theirs.** Point at the line and say what it needs. When an opening or on-screen text needs new words, draw them from things they already say, in their phrasing, and offer them as a draft.
- **Don't predict performance.** No "this will go viral" or view counts. Say what tends to hold people and why. Outcomes depend on things the file can't show.
- **Say what's working.** Name the moments to keep, specifically, as well as the ones to change.
- **Keep it short.** A verdict, the scorecard, the top three changes. The full breakdown is there if they want it.

## 1. Get the video and the brief

Ask for the file. A big file can be the first 15–20 seconds, or a low-resolution copy (`ffmpeg -i in.mov -vf scale=-2:720 -c:v libx264 -crf 28 -c:a aac small.mp4`): most of the risk is in the opening. A link or a transcript works too, but say what you can't judge from it, and mark those dimensions N/A instead of guessing.

Then, only what's missing (as one question card if you have one):

- **Where it's going:** TikTok, Reels, Shorts, or several.
- **What it's for:** the account's theme in a line, and what this video should make someone do (follow, save, comment, go to a link).
- **The caption, on-screen text and sound** they plan to use, if they aren't in the file yet.

If the account has a written plan (a content plan, pillars, a brand note in the repo or `.claude/`), read it instead of asking.

## 2. Look at it

Run the inspector, which uses only ffmpeg:

```
scripts/inspect-video.sh <video> [out-dir]
```

It writes a summary (duration, frame size and aspect, loudness, shot cuts, silences), seven frames across the first three seconds and a sheet of them side by side, a frame every two seconds after that, and a 16 kHz `audio.wav`. Look at the hook sheet and every body frame yourself.

- **Transcript.** If a transcriber is installed (`whisper`, `whisper-cli`, or Python's `faster_whisper`), run it on `audio.wav` with timestamps. If none is, ask whether to install one (`pip install faster-whisper`); otherwise ask for their script or the platform's auto-captions, and say what that limits. Whisper drops filler words by default, so prompt it to keep them (an initial prompt such as "Um, uh, like, so I was, um, thinking.") and ask for word timestamps: a clean-looking transcript hides the "um"s a viewer still hears.
- **Hook speed.** From the word timestamps, note when the first word starts, when the hook line ends, any gap inside it, and the words per second across the hook against the rest of the video. An opening slower than their own talking pace is the finding, not a number from someone else's video.
- **Safe zone.** Run `../social-kit/scripts/safe-zones.mjs <frame> <out.html> --preset story` on the hook frames and any frame with text, and look at the page: anything under the red is covered by the platform's name, caption and buttons.
- **Muted.** Judge the hook frames as if the sound were off. Most people first see the video without it.

## 3. Score it

Score every dimension 1–5 (1 fails it, 3 meets the minimum, 5 nothing worth changing), each with a one-line reason and timestamps. N/A with a reason when you can't judge it.

1. **Hook, 0–3s** (`hook`). All three layers in the first one to two seconds: the first frame reads at a glance on mute, the spoken line works without the picture, and the on-screen text (3–7 words) sharpens the line rather than repeating it. Leads with the payoff, a stake, or a person worth listening to; names something specific; resolves by second three. Speed counts here: a run-up before the first word, a gap inside the line, or a hook slower than the rest of the video costs a point, and the note gives the seconds. A story opening in their own voice can score well when it gives a stranger a reason to stay; judge the pull, not the match to an archetype. Run the line through `../hooks/assets/hook-checklist.md` and name the anti-pattern from `../hooks/references/hook-anti-patterns.md` if one fits. Note the technique (contrarian, withheld reveal, cost confession, before/after…) as `../hooks/references/hook-archetypes.md` names it.
2. **Promise and payoff** (`payoff`). Does the body deliver exactly what the hook promised, and when? A payoff that arrives late or never is the fastest way to lose people.
3. **Pacing and retention** (`pacing`). Where attention will drop and why, against the three failure modes in `../short-form/references/retention.md`. Use the silences and cuts: dead air over about a second, a long shot with nothing changing, a slow middle, a re-hook missing past the halfway mark.
4. **Works on mute** (`mute`). Captions on and accurate, key points in on-screen text, the story followable with no sound.
5. **On-screen text and framing** (`frame`). Text inside the safe zone, big enough to read on a phone, on screen long enough to read twice; the subject well lit and in frame; 9:16 for vertical platforms.
6. **Sound** (`sound`). Voice clear and even; music under it, not over it (aim near -14 LUFS integrated, true peak under -1 dBFS); no sudden jumps or room noise. For TikTok, whether a trending sound is planned, from `../tiktok/references/sounds.md`.
7. **Platform fit** (`platform`). Length against what the platform rewards for this format (`../short-form/references/platforms.md` and the platform's own skill: `tiktok`, `instagram-reels`, `youtube-shorts`), named as a trade-off rather than scored as a fault: length is their call. No other platform's watermark on a re-upload.
8. **Caption and call to action** (`cta`). The caption carries search keywords and earns saves and shares, the call to action is one clear thing that fits what the video is for, and nothing reads as engagement bait (`../captions/assets/bait-check.md`). N/A if they haven't written it yet; offer to.
9. **Social proof** (`proof`). Is there a real reason to believe this beyond the maker saying so (the result on screen, a count or cost, a real comment, someone else's words, time spent), and how early does it show? A demonstration counts, so a new account can score a 5. Past second three, or said but never shown, is a 3 at most. Proof that looks invented is a 1; ask about it.
10. **Unique** (`unique`). Could another creator in the niche have posted this? Run the swap test on the hook and the main point, and quote the line that's most theirs and the line anyone could have said. You're judging from this video, not from everything on the platform; if they want it checked against what's out there, offer to search.

The hook's speed, `proof` and `unique` are the three every video is weighed on ("A video is weighed on proof, what's only theirs, and a fast hook" in `../audit/references/principles.md`).

Also say, in one line, whether the video fits the account's theme as they described it, and if it doesn't, the one line of text or caption that would tie it back.

## 4. Verdict

| Verdict | When |
|---|---|
| **Post** | Average 4.0 or more, nothing under 3. |
| **Post after small edits** | Average 3.5 or more, nothing under 2, and every fix can be made in the edit or the caption. |
| **Re-edit** | Average 2.5–3.4, or `hook` or `payoff` under 3, and the fix is trims in their order (cuttable dead air, a cleaner take, a slow stretch to tighten). |
| **Reshoot** | The fix needs footage that doesn't exist: no usable hook anywhere in the video, a payoff that was never filmed, sound that can't be rescued. Say exactly what to film, and keep it as short as possible (often just a new first three seconds). |

A low `proof` is usually a small edit: put the number, the result or the comment on screen in the first three seconds, if they have one. A low `unique` is never a reason to reshoot by itself. Look for a detail that's only theirs in the footage and bring it up in the on-screen text or caption; if there isn't one, leave `unique` out of the verdict, say so plainly, and carry it into the next idea.

The verdict has to match the scores. Re-check it before you write it down.

## 5. Report

In chat, in this order:

1. **Verdict** and one sentence on how the video will read to a stranger.
2. **Scorecard:** each dimension, its score and its one-line reason.
3. **Proof, unique, fast hook:** one line on each, strong, thin or missing, and which is weakest.
4. **Top three changes,** most impactful first, each with the timestamp, the change, and whether it's an edit, a caption change or a reshoot.
5. **What's working:** two or three specific moments to keep.
6. **Lines that could open,** if the hook scored under 4: up to three things they already say in the video, quoted with timestamps, with on-screen text in their voice for each. Present them as options for their opening, not a new cut.

Offer the full dimension-by-dimension breakdown, a reorder if you think one would help (one line, made only if they ask), and to draft the caption, on-screen text and cover title, rather than writing them unasked.

## 6. Apply what they pick

If they want edits made and the file is here: trim, reorder, add text or burn in captions with ffmpeg, one change at a time, and show a frame or a short clip of each before moving on. To speed up the hook, see "Speeding up the hook" in `../video-edit/references/ffmpeg-recipes.md`. Save edited copies next to the original with a suffix; never overwrite the original. Then run the inspector on the new file and re-score only what changed.

**Trimming a talking head** means filler words too, unless they say otherwise: every "um" and "uh", and each "like" that's filler rather than meaning ("it's like a great place", not "looks like you"). Their own repeats and phrasing stay.

- **Cut the whole gap, not the filler's timestamps.** Whisper's word timings for quiet fillers often start late, so cutting from the filler's start to its end clips the word before it or leaves half the "um". Cut from about 0.1s after the previous real word ends to about 0.08s before the next one starts, with a short audio fade at each join.
- **Short fillers mid-sentence** ("just like see") have no reliable timestamps. Read the loudness envelope of `audio.wav` in 20 ms steps around the word and cut at the dips on either side.
- **Check the result twice:** transcribe the new file both plainly and with the filler prompt. Neither should find an "um" or a filler "like", and every join should read as the original words. If a word came out wrong ("I want" heard as "we want"), the cut clipped it: move the cut, or leave that filler in and say so.
- **Leave their level alone.** Don't normalize or boost the audio unless they ask: some creators record quietly on purpose.

## Don't

- Promise reach, views or virality.
- Suggest proof they don't have: no made-up numbers, comments, testimonials or "everyone's asking."
- Rewrite what they say on camera, reorder their video unasked, or invent a moment that isn't in the footage.
- Recommend a reshoot when an edit would do.
- Score what you couldn't see or hear.
