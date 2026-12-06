# archive-film

Make a launch film from public-domain footage on the Internet Archive:
script → search → pick frames → graded, captioned cut. Needs only Python 3,
Pillow and ffmpeg. No API key: archive.org's search and metadata endpoints are open.

## 1. Write the script

Edit `script.json`. Each beat is one caption over one shot:

- `caption`: the on-screen line (use `\n` for line breaks)
- `seconds`: how long the shot holds
- `queries`: what to search for in the **archival** style
- `styles.medieval`: what to search for in the **future-medieval** style

## 2. Find footage

```bash
python3 tools/archive-film/find.py                   # archival
python3 tools/archive-film/find.py --style medieval  # future medieval
open tools/archive-film/work/archival/picker.html
```

Only clips from Prelinger Archives or NASA, or clips that carry a public-domain or CC0
license, are searched. Each clip shows a license badge. **Orange means unclear**:
open the Archive page and check before you use it.

## 3. Pick

In `picker.html`, click one frame per beat (the shot starts there), then
**Download picks.json**. Picks are remembered in the browser between visits.

## 4. Cut

```bash
python3 tools/archive-film/cut.py --style archival --picks ~/Downloads/picks.json --publish
```

This writes the following to `work/<style>/`:

- `film.mp4`: 1080p, captions burned in, end card. This is the launch film.
- `hero.mp4`, `hero.webm`, `poster.jpg`: no captions, for the site hero.
- `CREDITS.txt`: the source, year and license of every shot used.

`--publish` copies the hero files to `public/assets/launch/<style>/`, where
the home page (`/` archival, `/medieval`) picks them up.

## Rules for using the footage

- Keep `CREDITS.txt`. Credit the Archive and Prelinger where you publish the film.
- NASA footage is free to use, but it must not suggest NASA endorses us. Don't
  frame any real spacecraft (NASA's or anyone else's) as Arqus hardware.
- This ffmpeg build has no `drawtext`, so captions are drawn with Pillow and
  overlaid on the video.
