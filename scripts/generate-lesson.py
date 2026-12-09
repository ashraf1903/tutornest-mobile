"""Generate the original whiteboard lesson clip bundled with the demo.

Usage: python scripts/generate-lesson.py   (needs Pillow and ffmpeg on PATH)
Output: assets/lessons/fractions-lesson.mp4 and assets/lessons/fractions-poster.jpg
"""
import math, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "lessons"
OUT.mkdir(parents=True, exist_ok=True)
W, H, FPS, SECONDS = 960, 540, 24, 22
PURPLE, DEEP, INK, LAV = (109, 40, 217), (76, 29, 149), (33, 23, 53), (237, 233, 254)

def font(size, bold=False):
    names = ["Inter-Bold.otf" if bold else "Inter-Regular.otf", "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf", "arialbd.ttf" if bold else "arial.ttf"]
    for n in names:
        for d in ["/usr/share/fonts/opentype/inter/", "/usr/share/fonts/truetype/dejavu/", "C:/Windows/Fonts/", ""]:
            try:
                return ImageFont.truetype(d + n, size)
            except OSError:
                pass
    return ImageFont.load_default()

F_TITLE, F_BIG, F_MED, F_SM = font(44, True), font(64, True), font(30, True), font(22)

def ease(t):
    return max(0.0, min(1.0, t))

def pie(d, cx, cy, r, parts, shaded, progress, color):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=INK, width=5)
    for i in range(shaded):
        p = ease(progress * shaded - i)
        if p <= 0: continue
        start = -90 + i * 360 / parts
        d.pieslice([cx - r + 4, cy - r + 4, cx + r - 4, cy + r - 4], start, start + 360 / parts * p, fill=color)
    for i in range(parts):
        a = math.radians(-90 + i * 360 / parts)
        d.line([cx, cy, cx + r * math.cos(a), cy + r * math.sin(a)], fill=INK, width=4)

def frame(t):
    im = Image.new("RGB", (W, H), (250, 250, 252))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 64], fill=PURPLE)
    d.text((28, 14), "TutorNest  |  Adding Fractions", font=F_MED, fill="white")
    d.rounded_rectangle([W - 210, 16, W - 24, 50], radius=16, fill=LAV)
    d.text((W - 196, 20), "Demo lesson", font=F_SM, fill=DEEP)
    title = "1/2 + 1/4 = ?"
    shown = title[: int(ease(t / 2.5) * len(title))]
    d.text((W / 2, 110), shown, font=F_TITLE, fill=INK, anchor="mm")
    if t > 4.4:
        pie(d, 210, 300, 110, 2, 1, ease((t - 4.4) / 2), (196, 181, 253))
        d.text((210, 440), "1/2", font=F_MED, fill=INK, anchor="mm")
    if t > 9.3:
        d.text((370, 300), "+", font=F_BIG, fill=PURPLE, anchor="mm")
        pie(d, 530, 300, 110, 4, 1, ease((t - 9.3) / 1.5), (167, 139, 250))
        d.text((530, 440), "1/4", font=F_MED, fill=INK, anchor="mm")
    if t > 13.0:
        d.text((690, 300), "=", font=F_BIG, fill=PURPLE, anchor="mm")
    if t > 13.2:
        pie(d, 840, 300, 90, 4, 3, ease((t - 13.2) / 2.5), PURPLE)
        d.text((840, 420), "3/4", font=F_MED, fill=INK, anchor="mm")
    if t > 16.1:
        msg = "Tip: 1/2 is the same as 2/4, so 2/4 + 1/4 = 3/4"
        n = int(ease((t - 16.1) / 3) * len(msg))
        d.rounded_rectangle([90, 470, W - 90, 520], radius=22, fill=LAV)
        d.text((W / 2, 495), msg[:n], font=F_SM, fill=DEEP, anchor="mm")
    # tutor pointer dot
    px = 120 + (t * 37) % (W - 240)
    d.ellipse([px - 7, 150 - 7, px + 7, 150 + 7], fill=(252, 211, 77))
    return im

cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
       "-c:v", "libx264", "-pix_fmt", "yuv420p", "-profile:v", "baseline", "-crf", "28", "-movflags", "+faststart", str(OUT / "fractions-lesson.mp4")]
proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for i in range(FPS * SECONDS):
    proc.stdin.write(frame(i / FPS).tobytes())
proc.stdin.close()
sys.exit(proc.wait() or frame(19.5).save(OUT / "fractions-poster.jpg", quality=85) or 0)
