#!/usr/bin/env bash
# Turns the rendered frames (render/frames/f_0001.png …) into the web files:
#   public/assets/renders/v5_film_1080p.mp4   H.264, 24 fps, for the site
#   public/assets/renders/v5_film_720p.mp4    lighter copy for phones
#   public/assets/renders/v5_film_poster.jpg  a still from the far view
# Usage: bash encode_film.sh [step]   step = the frame step used in the render (1 or 2)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/../../public/assets/renders"
FR="$HERE/render/frames"
mkdir -p "$OUT"
STEP="${1:-1}"
n=$(ls "$FR"/f_*.png 2>/dev/null | wc -l)
[ "$n" -gt 0 ] || { echo "no frames in $FR"; exit 1; }
# a placeholder from an interrupted render is an empty file: refuse to encode those
empty=$(find "$FR" -name 'f_*.png' -size 0 | wc -l)
[ "$empty" -eq 0 ] || { echo "$empty frames are still placeholders; finish the render first"; exit 1; }
echo "encoding $n frames (step $STEP)"
LIST="$HERE/render/frames.txt"
: > "$LIST"
for f in $(ls "$FR"/f_*.png | sort); do printf "file '%s'\nduration %s\n" "$f" "$(awk "BEGIN{print $STEP/24}")" >> "$LIST"; done
# with step 2 the 12 fps frames are motion-interpolated back to 24 fps
VF="format=yuv420p"
[ "$STEP" = "1" ] || VF="minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:vsbmc=1,format=yuv420p"
ffmpeg -v error -y -f concat -safe 0 -i "$LIST" -vf "$VF" -r 24 -c:v libx264 -preset slow -crf 18 -movflags +faststart "$OUT/v5_film_1080p.mp4"
ffmpeg -v error -y -i "$OUT/v5_film_1080p.mp4" -vf "scale=1280:-2" -c:v libx264 -preset slow -crf 22 -movflags +faststart "$OUT/v5_film_720p.mp4"
ffmpeg -v error -y -ss 30 -i "$OUT/v5_film_1080p.mp4" -frames:v 1 -q:v 3 "$OUT/v5_film_poster.jpg"
ls -la "$OUT"/v5_film_*
