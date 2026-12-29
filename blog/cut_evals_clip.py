#!/usr/bin/env python3
"""Cuts assets/cards/08-hex-evals-edit.mp4, the clip the home page's hover card for "the details" plays: a chart, the
words "make the Enterprise line green" typed under it, and the line turning green. It shows what an "AI edit" is; the
card's caption says how often they used to go wrong.

The source is the first animation in Hex's evals post (3840x2126, 60fps, 6.6s), not kept in this repo:
    python3 blog/cut_evals_clip.py "evals a.mp4" assets/cards/08-hex-evals-edit.mp4
then bump the ?v= on cards.js in index.html. The card's still, 08-hex-evals-edit.webp, is the clip's first frame.

Each segment is (start, length in the source, crop w, crop x, crop y, slow-down, hold on last frame). The typing is
far too small to read at the card's width in a shot of the whole chart, so it gets its own close shot, slowed down.
The card fades its lower 45% into the caption band, so the input box sits about 40% down that shot. The source goes
on to open a "Behind the scenes" panel from 4.6s, which is left out. The last segment crossfades back into the first."""
import subprocess, sys
SRC, OUT = sys.argv[1], sys.argv[2]
W, H, FPS, F = 800, 500, 30, 0.3              # output size, frame rate, crossfade seconds
CHART = (2200, 824, 185)                      # the whole chart card
SEGS = [
    (1.60, 1.00, *CHART, 1.0, 0.0),           # the chart, Enterprise line blue
    (2.75, 1.30, 1100, 990, 1405, 1.5, 0.0),  # close on the input: "make the Enterprise line green" is typed
    (3.70, 0.82, *CHART, 1.0, 2.2),           # back on the chart, still blue for a beat, then it flashes and the line turns green; hold there
]
for ss, d, w, x, y, k, hold in SEGS:
    assert x + w <= 3840 and y + w * H // W <= 2126, f"crop at {ss}s runs off the frame (ffmpeg would silently move it)"
segs = SEGS + [(SEGS[0][0], 2 * F) + SEGS[0][2:]]   # the opening again, so the loop's seam is a crossfade too
cmd, parts, lens = ["ffmpeg", "-v", "error", "-y"], [], []
for i, (ss, d, w, x, y, k, hold) in enumerate(segs):
    cmd += ["-ss", str(ss), "-t", str(d + 0.1), "-i", SRC]
    out = d * k + hold
    lens.append(out)
    parts.append(f"[{i}:v]crop={w}:{w * H // W // 2 * 2}:{x}:{y},scale={W}:{H}:flags=lanczos,trim=duration={d},setpts={k}*(PTS-STARTPTS),"
                 f"fps={FPS},tpad=stop_mode=clone:stop_duration={hold},trim=duration={out:.3f},setpts=PTS-STARTPTS,setsar=1,format=yuv420p[s{i}]")
prev, t = "s0", 0.0
for i in range(1, len(segs)):
    t += lens[i - 1] - F
    parts.append(f"[{prev}][s{i}]xfade=transition=fade:duration={F}:offset={t:.3f}[x{i}]")
    prev = f"x{i}"
end = t + F                                   # where the repeated opening has fully faded in
parts.append(f"[{prev}]trim=start={F}:end={end:.3f},setpts=PTS-STARTPTS[out]")
cmd += ["-filter_complex", ";".join(parts), "-map", "[out]", "-an", "-c:v", "libx264", "-preset", "veryslow", "-crf", sys.argv[3] if len(sys.argv) > 3 else "24",
        "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT]
subprocess.run(cmd, check=True)
print(f"loop {end - F:.2f}s")
