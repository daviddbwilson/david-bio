#!/usr/bin/env python3
"""Cuts the two clips of moments from Hex's launch video: assets/more/gda-moments.mp4, which the Generative Data Apps
tile plays in the grid at the foot of posts, and assets/cards/07-hex-gda-moments.mp4, which the home page's hover card
for the same link plays. Same moments, framed differently: add "card" as a last argument for the second.

The source is Hex's launch video (YouTube id 2FjG6-mq3EA), picture only, at 1280x720. It is not kept in this repo:
    yt-dlp -f "bv*[height<=720][ext=mp4]" -o launch.mp4 "https://www.youtube.com/watch?v=2FjG6-mq3EA"
    python3 blog/cut_gda_clip.py launch.mp4 assets/more/gda-moments.mp4
    python3 blog/cut_gda_clip.py launch.mp4 assets/cards/07-hex-gda-moments.mp4 25 card
then bump V in blog/build_more.py and run it (tile), or the ?v= on cards.js in index.html (card). The card's still,
07-hex-gda-moments.webp, is the clip's first frame.

The home card shows the whole picture with its caption in a band underneath, so its crops are 16:9 and centred, and the
two of us are shown at the full width of the frame.

Each segment is (start, length, crop w, crop x, crop y, shrink, nudge right). The tile's crops are 2:1. The tile shows the clip
at full width, hung from the top, and its words cover the lower half, so the subject of each crop sits in the top 40%
and clear of the badge in the top-left corner. The last segment crossfades back into the first, so the loop has no jump."""
import subprocess, sys
SRC, OUT = sys.argv[1], sys.argv[2]
CARD = "card" in sys.argv[3:]
W, H, FPS, F = (800, 450, 30, 0.25) if CARD else (960, 480, 30, 0.25)   # output size, frame rate, crossfade seconds
SEGS = [
    (81.90, 1.90, 1280,   0,   0, 1, 0),      # David gesturing, Olivia smiling (I talk first)
    (25.10, 2.00,  800,  95, 270, 1, 0),      # the bar chart builds
    (54.70, 2.00,  750, 464, 226, 1, 0),      # dark deck: $0.0B counts up to $4.9B
    (17.30, 1.95, 1280,   0,   0, 1, 0),      # Olivia talking, David looking on
    (45.95, 1.40, 1000, 160, 158, 1, 0),      # the heatmap fills in, row by row
] if CARD else [
    (81.90, 1.90, 1040,  85,  25, 1, 0),      # David gesturing, Olivia smiling (I talk first)
    (25.10, 2.00,  800,  95, 320, 1, 0),      # the bar chart builds
    (54.70, 2.00,  750, 464, 250, .61, 40),   # dark deck: $0.0B counts up to $4.9B (shrunk and nudged right, its edges smeared outward)
    (17.30, 1.95, 1040,  85,  25, 1, 0),      # Olivia talking, David looking on
    (45.95, 1.40,  960, 218, 228, 1, 0),      # the heatmap fills in, row by row
]
for ss, d, w, x, y, k, dx in SEGS:
    assert x + w <= 1280 and y + w * H // W <= 720, f"crop at {ss}s runs off the frame (ffmpeg would silently move it)"
segs = SEGS + [(SEGS[0][0], 2 * F) + SEGS[0][2:]]   # the opening again, so the loop's seam is a crossfade too
cmd, parts = ["ffmpeg", "-v", "error", "-y"], []
for i, (ss, d, w, x, y, k, dx) in enumerate(segs):
    cmd += ["-ss", str(ss), "-t", str(d + 0.1), "-i", SRC]
    if k == 1:
        fit = f"scale={W}:{H}:flags=lanczos"
    else:   # a smaller copy hung from the top, with its side and bottom edges stretched out to fill the frame
        sw, sh = int(W * k) // 2 * 2, int(H * k) // 2 * 2
        px = (W - sw) // 2 + dx
        fit = f"scale={sw}:{sh}:flags=lanczos,pad={W}:{H}:{px}:0,fillborders=left={px}:right={W - sw - px}:top=0:bottom={H - sh}:mode=smear"
    parts.append(f"[{i}:v]crop={w}:{w * H // W // 2 * 2}:{x}:{y},{fit},fps={FPS},trim=duration={d},setpts=PTS-STARTPTS,setsar=1,format=yuv420p[s{i}]")
prev, t = "s0", 0.0
for i in range(1, len(segs)):
    t += segs[i - 1][1] - F
    parts.append(f"[{prev}][s{i}]xfade=transition=fade:duration={F}:offset={t:.3f}[x{i}]")
    prev = f"x{i}"
end = t + F                                   # where the repeated opening has fully faded in
parts.append(f"[{prev}]trim=start={F}:end={end:.3f},setpts=PTS-STARTPTS[out]")
cmd += ["-filter_complex", ";".join(parts), "-map", "[out]", "-an", "-c:v", "libx264", "-preset", "veryslow", "-crf", sys.argv[3] if len(sys.argv) > 3 and sys.argv[3].isdigit() else "25",
        "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT]
subprocess.run(cmd, check=True)
print(f"loop {end - F:.2f}s")
