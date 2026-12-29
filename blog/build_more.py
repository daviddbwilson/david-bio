"""Write the "More of my work" grid into the foot of every blog post.

    python3 blog/build_more.py

Each post carries a block between two marker comments:

    <!-- more:start ... -->  ...  <!-- more:end -->

This script rewrites what is between them, so edit the words, pictures and order here and never in the
posts. A new post needs the two markers pasted where the grid should go (after the article, outside any
element whose links or paragraphs are styled), an entry in POSTS, and an entry in PAGES.

The sensors post is itself generated, so its block lives in designing-aruba-uxi-sensors/page.template.html and this
script runs designing-aruba-uxi-sensors/build.py afterwards.

Styles are in more.css and the hover and scroll-in are in more.js. Change either and bump V below, or
returning visitors keep the copy their browser cached.
"""
import html, pathlib, re, subprocess, sys

here = pathlib.Path(__file__).parent
V = "20261229d"                      # cache version for more.css, more.js and the font file
CARDS = "../../assets/cards/"       # the home page's card pictures, reused
MORE = "../../assets/more/"         # pictures made for the billboards

ICONS = {
    "video": '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 3.79c0-.71.52-1.29 1.17-1.29h4.66c.65 0 1.17.58 1.17 1.29v6.42c0 .71-.52 1.29-1.17 1.29H2.67c-.65 0-1.17-.58-1.17-1.29V3.79Z"/><path d="m8.87 5.7 2.67-1.14c.44-.19.96.09.96.51v3.86c0 .42-.52.7-.96.51L8.87 8.3a.56.56 0 0 1-.37-.51V6.21c0-.22.14-.41.37-.51Z"/></svg>',
    "post": '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 1.5h7a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z"/><path d="M5 4.75h4M5 7h4M5 9.25h2.25"/></svg>',
    "game": '<svg viewBox="1.5 1.5 21 21" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 6h10a4 4 0 0 1 3.95 3.37l.95 6.1A2.75 2.75 0 0 1 17.2 17.3l-1.8-1.7a2 2 0 0 0-1.37-.55H9.97a2 2 0 0 0-1.37.55L6.8 17.3A2.75 2.75 0 0 1 2.1 15.47l.95-6.1A4 4 0 0 1 7 6Z"/><path d="M6.5 10.5h3M8 9v3"/><circle cx="15.5" cy="12" r=".55" fill="currentColor"/><circle cx="17.6" cy="9.6" r=".55" fill="currentColor"/></svg>',
    "next": '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 7h9M7.75 3.25 11.5 7l-3.75 3.75"/></svg>',
    "out": '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 8.9V3M11 3H5.1M11 3 3 11"/></svg>',
}

# Every tile says two things and no more: where the work was done (a quiet line), and one fact about it.
# Nothing says what kind of link it is except a small icon in the corner.

# The posts, one billboard each.
#   where, rel         the quiet line: the company, and what it is to me
#   title, meta        the post's headline and reading time; meta should match the time shown on the post itself
#   play               Takeoff only: the game's address. The billboard then opens the game, with a second link to the post.
#   img, ar            the picture and its shape (width / height)
#   tone               the colour the picture fades into, behind the words; light=True when that colour is pale
#   fx, fy             the point of the picture kept in view when it is cropped
#   ox, oy             the point the slow push-in heads for while the billboard is pointed at
#   event              the post's own small animation, drawn over the picture (see "Each post's own small event" in more.css)
POSTS = {p["id"]: p for p in [
    dict(id="sensors", url="/blog/designing-aruba-uxi-sensors/", where="Cape Networks", rel="my first company",
         title="What it took to make network monitoring ridiculously easy", meta="17 min read",
         img=MORE + "sensors-office.webp", ar=2, tone="#e6e6e8", light=True, fx="100%", fy="50%", ox="73%", oy="62%",
         event='<i class="fx fx-led" aria-hidden="true"></i>',
         alt="A slim white sensor on the wall of a bright office."),
    dict(id="takeoff", url="/blog/how-i-made-takeoff/", play="https://takeoff.david.bio/", where="Personal project", rel="",
         title="Takeoff, an interactive short story", play_meta="5–10 min", read="How I made it in six evenings",
         img=MORE + "takeoff-paper.webp", ar=1.7778, tone="#ebe6d8", light=True, fx="60%", fy="50%", ox="49%", oy="50%",
         event='<i class="fx fx-ping" aria-hidden="true"></i><i class="fx fx-ping b" aria-hidden="true"></i>',
         alt="The game's first room, sketched in pencil on cream paper: a small round drone among docking clamps."),
    dict(id="agents", url="/blog/building-reliable-persistent-ai-agents/", where="Hunch", rel="my second company",
         title="Lessons from Building Reliable Persistent Agents", meta="15 min read",
         img=CARDS + "04-agents-office.webp", ar=1.3333, tone="#0b130e", fx="30%", fy="50%", ox="34%", oy="50%",
         event='<i class="fx fx-glow" aria-hidden="true"></i>',
         alt="An empty office at night, lit by one green terminal."),
]}

# The smaller tiles: work linked from the home page.
#   title              the one fact. Keep title under about 55 characters: it gets two lines on a phone.
#   where, rel         as for the posts; rel only where the fact alone would not say what the thing is (dropped on a phone)
#   icon, cta          the corner icon says what the link opens; pointed at, it opens out into cta, the next step in words
#   cls                frame: the picture hangs whole from the top of the tile, as the clip does, so the clip can start on it.
#   num                no picture: the tile's art is this before-and-after pair, set large. The second number counts down when pointed at.
#   on_light           the picture is pale behind the icon, so the icon's disc is darker
TILES = {t["id"]: t for t in [
    dict(id="gda", url="https://hex.tech/blog/introducing-generative-data-apps/", cta="Watch the launch video", icon="video",
         where="Hex", title="Generative data apps: prototype to launch in two months",
         img=MORE + "gda-sofa.webp?v=2", clip=MORE + "gda-moments.mp4?v=2", ar=2, tone="#1b1819", cls="frame",
         alt="David and Olivia on a sofa in the Hex launch video, David mid-sentence."),
    dict(id="evals", url="https://hex.tech/blog/we-used-evals-to-improve-ai-feature/", cta="Read the post", icon="post",
         where="Hex", title="1,800 evals to cut wrong AI edits", num=(21, 3), tone="#1d1320",
         label="Hex: 1,800 evals cut wrong AI edits from 21% to 3%"),
    dict(id="hunch", url="https://x.com/Scobleizer/status/1784743064541757913", cta="Watch the demo", icon="video",
         where="Hunch", rel="our AI canvas", title="Winner of Latent Space’s AI UX award",
         img=CARDS + "03-hunch-canvas.webp", ar=1.4625, tone="#1a1a1a", fx="78%", fy="18%", ox="80%", oy="30%", on_light=True,
         alt="The Hunch canvas: a meeting video flows through transcription and summary blocks into a product brief."),
    dict(id="rewind", url="https://www.youtube.com/watch?v=gTQG0SfJb9Y", cta="Watch the talk", icon="video",
         where="Hunch", title="LinkedIn Rewind: 330K users in two weeks",
         img=CARDS + "05-rewind-cards.webp", ar=1.4652, tone="#1b1918", fx="30%", fy="12%",
         alt="Three overlapping LinkedIn Rewind cards, each summing up a person's year."),
    dict(id="neon", url="https://neon.ac/preview", cta="Watch the demo", icon="video",
         where="Hunch", rel="where we started", title="Neon: instant data exploration",
         img=CARDS + "02-neon-canvas.webp", ar=1.4625, tone="#1f1c14", fx="8%", fy="46%", on_light=True,
         alt="Neon: a bar chart of sales by state, with one filter highlighted in pink across every other chart."),
]}

# What each post offers, nearest in kind first: (first billboard, the tile beside it, the tile beside the second
# billboard, second billboard, then the row of three). A reader who has just finished a making-of is shown the other
# making-of first; one who has just read about agents gets the evals beside it.
ORDER = {
    "sensors": ("takeoff", "gda", "evals", "agents", ("hunch", "rewind", "neon")),
    "agents": ("takeoff", "evals", "gda", "sensors", ("hunch", "rewind", "neon")),
    "takeoff": ("sensors", "gda", "evals", "agents", ("rewind", "hunch", "neon")),
}

# Which file holds each post's block.
PAGES = {
    "sensors": "designing-aruba-uxi-sensors/page.template.html",
    "takeoff": "how-i-made-takeoff/index.html",
    "agents": "building-reliable-persistent-ai-agents/index.html",
}

START = "<!-- more:start (written by blog/build_more.py: edit that file, not this block) -->"
END = "<!-- more:end -->"
esc = lambda t: html.escape(t, quote=True)


def style(p):
    fx, fy = p.get("fx", "50%"), p.get("fy", "50%")
    return f'--tone:{p["tone"]};--ar:{p.get("ar", 1)};--fx:{fx};--fy:{fy};--ox:{p.get("ox", fx)};--oy:{p.get("oy", fy)}'


def picture(p, event=""):
    # "clip" is a short silent film that takes over the whole tile while it is pointed at.
    if p.get("num"):
        a, b = p["num"]
        return (f'<div class="art num" aria-hidden="true"><p class="n"><span class="was">{a}%</span><span class="to">→</span>'
                f'<span class="now" style="--from:{a};--n:{b}"><i></i>%</span></p></div>')
    tag = '<video src="{}" muted loop playsinline preload="none" aria-hidden="true"></video>'
    clip = f'<div class="clip">{tag.format(p["clip"])}</div>' if p.get("clip") else ""
    return (f'<div class="art"><div class="pic"><div class="zoom"><img src="{p["img"]}" alt="{esc(p["alt"])}" loading="lazy" decoding="async">'
            f'</div>{event}</div>{clip}</div>')


def eyebrow(p):
    rel = f'<span class="rel"> · {esc(p["rel"])}</span>' if p.get("rel") else ""
    return f'<p class="eb">{esc(p["where"])}{rel}</p>'


def billboard(p):
    cls = "plate bb" + (" light" if p.get("light") else "")
    # The arrow that arrives when a billboard is pointed at. A post's says what to do; Takeoff's own buttons already do.
    go = (f'<span class="go" aria-hidden="true">{ICONS["out"]}</span>' if p.get("play") else
          f'<span class="go lab" aria-hidden="true">Read the post{ICONS["next"]}</span>')
    if p.get("play"):
        # Two links on one tile: the whole face opens the game, and a text link beside the button opens the post about it.
        return (f'<div class="{cls} two" style="{style(p)}">{picture(p, p["event"])}'
                f'<a class="cover" href="{p["play"]}" target="_blank" rel="noopener" aria-label="Play {esc(p["title"])} ({p["play_meta"]})"></a>'
                f'<div class="copy">{eyebrow(p)}<h3 class="t">{esc(p["title"])}</h3>'
                f'<p class="acts"><span class="btn" aria-hidden="true">{ICONS["game"]}Play<span class="m"> · {p["play_meta"]}</span></span>'
                f'<a class="alt" href="{p["url"]}">{esc(p["read"])}{ICONS["next"]}</a></p></div>{go}</div>')
    return (f'<a class="{cls}" href="{p["url"]}" style="{style(p)}">{picture(p, p["event"])}'
            f'<div class="copy">{eyebrow(p)}<h3 class="t">{esc(p["title"])}</h3><p class="m">{p["meta"]}</p></div>{go}</a>')


def tile(t, extra=""):
    cls = " ".join(filter(None, ["plate sm", "on-light" if t.get("on_light") else "", t.get("cls", ""), extra]))
    kind = f'<span class="kind">{ICONS[t["icon"]]}<span class="lab">{esc(t["cta"])}{ICONS["out"]}</span></span>'
    label = f' aria-label="{esc(t["label"])}"' if t.get("label") else ""
    return (f'<a class="{cls}" href="{t["url"]}" target="_blank" rel="noopener"{label} style="{style(t)}">{picture(t)}{kind}'
            f'<div class="copy">{eyebrow(t)}<h3 class="t">{esc(t["title"])}</h3></div></a>')


def grid(current):
    # Twelve columns: a billboard with a tile beside it, the same again mirrored, then a row of three.
    # On a phone the billboards come first and the first tile (.lead) runs the full width, so five tiles leave no orphan.
    a, x, y, b, row = ORDER[current]
    assert current not in (a, b), current
    tiles = [billboard(POSTS[a]), tile(TILES[x], "lead"), tile(TILES[y]), billboard(POSTS[b])] + [tile(TILES[k]) for k in row]
    return "\n".join([
        START,
        f'<link rel="stylesheet" href="../../assets/fonts/geist.css?v={V}">',
        f'<link rel="stylesheet" href="../more.css?v={V}">',
        '<section class="more" aria-labelledby="more-head">',
        '<h2 class="more-head" id="more-head">More of my work</h2>',
        '<div class="more-grid bento">', *tiles, "</div>", "</section>",
        f'<script src="../more.js?v={V}" defer></script>',
        END,
    ])


for name in ("more.css", "more.js"):
    assert (here / name).exists(), name
for p in list(POSTS.values()) + list(TILES.values()):
    for key in ("img", "video", "clip"):
        if p.get(key):
            assert (here / "x" / p[key].split("?")[0]).resolve().exists(), f'{p["id"]}: missing {p[key]}'
block = re.compile(re.escape("<!-- more:start") + r".*?" + re.escape(END), re.S)
for post, rel in PAGES.items():
    f = here / rel
    text = f.read_text()
    assert len(block.findall(text)) == 1, f"{rel}: expected exactly one more:start … more:end block"
    f.write_text(block.sub(lambda m: grid(post), text))
    print("wrote", rel)
subprocess.run([sys.executable, str(here / "designing-aruba-uxi-sensors" / "build.py")], check=True)
