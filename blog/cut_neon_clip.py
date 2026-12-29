#!/usr/bin/env python3
"""Cuts assets/cards/02-neon-demo.mp4, the clip the home page's hover card for "data tool" plays, from my Neon demo
recording (a Loom, 2218x1440, 4m20s, not kept in this repo):
    yt-dlp -o neon.mp4 "https://www.loom.com/share/f72ed8cfaec841499d97e087dc0bcf74"
    python3 blog/cut_neon_clip.py neon.mp4 assets/cards/02-neon-demo.mp4
then bump the ?v= on the two files in cards.js and on cards.js in index.html. The card's still, 02-neon-demo.webp, is
the clip's first frame.

One idea, shown close: a filter made on one chart follows you everywhere. A range is dragged on the Discount
histogram and its neighbours turn pink; then a new field is dropped on the canvas and its chart arrives with the pink
already in it. The crops leave out the browser, the sidebar and my face in the corner, and keep the action in the top
two thirds of the frame, because the card lays its caption over the rest. (An earlier cut showed the whole summary
grid: at the card's width nothing in it could be read.)

The clip opens on the finished chart, held, and ends on that same frame, so the loop has no jump and the still is the
richest frame."""
import subprocess, sys
SRC, OUT = sys.argv[1], sys.argv[2]
W, H, FPS, F = 800, 548, 30, 0.35
STATE = (1100, 690, 640)
# (start, length, crop w, x, y, hold on last frame, lead-in freeze)
SEGS = [
    (206.75, 0.05, *STATE, 0.75),          # the finished State chart, held (this is the still, and where the loop ends)
    (144.60, 3.40, 1100, 445, 585, 0.5),   # a range is dragged on Discount; Quantity and the counts beside it turn pink
    (205.05, 1.75, *STATE, 2.0),           # State is dropped on the canvas and arrives as a chart with the pink already in it
]
cmd, parts, lens = ["ffmpeg", "-v", "error", "-y"], [], []
for i, (ss, d, w, x, y, hold) in enumerate(SEGS):
    cmd += ["-ss", str(ss), "-t", str(d + 0.1), "-i", SRC]
    out = d + hold; lens.append(out)
    parts.append(f"[{i}:v]crop={w}:{w * H // W // 2 * 2}:{x}:{y},scale={W}:{H}:flags=lanczos,fps={FPS},trim=duration={d},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={hold},trim=duration={out:.3f},setpts=PTS-STARTPTS,setsar=1,format=yuv420p[s{i}]")
prev, t = "s0", 0.0
for i in range(1, len(SEGS)):
    t += lens[i - 1] - F
    parts.append(f"[{prev}][s{i}]xfade=transition=fade:duration={F}:offset={t:.3f}[x{i}]"); prev = f"x{i}"
cmd += ["-filter_complex", ";".join(parts), "-map", f"[{prev}]", "-an", "-c:v", "libx264", "-preset", "veryslow", "-crf", "24", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT]
subprocess.run(cmd, check=True)
