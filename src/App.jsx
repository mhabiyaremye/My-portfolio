import { useEffect } from "react";
import "./App.css";

import Navbar from "./components/navbar/navbar";
import HeroSection from "./components/hero/hero";
import AboutSection from "./components/about/about";
import SkillsSection from "./components/skills/skills";
import ProjectsSection from "./components/projects/project";
import ExperienceSection from "./components/experience/experience";
import ContactSection from "./components/contact/contact";
import Footer from "./components/footer/footer";

function App() {
  useEffect(() => {
    const revealTargets = document.querySelectorAll(
      ".hero-content, .hero-visual, .about-intro, .about-details, .skill-card, .project-card, .experience-item, .contact-form-wrapper"
    );

    if (!("IntersectionObserver" in window)) return undefined;

    const observer = new IntersectionObserver(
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
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div id="top">
      <Navbar />
      <HeroSection />
      <AboutSection />
      <SkillsSection />
      <ProjectsSection />
      <ExperienceSection />
      <ContactSection />
      <Footer />
    </div>
  );
}

export default App;
