#!/usr/bin/env python3
"""Cuts assets/cards/02-neon-demo.mp4, the clip the home page's hover card for "data tool" plays, from my Neon demo
recording (a Loom, 2218x1440, 3m30s, not kept in this repo):
    yt-dlp -o neon.mp4 "https://www.loom.com/share/f72ed8cfaec841499d97e087dc0bcf74"
    python3 blog/cut_neon_clip.py neon.mp4 assets/cards/02-neon-demo.mp4
then bump the ?v= on cards.js in index.html. The card's still, 02-neon-demo.webp, is the clip's first frame.

Two moments: a field is dropped on the canvas and becomes a chart, and a range dragged on one histogram lights up
the matching share of every other chart in pink. Each segment is (start, length, crop w, crop x, crop y); the crops
leave out the browser, the sidebar and my face in the corner. The card fades its lower 45% into the caption, so the
chart in the first moment sits high in its crop.

The clip opens on the last second of the pink moment and ends where that second began, so the loop's seam is not a
cut, and the still is the richest frame instead of an empty canvas."""
import subprocess, sys
SRC, OUT = sys.argv[1], sys.argv[2]
W, H, FPS, F = 800, 548, 30, 0.35             # output size, frame rate, crossfade seconds
PANEL = (1640, 445, 262)                      # the summary panel, edge to edge
SEGS = [
    (148.20, 0.80, *PANEL),                   # the summary, already lit in pink (the still)
    (28.80, 2.60, 1200, 730, 265),            # "Category" is dragged out of the sidebar and lands as a bar chart
    (144.30, 3.90, *PANEL),                   # a range is dragged on the Discount histogram; everything else follows in pink
]
cmd, parts, t, prev = ["ffmpeg", "-v", "error", "-y"], [], 0.0, "s0"
for i, (ss, d, w, x, y) in enumerate(SEGS):
    assert x + w <= 2218 and y + w * H // W <= 1440, f"crop at {ss}s runs off the frame (ffmpeg would silently move it)"
    cmd += ["-ss", str(ss), "-t", str(d + 0.1), "-i", SRC]
    parts.append(f"[{i}:v]crop={w}:{w * H // W // 2 * 2}:{x}:{y},scale={W}:{H}:flags=lanczos,fps={FPS},trim=duration={d},setpts=PTS-STARTPTS,setsar=1,format=yuv420p[s{i}]")
for i in range(1, len(SEGS)):
    t += SEGS[i - 1][1] - F
    parts.append(f"[{prev}][s{i}]xfade=transition=fade:duration={F}:offset={t:.3f}[x{i}]")
    prev = f"x{i}"
cmd += ["-filter_complex", ";".join(parts), "-map", f"[{prev}]", "-an", "-c:v", "libx264", "-preset", "veryslow", "-crf", sys.argv[3] if len(sys.argv) > 3 else "25",
        "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT]
subprocess.run(cmd, check=True)
