import { useEffect, useRef } from "react";
import { NavLink } from "react-router";
import { gsap, lenis } from "../lib/motion.js";
import { useStore } from "../lib/store.js";
import { setSound } from "../lib/sound.js";
import { site, nav, home } from "../data/site.js";
import { Scramble } from "./Text.jsx";

// Blurred bands behind the top and bottom chrome, so content softens as it passes under.
const Bands = () => (
  <>
    <div className="Layout__band Layout__band--top" aria-hidden="true" />
    <div className="Layout__band Layout__band--bottom" aria-hidden="true" />
  </>
);

/** Top menu: the items spread across the full width. */
export function Header() {
  const entered = useStore((s) => s.entered);
  const ref = useRef(null);
  useEffect(() => {
    if (entered) gsap.fromTo(ref.current.querySelectorAll("li"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: "steps(6)", stagger: 0.08, delay: 0.6 });
  }, [entered]);

  return (
    <>
      <Bands />
      <nav className="Menu" aria-label="Main" ref={ref} style={{ visibility: entered ? "visible" : "hidden" }}>
        <ul>
          {nav.map((n, i) => (
            <li key={n.to}>
              <NavLink to={n.to} end={n.to === "/"} className={({ isActive }) => (isActive ? "is-active" : "")}>
                <Scramble text={n.label} delay={0.7 + i * 0.08} />
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

/** Vertical sound toggle with a wave that flattens when muted. */
function SoundToggle() {
  const on = useStore((s) => s.sound);
  return (
    <button className="Footer__sound" onClick={() => setSound(!on)} aria-pressed={on} aria-label={on ? "Turn sound off" : "Turn sound on"}>
      <svg className="Footer__sound-wave" width="12" height="28" viewBox="0 0 12 28" aria-hidden="true">
        <g className="Footer__sound-amp">
          <path className="Footer__sound-path" d="M6 -14 C 10 -10.5, 10 -7, 6 -3.5 S 2 3.5, 6 7 S 10 14, 6 17.5 S 2 24.5, 6 28 S 10 35, 6 38.5" />
        </g>
      </svg>
      <span className="Footer__sound-text">{on ? "Sound on" : "Sound off"}</span>
    </button>
  );
}

/** Bottom links spread across the width, a vertical © label and the sound toggle on the right edge. */
export function Footer() {
  const entered = useStore((s) => s.entered);
  // Email goes just before "All links", which always comes last
  const email = { label: "Email", href: `mailto:${site.email}` };
  const all = site.socials.filter((s) => s.label === "All links");
  const links = [...site.socials.filter((s) => s.label !== "All links"), email, ...all];
  return (
    <footer className="Footer" style={{ visibility: entered ? "visible" : "hidden" }}>
      <p className="Footer__label">{home.vertical}</p>
      <SoundToggle />
      <nav className="Footer__links" aria-label="Elsewhere">
        {links.map((l) => (
          <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
            <Scramble text={l.label} onMount={false} />
          </a>
        ))}
      </nav>
    </footer>
  );
}

// Vertical progress rail on scrolling pages.
export function ScrollCue() {
  const fill = useRef(null);
  useEffect(() => {
    const onScroll = ({ progress }) => gsap.set(fill.current, { scaleY: progress || 0 });
    lenis.on("scroll", onScroll);
    return () => lenis.off("scroll", onScroll);
  }, []);
  return (
    <div className="Rail" aria-hidden="true">
      <span className="Rail__text">Scroll</span>
      <span className="Rail__track"><span className="Rail__fill" ref={fill} /></span>
    </div>
  );
}
