import { type CSSProperties, type MouseEvent, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./styles/Projects.css";

gsap.registerPlugin(ScrollTrigger);

type Project = {
  name: string;
  imageKey: string;
  description: string;
  gradient: [string, string];
  url: string | null;
};

const projects: Project[] = [
  {
    name: "LumoRoll",
    imageKey: "lumoroll",
    description: "Local-first iPhone film rolls with reusable LUT export",
    gradient: ["#17130f", "#f2e7d8"],
    url: "https://lumoroll.robertw.me",
  },
  {
    name: "Lisdo",
    imageKey: "lisdo",
    description: "AI task inbox for iPhone and Mac",
    gradient: ["#f8f5ee", "#22201d"],
    url: "https://lisdo.robertw.me",
  },
  {
    name: "FacePass",
    imageKey: "facepass",
    description: "Local Mac unlock assist with clear safety boundaries",
    gradient: ["#020403", "#99ff5e"],
    url: "https://facepass.robertw.me",
  },
  {
    name: "StemPal",
    imageKey: "stempal",
    description: "Chrome extension tools for guided classroom learning",
    gradient: ["#f8efe7", "#b66a36"],
    url: "https://home.stempal.us",
  },
  {
    name: "Peer Space",
    imageKey: "peer-space",
    description: "A shared workspace that keeps study groups moving",
    gradient: ["#7fb7d9", "#fff1b8"],
    url: "https://peerspace.robertw.me",
  },
];

const Projects = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;

    if (!section || !track) return;

    const media = gsap.matchMedia();
    const ctx = gsap.context(() => {
      media.add("(min-width: 1025px)", () => {
        const getDistance = () => {
          const trackLeft = track.getBoundingClientRect().left;
          const rightInset = Math.max(40, trackLeft);

          return Math.max(
            0,
            track.scrollWidth - window.innerWidth + trackLeft + rightInset
          );
        };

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
            id: "projects",
          },
        });

        return () => tween.kill();
      });
    }, section);

    return () => {
      media.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section
      className="projects-section"
      id="projects"
      ref={sectionRef}
      aria-label="Projects"
    >
      <div className="projects-inner section-container">
        <div className="projects-heading">
          <p className="projects-kicker projects-reveal">PROJECTS</p>
          <h2 className="projects-title projects-reveal">My Projects</h2>
          <p className="projects-copy projects-reveal">
            Some things I've built with love, expertise and a pinch of magical
            ingredients.
          </p>
        </div>

        <div className="projects-viewport projects-reveal">
          <div className="projects-track" ref={trackRef}>
            {projects.map((project) => (
              <ProjectTile project={project} key={project.name} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

type ProjectTileProps = {
  project: Project;
};

const ProjectTile = ({ project }: ProjectTileProps) => {
  const content = (
    <>
      <div className="project-pattern" aria-hidden="true" />
      <img
        className="project-image"
        src={`/projects/${project.imageKey}.webp`}
        alt={project.name}
        loading="lazy"
      />
      <h3>{project.name}</h3>
      <p>{project.description}</p>
    </>
  );

  const onMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (window.matchMedia("(max-width: 1024px)").matches) return;

    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 8;
    const rotateX = (0.5 - y / rect.height) * 8;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
  };

  const onMouseLeave = (event: MouseEvent<HTMLElement>) => {
    event.currentTarget.style.transform =
      "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)";
  };

  const style = {
    "--project-gradient-start": project.gradient[0],
    "--project-gradient-end": project.gradient[1],
    background: `linear-gradient(90deg, ${project.gradient[0]} 0%, ${project.gradient[1]} 100%)`,
  } as CSSProperties;

  if (project.url) {
    return (
      <a
        className="project-tile"
        href={project.url}
        target="_blank"
        rel="noreferrer"
        style={style}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
      >
        {content}
      </a>
    );
  }

  return (
    <article
      className="project-tile"
      style={style}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      {content}
    </article>
  );
};

export default Projects;
