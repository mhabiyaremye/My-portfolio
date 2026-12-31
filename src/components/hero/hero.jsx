import "./hero.css";
import ExperienceWorld from "../experience-world/experience-world";

function HeroSection() {
  return (
    <section id="home" className="hero-section">
      <div className="hero-content">
        <p className="hero-kicker">KIGALI, RWANDA <span>·</span> IT SUPPORT &amp; SOFTWARE DEVELOPMENT</p>
        <h1>Technology should make work <em>better.</em></h1>
        <p className="hero-description">
          I’m Mustakim, an IT Support Technician and software developer focused
          on solving practical problems, supporting people, and building useful
          digital systems.
        </p>
        <div className="hero-actions">
          <a href="#projects" className="hero-primary-link">View selected work <span aria-hidden="true">↗</span></a>
          <a href="#contact" className="hero-secondary-link">Get in touch</a>
        </div>
        <div className="hero-current-role">
          <span className="role-indicator" aria-hidden="true"></span>
          <div><small>CURRENT ROLE</small><strong>IT Support Technician · Nexbridge</strong></div>
          <span className="role-date">11 NOVEMBER 2026 — PRESENT</span>
        </div>
      </div>
      <div className="hero-artwork" aria-label="Interactive three-dimensional artwork">
        <ExperienceWorld />
      </div>
      <a className="hero-scroll-cue" href="#about"><span>SCROLL TO EXPLORE</span><span aria-hidden="true">↓</span></a>
    </section>
  );
}

export default HeroSection;
