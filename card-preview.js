/*
 * Link previews for the home page.
 *
 * Any element with data-card="key", where key exists in cards.js, gets a
 * preview. With a mouse, an image card rises out of the hovered word and
 * sways on a springy stem as the pointer moves. On touch devices, a tap opens
 * the same picture in a sheet at the bottom of the screen, and the page
 * shrinks back behind it. Swiping the sheet sideways (or the left and right
 * arrow keys) moves to the next or the previous preview on the page.
 *
 * Without this script every link is still an ordinary link.
 */
(function () {
    "use strict";

    var cards = window.DB_CARDS || {};
    var triggers = Array.prototype.filter.call(
        document.querySelectorAll("[data-card]"),
        function (el) {
            return cards[el.getAttribute("data-card")];
        }
    );
    if (!triggers.length) return;

    var canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    var ICONS = {
        video:
            '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M1.5 3.79c0-.71.52-1.29 1.17-1.29h4.66c.65 0 1.17.58 1.17 1.29v6.42c0 .71-.52 1.29-1.17 1.29H2.67c-.65 0-1.17-.58-1.17-1.29V3.79Z"/>' +
            '<path d="m8.87 5.7 2.67-1.14c.44-.19.96.09.96.51v3.86c0 .42-.52.7-.96.51L8.87 8.3a.56.56 0 0 1-.37-.51V6.21c0-.22.14-.41.37-.51Z"/>' +
            "</svg>",
        post:
            '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M3.5 1.5h7a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z"/>' +
            '<path d="M5 4.75h4M5 7h4M5 9.25h2.25"/>' +
            "</svg>",
        play:
            '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M4.25 2.9v8.2c0 .45.5.72.88.48l6.3-4.1a.57.57 0 0 0 0-.96l-6.3-4.1a.57.57 0 0 0-.88.48Z"/>' +
            "</svg>",
        // GitHub's mark, for a link to a repository. Filled, where the others
        // are drawn in line, because the mark is a silhouette.
        github:
            '<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" stroke="none" aria-hidden="true">' +
            '<path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/>' +
            "</svg>",
        // An arrow pointing up and to the right: a link to a website.
        site:
            '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M11.5 9.39V2.5M11.5 2.5H4.61M11.5 2.5 2.5 11.5"/>' +
            "</svg>",
        // A game controller, drawn on a 24 grid and cropped so it reads at the
        // same size as the other 14px icons.
        game:
            '<svg viewBox="1.5 1.5 21 21" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M7 6h10a4 4 0 0 1 3.95 3.37l.95 6.1A2.75 2.75 0 0 1 17.2 17.3l-1.8-1.7a2 2 0 0 0-1.37-.55H9.97a2 2 0 0 0-1.37.55L6.8 17.3A2.75 2.75 0 0 1 2.1 15.47l.95-6.1A4 4 0 0 1 7 6Z"/>' +
            '<path d="M6.5 10.5h3M8 9v3"/>' +
            '<circle cx="15.5" cy="12" r=".55" fill="currentColor"/>' +
            '<circle cx="17.6" cy="9.6" r=".55" fill="currentColor"/>' +
            "</svg>",
    };

    function cardFor(el) {
        return cards[el.getAttribute("data-card")];
    }

    // A caption is usually plain words, but can be a function that makes
    // them, or a list of versions, longest first.
    function captionOptions(card) {
        var caption = card.caption;
        if (typeof caption === "function") caption = caption();
        if (!caption) return [];
        return Array.isArray(caption) ? caption : [caption];
    }

    function captionOf(card) {
        return captionOptions(card)[0] || "";
    }

    // What screen readers hear. A picture-only card keeps its alt text beside
    // the caption, and "(!!!)" isn't read out.
    function descriptionOf(card) {
        var caption = captionOf(card).replace(/\(!+\)/g, "");
        return [kindOf(card), card.url ? caption || card.alt : [String(card.alt || "").replace(/\.$/, ""), caption].filter(Boolean).join(". ")]
            .filter(Boolean)
            .join(": ");
    }

    // A caption can change after the page loads (the time, the weather).
    function refreshDescription(el) {
        var desc = document.getElementById("card-desc-" + el.getAttribute("data-card"));
        if (desc) desc.textContent = descriptionOf(cardFor(el));
    }

    // Use the first version that fits on two lines. A caption never runs to
    // three: the card is too small for it.
    function fitCaption(el, options) {
        var lineHeight = parseFloat(getComputedStyle(el).lineHeight);
        for (var i = 0; i < options.length; i++) {
            el.textContent = options[i];
            // offsetHeight ignores the card's tilt and scale, which change while it's
            // moving between words.
            if (!lineHeight || el.offsetHeight <= lineHeight * 2.5) return;
        }
    }

    function isLink(el) {
        return el.tagName === "A";
    }

    // A mouse or trackpad gets the hover card; everything else gets the drawer.
    function useCard() {
        return canHover.matches;
    }

    /* ---- Set up each trigger ---------------------------------------- */

    // What the link is, in words, for screen readers: "Demo video", "Blog post".
    function kindOf(card) {
        if (!card.url || !card.badge) return "";
        var isVideo = card.icon === "video" && !/video/i.test(card.badge);
        return card.badge + (isVideo ? " video" : "");
    }

    // Captions for screen readers, referenced with aria-describedby.
    var descriptions = document.createElement("div");
    descriptions.hidden = true;

    triggers.forEach(function (el) {
        var key = el.getAttribute("data-card");
        var card = cards[key];

        if (isLink(el)) {
            if (card.url) el.setAttribute("href", card.url);
        } else {
            // A card with no link: make the word reachable by keyboard.
            el.tabIndex = 0;
        }
        // A quiet card leaves its word looking like ordinary text.
        el.classList.add(card.quiet ? "card-quiet" : "card-link");

        if (descriptionOf(card)) {
            var desc = document.createElement("span");
            desc.id = "card-desc-" + key;
            desc.textContent = descriptionOf(card);
            descriptions.appendChild(desc);
            el.setAttribute("aria-describedby", desc.id);
        }

        el.addEventListener("pointerenter", function (e) {
            if (e.pointerType === "mouse" && useCard()) showCard(el, e);
        });
        el.addEventListener("pointermove", function (e) {
            if (shown === el && e.pointerType === "mouse") aim(e);
        });
        el.addEventListener("pointerleave", function () {
            if (shown === el) hideCard();
        });
        el.addEventListener("focus", function () {
            if (useCard() && el.matches(":focus-visible")) showCard(el, null);
        });
        el.addEventListener("blur", function () {
            if (shown === el) hideCard();
        });
        if (!isLink(el)) {
            el.addEventListener("keydown", function (e) {
                if ((e.key === "Enter" || e.key === " ") && !useCard()) {
                    e.preventDefault();
                    openDrawer(el);
                }
            });
        }
    });
    document.body.appendChild(descriptions);

    /* ---- Images and clips: fetched once the page has loaded ---------- */

    var warmVideos = [];

    // Take the looping video or the panning sheet, if there is one, out of
    // a figure.
    function stopVideo(root) {
        var pan = root && root.querySelector(".preview-pan");
        if (pan) pan.remove();
        var video = root && root.querySelector(".preview-media video");
        if (!video) return;
        video.pause();
        video.removeAttribute("src");
        video.load();
        video.remove();
    }

    // Fetch the previews ahead of the first hover or tap, so that even the
    // first one appears at once. Nothing is fetched until the page itself has
    // loaded and the browser is idle, so this never competes with the page.
    //
    // The stills are small and everyone gets them then. The clips come to a
    // few MB together, so they are fetched ahead only where there is a mouse
    // (hovering costs nothing, and people sweep across several links) and the
    // visitor hasn't asked their browser to save data. On a phone they wait
    // for the first tap, which is at least a sign of interest.
    var warmedImages = false;
    var warmedVideos = false;
    function warm(withVideos) {
        var images = !warmedImages;
        var videos = withVideos && !warmedVideos && !reduceMotion.matches;
        if (!images && !videos) return;
        warmedImages = true;
        if (videos) warmedVideos = true;
        var idle =
            window.requestIdleCallback ||
            function (fn) {
                return setTimeout(fn, 300);
            };
        idle(function () {
            Object.keys(cards).forEach(function (key) {
                if (images) {
                    if (cards[key].image) new Image().src = cards[key].image;
                    if (cards[key].pan && !reduceMotion.matches) {
                        new Image().src = cards[key].pan.image;
                    }
                }
                if (videos && cards[key].video) {
                    // Fetched here so the browser has it cached when asked.
                    var v = document.createElement("video");
                    v.muted = true;
                    v.preload = "auto";
                    v.src = cards[key].video;
                    warmVideos.push(v);
                }
            });
        });
    }
    // After the first hover or tap: everything that is still missing.
    function warmImages() {
        warm(true);
    }
    function warmAhead() {
        var net = navigator.connection;
        var sparing = net && (net.saveData || /(^|-)2g$/.test(net.effectiveType || ""));
        warm(canHover.matches && !sparing);
    }
    if (document.readyState === "complete") warmAhead();
    else window.addEventListener("load", warmAhead, { once: true });

    // The picture itself: image, with the badge and caption laid over it.
    function figureMarkup() {
        return (
            '<div class="preview-figure">' +
            '<div class="preview-media"><img alt="" decoding="async" draggable="false" /></div>' +
            '<span class="preview-badge"></span>' +
            '<p class="preview-caption"></p>' +
            "</div>"
        );
    }

    // Whether a "#rrggbb" tone is pale enough that white words would vanish on it.
    function isPale(tone) {
        var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(tone || "");
        if (!m) return false;
        var r = parseInt(m[1], 16), g = parseInt(m[2], 16), b = parseInt(m[3], 16);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b > 160;
    }

    // Put a card's image, badge and caption into a figure.
    function fill(root, card, onResize) {
        var figure = root.querySelector(".preview-figure");
        var media = figure.querySelector(".preview-media");
        var img = media.querySelector("img");
        var badge = figure.querySelector(".preview-badge");
        var caption = figure.querySelector(".preview-caption");

        var captions = captionOptions(card);
        var words = captions[0] || "";
        figure.style.setProperty("--tone", card.tone || "#161616");
        figure.classList.toggle("no-image", !card.image);
        figure.classList.toggle("no-caption", !words);
        figure.classList.toggle("on-light", Boolean(card.light));
        // A pale tone (Takeoff's white paper) needs dark words on it.
        figure.classList.toggle("tone-light", isPale(card.tone));
        figure.classList.toggle("full-bleed", Boolean(card.fullBleed));
        figure.classList.toggle(
            "badge-bottom",
            card.badgeAt === "bottom"
        );
        img.style.objectPosition = card.focus || "";
        figure.classList.toggle("has-video", Boolean(card.video));
        media.classList.remove("is-loaded");
        img.removeAttribute("src");
        stopVideo(root);
        if (card.image) {
            media.hidden = false;
            media.style.aspectRatio =
                card.width && card.height
                    ? card.width + " / " + card.height
                    : "";
            img.alt = card.alt || "";
            img.onload = function () {
                media.classList.add("is-loaded");
                if (onResize) onResize();
            };
            img.onerror = function () {
                media.hidden = true;
                figure.classList.add("no-image");
                if (onResize) onResize();
            };
            img.src = card.image;
            // The image stays underneath as the poster; the video fades in
            // over it once it is playing. If it can't play, the image stays.
            if (card.video && !reduceMotion.matches) {
                var video = document.createElement("video");
                video.muted = true;
                video.loop = true;
                video.playsInline = true;
                video.setAttribute("muted", "");
                video.setAttribute("playsinline", "");
                video.setAttribute("aria-hidden", "true");
                video.preload = "auto";
                video.style.objectPosition = card.focus || "";
                video.addEventListener("playing", function () {
                    video.classList.add("is-playing");
                });
                video.src = card.video;
                media.appendChild(video);
                var playing = video.play();
                if (playing && playing.catch) playing.catch(function () {});
            }
            // A sheet of pictures, repeated in every direction, drifts up
            // and to the left under the card. It starts where the image is,
            // and after moving a whole number of sheets it is back where it
            // began, so the loop has no join.
            if (card.pan && !reduceMotion.matches) {
                var sheet = card.pan;
                var down = sheet.down || 1;
                // Two sheets wide, and tall enough to cover the card for the
                // whole journey.
                var rows = down + 2;
                var pan = document.createElement("div");
                pan.className = "preview-pan";
                pan.setAttribute("aria-hidden", "true");
                pan.style.width = sheet.across * 200 + "%";
                pan.style.aspectRatio =
                    sheet.width * 2 + " / " + sheet.height * rows;
                pan.style.backgroundImage = 'url("' + sheet.image + '")';
                pan.style.backgroundSize = "50% " + 100 / rows + "%";
                pan.style.setProperty("--pan-x", "-50%");
                pan.style.setProperty("--pan-y", (-100 * down) / rows + "%");
                pan.style.animationDuration = (sheet.seconds || 40) + "s";
                var tile = new Image();
                tile.onload = function () {
                    pan.classList.add("is-playing");
                };
                tile.src = sheet.image;
                media.appendChild(pan);
            }
        } else {
            media.hidden = true;
        }

        var showBadge = Boolean(card.url && card.badge);
        badge.hidden = !showBadge;
        badge.innerHTML = "";
        if (showBadge) {
            badge.appendChild(document.createTextNode(card.badge));
            if (ICONS[card.icon]) {
                badge.insertAdjacentHTML("beforeend", ICONS[card.icon]);
            }
        }
        fitCaption(caption, captions);
        // A bottom badge stands on the caption, so it needs the caption's
        // height (one line or two). Until the card is laid out, the
        // stylesheet assumes one line.
        if (caption.offsetHeight) {
            figure.style.setProperty("--caption-h", caption.offsetHeight + "px");
        } else {
            figure.style.removeProperty("--caption-h");
        }
    }

    /* ---- Mouse: a card on a springy stem ------------------------------
     *
     * The card stands on a point just above the hovered word (the "foot").
     * The foot is pulled toward a spot between the word and the pointer by a
     * spring, so it keeps close to the word and follows the pointer loosely.
     * The card pivots about the foot: when the foot moves, the top of the card
     * lags behind and then swings back, like a reed. Moving to another word
     * carries the same card across, with the same momentum.
     */

    var GAP = 12; // px between the word and the card
    var EDGE = 10; // px kept clear of the window edge
    var FOLLOW = 0.55; // how far the foot goes toward the pointer (0 = stays put)
    var FOOT = { stiffness: 210, damping: 21 }; // settles quickly, tiny overshoot
    var SWAY = { stiffness: 170, damping: 19 }; // one soft swing back, no ringing
    var POP = { stiffness: 320, damping: 24 }; // growing out of the word
    var LEAN_PER_SPEED = 0.007; // degrees of lean per px/s of foot speed
    var MAX_LEAN = 6; // degrees
    var FADE = 160; // ms; matches the opacity transition in styles.css

    var cardEl = null;
    var shown = null; // the trigger the card is showing for
    var pointer = null; // last pointer position over the trigger, or null
    var frame = 0;
    var lastTime = 0;
    var below = false; // card sits under the word when there's no room above
    var restTilt = 0;
    var hiddenAt = -1e9; // when the card was last put away
    var size = { w: 0, h: 0 };
    // Spring state: foot position, sway angle and scale, each with a velocity.
    var s = { x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, k: 1, vk: 0 };
    var goal = { x: 0, y: 0 };

    function buildCard() {
        cardEl = document.createElement("div");
        cardEl.className = "preview-card";
        // The caption reaches screen readers through aria-describedby.
        cardEl.setAttribute("aria-hidden", "true");
        cardEl.innerHTML = figureMarkup();
        document.body.appendChild(cardEl);
    }

    // The part of the word under the pointer (a link can wrap over two lines).
    function lineOf(el) {
        var rects = el.getClientRects();
        if (pointer) {
            for (var i = 0; i < rects.length; i++) {
                if (pointer.y >= rects[i].top - 2 && pointer.y <= rects[i].bottom + 2) {
                    return rects[i];
                }
            }
        }
        return rects[0] || el.getBoundingClientRect();
    }

    // Work out where the foot should come to rest.
    function setGoal() {
        if (!shown || !cardEl) return;
        var word = lineOf(shown);
        var viewWidth = document.documentElement.clientWidth;
        size.w = cardEl.offsetWidth;
        size.h = cardEl.offsetHeight;

        var centre = word.left + word.width / 2;
        var x = pointer ? centre + (pointer.x - centre) * FOLLOW : centre;
        var half = size.w / 2;
        x = Math.max(EDGE + half, Math.min(x, viewWidth - EDGE - half));

        below = word.top - GAP - size.h < EDGE;
        goal.x = x;
        goal.y = below ? word.bottom + GAP : word.top - GAP;
        cardEl.classList.toggle("is-below", below);
    }

    function aim(e) {
        pointer = { x: e.clientX, y: e.clientY };
        setGoal();
        wake();
    }

    function showCard(el, e) {
        if (!cardEl) buildCard();
        // Coming from another word a moment ago counts as still being out.
        var arriving =
            !cardEl.classList.contains("is-visible") &&
            performance.now() - hiddenAt > FADE;
        shown = el;
        pointer = e ? { x: e.clientX, y: e.clientY } : null;
        refreshDescription(el);
        fill(cardEl, cardFor(el), function () {
            setGoal();
            wake();
        });
        // Alternate the resting tilt so neighbouring cards lean different ways.
        restTilt = triggers.indexOf(el) % 2 ? 1.5 : -2;
        setGoal();

        if (reduceMotion.matches) {
            s.x = goal.x;
            s.y = goal.y;
            s.a = 0;
            s.k = 1;
            s.vx = s.vy = s.va = s.vk = 0;
            draw();
        } else if (arriving) {
            // Start small, at the word, and grow out of it.
            var word = lineOf(el);
            s.x = pointer ? pointer.x : word.left + word.width / 2;
            s.y = goal.y;
            s.vx = s.vy = 0;
            s.a = restTilt * 2;
            s.va = 0;
            s.k = 0.6;
            s.vk = 0;
            draw();
        } else {
            // Already out: carry on from where it is, with a small nudge.
            s.vk -= 1.2;
        }
        cardEl.classList.add("is-visible");
        wake();
        warmImages();
    }

    function hideCard() {
        if (!shown) return;
        shown = null;
        pointer = null;
        hiddenAt = performance.now();
        if (cardEl) {
            cardEl.classList.remove("is-visible");
            var video = cardEl.querySelector(".preview-media video");
            if (video) video.pause();
        }
    }

    // Start the animation loop if it isn't running.
    function wake() {
        if (reduceMotion.matches) {
            if (shown) {
                s.x = goal.x;
                s.y = goal.y;
                draw();
            }
            return;
        }
        if (!frame) {
            lastTime = 0;
            frame = requestAnimationFrame(tick);
        }
    }

    function spring(value, velocity, target, config, dt) {
        var force = (target - value) * config.stiffness - velocity * config.damping;
        velocity += force * dt;
        return [value + velocity * dt, velocity];
    }

    function tick(now) {
        frame = 0;
        var dt = lastTime ? Math.min((now - lastTime) / 1000, 1 / 30) : 1 / 60;
        lastTime = now;

        // Two small steps per frame keep the springs stable on slow frames.
        for (var i = 0; i < 2; i++) {
            var h = dt / 2;
            var r = spring(s.x, s.vx, goal.x, FOOT, h);
            s.x = r[0];
            s.vx = r[1];
            r = spring(s.y, s.vy, goal.y, FOOT, h);
            s.y = r[0];
            s.vy = r[1];

            // The top lags behind the foot: lean away from the direction of travel.
            var lean = -s.vx * LEAN_PER_SPEED * (below ? -1 : 1);
            lean = Math.max(-MAX_LEAN, Math.min(MAX_LEAN, lean));
            r = spring(s.a, s.va, restTilt + lean, SWAY, h);
            s.a = r[0];
            s.va = r[1];

            r = spring(s.k, s.vk, 1, POP, h);
            s.k = r[0];
            s.vk = r[1];
        }
        draw();

        var moving =
            Math.abs(s.vx) + Math.abs(s.vy) > 2 ||
            Math.abs(s.va) > 0.5 ||
            Math.abs(s.vk) > 0.01 ||
            Math.abs(goal.x - s.x) + Math.abs(goal.y - s.y) > 0.3 ||
            Math.abs(restTilt - s.a) > 0.05;
        // Keep going until the card has settled, or has finished fading out.
        var fading = !shown && now - hiddenAt < FADE;
        if (moving && (shown || fading)) frame = requestAnimationFrame(tick);
    }

    // The foot is the card's bottom centre (or top centre when it sits below).
    function draw() {
        var left = s.x - size.w / 2;
        var top = below ? s.y : s.y - size.h;
        cardEl.style.transform =
            "translate3d(" + left.toFixed(2) + "px," + top.toFixed(2) + "px,0) " +
            "rotate(" + s.a.toFixed(2) + "deg) scale(" + s.k.toFixed(3) + ")";
    }

    /* ---- Touch: a sheet over the page ---------------------------------
     *
     * A tap opens the picture in a sheet at the bottom of the screen. The
     * picture runs edge to edge and the sheet carries on below it in the
     * picture's own tone, so the sheet is as tall as its picture needs.
     * Behind it the page shrinks back and dims, and slides up if it has to
     * so that the tapped word stays in view. Dragging the sheet down pulls
     * the page forward again in step with the finger.
     */

    var SHEET_MS = 450; // matches the sheet transitions in styles.css
    var SHEET_MAX = 0.72; // tallest picture, as a share of the screen height
    var RECEDE_SCALE = 0.94; // how small the page gets behind the sheet
    var RECEDE_DROP = 12; // px the page drops, so its rounded top shows
    var RECEDE_RADIUS = 14; // px
    var SCRIM = 0.45; // how dark the page gets
    var FLICK = 0.4; // px per ms; a faster downward flick closes the sheet
    var SWIPE_OUT_MS = 170; // the sheet leaving sideways for the next preview
    var SWIPE_IN_MS = 300; // the next preview arriving from the other side
    var CLEARANCE = 64; // px kept between the tapped word and the sheet

    var root = document.documentElement;
    var page = document.querySelector(".page");
    var drawer = null;
    var scrim = null;
    var foot = null; // tells iOS Safari what colour its toolbar should be
    var openLink = null;
    var closeButton = null;
    var active = null; // the trigger whose preview is in the sheet
    var drag = null;
    var swapping = false; // one preview is sliding out for another
    var swallowClick = false;
    var receded = false; // the page is pinned and pushed back
    var restoreTimer = 0;
    var sheetHeight = 0;
    var lift = 0; // px the page slides up to keep the tapped word in view
    var pageShift = 0; // the page's current vertical offset, in px
    var pinnedTop = 0; // how far the pinned page is scrolled (see placePinnedPage)

    // "Watch demo", "Read blog post": what the button will do.
    function actionLabel(card) {
        if (card.action) return card.action;
        if (!card.badge) return "Open";
        var verb = card.icon === "video" ? "Watch" : "Read";
        return verb + " " + card.badge.charAt(0).toLowerCase() + card.badge.slice(1);
    }

    function buildDrawer() {
        scrim = document.createElement("div");
        scrim.className = "preview-scrim";
        document.body.appendChild(scrim);

        // iOS 26 Safari colours its status bar from a solid fixed element at
        // the top edge. It skips the scrim and the pinned page because they
        // fill the screen, so this strip is what turns the bar black.
        var edge = document.createElement("div");
        edge.className = "preview-edge";
        document.body.appendChild(edge);

        // The toolbar takes its colour from the fixed element at the bottom
        // edge, and keeps the last colour it saw if that element just goes
        // away. So this strip stays for good: the sheet's colour while it is
        // open, clear once it starts to close, which lets the toolbar go.
        foot = document.createElement("div");
        foot.className = "preview-foot";
        document.body.appendChild(foot);

        drawer = document.createElement("div");
        drawer.className = "preview-drawer";
        drawer.setAttribute("role", "dialog");
        drawer.setAttribute("aria-modal", "true");
        // The sheet itself takes focus when it opens (see openDrawer).
        drawer.tabIndex = -1;
        // The close button is for keyboards and screen readers; it only shows
        // when a keyboard focuses it. On touch: swipe down or tap outside.
        drawer.innerHTML =
            '<div class="preview-drawer-bar">' +
            '<button type="button" class="preview-close">Close</button>' +
            "</div>" +
            figureMarkup() +
            '<a class="preview-open" draggable="false"></a>';
        document.body.appendChild(drawer);
        openLink = drawer.querySelector(".preview-open");
        closeButton = drawer.querySelector(".preview-close");

        closeButton.addEventListener("click", function () {
            closeDrawer();
        });
        openLink.addEventListener("click", function () {
            // Let the link open first, then tidy up.
            setTimeout(closeDrawer, 0);
        });

        // Drag the sheet down to dismiss it, or sideways for the next or the
        // previous preview. The drag starts on the sheet, but the finger can
        // leave it, so the rest is followed on the document.
        drawer.addEventListener("pointerdown", function (e) {
            // The sheet can still be touched while it slides away after closing.
            if (e.button || drag || swapping || !active) return;
            drag = {
                id: e.pointerId,
                x: e.clientX,
                y: e.clientY,
                t: e.timeStamp,
                dx: 0,
                dy: 0,
                moved: false,
                sideways: false,
            };
            document.addEventListener("pointermove", onDragMove, true);
            document.addEventListener("pointerup", onDragEnd, true);
            document.addEventListener("pointercancel", onDragEnd, true);
        });
        // A drag must not also count as a tap, wherever the finger lifts.
        document.addEventListener(
            "click",
            function (e) {
                if (swallowClick) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            },
            true
        );
    }

    function onDragMove(e) {
        if (!drag || e.pointerId !== drag.id) return;
        var dx = e.clientX - drag.x;
        var dy = e.clientY - drag.y;
        if (!drag.moved) {
            if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
            drag.moved = true;
            // Whichever way the finger set off is the way the sheet goes.
            drag.sideways = Math.abs(dx) > Math.abs(dy);
            drawer.classList.add("is-dragging");
            root.classList.add("sheet-dragging");
        }
        if (drag.sideways) {
            drag.dx = dx;
            // Past the first or the last preview there is nothing to bring
            // in, so the sheet gives a little and resists.
            if (!neighbour(dx < 0 ? 1 : -1)) {
                dx = (dx < 0 ? -1 : 1) * 36 * (1 - 1 / (Math.abs(dx) / 80 + 1));
            }
            drawer.style.transform = "translateX(" + dx.toFixed(1) + "px)";
            return;
        }
        drag.dy = dy;
        if (dy >= 0) {
            // Down: the sheet follows the finger and the page comes forward.
            drawer.style.transform = "translateY(" + dy + "px)";
            setRecede(1 - Math.min(1, dy / sheetHeight));
        } else {
            // Up: there is nowhere to go, so it gives a little and resists.
            var give = 28 * (1 - 1 / (-dy / 80 + 1));
            drawer.style.transform = "translateY(" + (-give).toFixed(1) + "px)";
            setRecede(1);
        }
    }

    function onDragEnd(e) {
        if (!drag || e.pointerId !== drag.id) return;
        var d = drag;
        drag = null;
        document.removeEventListener("pointermove", onDragMove, true);
        document.removeEventListener("pointerup", onDragEnd, true);
        document.removeEventListener("pointercancel", onDragEnd, true);
        drawer.classList.remove("is-dragging");
        root.classList.remove("sheet-dragging");
        if (!d.moved) return;
        swallowClick = true;
        setTimeout(function () {
            swallowClick = false;
        }, 50);
        var held = Math.max(1, e.timeStamp - d.t);
        if (d.sideways) {
            var step = d.dx < 0 ? 1 : -1;
            var next = neighbour(step);
            var across = Math.abs(d.dx);
            var swiped =
                across > drawer.offsetWidth * 0.25 ||
                (across > 16 && across / held > FLICK);
            if (next && swiped) swapTo(next, step);
            else drawer.style.transform = "";
            return;
        }
        var speed = d.dy / held; // px per ms
        var far = d.dy > sheetHeight * 0.3;
        var flicked = d.dy > 16 && speed > FLICK;
        if (far || flicked) {
            closeDrawer();
        } else {
            drawer.style.transform = "";
            setRecede(1);
        }
    }

    // The preview after (step 1) or before (step -1) the open one, in the
    // order the words come on the page.
    function neighbour(step) {
        return triggers[triggers.indexOf(active) + step] || null;
    }

    // Where the top of a word would be if the page were not pushed back.
    function restingTop(el) {
        var top = el.getBoundingClientRect().top;
        if (!receded) return top;
        return (top - pageShift) / RECEDE_SCALE;
    }

    // Change the open preview for another. The sheet leaves to one side and
    // the new one arrives from the other, as if they sat in a row.
    function swapTo(el, step) {
        function show() {
            // Bring the new word onto the screen if it is above or below it.
            // (openDrawer then slides the page up to clear the sheet.) The
            // page has to be scrolled, not just slid: where it is scrolled to
            // is where the reader is left when the sheet closes.
            var above = restingTop(el) - 32;
            var below = restingBottom(el) - (window.innerHeight - 32);
            if (above < 0) placePinnedPage(pinnedTop + above);
            else if (below > 0) placePinnedPage(pinnedTop + below);
            openDrawer(el);
        }
        if (reduceMotion.matches) {
            show();
            return;
        }
        var width = drawer.offsetWidth;
        var ease = "cubic-bezier(0.32, 0.72, 0, 1)";
        swapping = true;
        drawer.classList.add("is-swapping");
        drawer.style.transition = "transform " + SWIPE_OUT_MS + "ms ease-in";
        drawer.style.transform = "translateX(" + -step * width + "px)";
        setTimeout(function () {
            if (!active) {
                // Closed in the meantime.
                drawer.style.transition = "";
                drawer.classList.remove("is-swapping");
                swapping = false;
                return;
            }
            drawer.style.transition = "none";
            show();
            drawer.style.transform = "translateX(" + step * width + "px)";
            void drawer.offsetWidth; // start the slide in from here
            drawer.style.transition = "transform " + SWIPE_IN_MS + "ms " + ease;
            drawer.style.transform = "";
            setTimeout(function () {
                drawer.style.transition = "";
                drawer.classList.remove("is-swapping");
                swapping = false;
            }, SWIPE_IN_MS);
        }, SWIPE_OUT_MS);
    }

    // The picture is as wide as the sheet and as tall as its shape needs,
    // up to a share of the screen. Returns the sheet's resulting height.
    function sizeSheet(card) {
        var media = drawer.querySelector(".preview-media");
        var rest = drawer.offsetHeight - media.offsetHeight;
        var height = 0;
        if (card.image && card.width && card.height && !media.hidden) {
            var natural = (drawer.clientWidth * card.height) / card.width;
            height = Math.round(Math.min(natural, window.innerHeight * SHEET_MAX));
            media.style.aspectRatio = "auto";
            media.style.height = height + "px";
        } else {
            media.style.height = "";
        }
        return rest + height;
    }

    // Where the bottom of a word would be if the page were not pushed back.
    function restingBottom(el) {
        var bottom = el.getBoundingClientRect().bottom;
        if (!receded) return bottom;
        return (bottom - pageShift) / RECEDE_SCALE;
    }

    // Scroll the pinned page to here, and size it to run from the top of the
    // screen to the end of the document, not just to the bottom of the screen.
    // Keeping a word clear of the sheet slides the whole layer up (see
    // openDrawer), and a layer only one screen tall brought its own cut-off
    // bottom edge up into view, with the rest of the paragraph missing below.
    //
    // A layer that reaches the end of the document has nowhere to scroll to,
    // so it is made one screen tall first. And if the text rewraps shorter
    // (the phone is turned), the browser drags its scroll position back
    // towards the top, which is why the position is also kept in pinnedTop.
    function placePinnedPage(top) {
        page.style.height = window.innerHeight + "px";
        page.scrollTop = top;
        pinnedTop = page.scrollTop;
        page.style.height =
            Math.max(window.innerHeight, page.scrollHeight - pinnedTop) + "px";
    }

    // Pin the page in place as one layer, so it can be pushed back as one
    // piece and cannot scroll under the sheet.
    function pinPage() {
        if (receded) return;
        var scrolled = window.scrollY;
        page.style.height = window.innerHeight + "px";
        root.classList.add("sheet-open");
        page.classList.add("is-receded");
        placePinnedPage(scrolled);
        receded = true;
    }

    // Put the page back exactly where it was.
    function unpinPage() {
        if (!receded || active) return;
        var scrolled = page.scrollTop;
        page.classList.remove("is-receded");
        root.classList.remove("sheet-open");
        page.style.height = "";
        page.style.transform = "";
        page.style.borderRadius = "";
        window.scrollTo(0, scrolled);
        receded = false;
        // iOS 26 Safari only looks again at what colour its bars should be
        // when the page scrolls, so the toolbar keeps the sheet's colour until
        // then. Scroll by a pixel and back to make it look now.
        requestAnimationFrame(function () {
            if (receded) return;
            window.scrollTo(0, scrolled > 0 ? scrolled - 1 : 1);
            requestAnimationFrame(function () {
                if (!receded) window.scrollTo(0, scrolled);
            });
        });
    }

    // amount: 1 is fully pushed back, 0 is where the page normally sits.
    function setRecede(amount) {
        var scale = 1 - (1 - RECEDE_SCALE) * amount;
        pageShift = (RECEDE_DROP - lift) * amount;
        page.style.transform = amount
            ? "translate3d(0," + pageShift.toFixed(1) + "px,0) scale(" + scale.toFixed(4) + ")"
            : "";
        page.style.borderRadius = (RECEDE_RADIUS * amount).toFixed(1) + "px";
        scrim.style.opacity = (SCRIM * amount).toFixed(3);
    }

    function openDrawer(el) {
        if (!drawer) buildDrawer();
        var card = cardFor(el);
        hideCard();
        refreshDescription(el);
        var wordBottom = restingBottom(el);
        // Pinning also brings the sheet back into the page (see styles.css),
        // so it has to come before the sheet is filled and measured.
        clearTimeout(restoreTimer);
        pinPage();

        fill(drawer, card, null);
        drawer.style.setProperty("--tone", card.tone || "#161616");
        foot.style.setProperty("--tone", card.tone || "#161616");
        drawer.setAttribute(
            "aria-label",
            el.textContent.replace(/\s+/g, " ").trim() + " preview"
        );

        if (card.url) {
            openLink.hidden = false;
            openLink.href = card.url;
            openLink.textContent = actionLabel(card);
            if (ICONS[card.icon]) {
                openLink.insertAdjacentHTML("beforeend", ICONS[card.icon]);
            }
            // Match how the word itself opens: a new tab for other sites.
            if (isLink(el) && el.target) {
                openLink.target = el.target;
                openLink.rel = el.rel || "noopener";
            } else {
                openLink.removeAttribute("target");
                openLink.removeAttribute("rel");
            }
        } else {
            openLink.hidden = true;
            openLink.removeAttribute("href");
        }
        drawer.classList.toggle("no-link", !card.url);

        if (active) active.classList.remove("is-active");
        active = el;
        el.classList.add("is-active");

        sheetHeight = sizeSheet(card);
        // Slide the page up just enough to keep the word, and a couple of
        // lines after it, clear of the sheet.
        var room = window.innerHeight - sheetHeight - CLEARANCE;
        lift = Math.max(0, RECEDE_DROP + RECEDE_SCALE * wordBottom - room);
        setRecede(1);

        drawer.style.transform = "";
        drawer.classList.add("is-open");
        foot.classList.add("is-tinted");
        // Focus goes to the sheet, not to a button on it. iPhones draw the
        // keyboard focus ring on a button that a script focuses, which made
        // the Close button appear on previews with no link.
        drawer.focus({ preventScroll: true });
        warmImages();
    }

    function closeDrawer(options) {
        if (!active) return;
        var el = active;
        active = null;
        el.classList.remove("is-active");
        drawer.classList.remove("is-open");
        foot.classList.remove("is-tinted");
        // In case it is closed part way through a sideways swap.
        drawer.style.transition = "";
        drawer.style.transform = "";
        stopVideo(drawer);
        setRecede(0);
        clearTimeout(restoreTimer);
        restoreTimer = setTimeout(unpinPage, reduceMotion.matches ? 0 : SHEET_MS);
        if (!options || options.restoreFocus !== false) {
            el.focus({ preventScroll: true });
        }
    }

    /* ---- Page-level events ------------------------------------------- */

    document.addEventListener("click", function (e) {
        var target = e.target;
        var el = target.closest ? target.closest("[data-card]") : null;
        if (el && triggers.indexOf(el) !== -1) {
            // With a mouse the link behaves as a link.
            if (useCard()) return;
            // Let people open a link in a new tab or window the usual way.
            if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
                return;
            }
            e.preventDefault();
            // A second tap on the open word closes its preview.
            if (active === el) closeDrawer();
            else openDrawer(el);
            return;
        }
        if (active && !drawer.contains(target)) {
            // A tap outside closes the drawer. If it landed on another link
            // or button, leave focus there.
            var onControl = target.closest && target.closest("a, button");
            closeDrawer({ restoreFocus: !onControl });
        }
    });

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            if (active) closeDrawer();
            else if (shown) hideCard();
            return;
        }
        // The arrow keys do what a sideways swipe does.
        if (active && !swapping && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
            var step = e.key === "ArrowRight" ? 1 : -1;
            var next = neighbour(step);
            if (next) {
                e.preventDefault();
                swapTo(next, step);
            }
            return;
        }
        // Keep Tab inside the drawer while it is open.
        if (e.key === "Tab" && active) {
            var stops = [openLink, closeButton].filter(function (node) {
                return !node.hidden;
            });
            var index = stops.indexOf(document.activeElement);
            var next;
            if (index === -1) next = stops[0];
            else if (e.shiftKey) next = stops[(index - 1 + stops.length) % stops.length];
            else next = stops[(index + 1) % stops.length];
            e.preventDefault();
            next.focus();
        }
    });

    // The card is placed against the window, so anything that moves the page
    // under it puts it away.
    window.addEventListener("scroll", hideCard, { passive: true });
    window.addEventListener("blur", hideCard);
    var lastWidth = window.innerWidth;
    window.addEventListener("resize", function () {
        hideCard();
        var turned = window.innerWidth !== lastWidth;
        lastWidth = window.innerWidth;
        if (!receded) return;
        // Phones resize when their toolbars show and hide: keep the pinned
        // page at least as tall as the screen. A change of width means the
        // phone was turned, or the window is now on a mouse: start again.
        placePinnedPage(pinnedTop);
        if (active && (turned || useCard())) closeDrawer();
    });

    // Coming back with the Back button can restore the page mid-sheet.
    window.addEventListener("pageshow", function (e) {
        if (e.persisted && receded && !active) unpinPage();
    });
})();
