# Sajeesh — portfolio

Dark, WebGL-driven portfolio: a persistent point-cloud scene that morphs per page, terminal-style preloader, masked line reveals, scramble-text hovers, custom cursor, smooth scroll and generative ambient sound.

**Stack:** Vite · React · react-router · Three.js · GSAP (ScrollTrigger, SplitText, ScrambleText, Observer, CustomEase) · Lenis · Tone.js

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the build
```

## Making it yours

| What | Where |
| --- | --- |
| Name, role, bio, email, socials, time zone | `src/data/site.js` |
| About chapters, clients, awards, contact copy | `src/data/site.js` |
| Projects | `src/data/projects.js` |
| Real images | put them in `public/works/<slug>/`, then set `cover: "/works/<slug>/cover.webp"` and `images: ["/works/<slug>/01.webp", …]` on the project |
| Colours and type sizes | CSS variables at the top of `src/styles/global.css` (the scene's colours are at the top of `src/scene/Experience.js`) |
| Point-cloud shapes per page | `src/scene/shapes.js`: each function returns positions, so you can replace one with points sampled from your own `.glb` scan |
| Ambient sound | `src/lib/sound.js` |

## Deploying

It's a single-page app, so the host must serve `index.html` for every route (`/work/signal-garden` etc.). On Netlify add `public/_redirects` with `/* /index.html 200`; on Vercel this works out of the box for Vite.
