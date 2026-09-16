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
