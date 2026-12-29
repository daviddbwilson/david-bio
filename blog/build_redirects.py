"""Write a small redirect page at each post's old address.

    python3 blog/build_redirects.py

The site is on GitHub Pages, which serves files and cannot send a real redirect. So each old address keeps
a page whose only job is to send the visitor on: an instant refresh (which search engines treat as a
permanent move), a canonical link to the new address, and a script that carries over any #section or ?query.
The page also repeats the post's title, description and share picture, because chat apps and social sites
read those from the address they were given and mostly don't follow the refresh.

Cloudflare sits in front of GitHub Pages and can send a real redirect, so this also writes a small Cloudflare
Worker (_cloudflare/, which GitHub Pages does not publish) that answers each old address with a 301 before the
request reaches GitHub. The pages stay as the fallback if the Worker is ever removed.

To move a post: rename its folder, add "old-folder": "new-folder" to MOVED, run this, and deploy the Worker:

    npx wrangler deploy --config _cloudflare/wrangler.toml

If a post moves twice, point every old name at the newest one. Never delete an entry: other sites still link to it.
"""
import html, json, pathlib, re

here = pathlib.Path(__file__).parent
SITE = "https://david.bio"
MOVED = {
    "aruba-sensors": "designing-aruba-uxi-sensors",
    "making-network-monitoring-ridiculously-easy": "designing-aruba-uxi-sensors",
    "reliable-background-agents": "building-reliable-persistent-ai-agents",
    # Went the other way: the post moved here for a few hours on 2026-12-28, then back to its original address.
    "how-i-made-takeoff-interactive-story": "how-i-made-takeoff",
}

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<!-- Written by blog/build_redirects.py. This post moved to {path} -->
<title>{title}</title>
<link rel="canonical" href="{url}">
<script>location.replace("{path}" + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0; url={path}">
<meta name="description" content="{description}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:image" content="{image}">
<meta property="og:url" content="{url}">
<meta property="og:type" content="article">
<meta name="twitter:card" content="summary_large_image">
<meta name="viewport" content="width=device-width,initial-scale=1">
</head>
<body>
<p>This post has moved to <a href="{path}">{url}</a>.</p>
</body>
</html>
"""


def head(text, pattern):
    m = re.search(pattern, text, re.S)
    assert m, pattern
    return html.unescape(re.sub(r"\s+", " ", m.group(1)).strip())


for old, new in MOVED.items():
    assert new not in MOVED, f"{old} points at {new}, which has itself moved"
    assert not (here / old).exists() or [f.name for f in (here / old).iterdir()] == ["index.html"], f"{old}/ still holds a post"
    page = (here / new / "index.html").read_text()
    path = f"/blog/{new}/"
    assert f'href="{SITE}{path}"' in page, f"{new}: its canonical link should be {SITE}{path}"
    title = head(page, r'property="og:title"\s+content="([^"]*)"')
    description = head(page, r'property="og:description"\s+content="([^"]*)"')
    image = head(page, r'property="og:image"\s+content="([^"]*)"')
    (here / old).mkdir(exist_ok=True)
    (here / old / "index.html").write_text(PAGE.format(
        path=path, url=SITE + path, title=html.escape(title), description=html.escape(description), image=html.escape(image)))
    print(f"/blog/{old}/ -> {path}")


# ---- The Cloudflare Worker: the same list, as real 301s ----
WORKER = """// Written by blog/build_redirects.py from its MOVED list: edit that file, not this one.
// Answers a moved post's old address with a 301 to the new one, keeping the rest of the path and any ?query.
// Anything else is passed through to the site untouched.
const MOVED = {moved};

export default {{
  fetch(request) {{
    const url = new URL(request.url);
    const m = url.pathname.match(/^\\/blog\\/([^/]+)(\\/.*)?$/);
    const to = m && Object.hasOwn(MOVED, m[1]) ? MOVED[m[1]] : null;
    if (!to) return fetch(request);
    const rest = !m[2] || m[2] === "/index.html" ? "/" : m[2];
    url.pathname = "/blog/" + to + rest;
    return Response.redirect(url.toString(), 301);
  }},
}};
"""
TOML = """# Written by blog/build_redirects.py: edit that file, not this one.
# Deploy with: npx wrangler deploy --config _cloudflare/wrangler.toml
name = "david-bio-redirects"
main = "redirects-worker.js"
compatibility_date = "2026-12-01"
workers_dev = false
preview_urls = false
account_id = "{account}"
routes = [
{routes}
]
"""
ACCOUNT = "6f8a4a1c8a93a311972f002e18f2c8ac"   # the Cloudflare account that holds the david.bio zone (an id, not a secret)
cf = here.parent / "_cloudflare"
cf.mkdir(exist_ok=True)
(cf / "redirects-worker.js").write_text(WORKER.format(moved=json.dumps(MOVED, indent=2)))
(cf / "wrangler.toml").write_text(TOML.format(account=ACCOUNT, routes="\n".join(
    f'  {{ pattern = "david.bio/blog/{old}*", zone_name = "david.bio" }},' for old in MOVED)))
print("wrote _cloudflare/redirects-worker.js and wrangler.toml")
