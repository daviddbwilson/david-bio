"""Write the "More to read, watch and play" grid into the foot of every blog post.

    python3 blog/build_more.py

Each post carries a block between two marker comments:

    <!-- more:start ... -->  ...  <!-- more:end -->

This script rewrites what is between them, so edit the words, pictures and order here and never in the
posts. A new post needs the two markers pasted where the grid should go (after the article, outside any
element whose links or paragraphs are styled), an entry in POSTS, and an entry in PAGES.

The sensors post is itself generated, so its block lives in making-network-monitoring-ridiculously-easy/page.template.html and this
script runs making-network-monitoring-ridiculously-easy/build.py afterwards.

Styles are in more.css and the hover and scroll-in are in more.js. Change either and bump V below, or
returning visitors keep the copy their browser cached.
"""
import html, pathlib, re, subprocess, sys

here = pathlib.Path(__file__).parent
V = "20261227"                      # cache version for more.css, more.js and the font file
CARDS = "../../assets/cards/"       # the home page's card pictures, reused
MORE = "../../assets/more/"         # pictures made for the billboards

ICONS = {
    "video": '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 3.79c0-.71.52-1.29 1.17-1.29h4.66c.65 0 1.17.58 1.17 1.29v6.42c0 .71-.52 1.29-1.17 1.29H2.67c-.65 0-1.17-.58-1.17-1.29V3.79Z"/><path d="m8.87 5.7 2.67-1.14c.44-.19.96.09.96.51v3.86c0 .42-.52.7-.96.51L8.87 8.3a.56.56 0 0 1-.37-.51V6.21c0-.22.14-.41.37-.51Z"/></svg>',
    "post": '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 1.5h7a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z"/><path d="M5 4.75h4M5 7h4M5 9.25h2.25"/></svg>',
    "game": '<svg viewBox="1.5 1.5 21 21" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 6h10a4 4 0 0 1 3.95 3.37l.95 6.1A2.75 2.75 0 0 1 17.2 17.3l-1.8-1.7a2 2 0 0 0-1.37-.55H9.97a2 2 0 0 0-1.37.55L6.8 17.3A2.75 2.75 0 0 1 2.1 15.47l.95-6.1A4 4 0 0 1 7 6Z"/><path d="M6.5 10.5h3M8 9v3"/><circle cx="15.5" cy="12" r=".55" fill="currentColor"/><circle cx="17.6" cy="9.6" r=".55" fill="currentColor"/></svg>',
    "next": '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 7h9M7.75 3.25 11.5 7l-3.75 3.75"/></svg>',
    "out": '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 8.9V3M11 3H5.1M11 3 3 11"/></svg>',
}

# The posts, one billboard each, in the order they are offered.
#   title, dek, meta   the words; meta should match the reading time shown on the post itself
#   img, ar            the picture and its shape (width / height)
#   tone               the colour the picture fades into, behind the words; light=True when that colour is pale
#   fx, fy             the point of the picture kept in view when it is cropped
#   ox, oy             the point the slow push-in heads for while the billboard is pointed at
#   event              the post's own small animation, drawn over the picture (see "Each post's own small event" in more.css)
POSTS = [
    dict(id="sensors", url="/blog/making-network-monitoring-ridiculously-easy/",
         title="What it took to make network monitoring ridiculously easy",
         dek="Strong opinions about white light, fluted columns and molded cardboard.", meta="17 min read",
         img=MORE + "sensors-office.webp", ar=2, tone="#e6e6e8", light=True, fx="100%", fy="50%", ox="73%", oy="62%",
         event='<i class="fx fx-led" aria-hidden="true"></i>',
         alt="A slim white sensor on the wall of a bright office."),
    dict(id="takeoff", url="/blog/how-i-made-takeoff-interactive-story/",
         title="How I made Takeoff",
         dek="Six evenings, my own piano and a lot of tiny tools.", meta="10 min read",
         img=MORE + "takeoff-paper.webp", ar=1.7778, tone="#ebe6d8", light=True, fx="60%", fy="50%", ox="49%", oy="50%",
         event='<i class="fx fx-ping" aria-hidden="true"></i><i class="fx fx-ping b" aria-hidden="true"></i>',
         alt="The game's first room, sketched in pencil on cream paper: a small round drone among docking clamps."),
    dict(id="agents", url="/blog/building-reliable-persistent-ai-agents/",
         title="Lessons from Building Reliable Background Agents",
         dek="When a background agent starts hallucinating at 3am, there's nobody around to fix it.", meta="15 min read",
         img=CARDS + "04-agents-office.webp", ar=1.3333, tone="#0b130e", fx="30%", fy="50%", ox="34%", oy="50%",
         event='<i class="fx fx-glow" aria-hidden="true"></i>',
         alt="An empty office at night, lit by one green terminal."),
]

# The smaller tiles: work linked from the home page, with the same pictures and badges as its hover cards (../cards.js).
# The words differ from the cards' captions because here a tile stands on its own, without a sentence around it.
#   title, sub         two short lines; keep sub under about 50 characters so it fits two lines on a phone
#   cls                fitw: never crop the picture's sides. words: the picture has words in it, so keep them clear of the caption.
#                      paper, tall: the Play tile's white sheet, two rows high.
#   on_light           the picture is pale behind the badge, so the badge is darker
TILES = {t["id"]: t for t in [
    dict(id="play", url="https://takeoff.david.bio/", kind="Game", icon="game", title="Play Takeoff",
         sub="A short story. 5–10 minutes, with sound on.",
         img=CARDS + "12-takeoff-trailer.webp", video=CARDS + "12-takeoff-trailer.mp4", ar=.75, tone="#f6f6f6", light=True,
         cls="tall paper fitw", fy="0%", inline_kind=True,
         alt="Takeoff's title card: 'a short story about takeoff' handwritten above a pencil sketch of a small round probe."),
    dict(id="gda", url="https://hex.tech/blog/introducing-generative-data-apps/", kind="Launch video & post", icon="video",
         title="My first product launch at Hex", sub="Generative data apps: prototype to launch in two months.",
         img=CARDS + "07-hex-gda-title-card.webp", clip=MORE + "gda-moments.mp4", ar=1.918, tone="#1b1819", cls="fitw words",
         alt="Title card from the Hex launch video: Introducing Generative Data Apps."),
    dict(id="evals", url="https://hex.tech/blog/we-used-evals-to-improve-ai-feature/", kind="Blog post", icon="post",
         title="Wrong AI edits, from 21% to 3%", sub="How 1,800 evals fixed a Hex AI feature.",
         img=CARDS + "08-hex-evals-header.webp", ar=1.616, tone="#1d1320", fx="50%", fy="40%",
         alt="A mountain road of switchbacks on a purple background."),
    dict(id="hunch", url="https://x.com/Scobleizer/status/1784743064541757913", kind="Demo", icon="video",
         title="Hunch, our canvas for AI models", sub="Won Latent Space’s AI UX award.",
         img=CARDS + "03-hunch-canvas.webp", ar=1.4625, tone="#1a1a1a", fx="78%", fy="18%", ox="80%", oy="30%", on_light=True,
         alt="The Hunch canvas: a meeting video flows through transcription and summary blocks into a product brief."),
    dict(id="rewind", url="https://www.youtube.com/watch?v=gTQG0SfJb9Y", kind="Talk", icon="video",
         title="LinkedIn Rewind, built in four days", sub="330K users in two weeks.",
         img=CARDS + "05-rewind-cards.webp", ar=1.4652, tone="#1b1918", fx="30%", fy="12%",
         alt="Three overlapping LinkedIn Rewind cards, each summing up a person's year."),
    dict(id="neon", url="https://neon.ac/preview", kind="Demo", icon="video",
         title="Neon, instant data exploration", sub="Where Hunch began, as a data tool.",
         img=CARDS + "02-neon-canvas.webp", ar=1.4625, tone="#1f1c14", fx="8%", fy="46%", on_light=True,
         alt="Neon: a bar chart of sales by state, with one filter highlighted in pink across every other chart."),
]}

# Which file holds each post's block.
PAGES = {
    "sensors": "making-network-monitoring-ridiculously-easy/page.template.html",
    "takeoff": "how-i-made-takeoff-interactive-story/index.html",
    "agents": "building-reliable-persistent-ai-agents/index.html",
}

START = "<!-- more:start (written by blog/build_more.py: edit that file, not this block) -->"
END = "<!-- more:end -->"
esc = lambda t: html.escape(t, quote=True)


def style(p):
    fx, fy = p.get("fx", "50%"), p.get("fy", "50%")
    return f'--tone:{p["tone"]};--ar:{p["ar"]};--fx:{fx};--fy:{fy};--ox:{p.get("ox", fx)};--oy:{p.get("oy", fy)}'


def picture(p, event=""):
    # "video" plays in place of the picture, inside its frame. "clip" takes over the whole tile instead
    # (for a picture that sits inset, like the launch title card).
    tag = '<video src="{}" muted loop playsinline preload="none" aria-hidden="true"></video>'
    video = tag.format(p["video"]) if p.get("video") else ""
    clip = f'<div class="clip">{tag.format(p["clip"])}</div>' if p.get("clip") else ""
    return (f'<div class="art"><div class="pic"><div class="zoom"><img src="{p["img"]}" alt="{esc(p["alt"])}" loading="lazy" decoding="async">'
            f'{video}</div>{event}</div>{clip}</div>')


def billboard(p):
    cls = "plate bb" + (" light" if p.get("light") else "")
    return (f'<a class="{cls}" href="{p["url"]}" style="{style(p)}">{picture(p, p["event"])}'
            f'<div class="copy"><p class="kick"><span class="kind inline">Blog post{ICONS["post"]}</span><span class="m">{p["meta"]}</span></p>'
            f'<h3 class="t">{esc(p["title"])}</h3><p class="d">{esc(p["dek"])}</p></div>'
            f'<span class="go" aria-hidden="true">{ICONS["next"]}</span></a>')


def tile(t, extra=""):
    inline = t.get("inline_kind")
    cls = " ".join(filter(None, ["plate sm", "light" if t.get("light") else "", "on-light" if t.get("on_light") else "", t.get("cls", ""), extra]))
    kind = f'<span class="kind{" inline" if inline else ""}">{esc(t["kind"])}{ICONS[t["icon"]]}</span>'
    return (f'<a class="{cls}" href="{t["url"]}" target="_blank" rel="noopener" style="{style(t)}">{picture(t)}{"" if inline else kind}'
            f'<div class="copy">{kind if inline else ""}<h3 class="t">{esc(t["title"])}</h3><p class="d">{esc(t["sub"])}</p></div>'
            f'<span class="go" aria-hidden="true">{ICONS["out"]}</span></a>')


def grid(current):
    a, b = [p for p in POSTS if p["id"] != current]
    demos = [tile(TILES[k], "third") for k in ("hunch", "rewind", "neon")]
    if current == "takeoff":
        # The Play banner sits just above the grid on this post, so there is no Play tile. The billboards
        # step left and right with a Hex post at the free end, then the three demos in a row of thirds.
        cls, tiles = "more-grid bento duo", [billboard(a), tile(TILES["gda"], "third lead"), tile(TILES["evals"], "third"), billboard(b)] + demos
    else:
        # Two billboards with the tall Play tile beside them, then the two Hex posts as halves and the three demos as thirds.
        cls, tiles = "more-grid bento", [billboard(a), tile(TILES["play"]), billboard(b), tile(TILES["gda"], "half lead"), tile(TILES["evals"], "half")] + demos
    return "\n".join([
        START,
        f'<link rel="stylesheet" href="../../assets/fonts/geist.css?v={V}">',
        f'<link rel="stylesheet" href="../more.css?v={V}">',
        '<section class="more" aria-labelledby="more-head">',
        '<h2 class="more-head" id="more-head">More to read, watch and play</h2>',
        f'<div class="{cls}">', *tiles, "</div>", "</section>",
        f'<script src="../more.js?v={V}" defer></script>',
        END,
    ])


for name in ("more.css", "more.js"):
    assert (here / name).exists(), name
for p in POSTS + list(TILES.values()):
    for key in ("img", "video", "clip"):
        if p.get(key):
            assert (here / "x" / p[key]).resolve().exists(), f'{p["id"]}: missing {p[key]}'
block = re.compile(re.escape("<!-- more:start") + r".*?" + re.escape(END), re.S)
for post, rel in PAGES.items():
    f = here / rel
    text = f.read_text()
    assert len(block.findall(text)) == 1, f"{rel}: expected exactly one more:start … more:end block"
    f.write_text(block.sub(lambda m: grid(post), text))
    print("wrote", rel)
subprocess.run([sys.executable, str(here / "making-network-monitoring-ridiculously-easy" / "build.py")], check=True)
