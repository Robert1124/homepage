import {
  PropsWithChildren,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import About from "./About";
import Contact from "./Contact";
import Landing from "./Landing";
import Navbar from "./Navbar";
import Publications from "./Publications";
import Projects from "./Projects";
import SceneBackgrounds from "./SceneBackgrounds";
import SocialIcons from "./SocialIcons";
import WhatIDo from "./WhatIDo";
import { smoother } from "./utils/scrollSmoother";
import setSplitText from "./utils/splitText";

const PAGE_SELECTORS = [
  "#landingDiv",
  "#about",
  ".whatIDO",
  "#publications",
  "#projects",
  "#contact",
] as const;
const PUBLICATIONS_PAGE_INDEX = 3;
const PROJECTS_PAGE_INDEX = 4;
const PROJECTS_EDGE_THRESHOLD = 0.985;
const PROJECTS_EDGE_PX = 4;
const PUBLICATIONS_PIN_TOP_PX = 64;
const PROJECTS_PIN_TOP_PX = 48;
const DESKTOP_WIDTH = 1025;
const WHEEL_DELTA_THRESHOLD = 8;
const PAGE_LOCK_MS = 980;
const PUBLICATION_ENTRY_LOCK_MS = 1700;
const PUBLICATION_ENTRY_SETTLE_MS = 1600;
const PUBLICATION_LOCK_MS = 520;

const MainContainer = ({ children }: PropsWithChildren) => {
  const [isDesktopView, setIsDesktopView] = useState<boolean>(
    window.innerWidth > 1024
  );
  const pageIndexRef = useRef(0);
  const wheelLockRef = useRef(false);
  const lockTimeoutRef = useRef<number | null>(null);
  const publicationScrollTrapRef = useRef(false);
  const publicationTrapTimeoutRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    const resizeHandler = () => {
      setSplitText();
      setIsDesktopView(window.innerWidth > 1024);
    };
    resizeHandler();
    window.addEventListener("resize", resizeHandler);
    return () => {
      window.removeEventListener("resize", resizeHandler);
    };
  }, [isDesktopView]);

  useLayoutEffect(() => {
    const getPageElement = (index: number) =>
      document.querySelector<HTMLElement>(PAGE_SELECTORS[index]);

    const getScrollTop = () => smoother?.scrollTop() ?? window.scrollY;

    const isProjectsVisuallyActive = () => {
      const projects = getPageElement(PROJECTS_PAGE_INDEX);
      if (!projects) return false;

      const rect = projects.getBoundingClientRect();
      return (
        rect.top <= PROJECTS_PIN_TOP_PX &&
        rect.top >= -window.innerHeight * 0.12 &&
        rect.bottom >= window.innerHeight * 0.45
      );
    };

    const isPublicationsVisuallyActive = () => {
      const publications = getPageElement(PUBLICATIONS_PAGE_INDEX);
      if (!publications) return false;

      const rect = publications.getBoundingClientRect();
      return (
        rect.top <= PUBLICATIONS_PIN_TOP_PX &&
        rect.top >= -window.innerHeight * 0.2 &&
        rect.bottom >= window.innerHeight * 0.55
      );
    };

    const getActivePageIndex = () => {
      const scrollTop = getScrollTop();
      const projectsTrigger = ScrollTrigger.getById("projects");

      if (isProjectsVisuallyActive()) {
        return PROJECTS_PAGE_INDEX;
      }

      if (isPublicationsVisuallyActive()) {
        return PUBLICATIONS_PAGE_INDEX;
      }

      if (
        projectsTrigger &&
        scrollTop >= projectsTrigger.start - 4 &&
        scrollTop <= projectsTrigger.end + 4
      ) {
        return PROJECTS_PAGE_INDEX;
      }

      let nearestIndex = pageIndexRef.current;
      let nearestDistance = Number.POSITIVE_INFINITY;

      PAGE_SELECTORS.forEach((_, index) => {
        const page = getPageElement(index);
        if (!page) return;

        const distance = Math.abs(page.offsetTop - scrollTop);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });

      return nearestIndex;
    };

    const lockWheel = (duration = PAGE_LOCK_MS) => {
      wheelLockRef.current = true;

      if (lockTimeoutRef.current) {
        window.clearTimeout(lockTimeoutRef.current);
      }

      lockTimeoutRef.current = window.setTimeout(() => {
        wheelLockRef.current = false;
      }, duration);
    };

    const clearPublicationTrapTimeout = () => {
      if (publicationTrapTimeoutRef.current) {
        window.clearTimeout(publicationTrapTimeoutRef.current);
        publicationTrapTimeoutRef.current = null;
      }
    };

    const consumeWheelEvent = (event: WheelEvent) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };

    const forcePagePosition = (targetIndex: number) => {
      const target = getPageElement(targetIndex);
      if (!target) return;

      if (smoother) {
        const pinnedTop = smoother.offset(PAGE_SELECTORS[targetIndex], "top top");
        smoother.scrollTop(pinnedTop);
        return;
      }

      target.scrollIntoView({ behavior: "auto", block: "start" });
    };

    const activatePublicationScrollTrap = () => {
      if (window.innerWidth < DESKTOP_WIDTH) return;

      publicationScrollTrapRef.current = true;
      pageIndexRef.current = PUBLICATIONS_PAGE_INDEX;
      forcePagePosition(PUBLICATIONS_PAGE_INDEX);
      if (smoother) {
        smoother.paused(true);
      }
    };

    const deactivatePublicationScrollTrap = () => {
      clearPublicationTrapTimeout();
      publicationScrollTrapRef.current = false;
      if (smoother) {
        smoother.paused(false);
      }
    };

    const schedulePublicationScrollTrap = () => {
      clearPublicationTrapTimeout();
      publicationTrapTimeoutRef.current = window.setTimeout(() => {
        activatePublicationScrollTrap();
      }, PUBLICATION_ENTRY_SETTLE_MS);
    };

    const handlePublicationWheel = (direction: number) => {
      forcePagePosition(PUBLICATIONS_PAGE_INDEX);

      const shouldSwitchPage = window.dispatchEvent(
        new CustomEvent("publication-step", {
          cancelable: true,
          detail: {
            direction: direction > 0 ? "forward" : "backward",
          },
        })
      );

      if (!shouldSwitchPage) {
        lockWheel(PUBLICATION_LOCK_MS);
        forcePagePosition(PUBLICATIONS_PAGE_INDEX);
        window.requestAnimationFrame(() => {
          forcePagePosition(PUBLICATIONS_PAGE_INDEX);
        });
        window.setTimeout(() => {
          forcePagePosition(PUBLICATIONS_PAGE_INDEX);
        }, 90);
        return;
      }

      deactivatePublicationScrollTrap();
      scrollToPage(PUBLICATIONS_PAGE_INDEX + direction);
    };

    const scrollToPage = (targetIndex: number) => {
      const clampedIndex = Math.min(
        Math.max(targetIndex, 0),
        PAGE_SELECTORS.length - 1
      );
      const target = getPageElement(clampedIndex);

      if (!target || clampedIndex === pageIndexRef.current) return;

      deactivatePublicationScrollTrap();
      pageIndexRef.current = clampedIndex;
      lockWheel(
        clampedIndex === PUBLICATIONS_PAGE_INDEX
          ? PUBLICATION_ENTRY_LOCK_MS
          : PAGE_LOCK_MS
      );

      if (smoother) {
        smoother.scrollTo(PAGE_SELECTORS[clampedIndex], true, "top top");
        if (clampedIndex === PUBLICATIONS_PAGE_INDEX) {
          schedulePublicationScrollTrap();
        }
        return;
      }

      target.scrollIntoView({ behavior: "smooth", block: "start" });
      if (clampedIndex === PUBLICATIONS_PAGE_INDEX) {
        schedulePublicationScrollTrap();
      }
    };

    const isProjectScrollInsideBounds = (direction: number) => {
      const track = document.querySelector<HTMLElement>(".projects-track");
      const viewport =
        document.querySelector<HTMLElement>(".projects-viewport");

      if (track && viewport) {
        const trackRect = track.getBoundingClientRect();
        const viewportRect = viewport.getBoundingClientRect();
        const sideInset = Math.max(40, viewportRect.left);
        const atStart = trackRect.left >= sideInset - PROJECTS_EDGE_PX;
        const atEnd =
          trackRect.right <= window.innerWidth - sideInset + PROJECTS_EDGE_PX;

        return direction > 0 ? !atEnd : !atStart;
      }

      const projectsTrigger = ScrollTrigger.getById("projects");
      if (!projectsTrigger) return false;

      if (
        direction > 0 &&
        projectsTrigger.progress < PROJECTS_EDGE_THRESHOLD
      ) {
        return true;
      }

      return (
        direction < 0 &&
        projectsTrigger.progress > 1 - PROJECTS_EDGE_THRESHOLD
      );
    };

    const handlePageWheel = (event: WheelEvent) => {
      if (window.innerWidth < DESKTOP_WIDTH) return;
      if (Math.abs(event.deltaY) < WHEEL_DELTA_THRESHOLD) return;

      const direction = event.deltaY > 0 ? 1 : -1;
      const currentIndex = getActivePageIndex();
      pageIndexRef.current = currentIndex;

      if (publicationScrollTrapRef.current) {
        consumeWheelEvent(event);
        if (wheelLockRef.current) {
          forcePagePosition(PUBLICATIONS_PAGE_INDEX);
          return;
        }

        handlePublicationWheel(direction);
        return;
      }

      if (wheelLockRef.current) {
        consumeWheelEvent(event);
        return;
      }

      if (
        currentIndex === PROJECTS_PAGE_INDEX &&
        isProjectScrollInsideBounds(direction)
      ) {
        return;
      }

      consumeWheelEvent(event);

      if (currentIndex === PUBLICATIONS_PAGE_INDEX) {
        activatePublicationScrollTrap();
        handlePublicationWheel(direction);
        return;
      }

      scrollToPage(currentIndex + direction);
    };

    const handleNativeScroll = () => {
      if (publicationScrollTrapRef.current) {
        forcePagePosition(PUBLICATIONS_PAGE_INDEX);
      }
    };

    const handlePageNavTarget = (event: Event) => {
      const customEvent = event as CustomEvent<{ selector?: string }>;
      deactivatePublicationScrollTrap();

      if (customEvent.detail?.selector === PAGE_SELECTORS[PUBLICATIONS_PAGE_INDEX]) {
        lockWheel(PUBLICATION_ENTRY_LOCK_MS);
        schedulePublicationScrollTrap();
      }
    };

    window.addEventListener("wheel", handlePageWheel, {
      capture: true,
      passive: false,
    });
    window.addEventListener("scroll", handleNativeScroll, { passive: true });
    window.addEventListener("page-nav-target", handlePageNavTarget);

    return () => {
      window.removeEventListener("wheel", handlePageWheel, {
        capture: true,
      });
      window.removeEventListener("scroll", handleNativeScroll);
      window.removeEventListener("page-nav-target", handlePageNavTarget);

      if (lockTimeoutRef.current) {
        window.clearTimeout(lockTimeoutRef.current);
      }
      clearPublicationTrapTimeout();
      if (smoother) {
        smoother.paused(false);
      }
    };
  }, []);

  return (
    <div className="container-main">
      <SceneBackgrounds />
      <Navbar />
      <SocialIcons />
      {isDesktopView && children}
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <div className="container-main">
            <Landing>{!isDesktopView && children}</Landing>
            <About />
            <WhatIDo />
            <Publications />
            <Projects />
            <Contact />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainContainer;
