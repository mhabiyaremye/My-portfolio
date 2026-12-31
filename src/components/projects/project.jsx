import "./projects.css";

const projects = [
  {
    name: "Fleet Master Rwanda",
    number: "01",
    category: "FLEET OPERATIONS PLATFORM",
    status: "IN ACTIVE DEVELOPMENT",
    description: "A multi-company fleet management platform for organisations operating vehicles in Rwanda. It brings vehicle availability, driver assignments and history, maintenance, fuel budgets, trips, expenses, document workflows and operational administration into one connected system.",
    detail: "My work spans application workflows, API development, database design, access control and tenant-boundary safeguards. The project remains in protected staging while security, reliability and release gates are completed.",
    stack: ["React", "Node.js", "Express", "PostgreSQL", "TypeScript", "RBAC"],
    repository: "https://github.com/mhabiyaremye/Fleet-Master-Rwanda",
    linkLabel: "View repository"
  },
  {
    name: "Nexbridge HelpDesk",
    number: "02",
    category: "INTERNAL IT SERVICE PLATFORM",
    status: "IN ACTIVE DEVELOPMENT",
    description: "An authenticated support platform designed to make internal IT requests easier to submit, track and resolve. It includes employee ticket workflows, technician queues, assignment, conversations, notifications and controlled account administration.",
    detail: "Built around role-based access, server-side validation, auditability and secure account lifecycle workflows. This is an evolving internal project, not a publicly released product.",
    stack: ["React", "TypeScript", "Express", "PostgreSQL", "Zod", "RBAC"],
    repository: "https://github.com/mhabiyaremye/helpdesk-nexbridge",
    linkLabel: "View repository"
  },
  {
    name: "BANANA Motorcycle Leasing",
    number: "03",
    category: "WEB EXPERIENCE",
    status: "COMPLETED",
    description: "A motorcycle leasing website presenting clear installment options across 12, 24 and 36 months, with a focus on accessible product information and straightforward user journeys.",
    detail: "A frontend-focused project built with core web technologies.",
    stack: ["HTML", "CSS", "JavaScript"],
    repository: null,
    linkLabel: "Project details"
  },
  {
    name: "Jibu Rwanda Quality Hub",
    number: "04",
    category: "ACADEMIC APPLICATION",
    status: "ACADEMIC PROJECT",
    description: "A role-based water-quality management system developed for academic research, covering structured data management, reporting, search, authentication and database workflows.",
    detail: "An academic application built around reliable records and role-specific workflows.",
    stack: ["PHP", "MySQL", "JavaScript"],
    repository: "https://github.com/mhabiyaremye/OSDG-in-JIBU",
    linkLabel: "View repository"
  }
];

function ProjectCard({ project }) {
  return (
    <article className="project-card">
      <div className="project-card__top">
        <span className="project-card__number">{project.number}</span>
        <span className="project-card__category">{project.category}</span>
        <span className="project-card__status">{project.status}</span>
      </div>
      <div className="project-card__body">
        <h3 className="project-card__title">{project.name}</h3>
        <p className="project-card__description">{project.description}</p>
        <p className="project-card__detail">{project.detail}</p>
        <div className="project-card__stack" aria-label="Technologies">
          {project.stack.map((item) => <span key={item}>{item}</span>)}
        </div>
      </div>
      <div className="project-card__footer">
        {project.repository ? (
          <a className="project-card__link" href={project.repository} target="_blank" rel="noopener noreferrer">
            {project.linkLabel} <span aria-hidden="true">↗</span>
          </a>
        ) : <span className="project-card__link project-card__link--muted">{project.linkLabel}</span>}
      </div>
    </article>
  );
}

function ProjectsSection() {
  return (
    <section id="projects" className="projects-section">
      <div className="section-heading">
        <span>SELECTED WORK</span>
        <h2>Work built around real problems.</h2>
        <p>A selection of software projects, from operational platforms to focused web applications.</p>
      </div>
      <div className="project-list">
        {projects.map((project) => <ProjectCard key={project.name} project={project} />)}
      </div>
    </section>
  );
}

export default ProjectsSection;
