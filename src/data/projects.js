// Projects, from Sajeesh's portfolio copy. Add real media as it becomes available.
//
// Each project can have:
//   slug, title, type, year, hue      – hue tints the generated placeholder art until you add images
//   place                              – "City, Country"
//   lead                               – one big sentence; wrap words in **double asterisks** to highlight them
//   body                               – paragraphs; **bold** works here too
//   facts                              – extra [key, value] rows for the facts table (type / place / year are added for you)
//   key                                – text beside "key" in the facts table header (default "value")
//   still                              – true: no zoom on gallery images while scrolling, so designs are never trimmed
//   link: { href, host }               – shows "Launch project" and the big link block
//   cover                              – "/works/<slug>/cover.webp"
//   films:  [{ poster, src, aspect }]  – src: an .mp4 path or a YouTube/Vimeo embed URL;
//                                        aspect: frame shape, e.g. "9 / 16" for a vertical reel (default 16 / 9);
//                                        several vertical films sit side by side in one row
//   images: ["/works/<slug>/01.webp", …]  – or { src, aspect: "9 / 16" } to keep an image's own shape,
//                                          or { row: [{ src, aspect }, …] } for images side by side at one height
// Drop the files in /public/works/<slug>/.
// The `{}` entries in films/images are empty slots that show generated art until real media is added.
export const projects = [
  {
    slug: "jewellery-campaigns", title: "Jewellery Campaigns", type: "Advertising / Luxury", year: "Selected projects", hue: 45,
    lead: "A visual exploration of **luxury jewellery** through campaign concepts, product imagery, styling, light and **premium visual storytelling**.",
    body: [
      "Selected work associated with **Arabian Gold & Diamonds**, where I lead visual direction for jewellery and luxury brand communication.",
      "Bringing together **campaign concepts, creative development, photography** and visual storytelling, with a focus on a consistent, distinctive visual language across brand and product experiences.",
    ],
    facts: [["Role", "Art direction, photography"], ["Client", "Arabian Gold & Diamonds"]],
    cover: "/works/jewellery-campaigns/cover.jpg", // pic.jpeg, necklace on red velvet
    // Grouped by series; every row keeps each image's own shape, so nothing is cropped.
    images: [
      { src: "/works/jewellery-campaigns/01.jpg", aspect: "1817 / 866" }, // Precious jewellery, full row
      { row: [ // white & ivory
        { src: "/works/jewellery-campaigns/02.jpg", aspect: "1 / 1" },
        { src: "/works/jewellery-campaigns/03.jpg", aspect: "1 / 1" },
        { src: "/works/jewellery-campaigns/04.jpg", aspect: "1536 / 1024" },
      ] },
      { row: [ // earrings, tallest in the centre
        { src: "/works/jewellery-campaigns/05.jpg", aspect: "1122 / 1402" },
        { src: "/works/jewellery-campaigns/06.jpg", aspect: "1024 / 1536" },
        { src: "/works/jewellery-campaigns/07.jpg", aspect: "1132 / 1390" },
      ] },
      { row: [ // hands: bracelets either side of the ring
        { src: "/works/jewellery-campaigns/08.jpg", aspect: "1 / 1" },
        { src: "/works/jewellery-campaigns/09.jpg", aspect: "1023 / 1537" },
        { src: "/works/jewellery-campaigns/10.jpg", aspect: "1 / 1" },
      ] },
      { row: [ // warm tones
        { src: "/works/jewellery-campaigns/12.jpg", aspect: "1536 / 1024" },
        { src: "/works/jewellery-campaigns/13.jpg", aspect: "1024 / 1536" },
        { src: "/works/jewellery-campaigns/14.jpg", aspect: "1 / 1" },
      ] },
      { row: [ // amber silk: bracelets & necklace
        { src: "/works/jewellery-campaigns/25.jpg", aspect: "1 / 1" },
        { src: "/works/jewellery-campaigns/26.jpg", aspect: "1 / 1" },
        { src: "/works/jewellery-campaigns/27.jpg", aspect: "1 / 1" },
      ] },
      { row: [ // blue glitter rings
        { src: "/works/jewellery-campaigns/15.jpg", aspect: "1448 / 1086" },
        { src: "/works/jewellery-campaigns/16.jpg", aspect: "1448 / 1086" },
        { src: "/works/jewellery-campaigns/17.jpg", aspect: "1448 / 1086" },
      ] },
      { row: [
        { src: "/works/jewellery-campaigns/18.jpg", aspect: "1448 / 1086" },
        { src: "/works/jewellery-campaigns/19.jpg", aspect: "1448 / 1086" },
      ] },
      { row: [ // blue necklace & blue smoke ring
        { src: "/works/jewellery-campaigns/20.jpg", aspect: "1 / 1" },
        { src: "/works/jewellery-campaigns/21.jpg", aspect: "1 / 1" },
      ] },
      { row: [ // velvet ring boxes
        { src: "/works/jewellery-campaigns/22.jpg", aspect: "1536 / 1024" },
        { src: "/works/jewellery-campaigns/23.jpg", aspect: "1536 / 1024" },
        { src: "/works/jewellery-campaigns/24.jpg", aspect: "1536 / 1024" },
      ] },
      { row: [ // violet-stone necklaces, three equal portraits
        { src: "/works/jewellery-campaigns/28.jpg", aspect: "3 / 4" },
        { src: "/works/jewellery-campaigns/29.jpg", aspect: "3 / 4" },
        { src: "/works/jewellery-campaigns/30.jpg", aspect: "3 / 4" },
      ] },
    ],
  },
  {
    slug: "saga", title: "Saga", type: "Brand Identity", year: "Selected Works", hue: 10,
    lead: "A **visual identity** developed for **SAGA**, built around creating a **distinctive brand presence** through thoughtful design and visual consistency.",
    body: [
      "From conceptualising the **logo** to designing **stationery applications**, the project focused on translating the brand’s personality into a **cohesive visual language**.",
      "An exploration of **identity, typography and design** — bringing a brand’s first impression to life.",
    ],
    facts: [["Role", "Logo Design, Brand Identity & Stationery Design"], ["Brand", "SAGA"], ["Current Instagram", "@yescape.io"]],
    cover: "/works/saga/cover.jpg", // Saga logo on rice terraces (SAGA-2)
    // Saga brand identity. Full-width images are one-image rows, so their edges line up with the rows at any screen size.
    images: [
      { row: [{ src: "/works/saga/01.jpg", aspect: "16 / 9" }] }, // tagline, full row
      { row: [ // logo sketches: lettering & turtle
        { src: "/works/saga/02.jpg", aspect: "1543 / 1080" },
        { src: "/works/saga/03.jpg", aspect: "1508 / 1080" },
      ] },
      { row: [{ src: "/works/saga/04.jpg", aspect: "16 / 9" }] }, // about Saga, full row
      { row: [ // logo on black & white photos
        { src: "/works/saga/05.jpg", aspect: "1620 / 1080" },
        { src: "/works/saga/06.jpg", aspect: "4 / 3" },
      ] },
      { row: [ // mockups: phone, backpack, tags
        { src: "/works/saga/07.jpg", aspect: "4 / 3" },
        { src: "/works/saga/08.jpg", aspect: "4 / 3" },
        { src: "/works/saga/09.jpg", aspect: "4 / 3" },
      ] },
      { row: [ // mockups: billboard & app icon
        { src: "/works/saga/10.jpg", aspect: "4 / 3" },
        { src: "/works/saga/11.jpg", aspect: "4 / 3" },
      ] },
      { row: [{ src: "/works/saga/12.jpg", aspect: "16 / 9" }] }, // sketch spread, full row
    ],
  },
  {
    slug: "graphic-explorations", title: "Graphic Explorations", type: "Graphic Design / Poster Design", year: "Selected Works", hue: 75,
    lead: "A collection of **visual ideas** brought to life through **typography, composition** and **creative experimentation**.",
    body: [
      "Exploring the relationship between **design, visual culture and storytelling** to create graphics that communicate beyond words.",
    ],
    key: "Visual Communication",
    facts: [["Role", "Concept, Design & Art Direction"], ["Client", "Various / Personal Projects"]],
    cover: "/works/graphic-explorations/cover.jpg", // Don’t Look Up, landscape poster (same design as 01)
    still: true,
    images: [
      { row: [ // film posters: Don’t Look Up
        { src: "/works/graphic-explorations/01.jpg", aspect: "4962 / 3508" },
        { src: "/works/graphic-explorations/02.jpg", aspect: "6933 / 9803" },
      ] },
      { row: [ // Thaskar can & Kefi Cafe box
        { src: "/works/graphic-explorations/03.jpg", aspect: "4 / 3" },
        { src: "/works/graphic-explorations/04.jpg", aspect: "1 / 1" },
      ] },
      { row: [ // Spoon cake boxes
        { src: "/works/graphic-explorations/05.jpg", aspect: "1 / 1" },
        { src: "/works/graphic-explorations/06.jpg", aspect: "1 / 1" },
        { src: "/works/graphic-explorations/07.jpg", aspect: "1 / 1" },
      ] },
      { row: [ // Spoon range & Bakery range
        { src: "/works/graphic-explorations/08.jpg", aspect: "1 / 1" },
        { src: "/works/graphic-explorations/09.jpg", aspect: "6500 / 5100" },
      ] },
      { row: [ // Kerala Blasters
        { src: "/works/graphic-explorations/10.jpg", aspect: "4000 / 2667" },
        { src: "/works/graphic-explorations/11.jpg", aspect: "4000 / 2667" },
        { src: "/works/graphic-explorations/12.jpg", aspect: "4000 / 2667" },
      ] },
      { row: [ // Sukh sanitizer & hydrateq masks
        { src: "/works/graphic-explorations/13.jpg", aspect: "4 / 3" },
        { src: "/works/graphic-explorations/14.jpg", aspect: "4 / 3" },
      ] },
    ],
  },
  {
    slug: "starborn", title: "StarBorn", type: "Brand Identity", hue: 330,
    lead: "A **branding exploration** for **StarBorn**, a baby care wear brand, focused on building a **distinctive and approachable** visual identity.",
    body: [
      "From **logo design** to **brand aesthetics**, the project brings together thoughtful design, visual consistency and a **playful identity** that reflects the warmth and care associated with the brand.",
    ],
    facts: [["Role", "Logo Design & Branding"], ["Client", "StarBorn"], ["Category", "Baby Care Wear"]],
    cover: "/works/starborn/cover.jpg", // logo & tagline over photo (same design as 02)
    still: true,
    images: [
      { row: [ // logo on pink, logo & tagline over photo
        { src: "/works/starborn/01.jpg", aspect: "16 / 9" },
        { src: "/works/starborn/02.jpg", aspect: "16 / 9" },
      ] },
      { row: [{ src: "/works/starborn/03.jpg", aspect: "16 / 9" }] }, // gift boxes, full row
      { row: [{ src: "/works/starborn/04.jpg", aspect: "16 / 9" }] }, // brand applications, full row
    ],
  },
  {
    slug: "pondi-mad-house", title: "Pondi Mad House", type: "Digital Campaign", hue: 40,
    lead: "A **vibrant digital creative exploration** for **Pondi Mad House**, a food truck venture.",
    body: [
      "The project focused on developing **engaging promotional visuals** that capture the brand’s **energy, personality and food culture**.",
      "Through **bold graphic compositions**, creative layouts and digital communication, the aim was to create a **distinctive visual presence** that connects with its audience.",
    ],
    facts: [["Role", "Graphic Design & Art Direction"], ["Client", "Pondi Mad House"], ["Category", "Food & Beverage"]],
    cover: "/works/pondi-mad-house/cover.jpg", // burger poster (02) without its headline, background extended to 16:9
    still: true,
    images: [
      { row: [ // authentic hand made: club sandwich, classic burgers
        { src: "/works/pondi-mad-house/01.jpg", aspect: "1 / 1" },
        { src: "/works/pondi-mad-house/02.jpg", aspect: "1 / 1" },
      ] },
      { row: [ // cheese fries, cheesy fries
        { src: "/works/pondi-mad-house/03.jpg", aspect: "1 / 1" },
        { src: "/works/pondi-mad-house/04.jpg", aspect: "1 / 1" },
      ] },
      { row: [ // cheese hot dog, cheesy hot dog
        { src: "/works/pondi-mad-house/05.jpg", aspect: "1 / 1" },
        { src: "/works/pondi-mad-house/06.jpg", aspect: "1 / 1" },
      ] },
      { row: [ // tacos
        { src: "/works/pondi-mad-house/07.jpg", aspect: "1 / 1" },
        { src: "/works/pondi-mad-house/08.jpg", aspect: "1 / 1" },
      ] },
    ],
  },
  {
    slug: "commercial-photography", title: "Commercial Photography", type: "Image Making", year: "Selected work", hue: 150,
    lead: "**Commercial image-making** across products, brands and people, with an emphasis on **lighting, composition** and a clear visual idea.",
    facts: [["Role", "Photography, production"], ["Work", "Product, brand, visual production"]],
    cover: "/works/commercial-photography/cover.jpg",
    films: [ // three vertical reels, one row
      { src: "/works/commercial-photography/reel.mp4", poster: "/works/commercial-photography/reel-poster.jpg", aspect: "9 / 16" },
      { src: "/works/commercial-photography/onam-reel.mp4", poster: "/works/commercial-photography/onam-reel-poster.jpg", aspect: "9 / 16" }, // Arabian Gold & Diamonds, Onam offer
      { src: "/works/commercial-photography/anniversary-reel.mp4", poster: "/works/commercial-photography/anniversary-reel-poster.jpg", aspect: "9 / 16" }, // Arabian Gold & Diamonds, anniversary offer
    ],
    images: [
      "/works/commercial-photography/01.jpg",
      "/works/commercial-photography/02.jpg",
      "/works/commercial-photography/03.jpg",
      { row: [ // three portraits side by side, same height, uncropped
        { src: "/works/commercial-photography/05.jpg", aspect: "1140 / 1380" },
        { src: "/works/commercial-photography/04.jpg", aspect: "941 / 1672" }, // tall portrait in the centre
        { src: "/works/commercial-photography/06.jpg", aspect: "1295 / 1215" },
      ] },
      { row: [ // two landscape portraits side by side, same height, uncropped
        { src: "/works/commercial-photography/07.jpg", aspect: "2560 / 1707" }, // DSC05851
        { src: "/works/commercial-photography/cover.jpg", aspect: "2560 / 1533" }, // DSC05861 (same file as the banner)
      ] },
      { row: [ // red saree series, three equal portraits
        { src: "/works/commercial-photography/08.jpg", aspect: "1024 / 1536" }, // 2 (3)
        { src: "/works/commercial-photography/09.jpg", aspect: "1024 / 1536" }, // Elegant Red Saree Portrait
        { src: "/works/commercial-photography/10.jpg", aspect: "1024 / 1536" }, // Radiant Indian Bridal Jewelry Portrait
      ] },
      { src: "/works/commercial-photography/11.jpg", aspect: "1774 / 887" }, // Lite Weight, full row
      { row: [ // emerald backdrop series, three equal portraits
        { src: "/works/commercial-photography/12.jpg", aspect: "1024 / 1536" }, // Cinematic Emerald Portrait with Diamond Jewelry
        { src: "/works/commercial-photography/13.jpg", aspect: "1024 / 1536" }, // Emerald Glamour Jewelry Portrait
        { src: "/works/commercial-photography/14.jpg", aspect: "1024 / 1536" }, // Glamorous Emerald Studio Portrait
      ] },
      { row: [ // orange saree series: garnet set
        { src: "/works/commercial-photography/15.jpg", aspect: "2 / 3" },
        { src: "/works/commercial-photography/16.jpg", aspect: "2 / 3" },
        { src: "/works/commercial-photography/17.jpg", aspect: "2 / 3" },
      ] },
      { row: [ // orange saree series: emerald set, landscape in the centre
        { src: "/works/commercial-photography/18.jpg", aspect: "2 / 3" },
        { src: "/works/commercial-photography/19.jpg", aspect: "3 / 2" },
        { src: "/works/commercial-photography/20.jpg", aspect: "2 / 3" },
      ] },
      { row: [ // orange saree series: gold close-ups either side of the garnet ring
        { src: "/works/commercial-photography/21.jpg", aspect: "3 / 4" },
        { src: "/works/commercial-photography/22.jpg", aspect: "2 / 3" },
        { src: "/works/commercial-photography/23.jpg", aspect: "3 / 4" },
      ] },
    ],
  },
  {
    slug: "kidilampally-cinematic-universe", title: "A Pragmatic Introduction to Kidilampally Cinematic Universe", type: "Independent Cinema", year: "2026", hue: 215,
    lead: "My **debut film project**, built from an original idea into a **distinctive cinematic universe**.",
    body: [
      "I was responsible for **shaping the story**, developing its **creative vision** and bringing its characters and world to life.",
      "A personal milestone in my journey as a storyteller and filmmaker. **Streaming on Saina Play.**",
    ],
    facts: [["Role", "Writer & Creative Director"]],
    cover: "/works/kidilampally-cinematic-universe/cover.jpg", // film poster (IMG_4408)
    // the film on YouTube (youtu.be/b39qd9UpviY), plays in the page; poster is YouTube's own thumbnail
    films: [{ src: "https://www.youtube-nocookie.com/embed/b39qd9UpviY?autoplay=1&rel=0", poster: "/works/kidilampally-cinematic-universe/film-poster.jpg" }],
    still: true,
    images: [
      { row: [ // festival selection, one million views
        { src: "/works/kidilampally-cinematic-universe/01.jpg", aspect: "16 / 9" },
        { src: "/works/kidilampally-cinematic-universe/02.jpg", aspect: "1 / 1" },
      ] },
      { row: [ // milestone posters: 500K, 750K, 1 million
        { src: "/works/kidilampally-cinematic-universe/03.jpg", aspect: "3 / 4" },
        { src: "/works/kidilampally-cinematic-universe/04.jpg", aspect: "3 / 4" },
        { src: "/works/kidilampally-cinematic-universe/05.jpg", aspect: "3 / 4" },
      ] },
    ],
  },
  {
    slug: "naam-nananja-mazhakal", title: "Naam Nananja Mazhakal", type: "Short Film", year: "Cinematography", hue: 190,
    lead: "**Naam Nananja Mazhakal** is a short film published on YouTube, shot as **cinematographer**.",
    body: [
      "The project brought together **visual composition, light** and cinematic storytelling in an independent film context.",
      "A **Film Mortuary** production, written & directed by **Jamshi K S** and produced by **Shafirkhan**. Cinematography by Sajeesh James & Anu Madhu Joseph.",
    ],
    facts: [["Role", "Cinematographer"], ["Director", "Jamshi K S"], ["Production", "Film Mortuary"]],
    cover: "/works/naam-nananja-mazhakal/cover.jpg", // film poster (IMG_4434)
    // the film on YouTube (youtu.be/49AplXh0kS8), plays in the page; poster is YouTube's own thumbnail
    films: [{ src: "https://www.youtube-nocookie.com/embed/49AplXh0kS8?autoplay=1&rel=0", poster: "/works/naam-nananja-mazhakal/film-poster.jpg" }],
    images: [{}, {}],
  },
  {
    slug: "oblivion", title: "Oblivion", type: "Short Film", year: "First short film", hue: 30,
    lead: "Every filmmaker has a beginning. For me, it was **Oblivion** — an attempt to translate an idea into a **visual experience**.",
    body: [
      "My first short film marked the beginning of my journey into filmmaking, where **storytelling, visual language** and creative experimentation came together.",
      "More than just a film, Oblivion was an opportunity to explore my passion for cinema, understand the art of **visual storytelling** and take my first step towards bringing stories to life.",
      "**“Where will I find peace other than in Oblivion?”**",
      "A project that will always remain special, not just for what it became, but for **where it all began.**",
    ],
    facts: [["Role", "Writer & Director"], ["Production", "Film Mortuary"]],
    cover: "/works/oblivion/cover.jpg", // film poster (IMG_4439)
    // the film on YouTube (youtu.be/VvDm30eu1E0), plays in the page; poster is YouTube's own thumbnail
    films: [{ src: "https://www.youtube-nocookie.com/embed/VvDm30eu1E0?autoplay=1&rel=0", poster: "/works/oblivion/film-poster.jpg" }],
    images: [{}, {}],
  },
  {
    slug: "kidilampally-tale", title: "Kidilampally Tale", type: "Music Video", year: "Cinematography", hue: 350,
    lead: "Bringing stories to life through **visuals, light, and composition.**",
    body: [
      "As the **Director of Photography**, I was responsible for shaping the visual language of this project, translating creative ideas into compelling frames through **camera movement, lighting, composition**, and visual storytelling.",
      "Every frame was crafted to enhance the narrative, establish the mood, and create a **distinctive cinematic experience.**",
    ],
    facts: [["Role", "Director of Photography (DOP)"], ["Artist", "Moonsekhar"], ["Label", "Saina Music"]],
    cover: "/works/kidilampally-tale/cover.jpg", // poster (IMG_4095)
    // the video on YouTube (youtu.be/USyX1IumDg0), plays in the page; poster is YouTube's own thumbnail
    films: [{ src: "https://www.youtube-nocookie.com/embed/USyX1IumDg0?autoplay=1&rel=0", poster: "/works/kidilampally-tale/film-poster.jpg" }],
    images: [{}, {}],
  },
  {
    slug: "personal-photography", title: "Personal Photography", type: "Personal Photography", hue: 0,
    lead: "A personal collection of **moments, perspectives** and **visual experiments** captured through my lens.",
    body: [
      "From **everyday details** to **unexpected frames**, each photograph reflects my curiosity about **light, composition, people** and the world around me.",
      "**No briefs, no boundaries** — just the freedom to observe, explore and create.",
    ],
    facts: [["Focus", "Moments / Portraits / Street / Visual Studies"], ["Role", "Photographer"], ["Collection", "Selected Personal Works"]],
    cover: "/works/personal-photography/cover.jpg",
    images: [
      { row: [ // event portraits
        { src: "/works/personal-photography/01.jpg", aspect: "2 / 3" },
        { src: "/works/personal-photography/02.jpg", aspect: "3119 / 4672" },
        { src: "/works/personal-photography/03.jpg", aspect: "2 / 3" },
      ] },
      { row: [ // fishing nets, full width (letterbox bars trimmed)
        { src: "/works/personal-photography/04.jpg", aspect: "4012 / 1700" },
      ] },
      { row: [ // temple architecture and sky
        { src: "/works/personal-photography/05.jpg", aspect: "3 / 4" },
        { src: "/works/personal-photography/06.jpg", aspect: "3 / 4" },
        { src: "/works/personal-photography/07.jpg", aspect: "3 / 4" },
      ] },
      { row: [ // temples
        { src: "/works/personal-photography/08.jpg", aspect: "3 / 4" },
        { src: "/works/personal-photography/09.jpg", aspect: "3024 / 3291" },
        { src: "/works/personal-photography/10.jpg", aspect: "3 / 4" },
      ] },
      { row: [ // golden garden, city bay
        { src: "/works/personal-photography/11.jpg", aspect: "3024 / 3261" },
        { src: "/works/personal-photography/12.jpg", aspect: "3024 / 3141" },
      ] },
      { row: [ // boat, restaurant, bougainvillea
        { src: "/works/personal-photography/13.jpg", aspect: "3 / 4" },
        { src: "/works/personal-photography/14.jpg", aspect: "3 / 4" },
        { src: "/works/personal-photography/15.jpg", aspect: "3 / 4" },
      ] },
      { row: [ // swans, flowers, pelicans
        { src: "/works/personal-photography/16.jpg", aspect: "3 / 4" },
        { src: "/works/personal-photography/17.jpg", aspect: "3 / 4" },
        { src: "/works/personal-photography/18.jpg", aspect: "3 / 4" },
      ] },
    ],
  },
];

export const projectBySlug = (slug) => projects.find((p) => p.slug === slug);
export const nextProject = (slug) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};
export const prevProject = (slug) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i - 1 + projects.length) % projects.length];
};
