#!/usr/bin/env bash
# Pull everything a short-form review needs out of one video file, with ffmpeg only.
#
#   inspect-video.sh <video> [out-dir]
#
# Writes to out-dir (default: a new temp folder, printed at the end):
#   summary.txt         duration, size, aspect, fps, audio, loudness, cuts, silences
#   hook/hook-*.jpg     frames at 0, 0.5, 1, 1.5, 2, 2.5 and 3 seconds
#   hook-sheet.jpg      those seven frames side by side
#   body/body-*.jpg     one frame every 2 seconds after that (at most 40)
#   cuts.txt            timestamps where the shot changes
#   silences.txt        gaps of 0.6s or more with no sound above -35 dB
#   audio.wav           16 kHz mono audio, ready for a transcriber
set -euo pipefail

in="${1:?usage: inspect-video.sh <video> [out-dir]}"
out="${2:-$(mktemp -d -t video-review-XXXX)}"
mkdir -p "$out/hook" "$out/body"
command -v ffmpeg >/dev/null && command -v ffprobe >/dev/null || { echo "Needs ffmpeg and ffprobe." >&2; exit 1; }

probe() { ffprobe -v error "$@" "$in"; }
dur=$(probe -show_entries format=duration -of csv=p=0)
IFS=, read -r w h fps < <(probe -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0)
rot=$(probe -select_streams v:0 -show_entries stream_side_data=rotation -of csv=p=0 | head -1 || true)
if [[ "${rot#-}" == 90 || "${rot#-}" == 270 ]]; then t=$w; w=$h; h=$t; fi
has_audio=$(probe -select_streams a -show_entries stream=index -of csv=p=0 | head -1)

# Opening frames: the hook window.
i=0
for s in 0 0.5 1 1.5 2 2.5 3; do
  ffmpeg -v error -y -ss "$s" -i "$in" -frames:v 1 -vf "scale=-2:720" -q:v 3 "$out/hook/hook-$i-${s}s.jpg" || true
  i=$((i + 1))
done
ffmpeg -v error -y -pattern_type glob -i "$out/hook/hook-*.jpg" -vf "scale=-2:480,tile=7x1:padding=8:color=white" -frames:v 1 "$out/hook-sheet.jpg" || true

# Body frames every 2 seconds.
ffmpeg -v error -y -ss 4 -i "$in" -vf "fps=1/2,scale=-2:540" -frames:v 40 -q:v 4 "$out/body/body-%02d.jpg" || true

# Shot changes.
ffmpeg -v info -i "$in" -an -vf "select='gt(scene,0.3)',showinfo" -f null - 2>&1 \
  | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 | awk '{printf "%.2f\n", $1}' > "$out/cuts.txt" || true
cuts=$(wc -l < "$out/cuts.txt" | tr -d ' ')

loud="no audio track"; sil=0
if [[ -n "$has_audio" ]]; then
  ffmpeg -v error -y -i "$in" -vn -ac 1 -ar 16000 "$out/audio.wav"
  loud=$(ffmpeg -nostats -i "$in" -vn -af ebur128=peak=true -f null - 2>&1 \
    | awk '/Integrated loudness:/{f=1} f&&/I:/{i=$2} f&&/Peak:/{p=$2} END{printf "%s LUFS integrated, %s dBFS true peak", i, p}')
  ffmpeg -nostats -i "$in" -vn -af silencedetect=noise=-35dB:d=0.6 -f null - 2>&1 \
    | awk '/silence_start/{s=$NF} /silence_end/{printf "%.2f-%.2f (%.1fs)\n", s, $5, $8}' > "$out/silences.txt" || true
  sil=$(wc -l < "$out/silences.txt" | tr -d ' ')
fi

ratio=$(awk -v w="$w" -v h="$h" 'BEGIN{r=w/h; if (r>0.55 && r<0.58) print "9:16"; else if (r>1.7 && r<1.8) print "16:9"; else if (r>0.99 && r<1.01) print "1:1"; else if (r>0.79 && r<0.81) print "4:5"; else printf "%.3f (w/h)", r}')
avg_shot=$(awk -v d="$dur" -v c="$cuts" 'BEGIN{printf "%.1f", d/(c+1)}')

cat > "$out/summary.txt" <<EOF
file:        $in
duration:    $(printf '%.1f' "$dur")s
frame:       ${w}x${h} ($ratio), $(awk -F/ '{printf "%.0f", ($2?$1/$2:$1)}' <<<"$fps") fps
audio:       $([[ -n "$has_audio" ]] && echo yes || echo no)
loudness:    $loud
shot cuts:   $cuts (average shot $avg_shot s)
silences:    $sil gap(s) of 0.6s+ — see silences.txt
first cut:   $(head -1 "$out/cuts.txt" 2>/dev/null || echo none)s
EOF
cat "$out/summary.txt"
echo "out:         $out"
