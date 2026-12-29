/*
 * Behaviour for the grid of links at the foot of each post (see more.css and
 * build_more.py). Two things, both optional: without this file the grid is
 * simply there.
 *
 * 1. Coming alive. A tile gets .live while it is pointed at or focused; on a
 *    phone, where there is no pointing, a billboard or a tile with a clip gets
 *    it while it is in the middle of the screen. more.css does the rest.
 * 2. Arriving. Tiles below the fold wait unseen, then rise and fade in once as
 *    their row scrolls into view.
 */
(function () {
    var root = document.querySelector(".more");
    if (!root || !("IntersectionObserver" in window)) return;
    var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var TOUCH = matchMedia("(hover: none)").matches;
    var plates = [].slice.call(root.querySelectorAll(".plate"));

    /* ---- 1. Coming alive ---- */
    function setLive(a, on) {
        if (a.classList.contains("live") === on) return;
        a.classList.toggle("live", on);
        var v = a.querySelector("video");
        if (!v || REDUCED) return;
        if (on) {
            var p = v.play();
            if (p && p.then) p.then(function () { if (a.classList.contains("live")) a.classList.add("playing"); }).catch(function () {});
        } else {
            a.classList.remove("playing");
            /* Let the clip fade out before rewinding it. */
            setTimeout(function () { if (!a.classList.contains("live")) { v.pause(); try { v.currentTime = 0; } catch (e) {} } }, 380);
        }
    }
    if (TOUCH) {
        /* Billboards and tiles with a clip wake in view; still pictures stay still. */
        var io = new IntersectionObserver(function (es) {
            es.forEach(function (e) { setLive(e.target, e.intersectionRatio >= 0.7); });
        }, { threshold: [0, 0.7, 1] });
        plates.forEach(function (a) { if (a.classList.contains("bb") || a.querySelector("video")) io.observe(a); });
    } else {
        plates.forEach(function (a) {
            a.addEventListener("pointerenter", function () { setLive(a, true); });
            /* A tile is the link itself, or (Takeoff) a box holding two links, so focus is watched as it bubbles. */
            a.addEventListener("pointerleave", function () {
                var f = document.activeElement;
                if (!(a.contains(f) && f.matches(":focus-visible"))) setLive(a, false);
            });
            a.addEventListener("focusin", function (e) { if (e.target.matches(":focus-visible")) setLive(a, true); });
            a.addEventListener("focusout", function (e) { if (!a.contains(e.relatedTarget) && !a.matches(":hover")) setLive(a, false); });
        });
    }

    /*
     * ---- 2. Arriving ----
     * Tiles that cross the line together come in left to right, top to bottom,
     * with gaps that shrink (90, 60, 40, 30ms), so a row reads as one wave and
     * never takes long. Anything already on screen when the page loads is left
     * alone, so nothing blinks out and back in.
     */
    var GAPS = [0, 90, 150, 190, 220];
    var items = [].slice.call(root.querySelectorAll(".more-head")).concat(plates).filter(function (el) {
        return el.getBoundingClientRect().top > innerHeight;
    });
    if (!items.length) return;
    items.forEach(function (el) { el.classList.add("enter-wait"); });
    var eo = new IntersectionObserver(function (es) {
        /* Anything already scrolled past (a jump to the end of the page) is simply there: no show when the reader scrolls back up. */
        items.forEach(function (el) {
            if (el.classList.contains("enter-wait") && el.getBoundingClientRect().bottom < 0) { eo.unobserve(el); el.classList.remove("enter-wait"); }
        });
        var batch = es.filter(function (e) { return e.isIntersecting && e.target.classList.contains("enter-wait"); })
            .map(function (e) { return { el: e.target, r: e.boundingClientRect }; });
        batch.sort(function (a, b) { return (a.r.top - b.r.top) || (a.r.left - b.r.left); });
        var i = 0;
        batch.forEach(function (b) {
            eo.unobserve(b.el);
            /* The heading belongs to the first tile's beat; it doesn't take a turn of its own. */
            var d = b.el.classList.contains("more-head") ? 0 : GAPS[Math.min(i++, GAPS.length - 1)];
            b.el.style.setProperty("--d", d + "ms");
            b.el.classList.remove("enter-wait");
            b.el.classList.add("enter-in");
        });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    items.forEach(function (el) { eo.observe(el); });
    /* Once a tile has arrived, drop the class so hover and focus behave exactly as before. */
    root.addEventListener("animationend", function (e) {
        if (e.animationName !== "more-enter" && e.animationName !== "more-fade") return;
        if (!e.target.classList.contains("enter-in")) return;
        e.target.classList.remove("enter-in");
        e.target.style.removeProperty("--d");
    });
})();
