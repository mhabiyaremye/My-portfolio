import "./experience.css";

const roles = [
  {
    date: "11 NOVEMBER 2026 — PRESENT",
    location: "Kigali, Rwanda",
    title: "IT Support Technician",
    company: "Nexbridge",
    type: "FULL-TIME",
    description: "Providing day-to-day technical support across employee devices, workplace systems, and connectivity. Troubleshooting hardware and software issues, supporting user access, maintaining endpoint readiness, and documenting technical work to keep operations running.",
    tags: ["IT Support", "Endpoint Support", "Troubleshooting", "Networking", "User Assistance"]
  },
  {
    date: "ONGOING",
    location: "Independent",
    title: "Freelance Software Developer",
    company: "Independent Software Development",
    type: "FREELANCE",
    description: "Developing practical web applications and software projects independently. My work includes frontend interfaces, backend APIs, relational databases, authentication, application workflows, and version-controlled delivery.",
    tags: ["React", "JavaScript", "TypeScript", "Node.js", "Express", "PostgreSQL"]
  },
  {
    date: "OCTOBER 2023 — JULY 2025",
    location: "Kigali, Rwanda",
    title: "IT Intern",
    company: "Ubumwe Grande Hotel",
    type: "EARLIER EXPERIENCE",
    description: "Supported day-to-day technology operations through user assistance, hardware and software troubleshooting, network support, and workplace technology maintenance.",
    tags: ["IT Support", "Hardware", "Software Support", "Networking"]
  }
];

function ExperienceSection() {
  return (
    <section id="experience" className="experience-section">
      <div className="section-heading">
        <span>EXPERIENCE</span>
        <h2>Where technology meets the day-to-day.</h2>
        <p>My professional experience in IT support, alongside my independent software development work.</p>
      </div>
      <div className="experience-list">
        {roles.map((role) => (
          <article className="experience-item" key={role.title}>
            <div className="experience-period">
              <span>{role.date}</span>
              <span className="experience-location">{role.location}</span>
            </div>
            <div className="experience-content">
              <div className="experience-heading">
                <div><h3>{role.title}</h3><p className="experience-company">{role.company}</p></div>
                <span className="experience-type">{role.type}</span>
              </div>
              <p>{role.description}</p>
              <div className="experience-tags">{role.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default ExperienceSection;
