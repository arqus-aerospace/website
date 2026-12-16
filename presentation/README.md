# Arqus Aerospace deck

`Arqus-Aerospace.pptx` is the `/full` site as a slideshow: the page is
recorded as one continuous film, cut into a clip per slide, and each slide
plays its clip as it opens. Links shown on a slide (Apply, Call, the footer)
are clickable in the slideshow, and each slide's copy is in its speaker notes.

## Rebuilding it after the site changes

Windows, with Microsoft Edge, PowerPoint and ffmpeg installed.

```sh
npx next build                         # at the repo root: the site to record
cd presentation/build
npm install
node capture.mjs                       # records ../media/*.mp4 (about 20 min)
node deck.mjs                          # lays out ../Arqus-Aerospace.pptx
powershell -ExecutionPolicy Bypass -File finish.ps1   # PowerPoint sets autoplay
```

`capture.mjs` runs the page on a clock it controls, so the clips play at an
even 30 fps however slow the recording is. The Advercase demo font is left
out, as on the live site.
