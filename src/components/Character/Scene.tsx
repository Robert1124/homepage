import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SPRITES = [
  "/characters/hero-wave.png",
  "/characters/about-peace.png",
  "/characters/desk-typing.png",
];

const preloadSprites = () =>
  Promise.all(
    SPRITES.map(
      (src) =>
        new Promise<void>((resolve) => {
          const image = new Image();
          image.onload = () => resolve();
          image.onerror = () => resolve();
          image.src = src;
        })
    )
  );

const Scene = () => {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const hero = root.querySelector<HTMLElement>(".character-sprite--hero");
    const about = root.querySelector<HTMLElement>(".character-sprite--about");
    const desk = root.querySelector<HTMLElement>(".character-sprite--desk");

    if (!hero || !about || !desk) return;

    void preloadSprites();

    const ctx = gsap.context(() => {
      gsap.set(root, { xPercent: -50, yPercent: 0, scale: 1 });
      gsap.set(hero, { autoAlpha: 1, xPercent: -50, yPercent: 0, scale: 1 });
      gsap.set(about, { autoAlpha: 0, xPercent: -42, yPercent: 4, scale: 0.9 });
      gsap.set(desk, { autoAlpha: 0, xPercent: -54, yPercent: 8, scale: 0.82 });

      const whatBoxIn = document.querySelector<HTMLElement>(".what-box-in");

      if (!window.matchMedia("(min-width: 1025px)").matches) {
        if (whatBoxIn) {
          gsap.set(whatBoxIn, { display: "flex" });
        }
        return;
      }

      const landingSection = document.querySelector<HTMLElement>(".landing-section");
      const landingContainer = document.querySelector<HTMLElement>(".landing-container");
      const aboutMe = document.querySelector<HTMLElement>(".about-me");
      const aboutSection = document.querySelector<HTMLElement>(".about-section");
      const whatSection = document.querySelector<HTMLElement>(".whatIDO");

      if (
        !landingSection ||
        !landingContainer ||
        !aboutMe ||
        !aboutSection ||
        !whatBoxIn ||
        !whatSection
      ) {
        return;
      }

      const landingTl = gsap.timeline({
        scrollTrigger: {
          trigger: landingSection,
          start: "top top",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
          id: "sprite-landing",
        },
      });

      landingTl
        .to(hero, { autoAlpha: 0, yPercent: -8, scale: 0.92, duration: 0.35 }, 0)
        .to(about, { autoAlpha: 1, xPercent: -78, yPercent: 0, scale: 1, duration: 0.45 }, 0.15)
        .to(root, { xPercent: -56, duration: 1 }, 0)
        .to(landingContainer, { opacity: 0, duration: 0.4 }, 0)
        .to(landingContainer, { y: "40%", duration: 0.8 }, 0)
        .fromTo(aboutMe, { y: "-50%" }, { y: "0%" }, 0);

      const aboutTl = gsap.timeline({
        scrollTrigger: {
          trigger: aboutSection,
          start: "bottom 80%",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
          id: "sprite-about",
        },
      });

      aboutTl
        .to(about, { autoAlpha: 0, xPercent: -92, yPercent: -8, scale: 0.86, duration: 5, delay: 1 }, 0)
        .to(desk, { autoAlpha: 1, xPercent: -64, yPercent: 0, scale: 0.98, duration: 5, delay: 1.2 }, 0)
        .to(root, { xPercent: -58, yPercent: 0, scale: 1, duration: 5, delay: 1 }, 0)
        .to(aboutSection, { y: "30%", duration: 6 }, 0)
        .to(aboutSection, { opacity: 0, delay: 3, duration: 2 }, 0)
        .fromTo(whatBoxIn, { display: "none" }, { display: "flex", duration: 0.1, delay: 5.3 }, 0);

      const whatTl = gsap.timeline({
        scrollTrigger: {
          trigger: whatSection,
          start: "top top",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
          id: "sprite-what",
        },
      });

      whatTl
        .to(desk, { yPercent: -24, scale: 0.88, autoAlpha: 0, duration: 4, ease: "none", delay: 1 }, 0)
        .fromTo(whatSection, { y: 0 }, { y: "15%", duration: 2 }, 0);

    });

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <div className="character-container">
      <div className="character-model character-model--sprites" ref={rootRef}>
        <div className="character-sprite-stage" aria-hidden="true">
          <img
            className="character-sprite character-sprite--hero"
            src="/characters/hero-wave.png"
            alt=""
            draggable="false"
          />
          <img
            className="character-sprite character-sprite--about"
            src="/characters/about-peace.png"
            alt=""
            draggable="false"
          />
          <img
            className="character-sprite character-sprite--desk"
            src="/characters/desk-typing.png"
            alt=""
            draggable="false"
          />
        </div>
      </div>
    </div>
  );
};

export default Scene;
