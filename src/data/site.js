// Everything personal lives here and in projects.js: replace the placeholders with your own.
export const site = {
  name: "Sajeesh James",
  handle: "sajeesh james",
  role: "Art director, photographer & filmmaker",
  since: 2016,
  location: "Kochi, IN",
  timeZone: "Asia/Kolkata",
  email: "sajeeshjames3@gmail.com",
  statement: ["The world is full of images.", "I look for the ones", "that mean something."],
  intro:
    "Art direction, photography, filmmaking and visual storytelling. Exploring the space between imagination and reality.",
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/son_of_jamez" },
    { label: "IMDb", href: "https://www.imdb.com/name/nm19092011/?ref_=ext_shr_lnk&utm_source=beacons&utm_medium=lib_share&utm_campaign=sajeesh_james" },
    { label: "Pexels", href: "https://www.pexels.com/@sajeesh-james-959118?utm_source=beacons&utm_medium=lib_share&utm_campaign=sajeesh_james" },
    { label: "Behance", href: "https://www.behance.net/sajeeshjamez" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/sajeesh-james/" },
    { label: "All links", href: "https://beacons.ai/sajeesh_james" },
  ],
};

// Home screen copy.
export const home = {
  id: ["Sajeesh James", "Art Director | Director of Photography | Designer | Writer"], // top-left, second line dimmed
  // headline lines, each with the grid column (1–12) it starts at on desktop
  statement: [
    // four short lines: they never wrap, and longer ones get clipped on phones
    ["I turn ideas", 2],
    ["into visual stories", 4],
    ["that stay.", 7],
  ],
  intro:
    "Art director and visual storyteller working across advertising, photography, cinematography and filmmaking. Turning ideas into visuals that leave an impression.",
  hint: "observe. imagine. create.", // bottom-left
  vertical: "art direction / photography / cinema", // right edge
  // three-line mono notes beside the headline. col: grid column 0–11; band: 0 above the headline, 1 below;
  // pos: 0–1 within that band (0 = top). Leave col out to let a note drift to random free spots.
  notes: [
    { lines: ["behind every", "frame, there's", "an idea."], col: 3, band: 0, pos: 1 },
    { lines: ["idea > concept", "concept > visual", "visual > experience"], col: 9, band: 0, pos: 0.62, mobile: { band: 1, pos: 0.1 } },
  ],
};

// Landing hero: the portrait the particle cloud forms around.
// All positions are fractions of the image (0,0 = top-left, 1,1 = bottom-right).
export const hero = {
  src: "/portrait/portrait.webp",
  alt: "Black-and-white portrait of Sajeesh James",
  head: { x: 0.49, y: 0.26 }, // centre of the head: the cloud and intro gather here
  portraitLevel: 0.55, // portrait brightness behind the headline, 0–1
  // areas particles fade out over, so the portrait stays sharp: x, y, radiusX, radiusY, strength 0–1
  masks: [
    [0.489, 0.4, 0.078, 0.16, 0.92], // face
    [0.486, 0.17, 0.09, 0.12, 0.6], // hair
    [0.485, 0.9, 0.11, 0.11, 0.5], // hands
  ],
};

export const nav = [
  { to: "/", label: "Main" },
  { to: "/work", label: "Work" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Get in touch" },
];

// About page.
// Statements are [[line, column], …]: each line starts at that column of a 12-column grid.
// In body text, **double asterisks** highlight words.
export const about = {
  id: ["Sajeesh James", "Art Director | Director of Photography | Designer | Writer"],
  statement: [["A creative mind.", 4], ["An observant eye.", 4]], // starts right of the portrait (columns 1–3)
  text: "I'm Sajeesh James — an art director, photographer, filmmaker and visual storyteller driven by ideas and the power of images. I enjoy being involved from the first thought to the final frame.",
  // shown right under the name and title (IMG_2297)
  portrait: { src: "/portrait/about.jpg", width: 960, height: 1104, alt: "Black-and-white portrait of Sajeesh James in low light" },
  chapters: [
    {
      section: "approach",
      title: [["Every strong", 1], ["visual begins with", 3], ["a strong idea.", 2]],
      facts: [["Role", "Art Director, Arabian Gold & Diamonds"], ["Also", "Production Lead, AdTribe / 916 Minds"], ["Method", "Ideas > images > emotions"]],
      body: "I start with **curiosity, observation** and a clear understanding of the story a brand or project needs to tell. Good creative work is more than making something look beautiful: it is about understanding what needs to be communicated, finding an **unexpected point of view** and giving that idea a visual language people can recognise and remember.",
    },
    {
      section: "craft",
      title: [["Photography", 2], ["taught me", 5], ["to see.", 3]],
      facts: [["Started", "Photographer, Bokeh Ads, 2016"], ["Work", "Commercial, jewellery, product, portrait"], ["Base", "Kochi, India"]],
      body: "My creative journey began **behind the camera**, where I learned to observe light, people and moments. **Design** taught me to organise ideas. **Film** taught me to shape time and emotion. **Creative direction** brings those skills together into one coherent vision.",
    },
    {
      section: "cinema",
      title: [["Shaping", 1], ["time and", 4], ["emotion.", 2]],
      facts: [["Cinematographer", "Naam Nananja Mazhakal (short film)"], ["Writing / direction", "Kidilampally Cinematic Universe"]],
      body: "Cinematography and independent filmmaking bring together **visual composition, light** and cinematic storytelling — from writing and directing to shaping stories for screen and digital platforms.",
    },
    {
      section: "experiment",
      title: [["Traditional craft", 2], ["meets emerging", 1], ["technology.", 4]],
      facts: [["Education", "BA Visual Communication, Oriental Group of Educational Institutions, Wayanad (2015–2018)"], ["Tools", "Photoshop, Illustrator, Figma, After Effects, Premiere Pro, CorelDRAW"]],
      body: "I'm interested in the meeting point of traditional craft and **emerging technology** — from cinematic lighting and visual design to motion, **AI-assisted imagery** and interactive digital experiences. My experience spans photography, print and digital design, UI/UX-focused creative work, cinematography and independent filmmaking.",
    },
  ],
  bridge: [["Observe.", 2], ["Imagine.", 4], ["Create.", 6]],
  // Career timeline, shown in the table under the bridge.
  awards: {
    section: "experience",
    title: [["Built through", 1], ["the years.", 3]],
    columns: ["years", "company", "role", "place"],
    items: [
      { year: "Current", platform: "Arabian Gold & Diamonds", award: "Art Director", project: "Kochi, India" },
      { year: "Current", platform: "AdTribe / 916 Minds", award: "Production Lead", project: "Kochi, India" },
      { year: "2023–2025", platform: "Creative Dreams", award: "Graphic Designer", project: "Kochi, India" },
      { year: "2019–2023", platform: "Alain Printers", award: "Graphic Designer", project: "Kochi, India" },
      { year: "2016–2018", platform: "Bokeh Ads", award: "Photographer", project: "Kochi, India" },
    ],
  },
  // `logo` is optional: "/clients/<name>.svg". Without it the name is set as a wordmark.
  clients: {
    title: [["Good work.", 1], ["Good people.", 3]],
    items: ["Arabian Gold & Diamonds", "AdTribe", "916 Minds", "Vivid Diagnostic Centre", "Halwani"].map((name) => ({ name })),
  },
  partners: {
    title: [["Studios I've", 2], ["worked with.", 4]],
    items: ["Bokeh Ads", "Alain Printers", "Creative Dreams"].map((name) => ({ name })),
  },
  finale: {
    statement: [["Let's make", 3], ["it happen.", 6]],
    note: "Have an idea that deserves to exist? Open for projects, collaborations and creative conversations.",
  },
};

export const contact = {
  statement: ["Have an idea that", "deserves to exist?"],
  brief: "For projects, collaborations and creative conversations — tell me what it is and who it's for.",
  subjects: ["A project", "A collaboration", "A creative conversation", "Just saying hi"],
};
