import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { gsap, Observer, isTouch, reducedMotion } from "../lib/motion.js";
import { useStore } from "../lib/store.js";
import { Page } from "../components/Page.jsx";
import { Cover } from "../components/Cover.jsx";
import { sfx } from "../lib/sound.js";
import { projects } from "../data/projects.js";

// Copies of the list stacked into one endless loop: enough that the screen never runs out of rows.
const COPIES = Math.max(3, Math.ceil(36 / projects.length));
const ROWS = Array.from({ length: COPIES }, (_, c) => projects.map((p, i) => ({ p, i, key: `${c}-${p.slug}` }))).flat();

/**
 * Work: an endless drum of titles. Wheel, drag or arrow keys spin it, it settles on a row,
 * and the row at the centre (or under the pointer) sharpens while the others fall back into blur.
 */
export default function Work() {
  const navigate = useNavigate();
  const entered = useStore((s) => s.entered);
  const root = useRef(null);
  const items = useRef([]);
  const preview = useRef(null);
  const [center, setCenter] = useState(0);
  const [hover, setHover] = useState(null);
  const st = useRef({ offset: 0, target: 0, row: 100, hover: null, dragged: 0 });

  const focus = hover ?? center;
  const shown = projects[focus];

  // ── the drum ────────────────────────────────────────────
  useEffect(() => {
    const s = st.current;
    const els = items.current;
    const n = projects.length;
    let settle, lastCenter = -1, raf = true;

    const measure = () => {
      const vw = window.innerWidth;
      const size = (vw <= 720 ? 0.11 : 0.06) * vw;
      root.current.style.setProperty("--size", `${size}px`);
      s.row = size * 0.95 + 2;
      const room = vw - (vw <= 720 ? 32 : 64);
      els.forEach((el) => {
        if (!el) return;
        el.style.setProperty("--fit", 1);
        const w = el.firstChild.scrollWidth;
        el.style.setProperty("--fit", Math.min(1, room / w).toFixed(3));
      });
      s.target = s.offset = Math.round(s.offset / s.row) * s.row;
    };

    const snap = () => {
      clearTimeout(settle);
      settle = setTimeout(() => { s.target = Math.round(s.target / s.row) * s.row; }, reducedMotion ? 0 : 140);
    };

    const step = (dir) => { s.target = (Math.round(s.target / s.row) - dir) * s.row; };

    // ── edge scroll: the cursor near the bottom (or top) of the screen spins the drum by itself,
    // faster the closer it gets to the edge; leaving the zone lets it settle on a row
    const EDGE = 0.2, MAX_ROWS_PER_SEC = 5;
    const ptr = { x: 0, y: 0, in: false, down: false };
    let edging = false;
    const onMove = (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.in = true; };
    const onLeave = () => { ptr.in = false; };
    const onDown = () => { ptr.down = true; };
    const onUp = () => { ptr.down = false; };
    if (!isTouch) {
      window.addEventListener("pointermove", onMove);
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("pointerdown", onDown);
      window.addEventListener("pointerup", onUp);
    }
    const edgeScroll = (dtMs) => {
      if (isTouch) return;
      const H = window.innerHeight, zone = H * EDGE, top = 70, foot = 56; // keep clear of the menu bar and footer links
      let k = 0;
      if (ptr.in && !ptr.down && ptr.y < H - foot) {
        if (ptr.y > H - foot - zone) k = (ptr.y - (H - foot - zone)) / zone; // 0 → 1 toward the bottom
        else if (ptr.y > top && ptr.y < top + zone) k = -(top + zone - ptr.y) / zone; // toward the top
      }
      if (k) {
        const ease = Math.sign(k) * Math.abs(k) ** 1.5;
        s.target -= ease * MAX_ROWS_PER_SEC * s.row * (dtMs / 1000);
        edging = true;
        // rows slide under a still cursor, so look up which title is under it now
        const li = document.elementFromPoint(ptr.x, ptr.y)?.closest?.(".Work__item");
        const idx = li ? els.indexOf(li) : -1;
        const next = idx >= 0 ? ROWS[idx].i : null;
        if (next !== s.hover) setHover(next);
      } else if (edging) {
        edging = false;
        snap();
      }
    };

    const render = (_time, dtMs = 16) => {
      if (!raf) return;
      edgeScroll(dtMs);
      s.offset += (s.target - s.offset) * (reducedMotion ? 1 : 0.11);
      if (Math.abs(s.target - s.offset) < 0.05) s.offset = s.target;

      const total = ROWS.length * s.row;
      const wrap = gsap.utils.wrap(-total / 2, total / 2);
      const half = window.innerHeight / 2;
      const focusIdx = s.hover;
      for (let k = 0; k < els.length; k++) {
        const el = els[k];
        if (!el) continue;
        const y = wrap(k * s.row + s.offset);       // distance of this row from the centre line
        const d = y / half;                            // -1 … 1 across the screen
        const a = Math.max(-1.25, Math.min(1.25, d)) * 0.95;
        const depth = Math.cos(a);
        const lit = focusIdx === null ? Math.abs(y) < s.row * 0.5 : ROWS[k].i === focusIdx && Math.abs(y) < half;
        const far = Math.min(1, Math.abs(d));
        el.style.transform = `translate3d(0, ${half * Math.sin(a) * 1.08 - s.row / 2}px, ${(depth - 1) * 260}px) rotateX(${-a * 38}deg)`;
        el.style.setProperty("--far", far.toFixed(3));
        el.classList.toggle("is-lit", lit);
        el.style.visibility = Math.abs(d) > 1.35 ? "hidden" : "visible";
      }

      const c = ((-Math.round(s.offset / s.row)) % n + n) % n;
      if (c !== lastCenter) {
        if (lastCenter !== -1) { sfx("tick"); navigator.vibrate?.(4); }
        lastCenter = c;
        setCenter(c);
      }
    };

    measure();
    gsap.ticker.add(render);
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);

    const obs = Observer.create({
      target: root.current,
      type: "wheel,touch,pointer",
      wheelSpeed: -1,
      tolerance: 4,
      preventDefault: true,
      onPress: () => { s.dragged = 0; clearTimeout(settle); },
      onChangeY: (self) => {
        const dy = self.event.type === "wheel" ? self.deltaY * 0.9 : self.deltaY * 1.25;
        s.target += dy;
        s.dragged += Math.abs(self.deltaY);
        if (self.event.type === "wheel") snap();
      },
      onRelease: (self) => {
        if (!reducedMotion) s.target += self.velocityY * 0.22;
        snap();
      },
    });

    const key = (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); step(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); step(-1); }
      else if (e.key === "Enter" && document.activeElement === document.body) navigate(`/work/${projects[lastCenter].slug}`);
    };
    window.addEventListener("keydown", key);

    return () => {
      raf = false;
      clearTimeout(settle);
      gsap.ticker.remove(render);
      window.removeEventListener("resize", measure);
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      obs.kill();
    };
  }, [navigate]);

  // ── intro: rows rise out of the blur ────────────────────
  useEffect(() => {
    if (!entered) return;
    const list = root.current.querySelector(".Work__list");
    if (reducedMotion) return void gsap.set(list, { autoAlpha: 1 });
    gsap.fromTo(list, { autoAlpha: 0, filter: "blur(30px)", scale: 1.08 }, { autoAlpha: 1, filter: "blur(0px)", scale: 1, duration: 1.6, ease: "expo", delay: 0.2, clearProps: "filter,scale" });
  }, [entered]);

  // ── preview + label trail the pointer ───────────────────
  useEffect(() => {
    if (isTouch) return;
    const el = preview.current;
    const x = gsap.quickTo(el, "x", { duration: 0.55, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.55, ease: "power3" });
    const move = (e) => { x(e.clientX); y(e.clientY); };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    st.current.hover = hover;
    if (isTouch) return;
    gsap.to(preview.current, { autoAlpha: hover === null ? 0 : 1, duration: 0.4, ease: "power2.out" });
  }, [hover]);

  const open = (slug) => (e) => {
    e.preventDefault();
    if (st.current.dragged > 8) return;
    navigate(`/work/${slug}`);
  };

  return (
    <Page title="Work" className={`Work ${isTouch ? "Work--touch" : ""} ${hover !== null ? "Work--hover" : ""}`}>
      <div className="Work__stage" ref={root} data-cursor="plain">
        <ul className="Work__list" aria-label="Selected work">
          {ROWS.map(({ p, i, key }, k) => (
            <li
              key={key}
              ref={(el) => (items.current[k] = el)}
              className="Work__item"
              aria-hidden={k >= projects.length || undefined}
            >
              <a
                href={`/work/${p.slug}`}
                className="Work__title"
                onClick={open(p.slug)}
                onPointerEnter={isTouch ? undefined : () => setHover(i)}
                onPointerLeave={isTouch ? undefined : () => setHover((h) => (h === i ? null : h))}
                tabIndex={k >= projects.length ? -1 : 0}
                data-cursor="plain"
              >
                {p.title}
              </a>
            </li>
          ))}
        </ul>
      </div>

      {!isTouch && (
        <div className="WorkPreview" ref={preview} aria-hidden="true">
          <span className="WorkPreview__label">{shown.type}</span>
          <div className="WorkPreview__image">
            {projects.map((p, i) => (
              <div key={p.slug} className={`WorkPreview__frame ${i === focus ? "is-on" : ""}`}>
                <Cover hue={p.hue} src={p.cover} variant={i % 3} />
              </div>
            ))}
          </div>
        </div>
      )}

      {isTouch && (
        <div className="WorkPreview WorkPreview--touch" aria-live="polite">
          <span className="WorkPreview__label">{[shown.type, shown.year].filter(Boolean).join(" · ")}</span>
          <button type="button" className="WorkPreview__cta" onClick={() => navigate(`/work/${shown.slug}`)}>Open project</button>
        </div>
      )}

      <p className="Work__count" data-fade>
        <span>{String(focus + 1).padStart(2, "0")}</span> / {String(projects.length).padStart(2, "0")}
      </p>
    </Page>
  );
}
