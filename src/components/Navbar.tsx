import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HoverLinks from "./HoverLinks";
import { gsap } from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { setSmoother, smoother } from "./utils/scrollSmoother";
import "./styles/Navbar.css";

gsap.registerPlugin(ScrollSmoother, ScrollTrigger);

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

    const links = document.querySelectorAll<HTMLAnchorElement>(".header ul a");
    const handleNavClick = (event: Event) => {
      if (window.innerWidth > 1024) {
        event.preventDefault();
        const element = event.currentTarget as HTMLAnchorElement;
        const section = element.getAttribute("data-href");
        if (section) {
          smoother?.paused(false);
          window.dispatchEvent(
            new CustomEvent("page-nav-target", {
              detail: {
                selector: section,
              },
            })
          );
          smoother?.scrollTo(section, true, "top top");
        }
      }
    };

    links.forEach((elem) => {
      elem.addEventListener("click", handleNavClick);
    });

    const handleResize = () => {
      ScrollSmoother.refresh(true);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      links.forEach((elem) => {
        elem.removeEventListener("click", handleNavClick);
      });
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
            <a data-href="#publications" href="#publications">
              <HoverLinks text="PUBLICATIONS" />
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
