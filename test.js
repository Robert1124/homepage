import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));

function read(file) {
  return fs.readFileSync(path.join(root, file), "utf8");
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const mainContainer = read("src/components/MainContainer.tsx");
assert(
  mainContainer.indexOf("<WhatIDo />") < mainContainer.indexOf("<Publications />") &&
    mainContainer.indexOf("<Publications />") < mainContainer.indexOf("<Projects />"),
  "Publications must render between WhatIDo and Projects"
);
assert(
  mainContainer.includes("PAGE_SELECTORS") &&
    mainContainer.includes("handlePageWheel") &&
    mainContainer.includes("preventDefault()") &&
    mainContainer.includes('"publication-step"'),
  "MainContainer should own desktop wheel snapping and route publication wheel steps"
);
assert(
  mainContainer.includes("PUBLICATIONS_PIN_TOP_PX") &&
    mainContainer.includes("isPublicationsVisuallyActive"),
  "Publications page should keep consuming wheel events while it is visually active"
);
assert(
  mainContainer.includes("forcePagePosition") &&
    mainContainer.includes("forcePagePosition(PUBLICATIONS_PAGE_INDEX)") &&
    mainContainer.includes("window.requestAnimationFrame"),
  "Publication paper turns should pin the page position and cancel scroll drift"
);
assert(
  mainContainer.includes("smoother.offset") &&
    mainContainer.includes("smoother.scrollTop") &&
    !mainContainer.includes("window.scrollTo"),
  "Publication page pinning should use ScrollSmoother positioning without native scrollTo drift"
);
assert(
  mainContainer.includes("const PUBLICATION_LOCK_MS = 520"),
  "Publication wheel lock should be short enough for quick continuous paper changes"
);
assert(
  mainContainer.includes("publicationScrollTrapRef") &&
    mainContainer.includes("activatePublicationScrollTrap") &&
    mainContainer.includes("deactivatePublicationScrollTrap") &&
    mainContainer.includes("PUBLICATION_ENTRY_LOCK_MS"),
  "Publications should enter a dedicated scroll trap before paper wheel steps"
);
assert(
  mainContainer.includes("smoother.paused(true)") &&
    mainContainer.includes("smoother.paused(false)") &&
    mainContainer.includes("publicationScrollTrapRef.current"),
  "Publication scroll trap should pause and resume ScrollSmoother instead of correcting drift after normal scroll"
);
assert(
  mainContainer.includes("handlePublicationWheel") &&
    mainContainer.includes("if (publicationScrollTrapRef.current)") &&
    mainContainer.includes("scrollToPage(PUBLICATIONS_PAGE_INDEX + direction)"),
  "Publication wheel steps should be handled inside the trap and only release to page snapping at paper boundaries"
);
assert(
  !mainContainer.includes("if (currentIndex === PUBLICATIONS_PAGE_INDEX) {\n          forcePagePosition(PUBLICATIONS_PAGE_INDEX);\n        }"),
  "Wheel events during page transition should be consumed without snapping the Publications section mid-transition"
);
assert(
  mainContainer.includes("useLayoutEffect") &&
    mainContainer.includes("consumeWheelEvent") &&
    mainContainer.includes("stopImmediatePropagation()"),
  "Desktop page snapping should capture and stop native wheel propagation before scroll smoothing"
);
assert(
  mainContainer.includes("useLayoutEffect(() => {\n    const getPageElement") &&
    !mainContainer.includes("useEffect(() => {\n    const getPageElement"),
  "Wheel snapping listener should register in layout effect before normal scroll listeners"
);
assert(
  mainContainer.includes('ScrollTrigger.getById("projects")') &&
    mainContainer.includes("PROJECTS_PAGE_INDEX") &&
    mainContainer.includes("PROJECTS_EDGE_THRESHOLD") &&
    mainContainer.includes("isProjectsVisuallyActive") &&
    mainContainer.includes("PROJECTS_PIN_TOP_PX"),
  "Projects page should keep internal scroll until the first or last project boundary"
);

const projects = read("src/components/Projects.tsx");
assert(
  projects.includes('url: "https://peerspace.site"') &&
    !projects.includes("https://peerspace.robertw.me"),
  "Peer Space should link to peerspace.site"
);

const publications = read("src/components/Publications.tsx");
assert(
  (publications.match(/id: "publication-/g) || []).length === 5,
  "Publications should render five publication entries"
);
assert(
  publications.includes("After Talking with 1,000 Personas") &&
    publications.includes("Design and Evaluation of Generative Agent-based Platform") &&
    publications.includes("Shaping Smart Personal Assistants") &&
    publications.includes("Demo Abstract: GIDEA") &&
    publications.includes("Exploring human-centered design and usability testing of MathPal"),
  "Publications should use the provided paper titles"
);
assert(
  publications.includes("https://arxiv.org/pdf/2602.04000") &&
    publications.includes("https://dl.acm.org/doi/10.1145/3770661") &&
    publications.includes("https://neurips.cc/virtual/2025/loc/san-diego/124648") &&
    publications.includes("https://dl.acm.org/doi/abs/10.1145/3715014.3724368") &&
    publications.includes("https://doi.org/10.59668/2579.27203"),
  "Publications should link each card to its paper URL"
);
assert(
  !publications.includes("projectUrl") &&
    !publications.includes("Project URL") &&
    !publications.includes("Paper URL") &&
    !publications.includes("publication-count"),
  "Publication cards should not show counters or separate paper/project buttons"
);
assert(
  publications.includes("publication-notepaper") &&
    publications.includes("publication-board") &&
    publications.includes("publication-clip") &&
    publications.includes("publication-paper-link"),
  "Publications should render as a notepaper with board, clip, and linked paper"
);
assert(
  publications.includes('"publication-step"') &&
    publications.includes("activeIndexRef") &&
    !publications.includes("ScrollTrigger.create"),
  "Publications should use discrete wheel-step events instead of scroll progress"
);
assert(
  !publications.includes("publications-kicker") &&
    !publications.includes("publications-title-accent") &&
    publications.includes("publications-title-emphasis") &&
    publications.includes("Publications"),
  "Publications title should stay on one line while matching the previous title treatment"
);
assert(
  !publications.includes("publication-card") &&
    publications.includes("tearDirection") &&
    publications.includes("tearingPaper"),
  "Publication card UI should be replaced by directional notepaper tearing state"
);
assert(
  (publications.match(/markerColor: "/g) || []).length === 5,
  "Each publication should define its own marker underline color"
);
const markerColors = [
  ...publications.matchAll(/markerColor: "([^"]+)"/g),
].map((match) => match[1]);
assert(
  new Set(markerColors).size === 5,
  "Each publication marker underline should use a different color"
);
assert(
  publications.includes("--marker-color") &&
    publications.includes("publication-title-marker"),
  "Publication titles should expose per-paper marker underline styling"
);
assert(
  publications.includes("}, 820);"),
  "Publication tearing state should clear quickly after the faster animation"
);
assert(
  publications.includes('id="publications"'),
  "Publications section must expose the publications anchor"
);
assert(
  !publications.includes("publications-shelf-books"),
  "Publication books should be part of the background, not a separate DOM layer"
);
assert(
  !publications.includes("/publications/books/"),
  "Publications should not reference standalone book assets"
);
assert(
  !fs.existsSync(path.join(root, "public/publications/books")),
  "Standalone publication book assets should be removed"
);

const navbar = read("src/components/Navbar.tsx");
assert(
  navbar.includes("#publications") && navbar.includes("PUBLICATIONS"),
  "Navbar must include a Publications link"
);
assert(
  navbar.includes("smoother?.paused(false)") &&
    navbar.includes('"page-nav-target"'),
  "Navbar clicks should release any page scroll trap before smooth navigation"
);

const sceneBackgroundsCss = read("src/components/styles/SceneBackgrounds.css");
assert(
  sceneBackgroundsCss.includes("background-position: 86% 44%"),
  "Publications background should shift farther left and slightly downward"
);

const contactCss = read("src/components/styles/Contact.css");
assert(
  contactCss.includes("min-height: 100svh") &&
    contactCss.includes("box-sizing: border-box"),
  "Contact should occupy a full pageable viewport for wheel snapping"
);

const publicationsCss = read("src/components/styles/Publications.css");
const publicationsTitleBlock =
  publicationsCss.match(/\.publications-title\s*\{[^}]*\}/)?.[0] ?? "";
assert(
  publicationsCss.includes("left: clamp(160px, 21vw, 330px)") &&
    publicationsCss.includes("bottom: clamp(-112px, -8vh, -44px)"),
  "Publication presenter should move left and down away from the notepaper"
);
assert(
  publicationsCss.includes("translateX(clamp(48px, 5vw, 92px))"),
  "Publication notepaper column should move farther right"
);
assert(
  publicationsTitleBlock.includes("top: clamp(66px, 9vh, 108px)") &&
    publicationsTitleBlock.includes("font-size: clamp(34px, 3.2vw, 54px)"),
  "Publication title should move upward and get smaller"
);
assert(
  !publicationsTitleBlock.includes("transform:"),
  "Publication title should not be tilted"
);
assert(
  publicationsCss.includes(".publication-notepaper") &&
    publicationsCss.includes(".publication-paper") &&
    publicationsCss.includes(".publication-board") &&
    publicationsCss.includes(".publication-clip"),
  "Publications CSS should define notepaper, paper, board, and clip styles"
);
assert(
  publicationsCss.includes("height: 430px") &&
    publicationsCss.includes("overflow: hidden"),
  "Publication paper should keep a fixed height independent of content"
);
assert(
  publicationsCss.includes("@keyframes paperTearForward") &&
    publicationsCss.includes("@keyframes paperTearBackward") &&
    publicationsCss.includes(".publication-paper::before") &&
    publicationsCss.includes("transform-origin: top center"),
  "Publication paper should support forward and backward tearing animations"
);
assert(
  publicationsCss.includes("paperRevealForward 280ms") &&
    publicationsCss.includes("paperRevealBackward 280ms") &&
    publicationsCss.includes("paperTearForward 720ms") &&
    publicationsCss.includes("paperTearBackward 720ms"),
  "Publication paper transitions should be faster and more continuous"
);
assert(
  publicationsCss.includes("background: var(--marker-color)") &&
    publicationsCss.includes("Marker Felt"),
  "Publication titles should use handwritten title styling and marker underline colors"
);
assert(
  publicationsCss.includes("box-decoration-break: clone") &&
    publicationsCss.includes("-webkit-box-decoration-break: clone") &&
    !publicationsCss.includes(".publication-title-marker::after"),
  "Publication marker should paint directly under every wrapped title line"
);
