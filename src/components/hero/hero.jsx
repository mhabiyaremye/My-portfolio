import "./hero.css";

const stackGroups = [
  { label: "FRONTEND", items: ["React", "TypeScript", "JavaScript", "HTML", "CSS"] },
  { label: "BACKEND", items: ["Node.js", "Express", "REST APIs"] },
  { label: "DATA", items: ["PostgreSQL", "MySQL", "SQL"] },
  { label: "WORKFLOW", items: ["Git", "GitHub", "CI / CD"] },
];

function HeroSection() {
  return (
    <section id="home" className="hero-section">
      <div className="hero-content">
        <div className="hero-eyebrow">
          <span className="hero-line"></span>
          <span>IT PROFESSIONAL / SOFTWARE DEVELOPER</span>
        </div>

        <h1>
          Building practical
          <span> digital solutions.</span>
        </h1>

        <p className="hero-description">
          I combine IT support, systems knowledge, and software development to
          build practical applications and digital solutions that solve real
          problems.
        </p>

        <div className="hero-actions">
          <a href="#projects" className="hero-primary-link">
            Explore my work
            <span aria-hidden="true">↗</span>
          </a>
          <a href="#contact" className="hero-secondary-link">Let's connect</a>
        </div>

        <a className="hero-scroll-cue" href="#about">
          <span className="hero-scroll-cue__line" aria-hidden="true"></span>
          <span>ENTER THE EXPERIENCE</span>
          <span aria-hidden="true">↓</span>
        </a>
      </div>

      <aside className="hero-tech-panel" aria-label="Technology stack overview">
        <div className="hero-tech-panel__header">
          <span className="hero-tech-panel__eyebrow">SYSTEM MAP / 001</span>
          <span className="hero-tech-panel__live"><i></i> INTERACTIVE WORLD</span>
        </div>
        <div className="hero-tech-panel__intro">
          <span>THE STACK</span>
          <p>Technologies behind the systems I build.</p>
        </div>
        <div className="hero-tech-groups">
          {stackGroups.map((group, index) => (
            <div className="hero-tech-group" key={group.label}>
              <span className="hero-tech-group__index">0{index + 1}</span>
              <div>
                <h2>{group.label}</h2>
                <div className="hero-tech-group__items">
                  {group.items.map((item) => <span key={item}>{item}</span>)}
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="hero-tech-panel__footnote">
          Current hands-on technologies · project details below
        </p>
      </aside>
    </section>
  );
}

export default HeroSection;
