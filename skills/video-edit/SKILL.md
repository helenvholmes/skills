---
name: video-edit
description: "Edit a short-form video (TikTok, Instagram Reels, YouTube Shorts) from the file, without Descript or another editor: transcribe it with word timestamps, find and cut ums, uhs and filler likes (keeping the likes that mean something), tighten long pauses, burn in captions with the spoken word highlighted, reframe to 9:16, even out the sound, add music under the voice, and export for each platform. Shows the cut list before cutting, never reorders or rewrites what was said, and saves a new file beside the original. Use whenever someone asks to remove filler words, ums and likes, cut dead air or pauses, trim or tighten a video, add or burn in captions or subtitles, make a video vertical, fix the audio levels, or edit a reel, TikTok or short, or asks whether Claude can do what Descript does."
---

# Video edit

Make the edits a short video needs, from the file, and hand back a new file that sounds like its maker, only tighter. The tools are ffmpeg and a local transcriber (faster-whisper); nothing is uploaded anywhere.

To decide *what* a video needs, use `video-review` first: it scores the video and lists the changes. This skill makes them. For the words around the video (caption, on-screen text, hashtags), see `captions`.

## How to work

Read `../audit/references/principles.md` first if it's there, especially "A video keeps its maker's voice".

- **Trims in place, in their order.** Cut fillers, dead air and false starts where they sit. Reordering, a recut or a new opening is offered in one line and made only if they ask.
- **Show the cuts before cutting.** List what will go, numbered, with the words around each, and apply what they approve. If they've said "just cut them," apply the sure cuts and list the ones you left for them to check.
- **"Like" is a word too.** Only the filler "like" goes. "I'd like to", "looks like", "feels like", "something like" and the quoted "she was like" stay. When it isn't clear, it goes on the check list, not the cut list.
- **Never touch the original.** Every output is a new file next to it, with a suffix (`-trimmed`, `-captioned`, `-final`).
- **Encode once.** Check edits on a few stills, then render. Chain the finishing filters into one command.
- **Say what you can't check.** You can't listen to the result. Say so, and say where to listen hardest (the joins after the biggest cuts).

## 1. Get the video and the brief

Ask for the file if you don't have it. Then, only what's missing (one question card if you have one):

- **What to do:** fillers only, fillers and long pauses, captions, vertical crop, sound, music, platform export. If they just say "edit it," do fillers and captions and offer the rest.
- **Where it's going:** TikTok, Reels, Shorts, or several.
- **Cut list first, or cut the sure ones straight away.**

If the project has a written plan or `AGENTS.md` with notes on its videos (caption style, where finished files go), read it instead of asking.

Check the tools: `ffmpeg -version`, and `python3 -c "import faster_whisper"`. If faster-whisper is missing, ask before installing it (`pip install faster-whisper`). Its first run downloads a model from Hugging Face; if the network refuses that host, say so and ask them to allow it, or to run the step on a machine that can reach it.

## 2. Transcribe

```
scripts/transcribe.py <video> [edit-dir] [--model small.en]
```

Writes `words.json` (every word with its timing), `transcript.txt` and `audio.wav` to `<name>-edit/` beside the video. `small.en` runs at about a third of the video's length on two CPU cores; use `base.en` for a quick pass, `medium.en` if names or jargon come out wrong. Whisper normally tidies away ums; the script's prompt makes it keep them, and it sends that prompt with every 30-second window (as hotwords), because faster-whisper otherwise forgets it after the first one and the later ums vanish from the transcript. If it warns that hotwords aren't supported, upgrade faster-whisper before cutting.

Skim `transcript.txt`. If it reads wrong (wrong words, a missing sentence), fix that first: try a bigger model before cutting anything on its timings.

## 3. Find the cuts

```
scripts/find-cuts.py <edit-dir> [--tighten [MAX KEEP]] [--phrases] [--no-like]
```

Writes `cuts.json` and prints a numbered list. Each cut is either **cut** (um, uh, er, hmm, and a "like" with two or more filler cues: a comma around it, a pause before or after, an um beside it, the start of a sentence) or **check** (a "like" with one cue; an um Whisper heard but didn't time, sitting in a pause over 2s, since cutting it closes the whole pause; "you know" and "I mean" with `--phrases`).

- `--tighten` shortens every pause over 0.7s to 0.3s. Off by default, because a pause before a punchline is on purpose. Offer it, with the number of seconds it would save.
- A cut takes the filler and the gap around it and leaves a short breath (0.12s, or 0.35s after the end of a sentence), so the words either side don't run together.

Show them the list: the sure cuts as a count with the seconds saved, the check ones in full with their context, and any line you aren't sure Whisper heard right. Ask which check cuts to make.

## 4. Apply

```
scripts/apply-cuts.py <edit-dir> [--with 3,7] [--skip 2] [--all]
```

Renders `<name>-trimmed.mp4` in one encode, with an 8 ms fade at each join so nothing clicks, and writes `words-trimmed.json`, the transcript retimed to the new video, so captions don't need a second transcription.

Then check: durations of video and audio still match (`ffprobe -show_entries stream=codec_type,duration`), and a still either side of the two or three biggest cuts looks right. A jump cut in a talking head is normal for short-form; mention it only if the frame jumps oddly (a hand mid-gesture, a head whip).

## 5. Captions

```
scripts/make-captions.py <edit-dir>/words-trimmed.json <name>-trimmed.mp4 [--highlight] [--words 3] [--upper] [--font Inter] [--srt]
ffmpeg -i <name>-trimmed.mp4 -vf "ass=<edit-dir>/captions.ass" -c:v libx264 -crf 18 -preset veryfast -c:a copy <name>-captioned.mp4
```

Two or three words at a time, bold white with a black outline, sitting at 70% of the frame height, above TikTok's and Reels' caption and buttons. `--highlight` colours the word being spoken (default a warm yellow, `--color RRGGBB` to change it). Leftover ums are left out of the text. Check two or three stills, and run `../social-kit/scripts/safe-zones.mjs` on one if it's there. If their brand has a font or colour, use it; ask once if you don't know.

Fix names the transcript got wrong in `words-trimmed.json` before making captions, not in the `.ass`.

## 6. Finish

Frame, sound, music, speed, a headline over the hook, a cover frame and per-platform notes are in `references/ffmpeg-recipes.md`. Do only what they asked for or agreed to, in one encode. Save as `<name>-final.mp4`.

**The hook's speed** is one of the three things every video is weighed on ("A video is weighed on proof, what's only theirs, and a fast hook" in the principles). Check it on every edit, from `words-trimmed.json`: when the first word starts, when the hook line ends, and any gap inside it. If the line ends after second three, or there's a run-up before the first word, offer the fix in one line with the seconds it saves: trim the run-up, close the gaps, then speed up the opening only (1.1× to 1.25×, "Speeding up the hook" in the recipes). A slow opening they meant stays.

## 7. Hand it back

Send the file (or say where it was saved) with one line: what was cut (count and seconds), what was added, and the joins to listen to. Offer `video-review` on the result if they haven't run it, and to draft the caption with `captions`.

If they want changes, edit `cuts.json` choices or caption flags and re-render from the original, not from a previous output, so quality doesn't drop with each round.

## Don't

- Cut a "like" or a pause you weren't sure of without asking.
- Reorder, rewrite or re-voice what they said, or add a moment that isn't in the footage.
- Overwrite the original or re-encode an output again and again.
- Upload the video to an outside service.
- Bake in a trending sound for TikTok; it belongs in the app.
