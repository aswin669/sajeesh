import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Routes, Route, useLocation } from "react-router";
import { gsap, lenis, ScrollTrigger, reducedMotion } from "./lib/motion.js";
import { store } from "./lib/store.js";
import { sfx } from "./lib/sound.js";
import { ExperienceCanvas } from "./components/ExperienceCanvas.jsx";
import { Preloader } from "./components/Preloader.jsx";
import { Cursor } from "./components/Cursor.jsx";
import { Header, Footer } from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";

// Route chunks load on demand, as in the reference build.
const Work = lazy(() => import("./pages/Work.jsx"));
const Project = lazy(() => import("./pages/Project.jsx"));
const About = lazy(() => import("./pages/About.jsx"));
const Contact = lazy(() => import("./pages/Contact.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));

const sceneFor = (path) => {
  const p = path.replace(/\/+$/, "") || "/";
  if (p === "/") return "home";
  if (p === "/work") return "work";
  if (p.startsWith("/work/")) return "project";
  if (p === "/about") return "about";
  if (p === "/contact") return "contact";
  return "lost";
};

// Keeps showing the old page while it animates out, then swaps in the new one.
function TransitionRoutes() {
  const location = useLocation();
  const [shown, setShown] = useState(location);
  const ref = useRef(null);

  useEffect(() => {
    if (location.pathname === shown.pathname) { if (location.key !== shown.key) setShown(location); return; }
    store.set({ transitioning: true, scene: sceneFor(location.pathname) });
    const el = ref.current;
    const tl = gsap.timeline({
      onComplete: () => {
        lenis.scrollTo(0, { immediate: true, force: true });
        setShown(location);
      },
    });
    if (!reducedMotion) {
      tl.to(el.querySelectorAll(".line"), { yPercent: -115, duration: 0.6, ease: "inout", stagger: 0.012 }, 0)
        .to(el.querySelectorAll("[data-fade], .Label, .Cover, .Hero__stage, .Work__list"), { autoAlpha: 0, y: -16, duration: 0.45, ease: "power2.in", stagger: 0.008 }, 0);
    }
    tl.to(el, { autoAlpha: 0, duration: 0.25 }, reducedMotion ? 0 : 0.5);
    return () => tl.kill();
  }, [location]);

  useLayoutEffect(() => {
    gsap.set(ref.current, { autoAlpha: 1 });
    store.set({ transitioning: false });
    ScrollTrigger.refresh();
  }, [shown]);

  return (
    <div ref={ref} className="Routes">
      <Suspense fallback={null}>
        <Routes location={shown}>
          <Route path="/" element={<Home />} />
          <Route path="/work" element={<Work />} />
          <Route path="/work/:slug" element={<Project key={shown.pathname} />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default function App() {
  const location = useLocation();

  useEffect(() => { store.set({ scene: sceneFor(location.pathname) }); }, []);

  // UI sounds for every link/button, via delegation
  useEffect(() => {
    let last = null;
    const over = (e) => {
      const t = e.target.closest("a, button");
      if (t && t !== last) sfx("tick");
      last = t;
    };
    const click = (e) => e.target.closest("a, button") && sfx("click");
    window.addEventListener("pointerover", over);
    window.addEventListener("click", click);
    return () => { window.removeEventListener("pointerover", over); window.removeEventListener("click", click); };
  }, []);

  return (
    <div className="Layout">
      <ExperienceCanvas />
      <Header />
      <TransitionRoutes />
      <Footer />
      <Cursor />
      <Preloader />
    </div>
  );
}
