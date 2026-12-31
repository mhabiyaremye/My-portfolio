import "./projects.css";

const projects = [
  {
    name: "Fleet Master Rwanda",
    category: "MULTI-COMPANY FLEET MANAGEMENT",
    status: "ACTIVE DEVELOPMENT",
    featured: true,
    description:
      "A multi-company fleet management SaaS for organizations operating vehicles in Rwanda. It brings vehicle availability, driver assignments and history, maintenance, fuel budgeting, trips, expenses, document workflows, and operational administration into one system, with firm-level data boundaries and role-based access.",
    detail:
      "Built with a React and Vite frontend, Express APIs, and PostgreSQL. Currently in protected staging; production use remains gated by security, tenant-isolation, reliability, and privacy acceptance.",
    stack: ["React", "Node.js", "Express", "PostgreSQL", "RBAC", "Tenant isolation"],
    repository: "https://github.com/mhabiyaremye/Fleet-Master-Rwanda",
    linkLabel: "Explore FMR repository",
  },
  {
    name: "Nexbridge HelpDesk",
    category: "IT SERVICE MANAGEMENT",
    status: "ACTIVE DEVELOPMENT",
    description:
      "An authenticated IT support platform for employees and technicians. Employees can submit and track incidents, share supporting attachments, and follow ticket conversations; technicians manage queues, assignments, resolution, notifications, and controlled account administration.",
    detail:
      "A single-organization pilot built with React, TypeScript, Tailwind, Express, and PostgreSQL. Access is permission-based, with technician invitation and IT-assisted account recovery workflows.",
    stack: ["React", "TypeScript", "Express", "PostgreSQL", "Authentication", "RBAC"],
    repository: "https://github.com/mhabiyaremye/helpdesk-nexbridge",
    linkLabel: "Explore HelpDesk repository",
  },
  {
    name: "NexStock · Project Meridian",
    category: "PROCUREMENT, INVENTORY & ASSETS",
    status: "PRODUCT DISCOVERY",
    description:
      "A planned, configurable multi-organization SaaS for procurement, inventory, and asset lifecycle management. The product direction prioritizes dependable purchasing workflows, stock control, asset accountability, tenant isolation, and auditable permissions before introducing carefully scoped AI-assisted capabilities.",
    detail:
      "Currently in product discovery and system design. A public implementation repository has not been established yet.",
    stack: ["Multi-tenant SaaS", "Procurement", "Inventory", "Asset lifecycle", "Auditability"],
    repository: null,
    linkLabel: "Repository not published",
  },
  {
    name: "BANANA Motorcycle Leasing",
    category: "FRONTEND PROJECT",
    status: "COMPLETED PROJECT",
    description:
      "A motorcycle leasing website presenting installment options across 12, 24, and 36 months, with an emphasis on clear product information and straightforward user interaction.",
    detail: "A frontend-focused project built with core web technologies.",
    stack: ["HTML", "CSS", "JavaScript"],
    repository: null,
    linkLabel: "Repository link not available",
  },
  {
    name: "OIBSIP Web Development Projects",
    category: "PRACTICE PROJECTS",
    status: "COMPLETED PROJECTS",
    description:
      "A collection of practical web development exercises, including a calculator, a to-do application, and a login authentication interface.",
    detail: "Small projects focused on strengthening core frontend development skills.",
    stack: ["HTML", "CSS", "JavaScript"],
    repository: "https://github.com/mhabiyaremye/OIBISIP",
    linkLabel: "Explore project repository",
  },
  {
    name: "Jibu Rwanda Quality Hub",
    category: "ACADEMIC PROJECT",
    status: "ACADEMIC WORK",
    description:
      "A role-based water-quality management system developed for academic research, covering data management, reporting, search, authentication, and database workflows.",
    detail: "An academic application built around structured records and role-specific workflows.",
    stack: ["PHP", "MySQL", "JavaScript", "HTML", "CSS"],
    repository: "https://github.com/mhabiyaremye/OSDG-in-JIBU",
    linkLabel: "Explore project repository",
  },
];

function ProjectCard({ project, index }) {
  return (
    <article
      className={`project-card${project.featured ? " project-card--featured" : ""}`}
      style={{ "--project-index": index }}
    >
      <div className="project-card__top">
        <span className="project-card__category">{project.category}</span>
        <span className="project-card__status">{project.status}</span>
      </div>

      <div className="project-card__body">
        <h3 className="project-card__title">{project.name}</h3>
        <p className="project-card__description">{project.description}</p>
        <p className="project-card__detail">{project.detail}</p>

        <div className="project-card__stack" role="list" aria-label="Technologies and focus areas">
          {project.stack.map((item) => (
            <span key={item} role="listitem">{item}</span>
          ))}
        </div>
      </div>

      <div className="project-card__footer">
        {project.repository ? (
          <a
            className="project-card__link"
            href={project.repository}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${project.linkLabel}: ${project.name}`}
          >
            {project.linkLabel}
            <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <span className="project-card__link project-card__link--muted">
            {project.linkLabel}
          </span>
        )}
      </div>
    </article>
  );
}

function ProjectsSection() {
  return (
    <section id="projects" className="projects-section">
      <div className="section-heading">
        <span>SELECTED WORK</span>
        <h2>Products, systems, and practical solutions.</h2>
        <p className="projects-intro">
          A look at the systems I’m actively building and the projects that
          shaped my development journey.
        </p>
      </div>

      <div className="project-grid">
        {projects.map((project, index) => (
          <ProjectCard key={project.name} project={project} index={index} />
        ))}
      </div>
    </section>
  );
}

export default ProjectsSection;
