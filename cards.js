/*
 * Preview cards for the home page.
 *
 * Each key matches a data-card="…" attribute in index.html. Edit captions,
 * images and URLs here; the markup does not need to change.
 *
 *   url      Where the link goes. Leave it out for a hover-only card: no badge
 *            and no "Open" button are shown, and the word is not a link.
 *            Keep the href in index.html the same as this, because that href
 *            is what works when JavaScript is off.
 *   badge    One or two words for what the link is: "Demo", "Talk",
 *            "Testimonial", "Blog post", "Case study".
 *   icon     "video", "post", "play", "game", "github" or "site": the icon shown beside
 *            the badge.
 *   caption  A few words, shown on the image. Keep it to one short line.
 *            Leave it out to show the image on its own. It can also be a
 *            function that returns the words, for a caption that changes,
 *            or a list of versions, longest first: the card shows the first
 *            that fits on two lines.
 *   action   Optional. The words on the phone sheet's button. Without it the
 *            button says "Watch <badge>" for a video and "Read <badge>" for
 *            anything else.
 *   quiet    Optional. true leaves the word looking like ordinary text, with
 *            no dotted underline: a preview for people who happen on it.
 *   image    Path to the image (WebP, about 800px on the long edge).
 *   video    Optional. Path to a short silent MP4 that plays in a loop over the
 *            image. The image should be the video's first frame, at the same
 *            shape: it shows until the video starts, and on its own for
 *            people who have asked for reduced motion.
 *   pan      Optional. A sheet of pictures that drifts diagonally under the
 *            card for ever, repeated in every direction. The image should be
 *            the sheet's top left corner, so the drift starts from it.
 *              image          Path to the sheet. Its right edge has to join
 *                             up with its left, and its bottom with its top.
 *              width, height  The sheet's pixel size.
 *              across         How many card widths one sheet spans.
 *              down           How many sheets it moves down while moving one
 *                             across. Pick the number that gets closest to
 *                             a 45 degree drift.
 *              seconds        How long one loop takes.
 *   width, height  The image's pixel size, so the card is the right shape
 *            before the image has loaded.
 *   tone     A colour taken from the bottom edge of the image, usually dark
 *            (a pale one gets dark caption words). The image
 *            fades into it so the caption stays readable.
 *   focus    Optional. Which part of the image to keep when it has to be
 *            cropped (the drawer crops tall images), as a CSS object-position
 *            value such as "50% 10%" for "the top middle".
 *   light    Optional. Set to true when the image is mostly white, so the
 *            badge gets a darker glass and stays readable.
 *   fullBleed  Optional. true runs the photo to the bottom edge of the card,
 *            with no band of tone below it and only a light shade behind the
 *            caption. For photos of people, where the fade would hide too much.
 *   badgeAt  Optional. "bottom" moves the badge out of the top left corner,
 *            for a picture with something there (a face): to the bottom left
 *            corner, or just above the caption when there is one.
 *   alt      Describes the image for people who can't see it.
 */
window.DB_CARDS = {
    // An easter egg on the name at the top: a photo and a greeting from
    // San Francisco's time and weather (sf-weather.js), or by the visitor's
    // clock when the weather isn't known.
    hello: {
        quiet: true,
        caption: function () {
            var sf = window.DB_SF_GREETING && window.DB_SF_GREETING();
            if (sf) return sf;
            var hour = new Date().getHours();
            var words =
                hour < 5
                    ? "Hello, night owl!"
                    : hour < 7
                      ? "Hello, early bird!"
                      : hour < 12
                        ? "Good morning!"
                        : hour < 18
                          ? "Good afternoon!"
                          : "Good evening!";
            return words + " \uD83D\uDC4B"; // waving hand
        },
        // ?v= because the photo was recropped under the same name.
        image: "assets/cards/00-david.webp?v=2",
        width: 720,
        height: 744,
        tone: "#16191d",
        focus: "50% 30%",
        fullBleed: true,
        alt: "David, smiling, in a cream cable-knit jumper",
    },
    // The 2020 post about designing the sensors, on "hardware and software".
    // The clip is three pictures: the dashboard (drifting from the laptop's
    // smiley faces up to the monitor's charts), the sensor on a wall (moving
    // slowly in), then its status light changing colour. Under ten seconds.
    // The dashboard drift is split across the loop: its first 40% plays at
    // the end and runs straight into the rest at the start, so the hardware
    // appears two seconds in. The still is the clip's first frame.
    sensors: {
        url: "/blog/designing-aruba-uxi-sensors/",
        badge: "Blog post",
        icon: "post",
        caption: "How we made network monitoring feel simple",
        // ?v= because the clip was recut under the same name.
        image: "assets/cards/17-cape-sensors.webp?v=3",
        video: "assets/cards/17-cape-sensors.mp4?v=3",
        width: 800,
        height: 450,
        tone: "#161d18",
        // The laptop and its green status icons are in the lower left.
        focus: "35% 60%",
        alt: "The Cape dashboard on a laptop, with a green smiley for each part of the network, in front of a monitor showing detailed WiFi charts. The clip drifts across it, then shows a slim white sensor on an office wall and its status light changing colour.",
    },
    disney: {
        url: "https://vimeo.com/738368274",
        badge: "Testimonial",
        icon: "video",
        caption: "Disney's testimonial. In front of the Falcon!",
        image: "assets/cards/01-disney-falcon.webp",
        width: 800,
        height: 450,
        tone: "#19191a",
        alt: "A Disney cast member speaking to camera in front of the Millennium Falcon",
    },
    neon: {
        url: "https://neon.ac/preview",
        badge: "Demo",
        icon: "video",
        caption: "Instant data exploration to stay in flow",
        // Cut from the last minute of my demo recording (a Loom,
        // loom.com/share/f72ed8cfaec841499d97e087dc0bcf74), with the camera
        // held on the state chart and the deliveries summary. There is no
        // script for it. The image is the clip's first frame.
        image: "assets/cards/02-neon-demo.webp?v=3",
        video: "assets/cards/02-neon-demo.mp4?v=3",
        width: 800,
        height: 548,
        tone: "#1f1c14",
        // The chart's title is in the top left corner.
        badgeAt: "bottom",
        alt: "Neon: a bar chart of sales by state beside a summary of deliveries, with one filter picked out in pink across all of them. In the clip the chart is stretched taller and turns from upright bars to sideways ones, then State and Sales are dropped on the canvas to make it again.",
    },
    hunch: {
        url: "https://x.com/Scobleizer/status/1784743064541757913",
        badge: "Demo",
        icon: "video",
        caption: "Our canvas for chaining AI models won Latent Space’s AI UX award",
        // The video is the old hunch.tools hero: it starts on the whole canvas
        // (the image), then follows the work block by block and pulls back
        // out to where it began, so the loop has no jump.
        image: "assets/cards/03-hunch-canvas.webp",
        video: "assets/cards/03-hunch-canvas.mp4",
        width: 800,
        height: 547,
        tone: "#1a1a1a",
        alt: "The Hunch canvas: a meeting video flows through transcription and summary blocks into a finished product brief. The clip moves in and follows the work from block to block, then pulls back out.",
    },
    agents: {
        url: "/blog/building-reliable-persistent-ai-agents/",
        badge: "Blog post",
        icon: "post",
        caption: "Before OpenClaw. Early is still wrong :(",
        image: "assets/cards/04-agents-office.webp",
        width: 800,
        height: 600,
        tone: "#0b130e",
        alt: "An empty office at night, with one old monitor still running tool calls",
    },
    rewind: {
        url: "https://www.youtube.com/watch?v=gTQG0SfJb9Y",
        badge: "Talk",
        icon: "video",
        caption: "LinkedIn Rewind. Idea to production in four days.",
        image: "assets/cards/05-rewind-cards.webp",
        width: 800,
        height: 546,
        tone: "#1b1918",
        alt: "Three overlapping LinkedIn Rewind cards, each summing up a person's year in posts, reactions and a top quote",
    },
    // The company's home page, so the button names where it goes.
    hex: {
        url: "https://hex.tech",
        badge: "Website",
        icon: "site",
        action: "Visit Hex website",
        // No caption: the picture carries the words. It is put together
        // from Hex's home page in its dark colours: the logo, the headline,
        // and nine of the customer logos shown under it.
        image: "assets/cards/14-hex-home.webp",
        width: 800,
        height: 450,
        tone: "#14151a",
        alt: "The Hex logo and its headline, 'The Analytics platform for humans and agents', above the logos of nine customers: Anthropic, Sierra, Lovable, Ramp, Figma, Cursor, Mercor, AWS and Notion",
    },
    gda: {
        url: "https://hex.tech/blog/introducing-generative-data-apps/",
        badge: "Launch video & post",
        icon: "video",
        action: "Watch the launch video",
        caption: "My first product launch at Hex",
        // Moments from the launch video: Olivia and me on the sofa, then the
        // charts building (blog/cut_gda_clip.py cuts it, with "card"). The
        // still is the clip's first frame. Our heads are at the top of the
        // frame, so the badge sits above the caption, not over Olivia's face.
        // ?v= because both were recut under the same names.
        image: "assets/cards/07-hex-gda-moments.webp?v=2",
        video: "assets/cards/07-hex-gda-moments.mp4?v=2",
        width: 800,
        height: 450,
        badgeAt: "bottom",
        tone: "#1b1819",
        alt: "David and Olivia on a sofa in the Hex launch video, David mid-sentence. The clip cuts between the two of them and charts building themselves: a bar chart, a revenue figure counting up, a heatmap filling in.",
    },
    // Olivia wrote the post about work we did together, hence "our".
    controls: {
        url: "https://hex.tech/blog/generative-chart-controls/",
        badge: "Blog post",
        icon: "post",
        action: "Read our post",
        // The hover card is a few letters too narrow for the full line, so
        // it shows the second version, which only drops "with".
        caption: [
            "Agent-built apps, with (customizable!) point-and-click controls",
            "Agent-built apps, (customizable!) point-and-click controls",
        ],
        // The video is the first demo clip from the post, smaller and
        // silent: a chart's title, fill and height changed from the Style
        // panel.
        image: "assets/cards/15-hex-chart-controls.webp",
        video: "assets/cards/15-hex-chart-controls.mp4",
        width: 720,
        height: 512,
        tone: "#17171c",
        alt: "A revenue dashboard in Hex with the Style panel open beside a line chart. In the clip the chart is renamed, filled in and made taller from the panel.",
    },
    evals: {
        url: "https://hex.tech/blog/we-used-evals-to-improve-ai-feature/",
        badge: "Blog post",
        icon: "post",
        caption: "Used 1,800 evals to cut wrong AI edits from 21% to 3%",
        // The post's header image.
        image: "assets/cards/08-hex-evals-header.webp",
        width: 800,
        height: 495,
        tone: "#1d1320",
        alt: "The evals post's header: a mountain road of switchbacks on a purple background",
    },
    // No caption: the picture carries its own title. The video is the game's
    // portrait trailer, cut down and silent; the image is its first frame,
    // which is mostly white paper, hence light.
    takeoff: {
        url: "https://takeoff.david.bio/",
        badge: "Play",
        icon: "game",
        action: "Play Takeoff",
        caption: "5–10 minutes, with sound on!",
        image: "assets/cards/12-takeoff-trailer.webp",
        video: "assets/cards/12-takeoff-trailer.mp4",
        width: 600,
        height: 800,
        tone: "#f6f6f6",
        light: true,
        // The title's handwriting runs through the top left corner.
        badgeAt: "bottom",
        alt: "Takeoff's trailer. It opens on the title card: 'a short story about takeoff' handwritten above a pencil sketch of a small round probe on white paper",
    },
    makingof: {
        url: "/blog/how-i-made-takeoff/",
        badge: "Blog post",
        icon: "post",
        caption: "Six evenings, my piano, and lots of fun",
        // A figure from the post: the first four pictures on the autopilot's
        // contact sheet.
        image: "assets/cards/13-takeoff-autopilot.webp",
        // The whole contact sheet, twelve pictures, four across. Two sheets
        // down for each one across is a drift of 43 degrees.
        pan: {
            image: "assets/cards/13-takeoff-autopilot-sheet.webp",
            width: 1712,
            height: 798,
            across: 2,
            down: 2,
            seconds: 40,
        },
        width: 800,
        height: 497,
        tone: "#101216",
        alt: "Four automated screenshots of rooms in the game, each with its test's file name underneath",
    },
    // The video is a slow push-in on the screen on my desk at work, made from
    // two photos, one taken closer than the other. The image is its first
    // frame. The tone is the dark of the screen's frame, which the video ends on.
    vsmp: {
        url: "https://github.com/daviddbwilson/vsmp",
        badge: "Code",
        icon: "github",
        action: "See the code",
        caption: "Reliving Dune, very slowly",
        image: "assets/cards/16-vsmp-desk.webp",
        video: "assets/cards/16-vsmp-desk.mp4",
        width: 800,
        height: 600,
        tone: "#2b2a27",
        // The screen starts right of centre and ends in the middle.
        focus: "60% 55%",
        alt: "A small black-framed e-ink screen on my desk at work, beside a monitor and two model spaceships. The clip moves slowly in until the screen fills the picture. It shows a still from Dune in shades of grey: two figures in long coats standing in a field of stone tombs.",
    },
    // No url: this one is a picture only, on "wife and two kids".
    // The children's faces are covered in the image file itself.
    family: {
        quiet: true,
        fullBleed: true,
        caption: "Trick or treat \uD83C\uDCCF", // joker
        image: "assets/cards/09-family-cards.webp",
        width: 800,
        height: 1066,
        tone: "#1b1a18",
        focus: "50% 8%",
        alt: "My family dressed as playing cards: a king, a queen and two jokers. The children's faces are covered with emoji.",
    },
};
