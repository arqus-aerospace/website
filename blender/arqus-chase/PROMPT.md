# Prompt: build and render the Arqus "Chase" film in Blender (via the Blender MCP)

Paste everything below the line into Claude, with the Blender MCP connected and
Blender open, and attach `arqus_chase.py` (same folder). The script has been
tested headless on Blender 5.3.1; it is written to also run on 4.2+.

---

You're working in my open Blender through the Blender MCP. Build and render a
short film for the homepage hero of **Arqus Aerospace**, a European space
defence company. The attached `arqus_chase.py` builds the whole thing from code;
your job is to run it step by step, check every step visually, tune it, and
render it. Don't model by hand, and don't download assets (no Poly Haven,
Sketchfab or Hyper3D): everything comes from the script, so it stays
reproducible and editable.

## The film (34 s, 24 fps)

| Time | Shot | What happens |
|---|---|---|
| 0 – 2.5 s | A chase-cam, three-quarters from the side, a little behind and above our satellite **ARQUS 0**, 700 km up, the Earth's limb across the lower frame | ARQUS 0 slowly closes on another satellite ahead of it. That one is generic and unmarked, labelled **UNIDENTIFIED**. |
| 2.5 – 4.5 s | Same | The laser turret on top of ARQUS 0 slews onto the target. A thin beam (hot white core, red halo) fires for about a second and makes a glint on the target's camera port. **LASER · DAZZLE** |
| 4.5 – 6.5 s | Same | The flat EW array on ARQUS 0's nose lights up; faint rings roll toward the target; the target's blinking beacon stutters and goes out. **EW · JAM** |
| 6.5 – 7.6 s | Hold | **ARQUS 0** is named. |
| 7.6 – 11.2 s | The pull-back: log-radius, aim swinging from the craft to the Earth | The craft shrink to ARQUS 0's dot; its red orbit ring draws round. |
| 11.2 – 34 s | The far view: the whole Earth with a slow sway | ARQUS 1 to 49 launch from the ground one after another, each climbing to perigee, flaring, then drawing its red ring. Every satellite is labelled ARQUS n. It ends on the full fleet of 50 satellites on highly elliptical orbits. |

**Art direction.** Black space, a bone white (#E1E0CC), and red (#FF3020)
used sparingly: the laser's halo and the rings. Restrained and credible, not a
weapons demo: the effects are non-kinetic ("dazzle, not destroy"). No
explosions, no debris, no tumbling target, no flags or real logos. Our craft is
dark graphite with bone parts; the target is bright white and gold foil, so the
two never get confused. The left 40 % of the 16:9 frame (the bottom half of
9:16) stays quiet: the headline "A guardian fleet in orbit." sits there on the
website, which is why the camera has a lens shift.

**Scale is cheated on purpose.** Earth radius = 1000 units; the craft are about
1.2 units long (≈ 8 km), so they read next to a real-sized planet. Don't "fix"
this; the pull-back hides it.

## How to work

1. `get_scene_info` to confirm the connection. Then save the current file under
   a new name if it has anything in it, because step 3 empties the scene.
2. **Load the script once as a module** (the MCP runs each call in a fresh
   namespace, so the module lives in `sys.modules`). Put the attached code into
   a text block named `arqus_chase.py`, then run:
   ```python
   import sys, types, bpy
   src = bpy.data.texts["arqus_chase.py"].as_string()
   mod = types.ModuleType("arqus_chase"); exec(src, mod.__dict__)
   sys.modules["arqus_chase"] = mod
   ```
   After any edit to the text block, run this again to reload it.
3. Set the config before building (`import arqus_chase as A; A.CFG[...] = ...`):
   - `TEXTURE_DIR`: a folder with `earth_day_*.jpg`, `earth_night_*.jpg` and
     `earth_bump_roughness_clouds_*.jpg` (r bump, g roughness, b clouds). Ask me
     for the path. Without it, the Earth is procedural and looks like a toy.
     NASA Blue Marble at 8K or more (public domain) is better for the close-up.
   - `FONT_PATH`: Inter SemiBold, if I have it installed (ask).
   - `ENGINE`: `"EEVEE"` while checking, `"CYCLES"` for the final.
   - `ASPECT`: `"16:9"` first; `"9:16"` is the phone version.
   - `CHASE_LAT` / `CHASE_LON`: what's under the chase (default 46° N, 8° E,
     the Alps).
4. Build **one step per call**, and after each one call
   `A.look_through_camera()`, `A.go(t)` at the times listed, then
   `get_viewport_screenshot`, and check what's listed:

   | Call | Check at | Look for |
   |---|---|---|
   | `A.setup_scene()` | (none) | It reports the resolution and frame range. |
   | `A.build_world()` | (none) | A Sun object and a starfield world. Stars are faint dots, not noise. |
   | `A.build_earth()` | Fly the viewport out to see the whole Earth | Day side lit, city lights only on the night side, thin blue rim. The chosen lat/lon is at the top (+Z), north away from the camera (+Y). |
   | `A.ensure_camera()` + `A.build_craft()` | `go(1.5)` | Both craft in shot, upper right, Earth limb below. |
   | `A.animate_chase()` | `go(1.5)`, `go(3.5)`, `go(5.5)`, `go(7.0)` | Turret aimed at the target's port at 3.5 s; beam and glint visible; rings between the craft at 5.5 s; labels legible. |
   | `A.build_constellation()` | `go(12)`, `go(20)`, `go(33)` | Launch trails rising from the ground, rings drawing round, labels beside the dots. |
   | `A.animate_camera()` | `go(1.5)`, `go(9)`, `go(12)`, `go(33)` | Smooth pull-back, no flips; the Earth right of centre at the far view. |

   `A.build_all()` does every step at once; use it for rebuilds once things work.
5. **Preview stills** with `A.render_still(t)` (EEVEE) at 1.5, 3.5, 5.5, 7, 9,
   12, 20 and 33 s, and show them to me before rendering the film.
6. **The film.** `A.set_engine("CYCLES")`, then render the animation to the PNG
   sequence in `CFG["OUTPUT"]` (default `//render/arqus_chase_####.png`). On
   Cycles at 96 samples, expect minutes per frame without a decent GPU; tell me
   the per-frame time from a single still before committing to 817 frames.
   Encode afterwards:
   `ffmpeg -framerate 24 -i render/arqus_chase_%04d.png -c:v libx264 -crf 18 -pix_fmt yuv420p -movflags +faststart arqus_chase_16x9.mp4`.
   Then the 9:16 version (`CFG["ASPECT"] = "9:16"`, `A.build_all()`).

## Where to tune

All the choreography is in constants at the top of the script and in a few functions:
- **Timing:** `T_HOLD`, `T_PULL`, `ROLL_S`, `LAUNCH_S`, `RING_S`, `SECONDS`.
- **The beats:** the `smooth(a, b, t)` windows in `animate_chase()` (laser 3.0–4.15 s, EW 4.5–6.6 s, beacon death 5.3–6.0 s) and the callout windows in `build_callouts()`.
- **Framing:** `chase_pose()` (the chase camera, in chase-rig units: x along the track, y up, z toward the camera), `FAR_DIR`, `FAR_DIST` and `LENS_SHIFT`.
- **Light:** `SUN_DIR` (keep it on the camera's side so the craft are front-lit) and the Sun's energy in `build_world()`.
- **Looks:** the materials in `build_craft()`; ring thickness (`bevel_depth`) and the colours `BONE`, `RED`, `RING_RED`.

## Rules

- Change the script, not the scene by hand, so every fix survives a rebuild.
  Edit the text block, reload the module, and `A.build_all()`.
- Keep the effects restrained and the target generic (see Art direction).
- If a call fails, read the traceback, fix the script, and retry. The likely
  places are Blender-version API differences (the compositor, EEVEE's engine
  name, action/F-curve access); the script already guards these.
- Before long renders, ask me first.
