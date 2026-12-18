import { useEffect, useRef, useState } from "react";
import { gsap, reducedMotion } from "../lib/motion.js";
import { store } from "../lib/store.js";
import { setSound } from "../lib/sound.js";
import { site } from "../data/site.js";

const BOOT = [
  "> init renderer",
  "> compile shaders",
  "> seed 18000 points",
  "> load type",
  "> tune audio graph",
];

// Terminal-style boot sequence → name reveal → enter with or without sound (the click unlocks audio).
export function Preloader() {
  const root = useRef(null);
  const [lines, setLines] = useState([]);
  const [pct, setPct] = useState(0);
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const progress = { v: 0 };
    const fonts = document.fonts.ready;
    const tl = gsap.timeline();
    BOOT.forEach((l, i) => tl.call(() => setLines((ls) => [...ls, l]), null, i * 0.28));
    tl.to(progress, {
      v: 100, duration: reducedMotion ? 0.2 : 1.8, ease: "power2.inOut",
      onUpdate: () => setPct(Math.round(progress.v)),
    }, 0);
    tl.call(() => {
      fonts.then(() => {
        setReady(true);
        requestAnimationFrame(() => {
          gsap.from(".Preloader__char", { yPercent: 110, duration: 1.1, ease: "expo", stagger: 0.04 });
          gsap.from(".Preloader__enter", { autoAlpha: 0, y: 12, duration: 0.8, delay: 0.5, stagger: 0.08 });
        });
      });
    });
    return () => tl.kill();
  }, []);

  // Entering is the click browsers need before they allow audio, so the background sound always starts here.
  const enter = () => {
    setSound(true);
    gsap.timeline({ onComplete: () => setGone(true) })
      .to(".Preloader__char", { yPercent: -110, duration: 0.7, ease: "inout", stagger: 0.025 })
      .to(".Preloader__term, .Preloader__meta, .Preloader__enters", { autoAlpha: 0, duration: 0.4 }, 0)
      .call(() => store.set({ entered: true }), null, 0.5)
      .to(root.current, { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "inout" }, 0.45);
  };

  useEffect(() => {
    if (!ready) return;
    const onKey = (e) => e.key === "Enter" && enter();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ready]);

  if (gone) return null;
  const bar = "█".repeat(Math.round(pct / 5)).padEnd(20, "░");

  return (
    <div className="Preloader" ref={root} data-nodrag>
      <div className="Preloader__meta">
        <span>{site.handle} / portfolio</span>
        <span>©{new Date().getFullYear()}</span>
      </div>
      <div className="Preloader__meta Preloader__meta--right">
        <span>{String(pct).padStart(3, "0")}%</span>
        <span>{site.location}</span>
      </div>

      <div className="Preloader__center">
        {ready ? (
          <>
            <h1 className="Preloader__word" aria-label={site.name}>
              {site.name.split("").map((c, i) => (
                <span className="Preloader__mask" key={i}><span className="Preloader__char">{c === " " ? "\u00a0" : c}</span></span>
              ))}
            </h1>
            <div className="Preloader__enters">
              <button className="Preloader__enter" onClick={enter}>[ Enter ]</button>
            </div>
          </>
        ) : (
          <div className="Preloader__term">
            {lines.map((l) => <div key={l} className="Preloader__line">{l}</div>)}
            <div className="Preloader__line Preloader__line--bar">{bar}</div>
          </div>
        )}
      </div>
      <div className="Preloader__hint">Sound on · best with headphones</div>
    </div>
  );
}
