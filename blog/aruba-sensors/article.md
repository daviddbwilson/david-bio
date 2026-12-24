> I wrote this in 2020 for the Aruba blog, when I led product, design, engineering, and sales for Aruba User Experience Insight (formerly Cape Networks, the company I co-founded). Aruba has since removed its older posts, so I've restored this one here, with the original images and an edit for length. Read it as a snapshot from then.

# Ambient, yet excellent: the making of the Aruba sensors

This is a peek behind the scenes at how our team designed two new products, the Aruba G-Series sensors: why we built them the way we did, what problems we were solving, and what obstacles almost stopped us in our tracks.

![Illustration of two people putting the finishing touches on a column-shaped sensor](img/hero.jpg)

## 1. Starting up

We founded Cape Networks to solve the problem of measuring wireless and wired end-user experience for IT organizations. In 2018 we joined Aruba, to scale our solution worldwide, and became Aruba User Experience Insight (UXI).

### An army of automated Wi-Fi and app testers

Are applications like Zoom, Slack, and Teams performing well for end users? It's hard for IT teams to tell. They need to investigate vague complaints like "the Wi-Fi sucks" by testing in person, which is time-consuming or not even possible.

Our solution was cloud-based analysis and visualization of data collected by on-premises sensors. Sensors, in the networking world, are "automated users". They connect to any network, just like you or I would, to measure application performance first-hand.

At the time, existing sensor products were so clunky and complicated that most IT teams ignored them or even tried to build their own. We saw a way to do better, and it wasn't the obvious one.

### Two bets

We made two contrarian bets on how we'd tackle the problem:

**1. Simplicity:** Many enterprise networking products are built by network geeks for other network geeks who relish complexity. We bet against that: there are many more networks out there than network experts. Ours had to be super simple, even fun.

**2. Zero-touch deployment:** Installing new networking devices is a major project. Engineers often pre-configure devices and ship them to local technicians, who lay cables in hard-to-reach places and then install, validate, and maybe reconfigure the devices in person. Would IT teams do all that for a startup's unproven product after they'd already installed their network? Our sensors needed to be extremely easy to deploy – more like plugging in a toaster than setting up a network.

At that point, prospective customers were mostly unconvinced. "Easy to use and deploy? We've heard that one before..." Others told us they wanted more complexity and flexibility, not simplicity.

The only way to find out if we were right was to build it.

### Version one

We built an ultra-simple dashboard, without metrics or charts on the main page, focused on two questions: Is everything OK? If not, what's wrong?

A green smiley face means everything is good. Hovering and clicking to drill down reveals more and more detailed charts and data.

Competitors now imitate it, down to our colors and formatting.

![The dashboard on a laptop: a row of green smiley faces](img/dashboard.png)
*Dashboard reimagined: ultra-simple to learn and use.*

We also asked ourselves: what would be the simplest and most awesome way to deploy sensors? Mail the sensor to a location, have someone plug it into power... and then it magically configures itself.

We worked backwards from the experience we'd defined. Each sensor had a cellular modem. We pre-installed SIM cards and managed connectivity ourselves: harder for us, but easier for customers. Adhesive backing meant tool-free mounting.

### Onto something

The products proved so easy to set up and use that customers often ordered five sensors... then twenty... then hundreds or thousands more. Both bets paid off.

In 2019 sales grew 1,800%. By 2020 our sensors were executing almost half a billion tests per day for thousands of retailers, banks, healthcare providers, and governments in 80 countries.

![Chart of the number of sensors online each month](img/growth-chart.png)
*Number of sensors online each month over a three-year period (scale withheld).*

### New sensors, new decisions

To build our first sensor in record time, we'd used components that locked us into one-sided relationships with suppliers – a reasonable trade-off for a scrappy startup. Newly armed with Aruba's scale and supply chain, we made redesigning the electronics a priority. We launched a project to create new sensors: the G-Series.

But why stop at the electronics? We dug into feedback from existing customers and potential customers: what were their underlying problems? Which solutions would have the biggest impact?

Our analysis led to three major decisions:

First, we'd double down on the simplicity and ease of installation that customers loved about our first sensor. That meant developing more mounting options.

Second, we'd build two new sensor models, including one without expensive cellular connectivity – ideal for areas without coverage or for "densifying" large campus deployments – while somehow keeping the same zero-touch deployment we'd pioneered using cellular.

Third, we'd rethink how the sensor looked, so that it blended into more environments.

## 2. What should a sensor look like?

Back in Cape's early days, we realized few sensible IT organizations would want to install an unproven startup's "mystery hardware" on their mission-critical networks. This became obvious when we showed our early prototype sensors, assembled by hand in our basement, to potential customers...

![An early prototype: bare circuit boards and wiring on a plastic tray](img/prototype.jpg)
*Stay away from this early sensor prototype.*

We needed to "convince" my co-founder's barber with a bottle of scotch to let us install our prototype sensor in his store for our first shopping mall deployment!

Scotch isn't exactly a scalable strategy. How could we get IT organizations to trust our hardware? Investing in strong security for the sensors was critical, but not enough. They had to look unassuming.

### Disguised as an AP

There was no established design language for a sensor, and as a tiny team we lacked the time to create one. Instead, we opted for a disguise: our sensor would look like a device our customers were already buying by the thousand – a Wi-Fi access point (AP).

Designing our first sensor to be reminiscent of an AP was the right decision at the time. To our customers, it felt immediately familiar and trustworthy. And it allowed us to move quickly.

![The F-Series sensor: a flat white square with rounded corners](img/f-series.jpg)
*Our first sensor, the F-Series, looks familiar... a bit like a Wi-Fi access point.*

However, there were unintended consequences. This design meant some customers saw an AP's inherent limitations and overlooked what our sensor really is: a powerful computer running a full Linux stack including a web browser, with built-in cellular connectivity and "last gasp" backup power to differentiate power outages from network outages.

Most important, to me at least, was that APs are designed to be mounted on ceilings, out of sight. Sensors, on the other hand, are meant to be installed on walls, tables, and pillars – alongside where people work, learn, and carry out their day-to-day lives. Sensors should be respectful co-inhabitants of our spaces.

### Adopting a beginner's mind

It was fun to imagine all the potential designs the new sensor could have, but we forced ourselves to focus on the problem, not the solution. On a clean sheet of paper, we asked ourselves: what would make the design a success?

- **Great radio (RF) performance:** a beautiful sensor would be pointless without solid Wi-Fi, cellular (LTE), and Bluetooth.
- **Flexible to install:** customers should be able to install sensors anywhere quickly and securely – walls, pillars, junction boxes, desks, or even ceilings and temporary stands if necessary. Cashiers, nurses, receptionists, and other non-technicians should be able to do it.
- **Fit any space:** sensors should feel at home in high-end retailers, clinics, heritage buildings, sleek offices, airport lounges... or anywhere else.
- **Fade into the background:** sensors are typically mounted 4 to 5 feet high and need to share a space with people safely and without calling attention to themselves...
- **... and yet be distinctive:** who would be excited about an anonymous lump of plastic?

Our design motto became: "Ambient, yet excellent."

![A collage of offices and other workplaces](img/environments.jpg)
*We reviewed retail, healthcare, transit, and many other kinds of environments to understand where sensors would live.*

### An elegant solution

We worked with Fred Bould, Jeremy Wolf, and their team at [Bould Design](https://www.bould.com/work/aruba) to research and explore different directions for the industrial design.

![Seven candidate shapes, from squares to pills to columns](img/directions.jpg)
*Some industrial design directions we considered.*

Clarity about our design goals allowed us to quickly decide on a column form factor, which answered all our requirements:

- The column's length provides great antenna separation for strong RF performance.
- It can be mounted in either orientation depending on whether cables come from below (default) or above.
- The width is the same as a standard electrical outlet box – perfect for mounting.
- The neutral marble white color and matte finish help it blend in almost anywhere.
- The architectural shape feels solid and unobtrusive – familiar, but unlike other boxy networking products.
- The subtle fluting adds character, softens what could be an overly imposing shape, and hints at the activity within.

![The G-Series sensor, a white fluted column, mounted on a white wall](img/g-series.jpg)
*Aruba UXI G-Series sensor.*

Early on, before we'd settled on the column design, I brought home a box filled with foam mockups of potential form factors. They were to help us see how different shapes might look and feel when mounted on a wall. When I turned away, my two-year-old started digging through the box. The column was neither the most familiar shape nor the most exotic. But that was the one she grabbed and slapped against the nearest wall. Probably a good sign!

![A toddler, seen from behind, holding a foam column against a wall](img/toddler.jpg)
*Column form factor: toddler approved.*

### Ambient, yet excellent

We spent months finessing the industrial design in concert with the electronic, thermal, RF, and mechanical designs. The final size, form, finish, and details needed dozens of iterations to get just right.

![Two renders of the column, a week apart](img/one-week.jpg)
*One week's progress on the column shape, early in the project.*

![Cross-section drawings comparing two circuit board placements inside the sensor](img/pcb-placement.jpg)
*One of many iterations: a proposal to move the circuit board inside the sensor.*

A good example is the subtle status LED. Recessed in the sensor's chin, it usually glows a gentle white. It is in fact two separate LEDs, which allows the sensor to display simple or complex states. White means online; half white and half blue means online and Bluetooth active. If you're using the companion Aruba UXI app (more on that later), you can tap "identify me" on any sensor to activate a colorful rainbow effect on the LEDs. This rainbow mode helps when the sensor is mounted and its serial number is out of view. It's also just plain fun.

![The sensor's chin, its status light cycling through colors](img/rainbow.mp4)
*A prototype of "rainbow mode" to identify sensors from the Aruba UXI app.*

Due to practical limitations, the LEDs themselves are almost three inches away from where they appear, connected to the outside by flowing plastic "light pipes". Sophisticated software simulated how light would travel through different curving shapes. After months of simulating, prototyping, and refining the shape and material, we were able to minimize light leakage and maximize brightness. Even with their geometry perfected, the two pipes transmit light slightly differently. To make the two LEDs look the same, we set each to a fractionally different color. To compensate for a faint bleed between the light pipes, we tweaked every color so it looks the same no matter which other color it's paired with.

![A cutaway drawing showing the path of a light pipe through the sensor](img/light-pipe.jpg)
*The LED light pipes, about three inches long, took multiple rounds of simulation and prototyping.*

Another example is the vents, or the lack of them. The sensor has strict thermal requirements: neither the internal electronics nor the external surfaces can get too hot. By painstakingly moving the hottest components, adding heat sinks and spreaders, changing materials, and making other adjustments, we avoided vents altogether. It was such a battle. More than once the easy answer was to just add them. I dug in my heels, and the team found a way.

![Five versions of the column with different vent designs](img/vents.jpg)
*Exploration of different venting options.*

My favorite details are the ones nobody will notice until they need them – or hopefully won't notice at all because they seem completely natural.

### Tuesdays

Every Tuesday morning we met in Bould's airy studio to review the latest work and explore new ideas. Most weeks there were three Bould designers, me, and our two-man hardware and firmware team, Kieran and Justin, via video from Cape Town.

![Bould Design's studio: glass-walled meeting rooms under a high white ceiling](img/bould-studio.jpg)
*Bould Design's studio, where we worked together every Tuesday morning for months.*

The sessions could be thrillingly creative and productive. There were new designs to consider, mockups to debate, 3D prints to test. In our small group it felt OK to suggest even crazy ideas. Sometimes someone might riff on what seemed like a bad idea to make it a better one.

Later that morning we'd sync up with the broader UXI and Aruba teams working on hardware, software, logistics, compliance, and more. Dozens of people. That night we'd sync up with our manufacturing partners in China and Taiwan. We could make a design decision in the morning and have the whole global team discuss it, refine it, and get on the same page within 12 hours.

### Moment of truth

At a conference, I was chatting to a prospective customer from one of England's oldest and most renowned universities. "I love your product – and I need it. But I can't install your sensors." My ears pricked up. "Facilities won't let me. It looks too out of character." He told me about the university's stone and wood buildings, some more than 700 years old, and their strict aesthetic guidelines.

I had a prototype of the final sensor design with me to show Keerti Melkote, Aruba's founder and CEO. I hadn't planned on showing it to any customers...

But I glanced around, reached into my bag, and handed him the black velvet pouch with our prototype inside. I wanted his honest feedback, so I tried to be casual: "We're exploring some new sensor designs. What do you think about this one?"

He took the sensor out and turned it over in his hands. He didn't say anything for what felt like a long time. I was anxious for his response. "Wow." He finally nodded slowly and looked at me with raised eyebrows. "This would work."

## 3. Zero-touch deployment, take two

When our previous sensor powers on for the first time, it uses cellular connectivity to automatically download its configuration from the UXI cloud – for example, the name and password of the Wi-Fi network it needs to test. It is true zero-touch deployment. It feels like magic, but it is expensive to implement.

### Hard constraint

We'd decided to build two G-Series sensor variants. Both would have Wi-Fi and Ethernet. The "C" variant (for cellular) would have LTE as well; the "E" variant (for Ethernet) would not.

Both variants had to have zero-touch deployment. The "C" variant would use LTE to download its configuration automatically. We had hoped the "E" variant would use Ethernet to do the same.

Unfortunately, our hopes did not survive contact with reality:

- Most organizations' Ethernet networks don't allow untrusted devices to connect – devices need a certificate or credentials installed first.
- Even if the sensor can connect to the wired network, many organizations restrict access to cloud services – including ours – in the name of security.
- Many organizations don't have Ethernet ports available at all for new devices.

We finally accepted that "E" variant sensors couldn't rely on Ethernet connectivity. How then could they download their configuration with zero touch? The sensor needed the Wi-Fi password to get online, and it needed to be online to get the Wi-Fi password.

![A G-Series sensor mounted on a wall beside a glass door](img/ux-g5e.jpg)
*The UX-G5E, the "E" variant: no cellular modem, and here no Ethernet cable either.*

### Experience first

We considered so many ideas for how the sensor might connect to the UXI cloud and download its configuration.

We rejected all of them, including:

- Having installers pre-configure sensors using an unrestricted Ethernet connection. Rejected: the whole point of zero-touch deployment is to avoid this. Imagine having to unbox 1,000 new sensors, connect and configure them, package them up again, and ship them around the world, all while keeping track of which sensors go where.
- Having installers create a temporary, specially named Wi-Fi network – for example, using their phone as a hotspot – that sensors are programmed to connect to. Rejected: a potential security risk.
- Embedding a mechanism in Aruba's access point software that automatically detects and configures sensors. Pretty cool... but rejected: UXI should offer a great experience on any network – Aruba or otherwise.
- Starting the sensor in "soft AP" mode, where it broadcasts its own Wi-Fi network, and having installers connect their phones to it. Alexa and other home products take this approach. Rejected: doing this hundreds of times would not be fun.
- Using an app to actively pair with a sensor via Bluetooth and transfer the configuration. Similarly rejected: pairing can be frustrating and time-consuming.

We were stumped and time was running out. We started reconsidering rejected options.

Nothing felt right. Exasperated, my co-founder Ross and I kept coming back to the same idea, and we couldn't shake it: "You should just be able to open an app, walk around – no pairing – and sensors should set themselves up!"

We both knew this would be the right user experience, even though we didn't know how to achieve it. We refocused our efforts on solving for this specific experience.

### End-to-end encryption

Within this more constrained problem, the team felt even freer to experiment: one of our mad scientists prototyped sending data via a rapidly flashing smartphone screen to a light sensor attached to the device. Eventually we homed in on an overlooked piece of Bluetooth functionality.

Many of us are familiar with Bluetooth "pairing", which usually asks the user to confirm or type a code to establish a trusted, encrypted link between two devices – for example, a phone and a car. But Bluetooth Low Energy (BLE) also allows a more public, unencrypted way of communicating, which can be initiated via software on a phone and doesn't require any user input.

We initially didn't even consider BLE without pairing, because the communication is unencrypted and can be eavesdropped on, and we'd be sending customers' Wi-Fi passwords over it. However, the user experience we'd defined forced us to reconsider.

Because we controlled all the software involved – on the sensor, in the app, and in the cloud – we could encrypt the data ourselves, all the way from the cloud to the sensor and back. The phone only had to pass it along.

The net result kept the configuration private, just as pairing would have, but without the need for user input. In other words, zero touch. Well, almost: someone still has to open the app and walk around. We got to work on the app.

### Magic

With just a few weeks until mass production, I powered on the latest "E" variant sensor, logged into the new Aruba UXI app, and placed my phone on the desk.

Within about 10 seconds, the app found my sensor, authenticated it, and showed that it had configuration settings in the cloud. I'd set them on the UXI dashboard earlier that day.

A progress bar appeared. The app was downloading the encrypted configuration and transferring it to the sensor. A few seconds later, a celebration animation popped across the screen. The sensor had used the new configuration to connect to Wi-Fi successfully.

From opening the app, it took 46 seconds for the sensor to come online. It felt like magic.

![The Aruba UXI app on a phone, setting up a sensor](img/app-setup.gif)

A simple user experience usually requires a lot of effort and complexity beneath the surface. Even the animation took dozens of tweaks before it finally felt right.

## 4. What's in a box?

People form conscious and unconscious perceptions about a product – and its value – the moment they see it and touch it for the first time. And at that first moment, it's still in the packaging.

![Three long kraft cardboard boxes](img/packaging-concept.jpg)
*Packaging concept, similar to the final packaging design.*

At many networking vendors, packaging is a necessary evil – a cost to be minimized. It's typically owned by the supply chain team, not product or design. But for UXI, many of the network engineers opening the box – particularly during trials or pilots – had a real say in the buying decision.

### Packaging is a product

When we designed our first sensor, I asked an ex-Apple engineer who had worked on Apple's flagship products: what mistakes should I avoid?

"Everyone leaves packaging to the last minute," she told me. "Treat the packaging as if you're building a separate product and start early. Unless you want shit packaging."

We didn't heed her advice closely enough the first time. Our first sensors' packaging offered a great unboxing experience for most customers, but we received too many reports of the packaging being damaged during shipping. Not a great first impression.

We designed the new packaging the way we designed the new sensors: by first thinking carefully about the problem to solve. We wanted no visible supports cluttering the inside, so the box would feel as simple as the product. And this time we wanted it to arrive that way. We tested and refined the new design for months.

![An engineering drawing of a molded packaging insert](img/packaging-insert.jpg)
*An interior molded piece. Each part of the packaging needs to be defined, designed, engineered, tested, refined... just like any other physical product.*

When a customer lifts the padded lid of the new sensor's long, rectangular kraft cardboard packaging, the only thing visible is a white sensor that looks like it is floating in the center of the box. Beneath the sensor: a custom-colored Aruba Orange Torx wrench for the mounting bracket, a small bag of screws and anchors, and a white envelope – containing instructions and a couple of surprises – labeled "Start here."

![The open box, with the sensor suspended in the middle](img/box-open.jpg)
*The sensor "floats" in the middle of the packaging; preserving structural integrity took some creative engineering.*

Even after months of testing, the very last change we made before mass production was a tweak to the packaging. Packaging really does take longer than you expect.

## 5. Looking back

You can draw a straight line from our early aspirations at Cape to these new sensors. They are the culmination of our two bets: simplicity and zero-touch deployment.

### Our pattern

I see a pattern playing out, again and again, in our approach to the design challenges we've tackled:

1. Figure out which problems, if solved, would have the biggest impact for customers.
2. Forget about what competitors are doing. Their thinking will constrain yours.
3. Explore. Seemingly impossible ideas can help you think about the problem differently.
4. Don't settle for your first solution. Will people only like it, or will they love it?
5. Care. Keep pushing until it's as good as you can make it.

The first four points – defining the problem and solution – can be done by relatively few people, at least theoretically. The fifth – caring – takes the whole team. It's extremely hard to make an apathetic team start to care.

Designing and building the new G-Series sensors took tens of thousands of hours from a small core team, plus dozens of collaborators from multiple teams across Aruba and our partners.

![The G-Series sensor beside a sunlit open-plan office](img/g-series-office.jpg)
*Aruba UXI G-Series sensor.*

I'm grateful for and proud of their drive to leave no question unasked, no idea unconsidered, and no assumption unchallenged – and above all how much they care about making the best products they can.
