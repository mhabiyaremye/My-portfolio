import { useEffect, useState } from "react";
import "./App.css";

import Navbar from "./components/navbar/navbar";
import HeroSection from "./components/hero/hero";
import AboutSection from "./components/about/about";
import SkillsSection from "./components/skills/skills";
import ProjectsSection from "./components/projects/project";
import ExperienceSection from "./components/experience/experience";
import ContactSection from "./components/contact/contact";
import Footer from "./components/footer/footer";
import ExperienceWorld from "./components/experience-world/experience-world";

const sectionIds = ["home", "about", "skills", "projects", "experience", "contact"];

function App() {
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const revealTargets = document.querySelectorAll(
      ".hero-content, .hero-tech-panel, .about-intro, .about-details, .skill-card, .project-card, .experience-item, .contact-form-wrapper"
    );

    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries, currentObserver) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              currentObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
      );

      revealTargets.forEach((element) => {
        element.classList.add("reveal-on-scroll");
        revealObserver.observe(element);
      });

      const sectionObserver = new IntersectionObserver(
        (entries) => {
          const visibleSections = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

          if (visibleSections[0]) setActiveSection(visibleSections[0].target.id);
        },
        { rootMargin: "-22% 0px -58% 0px", threshold: [0.05, 0.2, 0.45, 0.7] }
      );

      sectionIds.forEach((id) => {
        const section = document.getElementById(id);
        if (section) sectionObserver.observe(section);
      });

      return () => {
        revealObserver.disconnect();
        sectionObserver.disconnect();
      };
    }
    return undefined;
  }, []);

  useEffect(() => {
    let frame = null;
    const updateScrollProgress = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
        document.documentElement.style.setProperty(
          "--page-scroll-progress",
          String(Math.min(1, Math.max(0, progress)))
        );
        frame = null;
      });
    };

    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress);
    return () => {
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", updateScrollProgress);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div id="top" className="portfolio-world-page">
      <ExperienceWorld />
      <div className="page-scroll-progress" aria-hidden="true"></div>
      <Navbar activeSection={activeSection} />
      <main className="portfolio-content">
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ExperienceSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}

export default App;
