"""Render the recorded subject lessons with original slides and synthesized narration.

Requires Python Playwright with Chromium, ffmpeg on PATH (or imageio-ffmpeg),
and network access to Google Translate text-to-speech at generation time.
"""

from html import escape
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from urllib.parse import urlencode
from urllib.request import urlopen

from playwright.sync_api import sync_playwright


OUTPUT = Path(__file__).resolve().parents[1] / "assets" / "lessons"
LESSONS = {
    "photosynthesis": ("Science", "Photosynthesis", "en", "#14645b", [
        ("How do plants make food?", "Light gives plants energy.",
         "Plants use energy from light to make their own food. This is called photosynthesis."),
        ("What goes in?", "Light + water + carbon dioxide",
         "Leaves capture light and take in carbon dioxide. The roots absorb water from the soil."),
        ("What comes out?", "Sugars for the plant + oxygen",
         "The plant makes sugars it can use for growth. It also releases oxygen into the air."),
    ]),
    "tamil-vowels": ("தமிழ்", "உயிரெழுத்துகள்", "ta", "#9a3b52", [
        ("தமிழ் உயிரெழுத்துகள்", "அ  ஆ  இ  ஈ  உ  ஊ",
         "தமிழில் பன்னிரண்டு உயிரெழுத்துகள் உள்ளன. அ, ஆ, இ, ஈ, உ, ஊ."),
        ("மீதமுள்ள ஆறு எழுத்துகள்", "எ  ஏ  ஐ  ஒ  ஓ  ஔ",
         "இப்போது அடுத்த ஆறு எழுத்துகளைச் சொல்வோம். எ, ஏ, ஐ, ஒ, ஓ, ஔ."),
        ("குறில், நெடில்", "அ · அம்மா     ஆ · ஆடு",
         "அ என்பது குறில். ஆ என்பது நெடில். அம்மா, ஆடு. இரண்டு சொற்களையும் சொல்லிப் பாருங்கள்."),
    ]),
    "action-verbs": ("English", "Action Verbs", "en", "#3559a4", [
        ("What is an action verb?", "read · jump · write",
         "An action verb tells what someone or something does. Read, jump, and write are examples."),
        ("Find the action", "Maya reads a story.",
         "In the sentence Maya reads a story, reads is the verb. It tells us what Maya does."),
        ("Try it yourself", "The dog runs across the garden.",
         "What does the dog do? It runs. Runs is the action verb in this sentence."),
    ]),
    "algorithms": ("Computer Science", "What Is an Algorithm?", "en", "#584192", [
        ("An ordered set of steps", "Start → Follow the steps → Finish",
         "An algorithm is a set of steps you can follow to solve a problem or complete a task."),
        ("An everyday example", "Put bread in → Toast → Take it out",
         "Making toast has steps. Put the bread in the toaster, toast it, then take it out."),
        ("Why order matters", "Do each step in the right order.",
         "You cannot take the toast out before it goes in. A computer also needs steps in order."),
    ]),
    "map-directions": ("Social Studies", "Reading Map Directions", "en", "#885622", [
        ("Find the compass rose", "N · E · S · W",
         "A compass rose on a map shows the four main directions. Look for the arrow marked N."),
        ("Match the pairs", "North ↔ South     East ↔ West",
         "North and south are opposite directions. East and west are also opposite."),
        ("Use the map to answer", "Park → east → School",
         "If the school is east of the park, where is the park from the school? It is west."),
    ]),
}

CSS = """
body { margin: 0; width: 960px; height: 540px; padding: 38px 52px; box-sizing: border-box;
  background: #f7f5fa; color: #231a38; font: 22px system-ui, 'Nirmala UI', 'Noto Sans Tamil', sans-serif; }
header { display: flex; justify-content: space-between; color: white; gap: 12px;
  padding: 14px 21px; background: var(--accent); border-radius: 14px; font-weight: 700; }
main { padding: 35px 13px 0; }
h1 { font-size: 49px; line-height: 1.15; margin: 0 0 24px; letter-spacing: -.8px; }
strong { display: block; padding: 22px 25px; border-left: 8px solid var(--accent);
  border-radius: 14px; background: white; color: var(--accent); font-size: 37px; }
p { margin-top: 26px; font-size: 27px; line-height: 1.35; }
:lang(ta) h1 { font-size: 43px; letter-spacing: 0; }
:lang(ta) strong { font-size: 34px; }
:lang(ta) p { font-size: 24px; }
"""


def render_lesson(page, ffmpeg, directory, slug, subject, title, language, color, scenes):
    clips = []
    for index, (heading, example, narration) in enumerate(scenes):
        audio = directory / f"{index}.mp3"
        params = urlencode({"ie": "UTF-8", "client": "tw-ob", "tl": language, "q": narration})
        with urlopen(f"https://translate.google.com/translate_tts?{params}", timeout=20) as response:
            audio.write_bytes(response.read())

        slide = directory / f"{index}.png"
        page.set_content(
            f'<!doctype html><html lang="{language}" style="--accent:{color}">'
            f'<meta charset="utf-8"><style>{CSS}</style>'
            f'<header><span>{escape(subject)}</span><span>{escape(title)}</span></header>'
            f'<main><h1>{escape(heading)}</h1><strong>{escape(example)}</strong>'
            f'<p>{escape(narration)}</p></main></html>'
        )
        page.screenshot(path=slide)
        if index == 0:
            page.screenshot(path=OUTPUT / f"{slug}-poster.jpg", type="jpeg", quality=85)

        clip = directory / f"{index}.mp4"
        subprocess.run([
            ffmpeg, "-y", "-v", "error", "-loop", "1", "-framerate", "24", "-i", str(slide),
            "-i", str(audio), "-af", "adelay=200,apad=pad_dur=0.6",
            "-c:v", "libx264", "-profile:v", "baseline", "-pix_fmt", "yuv420p", "-crf", "25",
            "-c:a", "aac", "-ar", "44100", "-b:a", "96k", "-shortest", str(clip),
        ], check=True)
        clips.append(clip)

    manifest = directory / "clips.txt"
    manifest.write_text("".join(f"file '{clip.name}'\n" for clip in clips), encoding="utf-8")
    subprocess.run([
        ffmpeg, "-y", "-v", "error", "-f", "concat", "-i", str(manifest),
        "-c", "copy", "-movflags", "+faststart", str(OUTPUT / f"{slug}-lesson.mp4"),
    ], check=True)
    print(f"Rendered {slug}", flush=True)


if __name__ == "__main__":
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        from imageio_ffmpeg import get_ffmpeg_exe

        ffmpeg = get_ffmpeg_exe()

    with sync_playwright() as playwright, TemporaryDirectory() as temp:
        browser = playwright.chromium.launch()
        page = browser.new_page(viewport={"width": 960, "height": 540})
        for slug, lesson in LESSONS.items():
            render_lesson(page, ffmpeg, Path(temp), slug, *lesson)
        browser.close()
