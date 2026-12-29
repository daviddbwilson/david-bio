"""Build index.html for this post from article.md.

    python3 build.py

article.md is the text of the post and the file to edit; index.html is generated, so do not edit it by hand.
The page copies the look of ../how-i-made-takeoff/ (same colours, fonts and four text sizes) and has no
dependencies beyond the two web fonts. Needs macOS `sips` to read image sizes.

The markdown it understands is only what the post uses: one "> " note (shown at the foot of the page), #/##/### headings, paragraphs,
"- " and "1. " lists, **bold**, _italic_, [links](url), and an image line optionally followed by a *caption* line.
An image whose file ends in .mp4 becomes a silent looping video with img/<name>-poster.jpg as its still.
"""
import html, pathlib, re, subprocess

here = pathlib.Path(__file__).parent
URL = "https://david.bio/blog/designing-aruba-uxi-sensors/"
DESCRIPTION = ("Our customers had just installed a network, and we wanted them to install more equipment to tell them how well "
               "they're doing. It had to be ridiculously easy. How we designed the Aruba UXI sensors, written in 2020.")
# The browser tab and search-result title. Search results show about 60 characters, so it leads with the subject,
# which the headline never names. The headline on the page and on share cards stays the title from article.md.
SEARCH_TITLE = "Designing the Aruba UXI sensors at Cape Networks – David Wilson"
META = "First published on the Aruba blog in 2020 · 17 min read"
OG_IMAGE = "img/hero.jpg"
# How wide each picture runs. Anything not listed sits in the 680px reading column.
WIDE = {"hero.jpg", "environments.jpg", "directions.jpg", "one-week.jpg", "vents.jpg", "pcb-placement.jpg"}   # 960px
NARROW = {"toddler.jpg": 300, "app-setup.gif": 340}                                                           # portrait: capped width in px
EAGER = {"hero.jpg"}                                                                                          # above the fold, so not lazy-loaded


def size(name):
    out = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(here / "img" / name)], capture_output=True, text=True).stdout
    w, h = (int(x) for x in re.findall(r"pixel(?:Width|Height): (\d+)", out))
    return w, h


def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w/])_([^_\s][^_]*)_(?!\w)", r"<em>\1</em>", t)
    t = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', t)
    return t


def slug(t):
    return re.sub(r"[^a-z0-9]+", "-", re.sub(r"^\d+\.\s*", "", t).lower()).strip("-")


def figure(alt, src, caption):
    name = src.split("/")[-1]
    cls = "wide" if name in WIDE else "narrow" if name in NARROW else ""
    style = f' style="--cap:{NARROW[name]}px"' if name in NARROW else ""
    alt = html.escape(alt, quote=True)
    if name.endswith(".mp4"):
        poster = name[:-4] + "-poster.jpg"; w, h = size(poster)
        media = f'<video src="{src}" poster="img/{poster}" width="{w}" height="{h}" autoplay loop muted playsinline aria-label="{alt}"></video>'
    else:
        w, h = size(name)
        lazy = "" if name in EAGER else ' loading="lazy"'
        media = f'<img src="{src}" width="{w}" height="{h}" alt="{alt}"{lazy}>'
    cap = f"<figcaption>{inline(caption)}</figcaption>" if caption else ""
    return f'<figure{f" class={chr(34)}{cls}{chr(34)}" if cls else ""}{style}>{media}{cap}</figure>'


blocks = re.split(r"\n\s*\n", (here / "article.md").read_text().strip())
note = title = ""; body = []
for b in blocks:
    lines = b.split("\n")
    if b.startswith("> "): note = inline(" ".join(l[2:] for l in lines))
    elif b.startswith("# "): title = b[2:]
    elif b.startswith("### "): body.append(f'<h3 id="{slug(b[4:])}">{inline(b[4:])}</h3>')
    elif b.startswith("## "): body.append(f'<h2 id="{slug(b[3:])}">{inline(b[3:])}</h2>')
    elif b.startswith("!["):
        alt, src = re.match(r"!\[([^\]]*)\]\(([^)]+)\)", lines[0]).groups()
        caption = lines[1].strip("*") if len(lines) > 1 else ""
        body.append(figure(alt, src, caption))
    elif all(l.startswith("- ") for l in lines): body.append("<ul>\n" + "\n".join(f"  <li>{inline(l[2:])}</li>" for l in lines) + "\n</ul>")
    elif all(re.match(r"\d+\. ", l) for l in lines): body.append("<ol>\n" + "\n".join(f"  <li>{inline(re.sub(r'^\d+\. ', '', l))}</li>" for l in lines) + "\n</ol>")
    else: body.append(f"<p>{inline(' '.join(lines))}</p>")
assert note and title, "article.md needs a '> ' note and a '# ' title"

t = html.escape(title, quote=True)
page = (here / "page.template.html").read_text()
for key, value in {"SEARCH_TITLE": html.escape(SEARCH_TITLE, quote=True), "TITLE": t, "DESCRIPTION": html.escape(DESCRIPTION, quote=True), "URL": URL, "OG_IMAGE": URL + OG_IMAGE,
                   "NOTE": note, "META": META, "BODY": "\n\n".join(body)}.items():
    assert "{{" + key + "}}" in page, key
    page = page.replace("{{" + key + "}}", value)
(here / "index.html").write_text(page)
words = len(re.sub(r"!\[[^\]]*\]\([^)]*\)", "", (here / "article.md").read_text()).split())
print(f"wrote index.html: {len(body)} blocks, {sum(b.startswith('<figure') for b in body)} figures, about {words} words")
