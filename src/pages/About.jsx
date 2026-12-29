import { useEffect, useRef } from "react";
import { gsap, reducedMotion } from "../lib/motion.js";
import { Page } from "../components/Page.jsx";
import { Statement } from "../components/Statement.jsx";
import { SectionRail } from "../components/SectionRail.jsx";
import { Button, Dir } from "../components/Button.jsx";
import { Stagger } from "../components/Text.jsx";
import { words } from "../lib/rich.jsx";
import { about } from "../data/site.js";

function Facts({ rows }) {
  return (
    <div className="Chapter__facts" data-fade="scroll">
      <div className="Chapter__row Chapter__row--head"><span>key</span><span>value</span></div>
      <dl>
        {rows.map(([k, v]) => <div className="Chapter__row" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
    </div>
  );
}

function Network({ group, kind }) {
  return (
    <div className={`Network__group Network__group--${kind}`}>
      <Statement lines={group.title} className="Network__title" />
      <ul className="Network__grid">
        {group.items.map((c) => (
          <li className="Network__cell" key={c.name} data-fade="scroll">
            <span className="Network__mark">{c.logo ? <img src={c.logo} alt="" loading="lazy" /> : <span>{c.name}</span>}</span>
            <span className="Network__name">{c.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function About() {
  const root = useRef(null);

  // chapter and intro copy lights up word by word as it scrolls past
  useEffect(() => {
    const el = root.current;
    if (!el || reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".Chapter__body").forEach((body) =>
        gsap.fromTo(body.querySelectorAll(".Word"), { opacity: 0.18 }, {
          opacity: 1, ease: "none", stagger: 0.05,
          scrollTrigger: { trigger: body, start: "top 80%", end: "bottom 55%", scrub: true },
        }));
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <Page title="About" className="About">
      <div ref={root}>
        <section className="Intro" data-section="intro">
          <h1 className="Intro__id" data-fade><span>{about.id[0]}</span><span>{about.id[1]}</span></h1>
          {about.portrait && (
            <img className="Intro__portrait" src={about.portrait.src} alt={about.portrait.alt} width={about.portrait.width} height={about.portrait.height} data-fade />
          )}
          <Statement as="p" size="display" lines={about.statement} className="Intro__statement" delay={0.2} opening />
          <span className="Intro__cue" data-fade aria-hidden="true"><span className="Intro__cue-line" /><span>scroll</span></span>
          <Stagger as="p" className="Intro__text" delay={0.6}>{about.text}</Stagger>
        </section>

        <div className="Chapters">
          {about.chapters.map((c) => (
            <article className="Chapter" key={c.section} data-section={c.section}>
              <Statement lines={c.title} className="Chapter__title" />
              <Facts rows={c.facts} />
              <p className="Chapter__body">{words(c.body)}</p>
            </article>
          ))}
        </div>

        <div className="Bridge" data-section="statement">
          <Statement size="display" lines={about.bridge} className="Bridge__statement" />
        </div>

        <section className="Awards" data-section={about.awards.section ?? "recognition"}>
          <Statement lines={about.awards.title} className="Awards__title" />
          <header className="Awards__columns" data-fade="scroll">
            {(about.awards.columns ?? ["year", "platform", "award", "project"]).map((c) => <span key={c}>{c}</span>)}
          </header>
          <ol className="Awards__list">
            {about.awards.items.map((a, i) => {
              const Row = a.href ? "a" : "div";
              return (
                <li className="Awards__item" key={i} data-fade="scroll">
                  <Row className="Awards__row" {...(a.href ? { href: a.href, target: "_blank", rel: "noopener noreferrer" } : {})}>
                    <time className="Awards__cell">{a.year}</time>
                    <span className="Awards__cell">{a.platform}</span>
                    <span className="Awards__cell">{a.award}</span>
                    <span className="Awards__cell">{a.project}</span>
                    <span className="Awards__arrow"><Dir to="up-right" /></span>
                  </Row>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="Network">
          <div data-section="clients"><Network group={about.clients} kind="clients" /></div>
          <div data-section="partners"><Network group={about.partners} kind="partners" /></div>
        </section>

        <section className="Finale" data-section="contact">
          <Statement size="display" lines={about.finale.statement} className="Finale__statement" />
          <p className="Finale__note" data-fade="scroll">{about.finale.note}</p>
          <div className="Finale__actions" data-fade="scroll">
            <Button to="/contact" label="get in touch" meta="write to me" />
            <Button to="/work" label="see the work" meta="selected projects" />
          </div>
        </section>
      </div>
      <SectionRail root={root} initial="intro" />
    </Page>
  );
}
