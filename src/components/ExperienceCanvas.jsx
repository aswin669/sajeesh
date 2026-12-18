import { useEffect, useRef, useState } from "react";
import { store, useStore } from "../lib/store.js";

// The persistent point-cloud canvas behind the inner pages. Home has its own portrait scene,
// so this one stays hidden and paused there, and isn't even created until another page needs it.
// Scenes that bring their own visuals over a plain black page.
const BARE = new Set(["home", "work", "project"]);

export function ExperienceCanvas() {
  const ref = useRef(null);
  const expRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const scene = useStore((s) => s.scene);
  const [needed, setNeeded] = useState(!BARE.has(scene));

  useEffect(() => { if (!BARE.has(scene)) setNeeded(true); }, [scene]);

  useEffect(() => {
    if (!needed) return;
    let unsub, alive = true;
    import("../scene/Experience.js")
      .then(({ Experience }) => {
        if (!alive) return;
        const exp = (expRef.current = new Experience(ref.current));
        const sync = (s) => {
          exp.active = !BARE.has(s.scene);
          if (exp.active) exp.setScene(s.scene);
          if (s.entered && !exp.revealed) { exp.revealed = true; exp.reveal(); }
        };
        sync(store.get());
        unsub = store.subscribe(sync);
      })
      .catch((e) => { console.error(e); setFailed(true); });
    return () => { alive = false; unsub?.(); expRef.current?.dispose(); expRef.current = null; };
  }, [needed]);

  const hidden = BARE.has(scene) ? "is-hidden" : "";
  if (failed) return <div className={`ExperienceCanvas ExperienceCanvas--fallback ${hidden}`} aria-hidden="true" />;
  return <canvas ref={ref} className={`ExperienceCanvas ${hidden}`} aria-hidden="true" />;
}
