#!/usr/bin/env python3
"""Find the filler words (and, optionally, long pauses) to trim, from words.json.

    find-cuts.py <edit-dir> [--no-like] [--phrases] [--tighten [MAX KEEP]]

Reads <edit-dir>/words.json from transcribe.py and writes <edit-dir>/cuts.json,
then prints a numbered list to review before anything is cut.

Each cut is marked:
  cut    a sure filler: um, uh, er, erm, hmm, mm, ah (any length: ummm, uhhh),
         and a "like" with two or more filler cues around it
  check  probably a filler, but read it first: a "like" with one cue, an um
         Whisper didn't time that sits in a pause over 2s, or "you know" /
         "I mean" (only with --phrases)

"like" stays when it carries meaning: "I'd like", "looks like", "feels like",
"something like", "like this", and the quoted "she was like" (cutting that one
changes the sentence). Filler cues: a comma around it in the transcript, a
pause before or after it, an um or uh next to it, or the start of a sentence.

--tighten shortens every pause longer than MAX seconds (default 0.7) to KEEP
seconds (default 0.3). It's off by default: pauses are often on purpose.
"""
import argparse
import json
import os
import re

# um, umm, uhm, uh, uhhh, er, erm, hm, hmmm, mm, mhm, ah, ahh: however many letters.
SURE_RE = re.compile(r"(u+h*m+|u+h+|e+r+m*|h+m+|m+h?m+|a+h+)")


def is_sure(t):
    return bool(SURE_RE.fullmatch(t))
KEEP_BEFORE = {
    "would", "i'd", "you'd", "we'd", "they'd", "he'd", "she'd", "id",
    "feel", "feels", "felt", "feeling", "look", "looks", "looked", "looking",
    "seem", "seems", "seemed", "sound", "sounds", "sounded", "something",
    "nothing", "anything", "everything", "stuff", "things", "more", "less",
    "not", "don't", "didn't", "doesn't", "really", "kind", "sort", "exactly",
    "just", "much", "very", "what's", "whats", "what",
    # quotative "like": cutting it changes the sentence
    "was", "were", "is", "am", "are", "be", "being", "i'm", "im", "he's", "she's",
    "it's", "they're", "we're", "you're",
}
KEEP_AFTER = {"this", "that", "these", "those", "it", "him", "her", "them", "me", "you", "a", "an", "the"}
PHRASES = [("you", "know"), ("i", "mean")]


def norm(w):
    return re.sub(r"[^a-z']", "", w.lower().replace("’", "'"))


def stamp(t):
    m, s = divmod(t, 60)
    return f"{int(m)}:{s:05.2f}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("dir")
    ap.add_argument("--no-like", action="store_true", help="leave every 'like' alone")
    ap.add_argument("--phrases", action="store_true", help="also flag 'you know' and 'I mean' to check")
    ap.add_argument("--tighten", nargs="*", type=float, metavar="SECONDS",
                    help="shorten pauses longer than MAX (0.7) to KEEP (0.3)")
    ap.add_argument("--keep-gap", type=float, default=0.12,
                    help="silence left where a filler was cut (default 0.12s)")
    a = ap.parse_args()

    data = json.load(open(os.path.join(a.dir, "words.json")))
    W = data["words"]
    dur = data.get("duration") or (W[-1]["end"] if W else 0)
    n = len(W)
    toks = [norm(w["word"]) for w in W]

    def gap_before(i):
        return W[i]["start"] - W[i - 1]["end"] if i > 0 else 1.0

    def gap_after(i):
        return W[i + 1]["start"] - W[i]["end"] if i + 1 < n else 1.0

    marks = {}  # index -> (kind, confidence, why)
    for i, t in enumerate(toks):
        if is_sure(t):
            marks[i] = ("filler", "cut", "")
    if not a.no_like:
        for i, t in enumerate(toks):
            if t != "like":
                continue
            prev = toks[i - 1] if i > 0 else ""
            nxt = toks[i + 1] if i + 1 < n else ""
            prev_comma = i > 0 and W[i - 1]["word"].rstrip()[-1:] in ",.?!"
            if (prev in KEEP_BEFORE and not prev_comma) or \
                    (nxt in KEEP_AFTER and not W[i]["word"].endswith(",") and not prev_comma):
                continue
            cues = []
            if W[i]["word"].rstrip().endswith(",") or (i > 0 and W[i - 1]["word"].rstrip().endswith(",")):
                cues.append("comma")
            if gap_before(i) > 0.25:
                cues.append("pause before")
            if gap_after(i) > 0.25:
                cues.append("pause after")
            if is_sure(prev) or is_sure(nxt):
                cues.append("next to um/uh")
            if i == 0 or W[i - 1]["word"].rstrip()[-1:] in ".?!":
                cues.append("starts a sentence")
            if cues:
                marks[i] = ("like", "cut" if len(cues) >= 2 else "check", ", ".join(cues))
    if a.phrases:
        for i in range(n - 1):
            if (toks[i], toks[i + 1]) in PHRASES and i not in marks and i + 1 not in marks:
                marks[i] = ("phrase", "check", "")
                marks[i + 1] = ("phrase", "check", "")

    # Group adjacent marked words into runs, then cut each run plus the gap around it,
    # leaving keep_gap of silence so the words either side don't collide.
    cuts, i = [], 0
    while i < n:
        if i not in marks:
            i += 1
            continue
        j = i
        while j + 1 < n and j + 1 in marks:
            j += 1
        conf = "check" if any(marks[k][1] == "check" for k in range(i, j + 1)) else "cut"
        kinds = sorted({marks[k][0] for k in range(i, j + 1)})
        why = "; ".join(marks[k][2] for k in range(i, j + 1) if marks[k][2])
        prev_end = W[i - 1]["end"] if i > 0 else 0.0
        next_start = W[j + 1]["start"] if j + 1 < n else dur
        span = next_start - prev_end
        # A filler right after a sentence ends keeps a sentence-length pause.
        want = 0.35 if i > 0 and W[i - 1]["word"].rstrip()[-1:] in ".?!" else a.keep_gap
        keep = min(want, max(span - (W[j]["end"] - W[i]["start"]), 0))
        start = prev_end + keep / 2 if i > 0 else max(W[i]["start"] - 0.03, 0)
        end = next_start - keep / 2 if j + 1 < n else min(W[j]["end"] + 0.05, dur)
        # Whisper sometimes hears an um but gives it no length; the cut then takes the
        # whole gap, which is right for a short one but swallows a long pause.
        untimed = all(W[k]["end"] - W[k]["start"] < 0.05 for k in range(i, j + 1))
        if untimed and span > 2.0 and conf == "cut":
            conf = "check"
            why = "; ".join(x for x in (why, f"untimed, cut takes a {span:.1f}s gap") if x)
        lo, hi = max(0, i - 5), min(n, j + 6)
        ctx = " ".join((f"[{W[k]['word']}]" if i <= k <= j else W[k]["word"]) for k in range(lo, hi))
        cuts.append({"start": round(start, 3), "end": round(end, 3), "kind": "+".join(kinds),
                     "confidence": conf, "text": " ".join(W[k]["word"] for k in range(i, j + 1)),
                     "why": why, "context": ctx})
        i = j + 1

    if a.tighten is not None:
        mx = a.tighten[0] if len(a.tighten) > 0 else 0.7
        kp = a.tighten[1] if len(a.tighten) > 1 else 0.3
        for k in range(n - 1):
            g0, g1 = W[k]["end"], W[k + 1]["start"]
            if g1 - g0 > mx and k not in marks and k + 1 not in marks:
                ctx = f"{' '.join(w['word'] for w in W[max(0, k - 4):k + 1])} … {' '.join(w['word'] for w in W[k + 1:k + 5])}"
                cuts.append({"start": round(g0 + kp / 2, 3), "end": round(g1 - kp / 2, 3), "kind": "pause",
                             "confidence": "cut", "text": f"{g1 - g0:.1f}s pause", "why": "", "context": ctx})

    cuts = [c for c in cuts if c["end"] - c["start"] > 0.02]
    cuts.sort(key=lambda c: c["start"])
    for k, c in enumerate(cuts, 1):
        c["id"] = k
    json.dump({"source": data["source"], "duration": dur, "cuts": cuts},
              open(os.path.join(a.dir, "cuts.json"), "w"), indent=1)

    total = sum(c["end"] - c["start"] for c in cuts if c["confidence"] == "cut")
    print(f"{len(cuts)} cuts ({sum(c['confidence'] == 'cut' for c in cuts)} sure, "
          f"{sum(c['confidence'] == 'check' for c in cuts)} to check); sure cuts save {total:.1f}s of {dur:.1f}s\n")
    for c in cuts:
        why = f"  ({c['why']})" if c["why"] else ""
        print(f"{c['id']:>3}. {c['confidence']:<5} {stamp(c['start'])}  {c['text']:<14}{why}\n       {c['context']}")


if __name__ == "__main__":
    main()
