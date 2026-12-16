# Opens the laid-out deck in PowerPoint and lets PowerPoint itself set each
# clip to play on its own when its slide opens, held on its last frame when
# it ends. Then saves, and renders every slide to PNG for a look.
#
#   powershell -ExecutionPolicy Bypass -File finish.ps1 [png-folder]
param([string]$Png = "")

$deck = Join-Path (Split-Path $PSScriptRoot -Parent) "Arqus-Aerospace.pptx"
$app = New-Object -ComObject PowerPoint.Application
try {
  $pres = $app.Presentations.Open($deck, 0, 0, 0)   # read-write, untitled no, no window
  foreach ($slide in $pres.Slides) {
    foreach ($shape in @($slide.Shapes)) {
      if ($shape.Type -ne 16) { continue }            # msoMedia
      $fx = $slide.TimeLine.MainSequence.AddEffect($shape, 83, 0, 2)   # media play, with previous
      $fx.Timing.TriggerDelayTime = 0
      $ps = $shape.AnimationSettings.PlaySettings
      $ps.HideWhileNotPlaying = 0
      $ps.RewindMovie = 0
      $ps.LoopUntilStopped = 0
      $shape.AlternativeText = "Recorded from arqusaerospace.com/full"
    }
  }
  # fade in from black on the first slide; the rest cut, since each clip
  # starts on the frame where the one before it ended
  $pres.Slides(1).SlideShowTransition.EntryEffect = 3849   # ppEffectFadeSmoothly
  $pres.Save()
  if ($Png) {
    New-Item -ItemType Directory -Force $Png | Out-Null
    foreach ($slide in $pres.Slides) {
      $slide.Export((Join-Path $Png ("slide-{0:D2}.png" -f $slide.SlideIndex)), "PNG", 1280, 720)
    }
  }
  "slides: " + $pres.Slides.Count
  $pres.Close()
} finally {
  $app.Quit()
}
