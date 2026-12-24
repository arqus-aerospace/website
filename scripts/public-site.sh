#!/usr/bin/env bash
# Trims the checkout to the public (stealth) site before `next build`: the home
# page, the open roles, the imprint and the thesis (app/(stealth)), and only the
# files in public/ those pages use. The prototypes (/mirror, /mirror2, /mirror3,
# /full, /study, /apply) and their renders, film and product imagery stay in
# the repository and out of the deployed site. Run by .github/workflows/deploy.yml
# on a throwaway checkout; never run it in your working copy.
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf app/mirror app/mirror2 app/mirror3 app/full app/study app/apply

# public/: keep the fonts, the logo files, robots/sitemap, and these assets
rm -rf public/study public/photos public/flags
keep=" backers thesis arqus-wordmark-white-cropped.png mirror "
for f in public/assets/*; do
  case "$keep" in *" $(basename "$f") "*) ;; *) rm -rf "$f" ;; esac
done
for f in public/assets/mirror/*; do
  case "$(basename "$f")" in constellation-hero.mp4|constellation-hero-poster.jpg|constellation-404.jpg) ;; *) rm -rf "$f" ;; esac
done
echo "public site: $(find app -name page.tsx | wc -l) pages, $(du -sh public | cut -f1) in public/"
