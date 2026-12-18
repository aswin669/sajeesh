import { useEffect, useRef, useState } from "react";
import { lenis, reducedMotion } from "../lib/motion.js";
import { useStore } from "../lib/store.js";
import { hero } from "../data/site.js";

/**
 * Full-screen landing hero: the portrait inside a living particle cloud.
 * The WebGL scene is lazy-loaded; until it's ready (or if WebGL is unavailable) the plain photo shows.
 */
export function PortraitHero() {
  const canvas = useRef(null);
  const sceneRef = useRef(null);
  const entered = useStore((s) => s.entered);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    const img = new Image();
    img.decoding = "async";
    img.src = hero.src;
    Promise.all([img.decode(), import("../scene/PortraitScene.js")])
      .then(([, { PortraitScene }]) => {
        if (!alive) return;
        const scene = new PortraitScene(canvas.current, img, hero, { reducedMotion });
        sceneRef.current = scene;
        scene.setScroll(lenis.scroll / window.innerHeight);
        // headline lines marked data-scene-text are redrawn in 3D; the DOM copy turns transparent
        const lines = document.querySelectorAll("[data-scene-text]");
        if (lines.length) {
          scene.setTextElements(lines);
          document.documentElement.classList.add("scene-text");
          document.fonts.ready.then(() => alive && scene.layoutText());
        }
        scene.start();
        setReady(true);
      })
      .catch((e) => console.warn("Portrait scene unavailable, showing the photo instead.", e));

    const onScroll = ({ scroll }) => sceneRef.current?.setScroll(scroll / (window.innerHeight * 0.9));
    lenis.on("scroll", onScroll);
    return () => {
      alive = false;
      document.documentElement.classList.remove("scene-text");
      lenis.off("scroll", onScroll);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (entered && ready) sceneRef.current.reveal();
  }, [entered, ready]);

  return (
    <section className={`Hero ${ready ? "is-ready" : ""} ${entered ? "is-entered" : ""}`} aria-label={hero.alt}>
      <div className="Hero__stage">
        <img className="Hero__fallback" src={hero.src} alt="" aria-hidden="true" />
        <canvas className="Hero__canvas" ref={canvas} aria-hidden="true" />
      </div>
    </section>
  );
}
