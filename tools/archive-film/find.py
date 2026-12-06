#!/usr/bin/env python3
"""Search the Internet Archive for footage matching each beat of script.json,
grab a few frames from every candidate, and write a picker page.

    python3 tools/archive-film/find.py                  # archival style
    python3 tools/archive-film/find.py --style medieval # future-medieval style
    open tools/archive-film/work/<style>/picker.html

Only stdlib + ffmpeg. No API key needed: the Archive's search and metadata
endpoints are public. Frames are pulled with HTTP range seeks, so whole films
are never downloaded at this stage.
"""
import argparse
import concurrent.futures as cf
import html
import json
import pathlib
import subprocess
import sys
import urllib.parse
import urllib.request

HERE = pathlib.Path(__file__).resolve().parent
UA = {"User-Agent": "archive-film-picker/1.0"}
SEARCH = "https://archive.org/advancedsearch.php"
FRAMES_PER_CLIP = 6
PINNED_FRAMES = 24  # pinned films are long; sample them densely
CLIPS_PER_BEAT = 8
ROWS_PER_QUERY = 8

# Clips must come from a collection or carry a license we can reuse.
SOURCE_FILTER = (
    "(collection:prelinger OR collection:nasa OR "
    "licenseurl:*publicdomain* OR licenseurl:*zero*)"
)


def get_json(url, params=None, timeout=30):
    # curl, not urllib: curl uses the macOS keychain, so it works behind
    # networks that re-sign TLS, where python.org's bundled CA store fails.
    if params:
        url += "?" + urllib.parse.urlencode(params, doseq=True)
    out = subprocess.run(
        ["curl", "-sfL", "--max-time", str(timeout), "-A", UA["User-Agent"], url],
        capture_output=True, check=True,
    )
    return json.loads(out.stdout)


def search(query, any_license=False):
    words = " ".join(w for w in query.replace('"', "").split())
    q = (
        f"mediatype:movies AND {'' if any_license else SOURCE_FILTER + ' AND '}"
        f"(title:({words}) OR subject:({words}) OR description:({words}))"
    )
    data = get_json(SEARCH, {
        "q": q,
        "fl[]": ["identifier", "title", "year"],
        "rows": ROWS_PER_QUERY,
        "output": "json",
    })
    return data["response"]["docs"]


def license_of(meta):
    m = meta.get("metadata", {})
    url = m.get("licenseurl") or ""
    rights = m.get("rights") or ""
    if isinstance(rights, list):
        rights = " ".join(rights)
    coll = m.get("collection") or []
    coll = [coll] if isinstance(coll, str) else coll
    low = (url + " " + rights).lower()
    if "publicdomain" in low or "public domain" in low or "/zero/" in low:
        return "public-domain", url or rights
    if "creativecommons.org/licenses/by/" in low or "/by-sa/" in low:
        return "cc-by", url
    if "nasa" in coll:
        return "us-gov (NASA)", "NASA footage is generally not copyrighted; no NASA insignia as endorsement"
    return "check", url or rights or "no license stated"


def to_seconds(v):
    if v is None:
        return None
    try:
        return float(v)
    except ValueError:
        parts = [float(p) for p in str(v).split(":")]
        s = 0.0
        for p in parts:
            s = s * 60 + p
        return s


def pick_files(meta):
    """Smallest mp4 for previews, best mp4 for the final render."""
    mp4s = [
        f for f in meta.get("files", [])
        if f.get("name", "").lower().endswith(".mp4") and f.get("size")
    ]
    if not mp4s:
        return None, None, None
    mp4s.sort(key=lambda f: int(f["size"]))
    small, big = mp4s[0], mp4s[-1]
    length = to_seconds(small.get("length")) or to_seconds(big.get("length"))
    return small["name"], big["name"], length


def file_url(identifier, name):
    return f"https://archive.org/download/{identifier}/{urllib.parse.quote(name)}"


def grab_frame(url, t, out):
    if out.exists():
        return True
    cmd = [
        "ffmpeg", "-nostdin", "-loglevel", "error", "-y",
        "-ss", f"{t:.2f}", "-i", url, "-frames:v", "1",
        "-vf", "scale=360:-2", "-q:v", "4", str(out),
    ]
    try:
        subprocess.run(cmd, timeout=60, check=True)
        return out.exists()
    except (subprocess.SubprocessError, OSError):
        return False


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--style", default="archival", help="archival | medieval")
    ap.add_argument("--script", default=str(HERE / "script.json"))
    ap.add_argument("--any-license", action="store_true",
                    help="search all of archive.org, not only public-domain sources; "
                         "clips still carry a license badge, check before publishing")
    args = ap.parse_args()

    script = json.loads(pathlib.Path(args.script).read_text())
    work = HERE / "work" / (args.style + ("-open" if args.any_license else ""))
    frames_dir = work / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)

    beats_out = []
    meta_cache = {}
    for beat in script["beats"]:
        queries = beat.get("styles", {}).get(args.style) if args.style != "archival" else None
        queries = queries or beat["queries"]
        seen, ids = set(), []
        for pid in beat.get("pin", {}).get(args.style, []):
            seen.add(pid)
            ids.append((pid, "pinned"))
        for q in queries:
            try:
                for d in search(q, args.any_license):
                    if d["identifier"] not in seen:
                        seen.add(d["identifier"])
                        ids.append((d["identifier"], q))
            except Exception as e:  # noqa: BLE001
                print(f"  search failed for {q!r}: {e}", file=sys.stderr)
        clips = []
        for ident, q in ids:
            if len(clips) >= CLIPS_PER_BEAT + len(beat.get("pin", {}).get(args.style, [])):
                break
            if ident not in meta_cache:
                try:
                    meta_cache[ident] = get_json(f"https://archive.org/metadata/{ident}")
                except Exception:  # noqa: BLE001
                    meta_cache[ident] = None
            meta = meta_cache[ident]
            if not meta:
                continue
            small, big, length = pick_files(meta)
            if not small or not length or length < 8:
                continue
            lic, lic_src = license_of(meta)
            m = meta.get("metadata", {})
            clips.append({
                "identifier": ident,
                "title": m.get("title", ident) if isinstance(m.get("title"), str) else ident,
                "year": m.get("year") or str(m.get("date") or "")[:4],
                "query": q,
                "license": lic,
                "license_source": lic_src,
                "page": f"https://archive.org/details/{ident}",
                "preview_url": file_url(ident, small),
                "render_url": file_url(ident, big),
                "length": length,
                "frames": [],
            })
        print(f"[{beat['id']}] {len(clips)} clips", file=sys.stderr)
        beats_out.append({**beat, "clips": clips})

    # Frames, in parallel.
    jobs = []
    for beat in beats_out:
        for clip in beat["clips"]:
            L = clip["length"]
            nf = PINNED_FRAMES if clip["query"] == "pinned" else FRAMES_PER_CLIP
            for i in range(nf):
                t = L * (0.04 + 0.92 * i / (nf - 1))
                name = f"{clip['identifier']}_{int(t)}.jpg".replace("/", "_")
                clip["frames"].append({"t": round(t, 2), "img": f"frames/{name}"})
                jobs.append((clip["preview_url"], t, frames_dir / name))
    print(f"grabbing {len(jobs)} frames…", file=sys.stderr)
    with cf.ThreadPoolExecutor(max_workers=10) as ex:
        ok = list(ex.map(lambda j: grab_frame(*j), jobs))
    print(f"  {sum(ok)}/{len(ok)} frames ok", file=sys.stderr)
    for beat in beats_out:
        for clip in beat["clips"]:
            clip["frames"] = [f for f in clip["frames"] if (work / f["img"]).exists()]
        beat["clips"] = [c for c in beat["clips"] if c["frames"]]

    out = {"style": args.style, "script": script, "beats": beats_out}
    (work / "candidates.json").write_text(json.dumps(out, indent=2, ensure_ascii=False))
    (work / "picker.html").write_text(render_picker(out))
    print(f"\nopen {work / 'picker.html'}")


def render_picker(data):
    esc = html.escape
    sections = []
    for beat in data["beats"]:
        rows = []
        for c in beat["clips"]:
            frames = "".join(
                f'<button class="f" data-beat="{esc(beat["id"])}" data-id="{esc(c["identifier"])}" '
                f'data-t="{f["t"]}"><img loading="lazy" src="{esc(f["img"])}"><span>{int(f["t"]//60)}:{int(f["t"]%60):02d}</span></button>'
                for f in c["frames"]
            )
            badge = "ok" if c["license"] != "check" else "warn"
            rows.append(
                f'<div class="clip"><div class="meta"><a href="{esc(c["page"])}" target="_blank" rel="noopener">{esc(str(c["title"]))}</a>'
                f' <em>{esc(str(c["year"] or ""))}</em> <b class="{badge}">{esc(c["license"])}</b>'
                f' <small>“{esc(c["query"])}”</small></div><div class="row">{frames}</div></div>'
            )
        cap = esc(beat["caption"]).replace("\n", "<br>")
        sections.append(
            f'<section><header><h2>{cap}</h2><p>{esc(beat["id"])} · {beat["seconds"]}s · '
            f'<span class="pick" id="pick-{esc(beat["id"])}">nothing picked</span></p></header>'
            + ("".join(rows) or "<p class=empty>No usable clips — edit this beat's queries and re-run.</p>")
            + "</section>"
        )
    style = esc(data["style"])
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><title>Pick footage — {style}</title>
<style>
body{{background:#0d0d0c;color:#F0EBDE;font:14px/1.4 ui-sans-serif,system-ui;margin:0;padding:32px 40px 120px}}
h1{{font-weight:400;letter-spacing:.02em}} h2{{font:400 28px/1.15 "Bodoni Moda", serif;margin:0}}
section{{border-top:1px solid #F0EBDE33;padding:28px 0}} header p{{color:#b9b4a8;margin:6px 0 16px}}
.clip{{margin:14px 0}} .meta a{{color:#F0EBDE}} .meta em{{color:#a9a498}} .meta small{{color:#a9a498;margin-left:6px}}
b{{font-weight:500;font-size:11px;padding:1px 6px;border-radius:0;margin-left:6px}} b.ok{{background:#2f4f2f}} b.warn{{background:#7a3b14}}
.row{{display:flex;gap:6px;overflow-x:auto;margin-top:6px}}
.f{{position:relative;border:2px solid transparent;padding:0;background:none;cursor:pointer;flex:0 0 auto}}
.f img{{display:block;height:110px}} .f span{{position:absolute;left:4px;bottom:3px;font-size:11px;background:#000a;padding:0 4px}}
.f.on{{border-color:#DB2425}} .pick{{color:#DB2425;opacity:1}}
.bar{{position:fixed;left:0;right:0;bottom:0;background:#000;border-top:1px solid #F0EBDE33;padding:14px 40px;display:flex;gap:16px;align-items:center}}
.bar button{{background:#DB2425;color:#FFFCEF;border:0;border-radius:999px;padding:10px 20px;font-size:14px;cursor:pointer}}
</style></head><body>
<h1>Pick one shot per beat · <i>{style}</i></h1>
<p style="color:#b9b4a8">Click a frame: the shot starts there. Orange badge = license unclear, check the Archive page before using.</p>
{''.join(sections)}
<div class="bar"><button id="exp">Download picks.json</button><span id="count"></span></div>
<script>
const KEY="picks-{style}";const picks=JSON.parse(localStorage.getItem(KEY)||"{{}}");
function paint(){{document.querySelectorAll(".f").forEach(b=>{{const p=picks[b.dataset.beat];b.classList.toggle("on",!!p&&p.identifier===b.dataset.id&&p.start==+b.dataset.t)}});
document.querySelectorAll(".pick").forEach(s=>{{const p=picks[s.id.slice(5)];s.textContent=p?p.identifier+" @ "+p.start+"s":"nothing picked"}});
document.getElementById("count").textContent=Object.keys(picks).length+" / {len(data['beats'])} beats picked";localStorage.setItem(KEY,JSON.stringify(picks))}}
document.addEventListener("click",e=>{{const b=e.target.closest(".f");if(!b)return;const k=b.dataset.beat;
if(picks[k]&&picks[k].identifier===b.dataset.id&&picks[k].start==+b.dataset.t)delete picks[k];else picks[k]={{identifier:b.dataset.id,start:+b.dataset.t}};paint()}});
document.getElementById("exp").onclick=()=>{{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({{style:"{style}",picks}},null,2)],{{type:"application/json"}}));a.download="picks.json";a.click()}};
paint();
</script></body></html>"""


if __name__ == "__main__":
    main()
