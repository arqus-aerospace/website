#!/usr/bin/env bash
# The whole film, unattended, in two passes so a usable cut exists halfway:
#   pass 1  odd frames  (1,3,5…)  ≈ 6 h  → encoded at once, interpolated to 24 fps
#   pass 2  even frames (2,4,6…)  ≈ 6 h  → re-encoded from every real frame
# Resumable: run it again after an interruption and finished frames are skipped.
# (If Blender was killed mid-frame, delete the empty f_####.png it left first.)
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
# Blender: $BLENDER if set, else the usual install on a Mac or on Windows (Git Bash)
if [ -n "${BLENDER:-}" ]; then BL="$BLENDER"
elif [ -x "/Applications/Blender.app/Contents/MacOS/Blender" ]; then BL="/Applications/Blender.app/Contents/MacOS/Blender"
else BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; fi
[ -x "$BL" ] || { echo "Blender not found at $BL; set BLENDER=/path/to/blender"; exit 1; }
cd "$HERE"
mkdir -p render
K=2.3; SAMPLES=64
log() { echo "[$(date '+%F %T')] $*" | tee -a render/film.log; }

log "pass 1: odd frames"
"$BL" -b -P arqus_film.py -- full 1:864 "$K" "$SAMPLES" 2 >> render/blender.log 2>&1 || { log "pass 1 failed, see render/blender.log"; exit 1; }
log "pass 1 done: encoding the interpolated cut"
bash encode_film.sh 2 >> render/film.log 2>&1 || log "encode after pass 1 failed"

log "pass 2: even frames"
"$BL" -b -P arqus_film.py -- full 2:864 "$K" "$SAMPLES" 2 >> render/blender.log 2>&1 || { log "pass 2 failed, see render/blender.log"; exit 1; }
log "pass 2 done: encoding from every frame"
bash encode_film.sh 1 >> render/film.log 2>&1 || { log "final encode failed"; exit 1; }
log "film finished"
