# CLAUDE.md - david.bio

## Content Sync Requirement

**CRITICAL:** When making ANY changes to website copy in `index.html`, you MUST also update `website copy.md` to keep it in sync. This file serves as the canonical plain-text version of all website content.

After editing `index.html`:
1. Extract the updated copy from the HTML
2. Update `website copy.md` with the matching content
3. Verify both files reflect the same text

This ensures the markdown file can be used as a reference for AI tools, content reviews, and future editing without parsing HTML.

## The grid at the foot of blog posts

Every post ends with the same "More to read, watch and play" grid: the other posts as wide billboards, then smaller tiles for work linked from the home page.

- The words, pictures and order live in `blog/build_more.py`. Run `python3 blog/build_more.py` after editing it; it rewrites the block between the `<!-- more:start -->` and `<!-- more:end -->` markers in each post (and rebuilds the sensors post, whose page is generated). Never edit that block by hand.
- Styles are in `blog/more.css`, hover and scroll-in in `blog/more.js`. After changing either, bump `V` in `build_more.py` and re-run it, or returning visitors keep their cached copy.
- A tile can play a clip over its whole face while pointed at (or centred, on a phone): give it `clip=` in `TILES`. The Generative Data Apps tile's clip is cut from Hex's launch video by `blog/cut_gda_clip.py`; the moments and crops are listed at the top of that file.
- A new post needs the two markers, an entry in `POSTS` and an entry in `PAGES`. If a post's title or reading time changes, update its entry in `POSTS` too.

## Post addresses

Each post lives in `blog/<slug>/`, and the slug is its public address, so choose it for a reader and a search engine: the post's subject in plain words, not a project nickname.

- GitHub Pages can't send a real redirect. When a post moves, its old folder keeps a small page that forwards visitors and search engines to the new address. `blog/build_redirects.py` writes those pages from its `MOVED` list; run it after renaming a folder, and never delete an entry or an old folder.
- A move also touches `sitemap.xml`, `llms.txt`, `cards.js`, `index.html`, `website copy.md`, the post's own canonical and `og:url` tags, and `POSTS` and `PAGES` in `blog/build_more.py`. Search the repo for the old slug and expect to find it only in `build_redirects.py` and the forwarding pages.
- The Takeoff game (`~/code/takeoff`) links to its making-of post from the pause screen.
