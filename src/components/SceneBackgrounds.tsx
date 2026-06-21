import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./styles/SceneBackgrounds.css";

gsap.registerPlugin(ScrollTrigger);

const SceneBackgrounds = () => {
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(".scene-bg--hero", { autoAlpha: 1 });
      gsap.set([".scene-bg--about", ".scene-bg--office", ".scene-bg--publications"], { autoAlpha: 0 });

      const aboutTl = gsap.timeline({
        scrollTrigger: {
          trigger: ".landing-section",
          start: "60% top",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
          id: "scene-bg-about",
        },
      });

      aboutTl
        .to(".scene-bg--hero", { autoAlpha: 0, duration: 1 }, 0)
        .to(".scene-bg--about", { autoAlpha: 1, duration: 1 }, 0);

      const officeTl = gsap.timeline({
        scrollTrigger: {
          trigger: ".about-section",
          start: "center top",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
          id: "scene-bg-office",
        },
      });

      officeTl
        .to(".scene-bg--about", { autoAlpha: 0, duration: 1 }, 0)
        .to(".scene-bg--office", { autoAlpha: 1, duration: 1 }, 0);

      const publicationsTl = gsap.timeline({
        scrollTrigger: {
          trigger: ".whatIDO",
          start: "bottom 72%",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
          id: "scene-bg-publications",
        },
      });

      publicationsTl
        .to(".scene-bg--office", { autoAlpha: 0, duration: 1 }, 0)
        .to(".scene-bg--publications", { autoAlpha: 1, duration: 1 }, 0);
    });

    return () => {
      ctx.revert();
      ScrollTrigger.getById("scene-bg-about")?.kill();
      ScrollTrigger.getById("scene-bg-office")?.kill();
      ScrollTrigger.getById("scene-bg-publications")?.kill();
    };
  }, []);

  return (
    <div className="scene-backgrounds" aria-hidden="true">
      <div className="scene-bg scene-bg--hero" />
      <div className="scene-bg scene-bg--about" />
      <div className="scene-bg scene-bg--office" />
      <div className="scene-bg scene-bg--publications" />
    </div>
  );
};

export default SceneBackgrounds;
