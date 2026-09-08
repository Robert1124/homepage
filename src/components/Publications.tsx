import { type CSSProperties, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FiArrowUpRight, FiChevronDown } from "react-icons/fi";
import { smoother } from "./utils/scrollSmoother";
import "./styles/Publications.css";

gsap.registerPlugin(ScrollTrigger);

type Publication = {
  id: string;
  year: number;
  cover: string;
  title: string;
  authors: string;
  paperUrl: string;
  venue: string;
  accentColor: string;
};

const publications: Publication[] = [
  {
    id: "publication-01",
    year: 2026,
    cover: "terracotta",
    title:
      "After Talking with 1,000 Personas: Learning Preference-Aligned Proactive Assistants From Large-Scale Persona Interactions",
    authors: "Ziyi Xuan, Yiwen Wu, Zhaoyang Yan, Vinod Namboodiri, Yu Yang",
    paperUrl: "https://arxiv.org/pdf/2602.04000",
    venue: "Preprint (manuscript under revision)",
    accentColor: "#a84f2c",
  },
  {
    id: "publication-02",
    year: 2025,
    cover: "botanical",
    title:
      "Design and Evaluation of Generative Agent-based Platform for Human-Assistant Interaction Research: A Tale of 10 User Studies",
    authors:
      "Ziyi Xuan, Yiwen Wu, Xuhai Xu, Vinod Namboodiri, Mooi Choo Chuah, Yu Yang",
    paperUrl: "https://dl.acm.org/doi/10.1145/3770661",
    venue: "IMWUT '25",
    accentColor: "#a66b1d",
  },
  {
    id: "publication-03",
    year: 2025,
    cover: "botanical",
    title:
      "Shaping Smart Personal Assistants through Generative Interactive Environments for Scalable Design and Evaluation",
    authors: "Ziyi Xuan, Yiwen Wu, Vinod Namboodiri, Yu Yang",
    paperUrl: "https://neurips.cc/virtual/2025/loc/san-diego/124648",
    venue: "SEA@NeurIPS '25 as Oral Presentation",
    accentColor: "#607454",
  },
  {
    id: "publication-04",
    year: 2025,
    cover: "terracotta",
    title:
      "Demo Abstract: GIDEA: Generative AI-Powered Interactive Design and Evaluation Platform for Assistant Agent Research",
    authors: "Ziyi Xuan, Yiwen Wu, Yu Yang",
    paperUrl: "https://dl.acm.org/doi/abs/10.1145/3715014.3724368",
    venue: "SenSys '25",
    accentColor: "#507589",
  },
  {
    id: "publication-05",
    year: 2025,
    cover: "botanical",
    title:
      "Exploring human-centered design and usability testing of MathPal, a generative AI agent for math learning",
    authors:
      "Zilong Pan, Yiwen Wu, Adam Wax, Benjamin Rainey, Faatiha Kalam, Jolie Goldstein, Zilu Jiang, Chenglu Li",
    paperUrl: "https://doi.org/10.59668/2579.27203",
    venue: "Presented at AECT '25",
    accentColor: "#8e655e",
  },
];

const Publications = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!section || !viewport || !track) return;

    const media = gsap.matchMedia();
    media.add("(min-width: 1025px)", () => {
      const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${getDistance()}`,
          scrub: true,
          pin: true,
          pinSpacing: "margin",
          anticipatePin: 1,
          invalidateOnRefresh: true,
          id: "publications",
        },
      });

      // Keep a keyboard-focused book on the visible part of the shelf.
      const handleFocus = (event: FocusEvent) => {
        const book = event.target as HTMLElement;
        if (!book.matches(".publication-book")) return;
        const trigger = tween.scrollTrigger;
        if (!trigger) return;
        viewport.scrollLeft = 0;
        const offset = Math.min(book.offsetLeft, getDistance());
        if (smoother) smoother.scrollTo(trigger.start + offset, false);
        else window.scrollTo({ top: trigger.start + offset });
      };
      track.addEventListener("focusin", handleFocus);
      return () => {
        track.removeEventListener("focusin", handleFocus);
        tween.kill();
      };
    });

    return () => media.revert();
  }, []);

  return (
    <section className="publications-section" id="publications" ref={sectionRef} aria-label="Publications">
      <img className="publications-presenter" src="/characters/publications-presenter.png" alt="" draggable="false" />
      <div className="publications-inner">
        <div className="publications-heading">
          <h2 className="publications-title">Public<span>ations</span></h2>
          <p>A shelf of ideas.</p>
        </div>
        <div className="publications-shelf">
          <div className="publications-viewport" ref={viewportRef} role="region" aria-label="Research bookshelf" tabIndex={0}>
            <div className="publications-track" ref={trackRef}>
              {publications.map((publication) => <PublicationBook publication={publication} key={publication.id} />)}
            </div>
          </div>
          <div className="publications-ledge" aria-hidden="true" />
        </div>
        <p className="publications-scroll-hint" aria-hidden="true">
          <span className="publications-desktop-hint">Scroll to explore</span>
          <span className="publications-touch-hint">Swipe to explore</span>
          <FiChevronDown />
        </p>
      </div>
    </section>
  );
};

const PublicationBook = ({ publication }: { publication: Publication }) => (
  <a
    className="publication-book"
    href={publication.paperUrl}
    target="_blank"
    rel="noreferrer"
    aria-label={`${publication.title} — ${publication.venue}. Read paper`}
    style={{
      "--book-accent": publication.accentColor,
      backgroundImage: `url(/publications/cover-${publication.cover}.png)`,
    } as CSSProperties}
  >
    <div className="publication-meta">
      <span className="publication-year">{publication.year}</span>
      <span className="publication-venue">{publication.venue}</span>
    </div>
    <h3>{publication.title}</h3>
    <p className="publication-authors" title={publication.authors}>
      {publication.authors.split(",")[0]}, <strong>Yiwen Wu</strong>, et al.
    </p>
    <span className="publication-read">Read paper <FiArrowUpRight aria-hidden="true" /></span>
  </a>
);

export default Publications;
