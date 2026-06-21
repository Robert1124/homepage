import {
  type CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import "./styles/Publications.css";

type Publication = {
  id: string;
  title: string;
  authors: string;
  paperUrl: string;
  venue: string;
  markerColor: string;
};

type TearDirection = "forward" | "backward";

const publications: Publication[] = [
  {
    id: "publication-01",
    title:
      "After Talking with 1,000 Personas: Learning Preference-Aligned Proactive Assistants From Large-Scale Persona Interactions",
    authors: "Ziyi Xuan, Yiwen Wu, Zhaoyang Yan, Vinod Namboodiri, Yu Yang",
    paperUrl: "https://arxiv.org/pdf/2602.04000",
    venue: "Preprint (manuscript under revision)",
    markerColor: "rgba(255, 126, 91, 0.74)",
  },
  {
    id: "publication-02",
    title:
      "Design and Evaluation of Generative Agent-based Platform for Human-Assistant Interaction Research: A Tale of 10 User Studies",
    authors:
      "Ziyi Xuan, Yiwen Wu, Xuhai Xu, Vinod Namboodiri, Mooi Choo Chuah, Yu Yang",
    paperUrl: "https://dl.acm.org/doi/10.1145/3770661",
    venue: "IMWUT '25",
    markerColor: "rgba(255, 202, 68, 0.78)",
  },
  {
    id: "publication-03",
    title:
      "Shaping Smart Personal Assistants through Generative Interactive Environments for Scalable Design and Evaluation",
    authors: "Ziyi Xuan, Yiwen Wu, Vinod Namboodiri, Yu Yang",
    paperUrl: "https://neurips.cc/virtual/2025/loc/san-diego/124648",
    venue: "SEA@NeurIPS '25 as Oral Presentation",
    markerColor: "rgba(91, 210, 142, 0.72)",
  },
  {
    id: "publication-04",
    title:
      "Demo Abstract: GIDEA: Generative AI-Powered Interactive Design and Evaluation Platform for Assistant Agent Research",
    authors: "Ziyi Xuan, Yiwen Wu, Yu Yang",
    paperUrl: "https://dl.acm.org/doi/abs/10.1145/3715014.3724368",
    venue: "SenSys '25",
    markerColor: "rgba(86, 174, 255, 0.7)",
  },
  {
    id: "publication-05",
    title:
      "Exploring human-centered design and usability testing of MathPal, a generative AI agent for math learning",
    authors:
      "Zilong Pan, Yiwen Wu, Adam Wax, Benjamin Rainey, Faatiha Kalam, Jolie Goldstein, Zilu Jiang, Chenglu Li",
    paperUrl: "https://doi.org/10.59668/2579.27203",
    venue: "Presented at AECT '25",
    markerColor: "rgba(198, 137, 255, 0.72)",
  },
];

const renderAuthors = (authors: string) => {
  const [before, after] = authors.split("Yiwen Wu");

  return (
    <>
      {before}
      <strong>Yiwen Wu</strong>
      {after}
    </>
  );
};

const Publications = () => {
  const activeIndexRef = useRef(0);
  const tearTimeoutRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [tearDirection, setTearDirection] = useState<TearDirection>("forward");
  const [tearingPaper, setTearingPaper] = useState<{
    direction: TearDirection;
    id: string;
    publication: Publication;
  } | null>(null);
  const activePublication = publications[activeIndex];

  const playPublicationTurn = useCallback(
    (nextIndex: number, direction: TearDirection) => {
      const currentIndex = activeIndexRef.current;

      if (currentIndex === nextIndex) return;

      setTearDirection(direction);
      setTearingPaper({
        direction,
        id: `${publications[currentIndex].id}-${direction}-${Date.now()}`,
        publication: publications[currentIndex],
      });

      if (tearTimeoutRef.current) {
        window.clearTimeout(tearTimeoutRef.current);
      }

      tearTimeoutRef.current = window.setTimeout(() => {
        setTearingPaper(null);
      }, 820);

      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);
    },
    []
  );

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const handlePublicationStep = (event: Event) => {
      const customEvent = event as CustomEvent<{ direction: TearDirection }>;
      const direction = customEvent.detail?.direction ?? "forward";
      const step = direction === "forward" ? 1 : -1;
      const nextIndex = activeIndexRef.current + step;

      if (nextIndex < 0 || nextIndex >= publications.length) return;

      event.preventDefault();
      playPublicationTurn(nextIndex, direction);
    };

    window.addEventListener("publication-step", handlePublicationStep);

    return () => {
      window.removeEventListener("publication-step", handlePublicationStep);
    };
  }, [playPublicationTurn]);

  useEffect(
    () => () => {
      if (tearTimeoutRef.current) {
        window.clearTimeout(tearTimeoutRef.current);
      }
    },
    []
  );

  return (
    <section
      className="publications-section"
      id="publications"
      aria-label="Publications"
    >
      <div className="publications-inner section-container">
        <div className="publications-scene">
          <h2 className="publications-title" aria-label="Publications">
            Public<span className="publications-title-emphasis">ations</span>
          </h2>
          <img
            className="publications-presenter"
            src="/characters/publications-presenter.png"
            alt=""
            draggable="false"
          />
        </div>

        <div className="publications-copy">
          <div className="publication-notepaper" aria-live="polite">
            <div className="publication-board" aria-hidden="true" />
            <div className="publication-paper-stack" aria-hidden="true">
              <span className="publication-paper-shadow publication-paper-shadow--one" />
              <span className="publication-paper-shadow publication-paper-shadow--two" />
            </div>

            <PublicationPaper
              publication={activePublication}
              className={`publication-paper--active publication-paper--enter-${tearDirection}`}
              key={`${activePublication.id}-${tearDirection}`}
            />

            {tearingPaper ? (
              <PublicationPaper
                publication={tearingPaper.publication}
                className={`publication-paper--tearing publication-paper--tearing-${tearingPaper.direction}`}
                key={tearingPaper.id}
                isHidden
              />
            ) : null}

            <div className="publication-clip" aria-hidden="true">
              <span />
            </div>
          </div>

          <div className="publications-mobile-list" aria-label="Publication list">
            {publications.map((publication) => (
              <PublicationPaper
                publication={publication}
                className="publication-mobile-paper"
                key={publication.id}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

type PublicationPaperProps = {
  className?: string;
  isHidden?: boolean;
  publication: Publication;
};

const PublicationPaper = ({
  className = "",
  isHidden = false,
  publication,
}: PublicationPaperProps) => (
  <a
    className={`publication-paper publication-paper-link ${className}`.trim()}
    href={publication.paperUrl}
    target="_blank"
    rel="noreferrer"
    tabIndex={isHidden ? -1 : undefined}
    aria-hidden={isHidden ? "true" : undefined}
    aria-label={`${publication.title} paper`}
    style={{ "--marker-color": publication.markerColor } as CSSProperties}
  >
    <h3>
      <span className="publication-title-marker">{publication.title}</span>
    </h3>
    <p className="publication-authors">{renderAuthors(publication.authors)}</p>
    <p className="publication-venue">{publication.venue}</p>
  </a>
);

export default Publications;
