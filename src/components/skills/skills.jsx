import "./skills.css";
function SkillsSection() {
  return (
    <section id="skills" className="skills-section">
      <div className="section-heading">
        <span>CAPABILITIES</span>
        <h2>What I work with.</h2>
      </div>

      <div className="skills-grid">
        <article className="skill-card">
          <div className="skill-card-heading">
            <span className="skill-card-label">CORE CAPABILITY</span>
            <h3>IT Support & Systems</h3>
          </div>

          <p>
            Supporting users, troubleshooting hardware and software, maintaining
            systems, and working with network infrastructure.
          </p>

          <div className="skill-tags">
            <span>IT Support</span>
            <span>Hardware</span>
            <span>Software Troubleshooting</span>
            <span>Operating Systems</span>
            <span>Networking</span>
            <span>User Support</span>
          </div>
        </article>

        <article className="skill-card skill-card-featured">
          <div className="skill-card-heading">
            <span className="skill-card-label">PRIMARY FOCUS</span>
            <h3>Software Development</h3>
          </div>

          <p>
            Building practical web applications and working across frontend
            development, backend services, APIs, and application workflows.
          </p>

          <div className="skill-tags">
            <span>JavaScript</span>
            <span>React.js</span>
            <span>Node.js</span>
            <span>Express.js</span>
            <span>HTML</span>
            <span>CSS</span>
            <span>REST APIs</span>
            <span>CI & CD</span>
          </div>
        </article>

        <article className="skill-card">
          <div className="skill-card-heading">
            <span className="skill-card-label">CORE CAPABILITY</span>
            <h3>Databases</h3>
          </div>

          <p>
            Working with relational databases, SQL, data management, and
            connecting application logic with structured data.
          </p>

          <div className="skill-tags">
            <span>PostgreSQL</span>
            <span>MySQL</span>
            <span>SQL</span>
            <span>Database Design</span>
            <span>Data Management</span>
          </div>
        </article>

        <article className="skill-card">
          <div className="skill-card-heading">
            <span className="skill-card-label">WORKING TOOLS</span>
            <h3>Tools & Workflow</h3>
          </div>

          <p>
            Using development tools and version control to build, manage, test,
            and maintain practical software projects.
          </p>

          <div className="skill-tags">
            <span>Git</span>
            <span>GitHub</span>
            <span>VS Code</span>
            <span>XAMPP</span>
            <span>Development Workflows</span>
          </div>
        </article>
      </div>
    </section>
  );
}

export default SkillsSection;
