#!/usr/bin/env python3
"""Render the video with the chosen cuts taken out, in one encode.

    apply-cuts.py <edit-dir> [--with 3,7] [--skip 2,5] [--all] [-o out.mp4]

Reads <edit-dir>/cuts.json from find-cuts.py. By default it applies every cut
marked "cut" and none marked "check". --with adds check cuts by number, --skip
leaves out cuts by number, --all applies every cut.

Each kept piece gets an 8 ms audio fade at both ends so the joins don't click.
Writes <name>-trimmed.mp4 next to the original (never over it), plus
<edit-dir>/words-trimmed.json: the transcript retimed to the new video, for
make-captions.py, so the edit doesn't need transcribing again.
"""
import argparse
import json
import os
import subprocess


def ids(s):
    return {int(x) for x in s.split(",") if x.strip()} if s else set()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("dir")
    ap.add_argument("--with", dest="add", default="")
    ap.add_argument("--skip", default="")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("-o", "--out")
    ap.add_argument("--crf", default="18")
    ap.add_argument("--preset", default="veryfast")
    a = ap.parse_args()

    cj = json.load(open(os.path.join(a.dir, "cuts.json")))
    src, dur = cj["source"], cj["duration"]
    add, skip = ids(a.add), ids(a.skip)
    chosen = [c for c in cj["cuts"]
              if c["id"] not in skip and (a.all or c["confidence"] == "cut" or c["id"] in add)]
    chosen.sort(key=lambda c: c["start"])

    keeps, t = [], 0.0
    for c in chosen:
        if c["start"] > t + 0.01:
            keeps.append((t, c["start"]))
        t = max(t, c["end"])
    if dur > t + 0.01:
        keeps.append((t, dur))

    stem, _ = os.path.splitext(os.path.basename(src))
    out = a.out or os.path.join(os.path.dirname(src), f"{stem}-trimmed.mp4")
    if os.path.abspath(out) == os.path.abspath(src):
        raise SystemExit("Refusing to overwrite the original.")

    has_audio = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries",
                                "stream=index", "-of", "csv=p=0", src],
                               capture_output=True, text=True).stdout.strip() != ""
    k = len(keeps)
    f = [f"[0:v]split={k}" + "".join(f"[v{i}]" for i in range(k))]
    if has_audio:
        f.append(f"[0:a]asplit={k}" + "".join(f"[a{i}]" for i in range(k)))
    cat = ""
    for i, (s, e) in enumerate(keeps):
        f.append(f"[v{i}]trim=start={s:.3f}:end={e:.3f},setpts=PTS-STARTPTS[V{i}]")
        if has_audio:
            fo = max(e - s - 0.008, 0)
            f.append(f"[a{i}]atrim=start={s:.3f}:end={e:.3f},asetpts=PTS-STARTPTS,"
                     f"afade=t=in:d=0.008,afade=t=out:st={fo:.3f}:d=0.008[A{i}]")
        cat += f"[V{i}][A{i}]" if has_audio else f"[V{i}]"
    f.append(f"{cat}concat=n={k}:v=1:a={1 if has_audio else 0}" + ("[v][a]" if has_audio else "[v]"))
    graph = os.path.join(a.dir, "cuts.filtergraph")
    open(graph, "w").write(";\n".join(f))

    cmd = ["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex_script", graph,
           "-map", "[v]"] + (["-map", "[a]", "-c:a", "aac", "-b:a", "192k"] if has_audio else []) + \
          ["-c:v", "libx264", "-preset", a.preset, "-crf", a.crf, "-pix_fmt", "yuv420p",
           "-movflags", "+faststart", out]
    subprocess.run(cmd, check=True)

    # Retime the transcript to the new video; drop words that were cut.
    wj = json.load(open(os.path.join(a.dir, "words.json")))
    offsets, acc = [], 0.0
    for s, e in keeps:
        offsets.append((s, e, acc))
        acc += e - s
    new = []
    for w in wj["words"]:
        mid = (w["start"] + w["end"]) / 2
        for s, e, o in offsets:
            if s <= mid < e:
                new.append({**w, "start": round(max(w["start"], s) - s + o, 3),
                            "end": round(min(w["end"], e) - s + o, 3)})
                break
    json.dump({"source": os.path.abspath(out), "duration": acc, "words": new},
              open(os.path.join(a.dir, "words-trimmed.json"), "w"), indent=1)

    applied = ", ".join(str(c["id"]) for c in chosen) or "none"
    print(f"\nApplied cuts: {applied}\n{dur:.1f}s -> {acc:.1f}s ({dur - acc:.1f}s shorter)\n{out}")


if __name__ == "__main__":
    main()
