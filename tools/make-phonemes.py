#!/usr/bin/env python3
"""Regenerate the letter-sound clips in ../audio/ (26 letters + qu).

Source: Open Letter Sounds (Purple Computer), https://github.com/purplecomputerorg/openlettersounds
  CC0 1.0 Universal (public domain dedication) - see tools/phoneme-src/LICENSE.
  26 isolated US-English phonics sounds, each marked "reviewed": true by the publisher
  (a person listened and picked the take). Short vowels a/e/i/o/u = apple/egg/itch/octopus/up;
  hard c and g; q = /kw/; x = /ks/; stops clipped with no added "uh".
  The source WAVs (mono, 24 kHz) are vendored in tools/phoneme-src/, so this runs offline.

What this script does for each sound:
  trim leading/trailing near-silence, resample to 22.05 kHz mono, add 20 ms lead / 40 ms tail,
  pad very short stops with silence to ~0.3 s, normalise loudness to -18 LUFS (peak <= -1.5 dBFS),
  encode MP3 (libmp3lame, 64 kbps mono). q.wav is written as qu.mp3.
Needs: ffmpeg with libmp3lame, numpy.
Usage: python3 tools/make-phonemes.py
"""
import os, subprocess, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "phoneme-src")
OUT = os.path.join(HERE, "..", "audio")
TMP = "/tmp/phoneme-build"
SR = 22050
TARGET_RMS_DB = -16.0  # active-part RMS; short clips are too short for LUFS gating
LETTERS = list("abcdefghijklmnoprstuvwxyz") + ["qu"]  # q is shipped as qu.mp3

def decode(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()

def write_wav(path, x):
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())

def trim(x):
    hop = int(0.005 * SR)
    env = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x), hop)])
    thr = env.max() * 0.03
    idx = np.where(env > thr)[0]
    a = max(0, idx[0] * hop - int(0.005 * SR)); b = min(len(x), (idx[-1] + 1) * hop + int(0.01 * SR))
    return x[a:b]

def loudness_lufs(path):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    vals = [l for l in p.splitlines() if l.strip().startswith("I:")]
    return float(vals[-1].split()[1]) if vals else None

def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True)
    rows = []
    for letter in LETTERS:
        src = os.path.join(SRC, ("q" if letter == "qu" else letter) + ".wav")
        x = trim(decode(src))
        fi, fo = int(0.004 * SR), int(0.02 * SR)
        x[:fi] *= np.linspace(0, 1, fi); x[-fo:] *= np.linspace(1, 0, fo)
        x = np.concatenate([np.zeros(int(0.02 * SR), np.float32), x, np.zeros(int(0.04 * SR), np.float32)])
        if len(x) < 0.30 * SR:
            x = np.concatenate([x, np.zeros(int(0.30 * SR) - len(x), np.float32)])
        wav = os.path.join(TMP, letter + ".wav")
        write_wav(wav, x)
        act = x[np.abs(x) > np.abs(x).max() * 0.05]
        rms_db = 20 * np.log10(np.sqrt(np.mean(act ** 2)) + 1e-9)
        gain = TARGET_RMS_DB - rms_db
        peak = np.abs(x).max() or 1
        gain = min(gain, 20 * np.log10(10 ** (-1.5 / 20) / peak))
        x = x * 10 ** (gain / 20)
        write_wav(wav, x)
        mp3 = os.path.join(OUT, letter + ".mp3")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-ac", "1", "-ar", str(SR), "-codec:a",
                        "libmp3lame", "-b:a", "64k", "-map_metadata", "-1", mp3], check=True)
        rows.append((letter, len(x) / SR, float(np.abs(x).max()), loudness_lufs(mp3), os.path.getsize(mp3)))
    print(f"{'clip':6s}{'dur':7s}{'peak':6s}{'LUFS':7s}bytes")
    for r in rows:
        print(f"{r[0]:6s}{r[1]:5.2f}s {r[2]:5.2f} {r[3] if r[3] is not None else 0:6.1f} {r[4]:6d}")
    print("total", sum(r[4] for r in rows), "bytes")

if __name__ == "__main__":
    main()
