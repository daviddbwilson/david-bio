// Written by blog/build_redirects.py from its MOVED list: edit that file, not this one.
// Answers a moved post's old address with a 301 to the new one, keeping the rest of the path and any ?query.
// Anything else is passed through to the site untouched.
const MOVED = {
  "aruba-sensors": "designing-aruba-uxi-sensors",
  "making-network-monitoring-ridiculously-easy": "designing-aruba-uxi-sensors",
  "reliable-background-agents": "building-reliable-persistent-ai-agents",
  "how-i-made-takeoff-interactive-story": "how-i-made-takeoff"
};

export default {
  fetch(request) {
    const url = new URL(request.url);
    const m = url.pathname.match(/^\/blog\/([^/]+)(\/.*)?$/);
    const to = m && Object.hasOwn(MOVED, m[1]) ? MOVED[m[1]] : null;
    if (!to) return fetch(request);
    const rest = !m[2] || m[2] === "/index.html" ? "/" : m[2];
    url.pathname = "/blog/" + to + rest;
    return Response.redirect(url.toString(), 301);
  },
};
