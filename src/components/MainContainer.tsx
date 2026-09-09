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
const HORIZONTAL_PAGES = [
  { index: 3, id: "publications", track: ".publications-track", viewport: ".publications-viewport" },
  { index: 4, id: "projects", track: ".projects-track", viewport: ".projects-viewport" },
] as const;
const DESKTOP_WIDTH = 1025;
const WHEEL_DELTA_THRESHOLD = 8;
const HORIZONTAL_EDGE_PX = 4;
const PAGE_LOCK_MS = 980;

const MainContainer = ({ children }: PropsWithChildren) => {
  const [isDesktopView, setIsDesktopView] = useState<boolean>(
    window.innerWidth > 1024
  );
  const pageIndexRef = useRef(0);
  const wheelLockRef = useRef(false);
  const lockTimeoutRef = useRef<number | null>(null);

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
    const getScrollScale = () => {
      if (!smoother || !smoother.scrollTrigger.end) return 1;
      return (smoother.content().clientHeight - window.innerHeight) / smoother.scrollTrigger.end;
    };
    const getPageStart = (index: number) => {
      const horizontal = HORIZONTAL_PAGES.find((page) => page.index === index);
      const trigger = horizontal && ScrollTrigger.getById(horizontal.id);
      if (trigger) return trigger.start;
      return smoother?.offset(PAGE_SELECTORS[index], "top top") ??
        (getPageElement(index)?.getBoundingClientRect().top ?? 0) + window.scrollY;
    };

    const getActivePageIndex = () => {
      const scrollTop = getScrollTop();
      for (const page of HORIZONTAL_PAGES) {
        const trigger = ScrollTrigger.getById(page.id);
        if (trigger && scrollTop >= trigger.start - HORIZONTAL_EDGE_PX &&
          scrollTop <= trigger.end + HORIZONTAL_EDGE_PX) return page.index;

        const rect = getPageElement(page.index)?.getBoundingClientRect();
        if (rect && rect.top <= 48 && rect.top >= -window.innerHeight * 0.12 &&
          rect.bottom >= window.innerHeight * 0.55) return page.index;
      }
      let nearestIndex = pageIndexRef.current;
      let nearestDistance = Number.POSITIVE_INFINITY;
      PAGE_SELECTORS.forEach((_, index) => {
        if (!getPageElement(index)) return;
        const distance = Math.abs(getPageStart(index) - scrollTop);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });
      return nearestIndex;
    };

    const lockWheel = () => {
      wheelLockRef.current = true;
      if (lockTimeoutRef.current) window.clearTimeout(lockTimeoutRef.current);
      lockTimeoutRef.current = window.setTimeout(() => {
        wheelLockRef.current = false;
      }, PAGE_LOCK_MS);
    };

    const consumeWheelEvent = (event: WheelEvent) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };

    const scrollToPage = (targetIndex: number) => {
      const clampedIndex = Math.min(Math.max(targetIndex, 0), PAGE_SELECTORS.length - 1);
      if (!getPageElement(clampedIndex) || clampedIndex === pageIndexRef.current) return;
      const goingBack = clampedIndex < pageIndexRef.current;
      const horizontal = HORIZONTAL_PAGES.find((page) => page.index === clampedIndex);
      const trigger = horizontal && ScrollTrigger.getById(horizontal.id);
      // Re-enter a previous shelf at its final item, so reversing the wheel retraces the journey.
      const targetTop = goingBack && trigger ? trigger.end : getPageStart(clampedIndex);
      pageIndexRef.current = clampedIndex;
      lockWheel();
      if (smoother) {
        if (goingBack && trigger) smoother.scrollTo(targetTop / getScrollScale(), true);
        else smoother.scrollTo(PAGE_SELECTORS[clampedIndex], true, "top top");
      }
      else window.scrollTo({ top: targetTop, behavior: "smooth" });
    };

    const isHorizontalScrollInsideBounds = (index: number, direction: number) => {
      const page = HORIZONTAL_PAGES.find((candidate) => candidate.index === index);
      if (!page) return false;
      const track = document.querySelector<HTMLElement>(page.track);
      const viewport = document.querySelector<HTMLElement>(page.viewport);
      if (!track || !viewport) return false;
      const trackRect = track.getBoundingClientRect();
      const viewportRect = viewport.getBoundingClientRect();
      const atStart = trackRect.left >= viewportRect.left - HORIZONTAL_EDGE_PX;
      // Projects has an open viewport; Publications clips its track at the right screen edge.
      const rightEdge = page.id === "projects"
        ? window.innerWidth - Math.max(40, viewportRect.left)
        : viewportRect.right;
      const atEnd = trackRect.right <= rightEdge + HORIZONTAL_EDGE_PX;
      return direction > 0 ? !atEnd : !atStart;
    };

    const handlePageWheel = (event: WheelEvent) => {
      if (window.innerWidth < DESKTOP_WIDTH || event.ctrlKey) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (!delta) return;
      const pixels = delta * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
      const direction = delta > 0 ? 1 : -1;
      const currentIndex = getActivePageIndex();
      pageIndexRef.current = currentIndex;
      if (wheelLockRef.current) {
        consumeWheelEvent(event);
        return;
      }
      if (isHorizontalScrollInsideBounds(currentIndex, direction)) {
        consumeWheelEvent(event);
        const page = HORIZONTAL_PAGES.find((candidate) => candidate.index === currentIndex);
        const trigger = page && ScrollTrigger.getById(page.id);
        if (!trigger) return;
        const scale = getScrollScale();
        // Clamp native input at each shelf boundary. A large wheel gesture must not
        // carry the page past the last item before the user has a chance to see it.
        const top = Math.min(trigger.end / scale, Math.max(trigger.start / scale, window.scrollY + pixels));
        // Update the native target immediately; ScrollSmoother handles the easing.
        // scrollTo(top, true) also inherits CSS scroll-behavior: smooth, causing
        // repeated wheel events to restart native easing and lose input distance.
        window.scrollTo({ top, behavior: "instant" });
        return;
      }
      // Preserve fine trackpad input within a shelf, but don't let its momentum
      // tail drift vertically past an edge or accidentally change sections.
      if (Math.abs(pixels) < WHEEL_DELTA_THRESHOLD) {
        if (HORIZONTAL_PAGES.some((page) => page.index === currentIndex)) consumeWheelEvent(event);
        return;
      }
      consumeWheelEvent(event);
      scrollToPage(currentIndex + direction);
    };

    const handlePageNavTarget = () => {
      if (window.innerWidth >= DESKTOP_WIDTH) lockWheel();
    };

    window.addEventListener("wheel", handlePageWheel, { capture: true, passive: false });
    window.addEventListener("page-nav-target", handlePageNavTarget);
    return () => {
      window.removeEventListener("wheel", handlePageWheel, { capture: true });
      window.removeEventListener("page-nav-target", handlePageNavTarget);
      if (lockTimeoutRef.current) window.clearTimeout(lockTimeoutRef.current);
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
