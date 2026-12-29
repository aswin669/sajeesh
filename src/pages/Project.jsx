import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { gsap, ScrollTrigger, reducedMotion, isTouch } from "../lib/motion.js";
import { Page } from "../components/Page.jsx";
import { Stagger, Scramble } from "../components/Text.jsx";
import { Button, Dir } from "../components/Button.jsx";
import { SectionRail } from "../components/SectionRail.jsx";
import { rich, words } from "../lib/rich.jsx";
import { Cover } from "../components/Cover.jsx";
import { projects, projectBySlug, nextProject, prevProject } from "../data/projects.js";
import NotFound from "./NotFound.jsx";

const media = (item) => (typeof item === "string" ? item : item?.src) ?? undefined;
// "941 / 1672" → 0.5628 (width ÷ height)
const ratio = (aspect) => { const [w, h] = String(aspect).split("/").map(Number); return h ? w / h : 1; };

// one film at a time: starting a video pauses any other on the page
const pauseOthers = (e) => document.querySelectorAll(".project__video video").forEach((v) => { if (v !== e.currentTarget) v.pause(); });

function Film({ film, p, i }) {
  const [playing, setPlaying] = useState(false);
  const src = film?.src;
  const embed = src && !/\.(mp4|webm|mov)(\?|$)/i.test(src);
  return (
    <figure className="project__video" data-fade="scroll">
      <div className="project__video-frame" style={film?.aspect ? { "--aspect": film.aspect } : undefined}>
        {playing && src ? (
          embed ? <iframe src={src} title={`${p.title}, film ${i + 1}`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
                : <video src={src} controls autoPlay playsInline onPlay={pauseOthers} />
        ) : (
          <button type="button" className="project__video-face" onClick={() => setPlaying(true)} aria-label={`Play ${p.title}, film ${i + 1}`} data-cursor="plain">
            <span className="project__video-poster"><Cover hue={p.hue} variant={i + 2} src={film?.poster} /></span>
            <span className="project__video-glyph"><svg className="project__play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" /></svg></span>
          </button>
        )}
      </div>
    </figure>
  );
}

export default function Project() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const p = projectBySlug(slug);
  const root = useRef(null);

  // keyboard: esc → all work, ← → browse
  useEffect(() => {
    if (!p) return;
    const key = (e) => {
      if (e.target.closest?.("input, textarea")) return;
      if (e.key === "Escape") navigate("/work");
      else if (e.key === "ArrowRight") navigate(`/work/${nextProject(slug).slug}`);
      else if (e.key === "ArrowLeft") navigate(`/work/${prevProject(slug).slug}`);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [p, slug, navigate]);

  // scroll choreography
  useEffect(() => {
    const el = root.current;
    if (!p || !el) return;
    const ctx = gsap.context(() => {
      if (reducedMotion) return;
      // cover: image drifts and dims, title lifts away
      gsap.to(".project__media", { yPercent: 18, scale: 1.08, autoAlpha: 0.25, ease: "none", scrollTrigger: { trigger: ".project__hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".project__hero-inner", { yPercent: -12, autoAlpha: 0, ease: "none", scrollTrigger: { trigger: ".project__hero", start: "40% top", end: "bottom top", scrub: true } });
      // lead line rises in
      gsap.fromTo(".project__lead", { autoAlpha: 0, y: 40, filter: "blur(10px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1.4, ease: "expo", scrollTrigger: { trigger: ".project__lead", start: "top 85%", once: true } });
      // body lights up word by word
      gsap.fromTo(".project__body .Word", { opacity: 0.18 }, { opacity: 1, ease: "none", stagger: 0.05, scrollTrigger: { trigger: ".project__body", start: "top 75%", end: "bottom 60%", scrub: true } });
      // gallery images settle as they enter (skipped for `still` projects, whose edges must stay visible)
      if (!p.still) gsap.utils.toArray(".project__shot-frame > *").forEach((img) =>
        gsap.fromTo(img, { scale: 1.14, yPercent: -4 }, { scale: 1, yPercent: 4, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
    }, el);
    return () => ctx.revert();
  }, [p]);

  if (!p) return <NotFound />;
  const next = nextProject(slug), prev = prevProject(slug);
  const facts = [["Type", p.type], ["Place", p.place], ["Year", p.year], ...(p.facts ?? [])].filter(([, v]) => v);
  const films = p.films ?? [];
  const reels = films.length > 1 && films.every((f) => f?.aspect && ratio(f.aspect) < 1); // all vertical: one row
  const images = p.images ?? [];
  const imageCount = images.reduce((n, img) => n + (img?.row ? img.row.length : 1), 0);
  const index = projects.indexOf(p);

  return (
    <Page title={p.title} className="project">
      <div ref={root} className="project__root">
      <div className="project__content">
        {/* ── cover ── */}
        <section className="project__hero" data-section="cover">
          <div className="project__media"><Cover hue={p.hue} variant={index % 3} src={p.cover} alt="" /></div>
          <div className="project__scrim" />
          <div className="project__hero-inner">
            <p className="project__id" data-fade>
              <span>{p.type}</span>
              <span>{[p.place, p.year].filter(Boolean).join(", ")}</span>
            </p>
            <h1 className="project__title" style={{ "--chars": p.title.length }}>
              <Stagger as="span" className="Stagger--display" delay={0.2}>{p.title}</Stagger>
            </h1>
            <span className="project__cue" data-fade aria-hidden="true"><span className="project__cue-line" /><span>scroll</span></span>
            {p.link && (
              <div className="project__actions" data-fade>
                <Button href={p.link.href} label="launch project" meta={p.link.host} arrow="up-right" className="button--glass" />
              </div>
            )}
          </div>
        </section>

        {/* ── overview ── */}
        <section className="project__overview" data-section="overview">
          {p.lead && <p className="project__lead">{rich(p.lead)}</p>}
          <div className="project__facts" data-fade="scroll">
            <div className="project__row project__row--head"><span>key</span><span>{p.key ?? "value"}</span></div>
            <dl>
              {facts.map(([k, v]) => (
                <div className="project__row" key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>
          <div className="project__body">
            {(p.body ?? [p.summary]).filter(Boolean).map((para, i) => <p key={i}>{words(para)}</p>)}
          </div>
        </section>

        {/* ── film ── */}
        {films.length > 0 && (
          <section className="project__section" data-section="film">
            <h2 className="project__label"><span>film</span><span>{String(films.length).padStart(2, "0")}</span></h2>
            <div className={`project__videos${reels ? " project__videos--row" : ""}`}>
              {films.map((f, i) => <Film key={i} film={f} p={p} i={i} />)}
            </div>
          </section>
        )}

        {/* ── gallery ── */}
        {images.length > 0 && (
          <section className="project__section" data-section="gallery">
            <h2 className="project__label"><span>gallery</span><span>{String(imageCount).padStart(2, "0")}</span></h2>
            <div className="project__gallery">
              {images.map((img, i) => img?.row ? (
                // several images side by side at one height, each as wide as its own shape needs
                <figure className="project__shot project__shot--strip" key={i} data-fade="scroll">
                  <div className="project__strip">
                    {img.row.map((r, j) => (
                      <div className="project__shot-frame" key={j} style={{ "--aspect": r.aspect, "--grow": ratio(r.aspect) }}>
                        <Cover hue={p.hue} variant={((i + j) % 4) + 1} src={media(r)} alt={`${p.title}, image ${i + j + 1}`} />
                      </div>
                    ))}
                  </div>
                </figure>
              ) : (
                <figure className="project__shot" key={i} data-fade="scroll">
                  <div
                    className={`project__shot-frame${img?.aspect ? " project__shot-frame--shaped" : ""}`}
                    style={img?.aspect ? { "--aspect": img.aspect } : undefined}
                  >
                    <Cover hue={p.hue} variant={(i % 4) + 1} src={media(img)} alt={`${p.title}, image ${i + 1}`} />
                  </div>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* ── launch ── */}
        {p.link && (
          <section className="project__section" data-section="visit">
            <a className="project__launch" href={p.link.href} target="_blank" rel="noopener noreferrer" data-cursor="plain">
              <span className="project__launch-label">visit</span>
              <span className="project__launch-host" style={{ "--chars": p.link.host.length }}>
                <Scramble text={p.link.host} onMount={false} />
                <Dir to="up-right" className="project__launch-arrow" />
              </span>
            </a>
          </section>
        )}

        {/* ── next ── */}
        <nav className="project__next" data-section="next" aria-label="More work">
          <div className="project__label"><span>next project</span></div>
          <Link to={`/work/${next.slug}`} className="project__next-card" data-cursor="plain">
            <span className="project__next-media"><Cover hue={next.hue} variant={projects.indexOf(next) % 3} src={next.cover} alt="" /></span>
            <span className="project__next-type"><Scramble text={next.type} onMount={false} /></span>
            <span className="project__next-key" aria-hidden="true"><Dir /></span>
            <Stagger as="span" className="Stagger--display project__next-title" scroll>{next.title}</Stagger>
          </Link>
          <div className="project__pager">
            <Link className="project__pager-link" to={`/work/${prev.slug}`}>
              <Dir to="left" />
              <Scramble text={`prev — ${prev.title}`} onMount={false} />
            </Link>
            {!isTouch && <span className="project__pager-hint">← → to browse</span>}
            <Link className="project__pager-link" to="/work"><Scramble text="all work [esc]" onMount={false} /></Link>
          </div>
        </nav>
      </div>

      <Button to="/work" label="[esc] close" arrow={null} className="project__close" />
      </div>
      <SectionRail root={root} initial="cover" />
    </Page>
  );
}
