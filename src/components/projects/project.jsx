import "./projects.css";
function ProjectsSection() {
  return (
    <section id="projects" className="projects-section">
      <div className="section-heading">
        <span>SELECTED WORK</span>
        <h2>Projects built through practice.</h2>
      </div>

      <div className="projects-layout">
        <article className="project-card project-card-featured">
          <div className="project-card-top">
            <span className="project-label">FEATURED PROJECT</span>
            <span className="project-status">IN DEVELOPMENT</span>
          </div>

          <div className="project-card-content">
            <h3>Fleet Master Rwanda</h3>

            <p>
              A multi-role fleet operations platform designed to support vehicle
              management, driver records, fuel tracking, maintenance, documents,
              budgets, and daily operational activities.
            </p>

            <div className="project-stack">
              <span>React</span>
              <span>Node.js</span>
              <span>Express.js</span>
              <span>PostgreSQL</span>
            </div>
          </div>

          <div className="project-card-bottom">
            <span className="project-note">
              Authentication, roles, APIs, and database workflows.
            </span>

            <a
              href="https://github.com/mhabiyaremye/Fleet-Master-Rwanda"
              target="_blank"
              rel="noreferrer"
              className="project-link"
            >
              View repository <span>↗</span>
            </a>
          </div>
        </article>

        <div className="supporting-projects">
          <article className="project-card project-card-supporting">
            <div className="project-card-top">
              <span className="project-label">FRONTEND PROJECT</span>
            </div>

            <div className="project-card-content">
              <h3>BANANA Motorcycle Leasing</h3>

              <p>
                A motorcycle leasing website with installment options for 12,
                24, and 36 months, built with a focus on clear information and
                simple user interaction.
              </p>

              <div className="project-stack">
                <span>HTML</span>
                <span>CSS</span>
                <span>JavaScript</span>
              </div>
            </div>

            <div className="project-card-bottom">
              <span className="project-note">Frontend-only project.</span>
              <a
                href="https://github.com/mhabiyaremye/Fleet-Master-Rwanda"
                target="_blank"
                rel="noreferrer"
                className="project-link"
              >
                View repository <span>↗</span>
              </a>
            </div>
          </article>

          <article className="project-card project-card-supporting">
            <div className="project-card-top">
              <span className="project-label">PRACTICE PROJECTS</span>
            </div>

            <div className="project-card-content">
              <h3>OIBSIP Web Development Projects</h3>

              <p>
                A collection of practical web development tasks including a
                calculator, to-do application, and login authentication system.
              </p>

              <div className="project-stack">
                <span>HTML</span>
                <span>CSS</span>
                <span>JavaScript</span>
              </div>
            </div>

            <div className="project-card-bottom">
              <a
                href="https://github.com/mhabiyaremye/OIBISIP"
                target="_blank"
                rel="noreferrer"
                className="project-link"
              >
                View repository <span>↗</span>
              </a>
            </div>
          </article>

          <article className="project-card project-card-supporting">
            <div className="project-card-top">
              <span className="project-label">ACADEMIC PROJECT</span>
            </div>

            <div className="project-card-content">
              <h3>Jibu Rwanda Quality Hub</h3>

              <p>
                A role-based water-quality management system developed for
                academic research, including data management, reporting, search,
                authentication, and database workflows.
              </p>

              <div className="project-stack">
                <span>PHP</span>
                <span>MySQL</span>
                <span>JavaScript</span>
                <span>HTML</span>
                <span>CSS</span>
              </div>
            </div>

            <div className="project-card-bottom">
              <a
                href="https://github.com/mhabiyaremye/OSDG-in-JIBU"
                target="_blank"
                rel="noreferrer"
                className="project-link"
              >
                View repository <span>↗</span>
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export default ProjectsSection;
