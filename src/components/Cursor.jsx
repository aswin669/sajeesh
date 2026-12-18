import { useEffect, useRef, useState } from "react";
import { gsap, isTouch } from "../lib/motion.js";

// Dot that tracks the pointer exactly, ring that trails it. The ring grows over links
// and shows a word over elements with data-cursor="view" / "drag".
export function Cursor() {
  const dot = useRef(null), ring = useRef(null);
  const [mode, setMode] = useState(null);

  useEffect(() => {
    if (isTouch) return;
    const dx = gsap.quickTo(dot.current, "x", { duration: 0.08, ease: "power3" });
    const dy = gsap.quickTo(dot.current, "y", { duration: 0.08, ease: "power3" });
    const rx = gsap.quickTo(ring.current, "x", { duration: 0.5, ease: "power3" });
    const ry = gsap.quickTo(ring.current, "y", { duration: 0.5, ease: "power3" });
    const move = (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); };
    const over = (e) => {
      const t = e.target.closest("[data-cursor], a, button, [role=button]");
      setMode(t ? t.dataset.cursor || "link" : null);
    };
    const down = () => gsap.to(ring.current, { scale: 0.8, duration: 0.15 });
    const up = () => gsap.to(ring.current, { scale: 1, duration: 0.4, ease: "back.out(3)" });
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.classList.add("has-cursor");
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  if (isTouch) return null;
  return (
    <div className={`Cursor ${mode ? `Cursor--${mode}` : ""}`} aria-hidden="true">
      <div className="Cursor__dot" ref={dot}><span /></div>
      <div className="Cursor__ring" ref={ring}>
        <span />
        <em>{mode === "view" ? "View" : mode === "drag" ? "Drag" : ""}</em>
      </div>
    </div>
  );
}
