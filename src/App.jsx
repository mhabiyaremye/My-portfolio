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
    if (!("IntersectionObserver" in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      const current = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (current) setActiveSection(current.target.id);
    }, { rootMargin: "-25% 0px -60% 0px", threshold: [0.05, 0.2, 0.45] });
    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div id="top" className="portfolio-world-page">
      <ExperienceWorld />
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
