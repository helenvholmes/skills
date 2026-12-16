#!/usr/bin/env python3
"""Make burned-in captions for a short-form video from a word-timed transcript.

    make-captions.py <words.json> <video> [out.ass] [--words 3] [--highlight]
                     [--font Inter] [--upper] [--y 0.70] [--srt]

Use <edit-dir>/words-trimmed.json after apply-cuts.py, or words.json for an
uncut video. Writes an .ass file sized to the video: short chunks (up to
--words words, breaking at punctuation and pauses), bold white text with a black
outline, centred, with the bottom of the text at --y of the frame height (0.70
keeps it above TikTok's and Reels' caption and buttons). --highlight colours the
word being spoken. Leftover ums and uhs are left out of the captions. --srt also
writes an .srt to upload as a separate caption track.

Burn in with:
    ffmpeg -i in.mp4 -vf "ass=captions.ass" -c:v libx264 -crf 18 -preset veryfast -c:a copy out.mp4
"""
import argparse
import json
import os
import re
import subprocess

DROP = {"um", "uh", "er", "erm", "hmm", "mm", "mhm", "ah", "uhm", "umm", "uhh", "hm"}


def t_ass(t):
    h, r = divmod(max(t, 0), 3600)
    m, s = divmod(r, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"


def t_srt(t):
    ms = int(round(max(t, 0) * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def esc(s):
    return s.replace("\\", "\\\\").replace("{", "(").replace("}", ")")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("words")
    ap.add_argument("video")
    ap.add_argument("out", nargs="?")
    ap.add_argument("--words", dest="per", type=int, default=3, help="most words per caption (default 3)")
    ap.add_argument("--max-chars", type=int, default=20)
    ap.add_argument("--font", default="Inter")
    ap.add_argument("--size", type=float, default=0.068, help="font size as a share of frame width")
    ap.add_argument("--y", type=float, default=0.70, help="bottom of the text, as a share of height")
    ap.add_argument("--highlight", action="store_true")
    ap.add_argument("--color", default="FFD24A", help="highlight colour, RRGGBB")
    ap.add_argument("--upper", action="store_true")
    ap.add_argument("--srt", action="store_true")
    a = ap.parse_args()

    w, h = map(int, subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
         "-of", "csv=p=0:s=x", a.video], capture_output=True, text=True).stdout.strip().split("x")[:2])
    rot = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream_side_data=rotation", "-of", "csv=p=0", a.video],
                         capture_output=True, text=True).stdout.strip().split("\n")[0]
    if rot.lstrip("-") in ("90", "270"):
        w, h = h, w

    words = [x for x in json.load(open(a.words))["words"]
             if re.sub(r"[^a-z]", "", x["word"].lower()) not in DROP and x["word"].strip()]
    # A cut "Uh," that started a sentence leaves the next word lower-case.
    for i, x in enumerate(words):
        if i == 0 or words[i - 1]["word"].rstrip()[-1:] in ".?!":
            x["word"] = x["word"][:1].upper() + x["word"][1:]

    chunks, cur = [], []
    for i, x in enumerate(words):
        cur.append(x)
        text = " ".join(y["word"] for y in cur)
        nxt = words[i + 1] if i + 1 < len(words) else None
        brk = (len(cur) >= a.per or len(text) >= a.max_chars or x["word"][-1:] in ".?!,;:"
               or nxt is None or nxt["start"] - x["end"] > 0.4
               or (nxt and len(text) + 1 + len(nxt["word"]) > a.max_chars + 4))
        if brk:
            chunks.append(cur)
            cur = []

    def clean(s):
        s = s.strip()
        s = re.sub(r"[,;:]$", "", s)
        s = re.sub(r"\.$", "", s) if not s.endswith("...") else s
        return s.upper() if a.upper else s

    fs = round(w * a.size)
    outline = max(2, round(fs * 0.09))
    margin_v = round(h * (1 - a.y))
    hl = a.color
    hl_bgr = f"&H00{hl[4:6]}{hl[2:4]}{hl[0:2]}&"
    lines = [
        "[Script Info]", "ScriptType: v4.00+", f"PlayResX: {w}", f"PlayResY: {h}",
        "WrapStyle: 2", "ScaledBorderAndShadow: yes", "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, "
        "Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, "
        "Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        f"Style: Cap,{a.font},{fs},&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,"
        f"{outline},0,2,{round(w * 0.08)},{round(w * 0.08)},{margin_v},1",
        "", "[Events]",
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ]
    srt = []
    for n, ch in enumerate(chunks):
        start = ch[0]["start"]
        nxt_start = chunks[n + 1][0]["start"] if n + 1 < len(chunks) else ch[-1]["end"] + 0.4
        end = min(max(ch[-1]["end"] + 0.15, start + 0.5), nxt_start)
        srt.append((start, end, clean(" ".join(x["word"] for x in ch))))
        if not a.highlight:
            lines.append(f"Dialogue: 0,{t_ass(start)},{t_ass(end)},Cap,,0,0,0,,{esc(srt[-1][2])}")
            continue
        for k, x in enumerate(ch):
            s = start if k == 0 else x["start"]
            e = ch[k + 1]["start"] if k + 1 < len(ch) else end
            parts = []
            for m, y in enumerate(ch):
                word = clean(y["word"]) if m == len(ch) - 1 else (y["word"].upper() if a.upper else y["word"])
                parts.append(f"{{\\c{hl_bgr}}}{esc(word)}{{\\c&H00FFFFFF&}}" if m == k else esc(word))
            lines.append(f"Dialogue: 0,{t_ass(s)},{t_ass(e)},Cap,,0,0,0,,{' '.join(parts)}")

    out = a.out or os.path.join(os.path.dirname(os.path.abspath(a.words)), "captions.ass")
    open(out, "w").write("\n".join(lines) + "\n")
    if a.srt:
        with open(os.path.splitext(out)[0] + ".srt", "w") as f:
            for i, (s, e, t) in enumerate(srt, 1):
                f.write(f"{i}\n{t_srt(s)} --> {t_srt(e)}\n{t}\n\n")
    print(f"{len(chunks)} captions, {w}x{h}, {fs}px {a.font} -> {out}")


if __name__ == "__main__":
    main()
