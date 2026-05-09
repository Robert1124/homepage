import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HoverLinks from "./HoverLinks";
import { gsap } from "gsap";
import { ScrollSmoother } from "gsap-trial/ScrollSmoother";
import { setSmoother, smoother } from "./utils/scrollSmoother";
import "./styles/Navbar.css";

gsap.registerPlugin(ScrollSmoother, ScrollTrigger);

const SNAP_SECTIONS = ["#landingDiv", "#about", ".whatIDO", "#projects"];
const SNAP_LOCK_MS = 950;
const SNAP_DELTA_THRESHOLD = 8;

const Navbar = () => {
  useEffect(() => {
    const smootherInstance = ScrollSmoother.create({
      wrapper: "#smooth-wrapper",
      content: "#smooth-content",
      smooth: 1.7,
      speed: 1.7,
      effects: true,
      autoResize: true,
      ignoreMobileResize: true,
    });

    setSmoother(smootherInstance);
    smootherInstance.scrollTop(0);
    smootherInstance.paused(true);

    const links = document.querySelectorAll<HTMLAnchorElement>(".header ul a");
    const handleNavClick = (event: Event) => {
      if (window.innerWidth > 1024) {
        event.preventDefault();
        const element = event.currentTarget as HTMLAnchorElement;
        const section = element.getAttribute("data-href");
        if (section) smoother?.scrollTo(section, true, "top top");
      }
    };

    links.forEach((elem) => {
      elem.addEventListener("click", handleNavClick);
    });

    let snapLocked = false;
    let snapUnlockTimer: number | undefined;

    const getSnapSections = () =>
      SNAP_SECTIONS.map((selector) => {
        const element = document.querySelector<HTMLElement>(selector);
        return element ? { selector, element } : null;
      }).filter((section): section is { selector: string; element: HTMLElement } =>
        Boolean(section)
      );

    const unlockSnap = () => {
      snapUnlockTimer = window.setTimeout(() => {
        snapLocked = false;
      }, SNAP_LOCK_MS);
    };

    const snapTo = (selector: string) => {
      if (snapUnlockTimer) window.clearTimeout(snapUnlockTimer);
      snapLocked = true;
      smoother?.scrollTo(selector, true, "top top");
      unlockSnap();
    };

    const isProjectGalleryAtStart = () => {
      const projectTrigger = ScrollTrigger.getById("projects");
      if (projectTrigger && projectTrigger.progress > 0.015) return false;

      const track = document.querySelector<HTMLElement>(".projects-track");
      if (!track) return true;

      const transform = window.getComputedStyle(track).transform;
      if (!transform || transform === "none") return true;

      const matrix = new DOMMatrixReadOnly(transform);
      return matrix.m41 >= -4;
    };

    const handleWheel = (event: WheelEvent) => {
      if (window.innerWidth <= 1024) return;

      if (snapLocked) {
        event.preventDefault();
        return;
      }

      if (
        Math.abs(event.deltaY) < SNAP_DELTA_THRESHOLD ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ) {
        return;
      }

      const sections = getSnapSections();
      if (!smoother || sections.length !== SNAP_SECTIONS.length) return;

      const scrollTop = smoother.scrollTop();
      const sectionTops = sections.map(({ element }) =>
        element.getBoundingClientRect().top + scrollTop
      );
      const projectTop = sectionTops[3];

      if (scrollTop > projectTop + 32) {
        return;
      }

      const currentIndex = sectionTops.reduce((nearest, top, index) => {
        const currentDistance = Math.abs(scrollTop - sectionTops[nearest]);
        const nextDistance = Math.abs(scrollTop - top);
        return nextDistance < currentDistance ? index : nearest;
      }, 0);
      const direction = event.deltaY > 0 ? 1 : -1;

      if (currentIndex === 3 && direction < 0) {
        if (
          Math.abs(scrollTop - projectTop) > 32 ||
          !isProjectGalleryAtStart()
        ) {
          return;
        }
      }
      if (direction > 0 && currentIndex >= 3) return;
      if (direction < 0 && currentIndex <= 0) return;

      const target = sections[currentIndex + direction];
      if (!target) return;

      event.preventDefault();
      snapTo(target.selector);
    };

    const handleResize = () => {
      ScrollSmoother.refresh(true);
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("resize", handleResize);

    return () => {
      if (snapUnlockTimer) window.clearTimeout(snapUnlockTimer);
      links.forEach((elem) => {
        elem.removeEventListener("click", handleNavClick);
      });
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("resize", handleResize);
      smootherInstance.kill();
      setSmoother(undefined);
    };
  }, []);
  return (
    <>
      <div className="header">
        <ul>
          <li>
            <a data-href="#about" href="#about">
              <HoverLinks text="ABOUT" />
            </a>
          </li>
          <li>
            <a data-href="#projects" href="#projects">
              <HoverLinks text="PROJECTS" />
            </a>
          </li>
          <li>
            <a data-href="#contact" href="#contact">
              <HoverLinks text="CONTACT" />
            </a>
          </li>
        </ul>
      </div>

    </>
  );
};

export default Navbar;
