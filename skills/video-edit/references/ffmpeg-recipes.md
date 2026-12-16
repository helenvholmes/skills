# Finishing recipes

The steps after the trims, all ffmpeg. Chain the filters each step needs into one command so the video is encoded once, not once per step. Check a filter on a few stills first (`-ss` before `-i`, `-frames:v 1`), then encode.

Defaults for every encode: `-c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart`. Use `-preset slow` only if they ask for best quality.

## Frame: 9:16 at 1080×1920

Already vertical but another size:

```
-vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"
```

Horizontal footage, centre crop (check that the subject is in the middle on stills across the video first; if they move, pick an x offset per stretch or ask):

```
-vf "crop=ih*9/16:ih:(iw-ih*9/16)/2:0,scale=1080:1920"
```

Horizontal footage that has to stay whole (a screen recording, a wide shot): fit it over a blurred, scaled-up copy of itself.

```
-filter_complex "[0:v]split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30:2[bg];[b]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2"
```

## Sound: about -14 LUFS, peaks under -1 dB

Two passes for accuracy. Measure:

```
ffmpeg -i in.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | tail -12
```

Then apply with the measured values:

```
-af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=<input_i>:measured_TP=<input_tp>:measured_LRA=<input_lra>:measured_thresh=<input_thresh>:offset=<target_offset>:linear=true"
```

Gentle cleanup for a room or laptop mic, before loudnorm: `highpass=f=80,afftdn=nf=-25`. Go lighter (`nf=-30`) if the voice starts to sound watery.

## Music under the voice

Duck the music under speech and keep it low:

```
-filter_complex "[1:a]volume=0.25,aloop=-1:2e9[m];[m][0:a]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[duck];[0:a][duck]amix=inputs=2:duration=first:normalize=0[a]" -map 0:v -map "[a]"
```

For TikTok, a trending sound is usually better added in the app, where it's licensed and counted. Say so instead of baking one in.

## Speed

A stretch at 1.25× (video and audio together; keep it at 1.5× or under for speech):

```
-filter_complex "[0:v]setpts=PTS/1.25[v];[0:a]atempo=1.25[a]" -map "[v]" -map "[a]"
```

Speeding up one section only: cut it out with `trim`/`atrim`, speed it, and `concat` it back between the untouched parts.

## On-screen text (a headline over the hook)

For one block of text, write a one-event `.ass` (same style block as `make-captions.py`, `Alignment 8` for top centre, `MarginV` about 0.12 × height) and burn it in with the captions in the same `-vf "ass=headline.ass,ass=captions.ass"`. Keep it 3 to 7 words, inside the safe zone, on screen at least 2 seconds.

## Cover frame

Pull a few candidates and let them pick:

```
for t in 0.5 2 5; do ffmpeg -v error -ss $t -i in.mp4 -frames:v 1 -q:v 2 cover-$t.jpg; done
```

## Per platform

| | Size | Length to name | Notes |
|---|---|---|---|
| TikTok | 1080×1920 | longer than 60s is fine if it earns it | Keep text above the bottom 20% and clear of the right-hand buttons |
| Instagram Reels | 1080×1920 | up to 3 min | The grid crops to 3:4 at the centre: the hook frame should read there too |
| YouTube Shorts | 1080×1920 | up to 3 min | |

One file works for all three. Never upload one platform's download (with its watermark) to another.
