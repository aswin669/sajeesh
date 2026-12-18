import { useRef, useState } from "react";
import { gsap, SCRAMBLE_CHARS } from "../lib/motion.js";
import { Page } from "../components/Page.jsx";
import { Stagger, Label, Arrow, Scramble } from "../components/Text.jsx";
import { site, contact } from "../data/site.js";

export default function Contact() {
  const [subject, setSubject] = useState(contact.subjects[0]);
  const copyLabel = useRef(null);
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(subject)}`;

  const copy = async () => {
    try { await navigator.clipboard.writeText(site.email); } catch { return; }
    gsap.timeline()
      .to(copyLabel.current, { duration: 0.5, scrambleText: { text: "Copied", chars: SCRAMBLE_CHARS } })
      .to(copyLabel.current, { duration: 0.5, delay: 1.4, scrambleText: { text: "Copy email", chars: SCRAMBLE_CHARS } });
  };

  return (
    <Page title="Get in touch" className="GetInTouch">
      <div className="GetInTouch__id" data-fade><Label>Get in touch</Label><Label>{site.location}</Label></div>
      <h1 className="GetInTouch__statement">
        {contact.statement.map((l, i) => <Stagger key={l} as="span" className="Stagger--display" delay={0.15 + i * 0.1}>{l}</Stagger>)}
      </h1>
      <Stagger as="p" className="GetInTouch__brief" delay={0.45}>{contact.brief}</Stagger>

      <div className="GetInTouch__group" data-fade>
        <Label className="GetInTouch__label">I'm writing about</Label>
        <div className="GetInTouch__options" role="radiogroup" aria-label="Subject">
          {contact.subjects.map((s) => (
            <button key={s} role="radio" aria-checked={s === subject} className="GetInTouch__option" onClick={() => setSubject(s)}>{s}</button>
          ))}
        </div>
      </div>

      <a href={mailto} className="GetInTouch__email" data-fade>
        <span className="GetInTouch__email-text"><Scramble text={site.email} onMount={false} /></span>
        <Arrow className="GetInTouch__email-arrow" />
      </a>

      <div className="GetInTouch__bottom" data-fade>
        <button className="Button" onClick={copy}><span ref={copyLabel}>Copy email</span></button>
        {site.socials.map((s) => (
          <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="Button Button--ghost"><Scramble text={s.label} onMount={false} /></a>
        ))}
      </div>
    </Page>
  );
}
