#!/usr/bin/env python3
"""Transcribe a video or audio file with word-level timestamps, keeping filler words.

    transcribe.py <video-or-audio> [out-dir] [--model small.en]

Writes to out-dir (default: next to the input, <name>-edit/):
  words.json      every word with start, end and probability, in order
  transcript.txt  the text with a [m:ss] stamp at the start of each segment
  audio.wav       16 kHz mono audio the model listened to

Whisper tidies speech by default and drops "um", "uh" and filler "like". The
prompt below is written the way people talk, which nudges it to keep them. It
goes in as hotwords as well as the initial prompt: faster-whisper drops the
initial prompt after the first 30-second window when it isn't conditioning on
the previous text, so on its own it only kept the ums in the first half-minute. Needs ffmpeg and Python's faster-whisper (pip install faster-whisper);
the first run downloads the model from Hugging Face.
"""
import argparse
import json
import os
import subprocess
import sys

PROMPT = ("Um, so, uh, I was like, you know, trying to, um, figure it out. "
          "And it's, like, uh, hmm, okay.")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input")
    ap.add_argument("out", nargs="?")
    ap.add_argument("--model", default="small.en",
                    help="tiny.en, base.en, small.en (default), medium.en")
    ap.add_argument("--language", default="en")
    a = ap.parse_args()

    stem = os.path.splitext(os.path.basename(a.input))[0]
    out = a.out or os.path.join(os.path.dirname(os.path.abspath(a.input)), f"{stem}-edit")
    os.makedirs(out, exist_ok=True)
    wav = os.path.join(out, "audio.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.input, "-vn", "-ac", "1",
                    "-ar", "16000", wav], check=True)

    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit("Needs faster-whisper: pip install faster-whisper")

    # Read the wav ourselves so a mismatched PyAV version can't break decoding.
    import wave
    import numpy as np
    with wave.open(wav) as wf:
        audio = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768

    model = WhisperModel(a.model, device="auto", compute_type="int8")
    opts = dict(language=None if a.model.endswith(".en") else a.language,
                word_timestamps=True, initial_prompt=PROMPT,
                condition_on_previous_text=False, vad_filter=False, beam_size=5)
    try:
        # hotwords is sent with every window, so the prompt holds past 0:30.
        segments, info = model.transcribe(audio, hotwords=PROMPT, **opts)
    except TypeError:
        print("This faster-whisper has no hotwords; ums after 0:30 may be missed. "
              "pip install -U faster-whisper", file=sys.stderr)
        segments, info = model.transcribe(audio, **opts)

    words, lines = [], []
    for seg in segments:
        m, s = divmod(int(seg.start), 60)
        lines.append(f"[{m}:{s:02d}] {seg.text.strip()}")
        for w in seg.words or []:
            words.append({"word": w.word.strip(), "start": round(w.start, 3),
                          "end": round(w.end, 3), "p": round(w.probability, 3)})
        print(lines[-1], flush=True)

    with open(os.path.join(out, "words.json"), "w") as f:
        json.dump({"source": os.path.abspath(a.input), "duration": info.duration,
                   "model": a.model, "words": words}, f, indent=1)
    with open(os.path.join(out, "transcript.txt"), "w") as f:
        f.write("\n".join(lines) + "\n")
    print(f"\n{len(words)} words -> {out}/words.json")


if __name__ == "__main__":
    main()
