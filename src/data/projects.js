// Projects, from Sajeesh's portfolio copy. Add real media as it becomes available.
//
// Each project can have:
//   slug, title, type, year, hue      – hue tints the generated placeholder art until you add images
//   place                              – "City, Country"
//   lead                               – one big sentence; wrap words in **double asterisks** to highlight them
//   body                               – paragraphs; **bold** works here too
//   facts                              – extra [key, value] rows for the facts table (type / place / year are added for you)
//   link: { href, host }               – shows "Launch project" and the big link block
//   cover                              – "/works/<slug>/cover.webp"
//   films:  [{ poster, src, aspect }]  – src: an .mp4 path or a YouTube/Vimeo embed URL;
//                                        aspect: frame shape, e.g. "9 / 16" for a vertical reel (default 16 / 9)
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
    ],
  },
  {
    slug: "halwani", title: "Halwani — Launch Campaign", type: "Brand Campaign", year: "Selected project", hue: 10,
    lead: "A **launch communication** direction built around local cultural context, **curiosity** and campaign-led storytelling for a retail brand.",
    facts: [["Role", "Concept, creative direction"], ["Client", "Halwani"]],
    images: [{}, {}, {}],
  },
  {
    slug: "commercial-photography", title: "Commercial Photography", type: "Image Making", year: "Selected work", hue: 150,
    lead: "**Commercial image-making** across products, brands and people, with an emphasis on **lighting, composition** and a clear visual idea.",
    facts: [["Role", "Photography, production"], ["Work", "Product, brand, visual production"]],
    cover: "/works/commercial-photography/cover.jpg",
    films: [{ src: "/works/commercial-photography/reel.mp4", poster: "/works/commercial-photography/reel-poster.jpg", aspect: "9 / 16" }],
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
    images: [{}, {}, {}],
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
    slug: "adtribe", title: "AdTribe — A Collective of Creators", type: "Creative Identity", year: "Ongoing", hue: 120,
    lead: "A **creative production and advertising wing** built around a collective approach to campaigns, photography, video and visual communication.",
    body: ["As **Production Lead** at AdTribe / 916 Minds, I lead creative production across advertising, photoshoots, product shoots, podcasts and video projects — bringing ideas **from concept to execution**."],
    facts: [["Role", "Creative leadership, visual identity"], ["Client", "AdTribe / 916 Minds"]],
    images: [{}, {}, {}],
  },
  {
    slug: "personal-photography", title: "Personal Photography", type: "Personal Work", year: "Ongoing", hue: 0,
    lead: "A personal collection of **portraits, visual experiments** and image-making studies exploring **light, shadow, mood** and character.",
    facts: [["Role", "Photography, experimentation"]],
    images: [{}, {}, {}, {}],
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
