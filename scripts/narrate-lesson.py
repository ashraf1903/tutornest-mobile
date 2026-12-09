"""Adds an original narration track to the whiteboard lesson using ffmpeg's flite voice.

Usage: python scripts/narrate-lesson.py   (after generate-lesson.py; needs ffmpeg built with libflite)
"""
import subprocess, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VIDEO = ROOT / "assets" / "lessons" / "fractions-lesson.mp4"
LINES = [
    (0.2, "Today we will add fractions. What is one half, plus one quarter?"),
    (4.4, "Here is one half. The circle has two equal parts, and one part is shaded."),
    (9.3, "Now one quarter. Four equal parts, one shaded."),
    (13.1, "Put them together, and we get three quarters."),
    (16.1, "Tip. One half equals two quarters, so the answer is three quarters."),
]

with tempfile.TemporaryDirectory() as tmp:
    inputs, filters = [], []
    for i, (start, text) in enumerate(LINES):
        wav = Path(tmp) / f"l{i}.wav"
        safe = text.replace("'", "").replace(":", " ")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"flite=text='{safe}':voice=slt", "-ar", "44100", "-ac", "1", str(wav)], check=True)
        inputs += ["-i", str(wav)]
        ms = int(start * 1000)
        filters.append(f"[{i + 1}:a]adelay={ms}|{ms},volume=1.6[a{i}]")
    mix = "".join(f"[a{i}]" for i in range(len(LINES))) + f"amix=inputs={len(LINES)}:normalize=0,apad,atrim=0:22[aout]"
    out = Path(tmp) / "narrated.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(VIDEO), *inputs, "-filter_complex", ";".join(filters) + ";" + mix,
                    "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", "-shortest", str(out)], check=True)
    VIDEO.write_bytes(out.read_bytes())
print("Narration added to", VIDEO)
