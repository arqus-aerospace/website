#!/usr/bin/env python3
"""Render the launch film from the shots picked in picker.html.

    python3 tools/archive-film/cut.py --style archival --picks ~/Downloads/picks.json
    python3 tools/archive-film/cut.py --style medieval --picks ~/Downloads/picks.json --publish

Outputs in work/<style>/:
    film.mp4       1080p, captions burned in, end card — the launch film
    hero.mp4/.webm 720p, no captions, no end card — the website hero loop
    poster.jpg     first frame of the hero, for <video poster>
--publish copies hero + poster to public/assets/launch/<style>/.
"""
import argparse
import json
import pathlib
import shutil
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
FONTS = ROOT / "public" / "fonts"

STYLES = {
    # Faded mid-century print: low saturation, warm, soft grain, gentle vignette.
    "archival": {
        "grade": "eq=saturation=0.3:contrast=1.08:brightness=-0.02:gamma=0.95,"
                 "colorbalance=rs=.06:gs=.02:bs=-.06:rh=.04:bh=-.04,"
                 "noise=alls=16:allf=t+u,vignette=PI/4.6",
        "font": FONTS / "bodoni-moda" / "BodoniModa[opsz,wght].ttf",
        "ink": "0xF0EBDE",
        "size": 64,
        "end_bg": "0x0d0d0c",
        "end_word": "0xF0EBDE",
    },
    # Future medieval: hard monochrome, crushed blacks, umber cast, heavy grain.
    "medieval": {
        "grade": "eq=saturation=0:contrast=1.35:brightness=-0.05:gamma=0.85,"
                 "colorchannelmixer=rr=1.0:gg=0.92:bb=0.78,"
                 "noise=alls=26:allf=t+u,vignette=PI/3.6",
        "font": FONTS / "grenze-gotisch" / "GrenzeGotisch.ttf",
        "ink": "0xF0EBDE",
        "size": 84,
        "end_bg": "0x0a0a09",
        "end_word": "0xDB2425",
    },
}
W, H, FPS, FADE = 1920, 1080, 24, 0.6


def black_bars(url, start):
    """crop=w:h:x:y that removes letter/pillarbox bars, or None."""
    r = subprocess.run(
        ["ffmpeg", "-nostdin", "-hide_banner", "-ss", f"{start + 0.5:.2f}", "-t", "2", "-i", url,
         "-vf", "cropdetect=limit=24:round=2:reset=0", "-an", "-f", "null", "-"],
        capture_output=True, text=True, timeout=120)
    crops = [ln.split("crop=")[-1].strip() for ln in r.stderr.splitlines() if "crop=" in ln]
    return f"crop={crops[-1]}," if crops else ""


def run(cmd):
    print("  $", " ".join(str(c) for c in cmd[:6]), "…", file=sys.stderr)
    subprocess.run([str(c) for c in cmd], check=True)


def trim(pick):
    """Optional per-pick crop, e.g. "trim_bottom": 0.12 hides a burned-in timecode."""
    f = float(pick.get("trim_bottom", 0))
    return f"crop=iw:ih*{1 - f:.3f}:0:0," if f else ""


def fit():
    return (f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
            f"fps={FPS},setsar=1")


def text_png(out, lines, font, size, color, spacing=18, extra=None):
    """Transparent 1920x1080 PNG with centred text. ffmpeg here has no drawtext."""
    from PIL import Image, ImageDraw, ImageFont
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    rgb = tuple(int(color[2:][i:i + 2], 16) for i in (0, 2, 4))
    f = ImageFont.truetype(str(font), size)
    cy = H / 2 if not extra else H / 2 - 60
    # blurred dark halo so captions hold up over bright footage (sky, the Moon)
    from PIL import ImageFilter
    halo = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(halo).multiline_text((W / 2, cy + 2), lines, font=f, fill=(0, 0, 0, 255),
                                        anchor="mm", align="center", spacing=spacing,
                                        stroke_width=4, stroke_fill=(0, 0, 0, 255))
    halo = halo.filter(ImageFilter.GaussianBlur(34))
    halo.putalpha(halo.getchannel("A").point(lambda a: min(170, int(a * 2.2))))
    img.alpha_composite(halo)
    d = ImageDraw.Draw(img)
    d.multiline_text((W / 2, cy), lines, font=f, fill=rgb + (255,), anchor="mm",
                     align="center", spacing=spacing)
    if extra:
        etext, efont, esize, ecolor = extra
        ef = ImageFont.truetype(str(efont), esize)
        try:  # light weight for the tagline; axes are opsz, wght, wdth
            ef.set_variation_by_axes([14, 380, 100])
        except OSError:
            pass
        ergb = tuple(int(ecolor[2:][i:i + 2], 16) for i in (0, 2, 4))
        d.text((W / 2, H / 2 + 120), etext, font=ef, fill=ergb + (255,), anchor="mm")
    img.save(out)


def logo_card(out, line, color):
    """End card: the company's own logo files (icon + wordmark), never retyped, and one line."""
    from PIL import Image, ImageDraw, ImageFont
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    icon = Image.open(ROOT / "public" / "logo" / "logo_only.png").convert("RGBA")
    word = Image.open(ROOT / "public" / "assets" / "arqus-wordmark-white-cropped.png").convert("RGBA")
    ih = 190
    icon = icon.resize((round(icon.width * ih / icon.height), ih), Image.LANCZOS)
    wh = 150
    word = word.resize((round(word.width * wh / word.height), wh), Image.LANCZOS)
    gap = 36
    total = icon.width + gap + word.width
    x0 = (W - total) // 2
    y0 = H // 2 - 130
    img.alpha_composite(icon, (x0, y0))
    img.alpha_composite(word, (x0 + icon.width + gap, y0 + (ih - wh) // 2))
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(str(FONTS / "bodoni-moda" / "BodoniModa[opsz,wght].ttf"), 46)
    rgb = tuple(int(color[2:][i:i + 2], 16) for i in (0, 2, 4))
    d.text((W / 2, H / 2 + 150), line, font=f, fill=rgb + (255,), anchor="mm")
    img.save(out)


def overlay(src, png, out, dur, delay=0.5, fin=0.8, fout=0.8, base_vf=None):
    fc = (f"[1:v]format=rgba,fade=t=in:st={delay}:d={fin}:alpha=1,"
          f"fade=t=out:st={dur - fout - 0.2:.2f}:d={fout}:alpha=1[c];"
          f"[0:v]{base_vf + ',' if base_vf else ''}null[b];[b][c]overlay=0:0:shortest=1[v]")
    run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", *src, "-loop", "1", "-t", f"{dur}",
         "-i", png, "-filter_complex", fc, "-map", "[v]", "-t", f"{dur}",
         "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", out])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--style", default="archival", choices=STYLES)
    ap.add_argument("--picks", required=True)
    ap.add_argument("--publish", action="store_true")
    args = ap.parse_args()
    st = STYLES[args.style]
    work = HERE / "work" / args.style
    picks = json.loads(pathlib.Path(args.picks).expanduser().read_text())["picks"]
    # Clips may come from the public-domain search (work/<style>) or the
    # any-license one (work/<style>-open); load both when present.
    # A film may borrow shots from any search run (e.g. medieval using the
    # Apollo footage found for archival); this style's own runs win.
    clips = {}
    runs = sorted((HERE / "work").glob("*/candidates.json"))
    runs.sort(key=lambda p: p.parent.name.startswith(args.style))
    for p in runs:
        cand = json.loads(p.read_text())
        clips.update({c["identifier"]: c for b in cand["beats"] for c in b["clips"]})
    script = json.loads((HERE / "script.json").read_text())

    seg_dir = work / "segments"
    seg_dir.mkdir(parents=True, exist_ok=True)
    film_parts, hero_parts, credits = [], [], []
    for beat in script["beats"]:
        p = picks.get(beat["id"])
        if not p:
            print(f"skip {beat['id']}: nothing picked", file=sys.stderr)
            continue
        clip = clips[p["identifier"]]
        credits.append(f"{clip['title']} ({clip.get('year') or 'n.d.'}) — {clip['page']} — {clip['license']}")
        dur = float(beat["seconds"])
        start = min(float(p["start"]), max(0.0, clip["length"] - dur - 0.5))
        fades = f"fade=t=in:st=0:d={FADE},fade=t=out:st={dur - FADE:.2f}:d={FADE}"
        clean = seg_dir / f"{beat['id']}_clean.mp4"
        run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-ss", f"{start:.2f}", "-t", f"{dur}",
             "-i", clip["render_url"], "-an", "-vf",
             f"{black_bars(clip['render_url'], start)}{trim(p)}{fit()},{st['grade']},{fades}",
             "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", clean])
        png = seg_dir / f"{beat['id']}.png"
        text_png(png, beat["caption"], st["font"], st["size"], st["ink"])
        captioned = seg_dir / f"{beat['id']}_cap.mp4"
        overlay(["-i", clean], png, captioned, dur)
        hero_parts.append(clean)
        film_parts.append(captioned)

    if not film_parts:
        sys.exit("No picks matched this style's beats.")

    # End card: wordmark + line on near-black, with grain so it matches the footage.
    end = script["end_card"]
    ed = float(end["seconds"])
    png = seg_dir / "end.png"
    logo_card(png, end["line"], st["ink"])
    endcard = seg_dir / "end.mp4"
    overlay(["-f", "lavfi", "-i", f"color=c={st['end_bg']}:s={W}x{H}:r={FPS}:d={ed}"], png, endcard, ed,
            delay=0.3, fin=1.0, fout=1.0, base_vf="noise=alls=14:allf=t+u,vignette=PI/4")
    film_parts.append(endcard)

    def concat(parts, out, extra):
        lst = out.with_suffix(".txt")
        lst.write_text("".join(f"file '{p}'\n" for p in parts))
        run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0",
             "-i", lst, *extra, out])

    film = work / "film.mp4"
    concat(film_parts, film, ["-c:v", "libx264", "-crf", "18", "-preset", "slow",
                              "-pix_fmt", "yuv420p", "-movflags", "+faststart"])
    hero = work / "hero.mp4"
    concat(hero_parts, hero, ["-vf", "scale=1280:720", "-c:v", "libx264", "-crf", "27",
                              "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart"])
    run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", hero, "-c:v", "libvpx-vp9",
         "-crf", "38", "-b:v", "0", "-row-mt", "1", work / "hero.webm"])
    run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-ss", "1.2", "-i", hero,
         "-frames:v", "1", "-q:v", "3", work / "poster.jpg"])
    (work / "CREDITS.txt").write_text("\n".join(credits) + "\n")

    print(f"\nfilm:  {film}\nhero:  {hero}\ncredits: {work / 'CREDITS.txt'}")
    if args.publish:
        dest = ROOT / "public" / "assets" / "launch" / args.style
        dest.mkdir(parents=True, exist_ok=True)
        for f in ("film.mp4", "hero.mp4", "hero.webm", "poster.jpg", "CREDITS.txt"):
            shutil.copy2(work / f, dest / f)
        print(f"published to {dest}")


if __name__ == "__main__":
    main()
