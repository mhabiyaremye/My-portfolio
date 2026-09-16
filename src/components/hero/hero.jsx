import "./hero.css";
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
            <span>↗</span>
          </a>

          <a href="#contact" className="hero-secondary-link">
            Let's connect
          </a>
        </div>
      </div>

      <div className="hero-visual" aria-hidden="true">
        <div className="hero-visual-grid"></div>

        <div className="hero-visual-top">
          <span>BUILD / SOLVE / IMPROVE</span>
        </div>

        <div className="hero-code">
          <span className="code-symbol">&lt;</span>

          <div className="code-core">
            <span className="code-label">CURRENT FOCUS</span>
            <strong>IT</strong>
            <span className="code-label">+ SOFTWARE</span>
          </div>

          <span className="code-symbol">/&gt;</span>
        </div>

        <div className="hero-visual-bottom">
          <span>React</span>
          <span>Node.js</span>
          <span>PostgreSQL</span>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
