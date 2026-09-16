import "./experience.css";
function ExperienceSection() {
  return (
    <section id="experience" className="experience-section">
      <div className="section-heading">
        <span>EXPERIENCE</span>
        <h2>Building practical experience through technology.</h2>
      </div>

      <div className="experience-list">
        <article className="experience-item">
          <div className="experience-period">
            <span>2025 — PRESENT</span>
            <span className="experience-location">Kigali, Rwanda</span>
          </div>

          <div className="experience-content">
            <div className="experience-heading">
              <div>
                <h3>
                  Self-Employed Software Developer & IT Support Specialist
                </h3>
                <p className="experience-company">Independent Practice</p>
              </div>

              <span className="experience-type">SELF-EMPLOYED</span>
            </div>

            <p>
              Building and improving practical software projects, developing web
              applications, working with databases and APIs, and applying IT
              support knowledge to real-world technical problems.
            </p>

            <div className="experience-tags">
              <span>React.js</span>
              <span>JavaScript</span>
              <span>Node.js</span>
              <span>Express.js</span>
              <span>PostgreSQL</span>
              <span>Git & GitHub</span>
              <span>IT Support</span>
            </div>
          </div>
        </article>

        <article className="experience-item">
          <div className="experience-period">
            <span>SEP 2026 — PRESENT</span>
            <span className="experience-location">Remote</span>
          </div>

          <div className="experience-content">
            <div className="experience-heading">
              <div>
                <h3>Web Development & Design Intern</h3>
                <p className="experience-company">Oasis Infobyte</p>
              </div>

              <span className="experience-type">INTERNSHIP</span>
            </div>

            <p>
              Developing practical web projects using HTML, CSS, and JavaScript
              while strengthening frontend development, interface design,
              problem-solving, and project delivery skills.
            </p>

            <div className="experience-tags">
              <span>HTML</span>
              <span>CSS</span>
              <span>JavaScript</span>
              <span>Frontend Development</span>
              <span>UI Design</span>
            </div>
          </div>
        </article>

        <article className="experience-item">
          <div className="experience-period">
            <span>OCT 2023 — NOV 2024</span>
            <span className="experience-location">Kigali, Rwanda</span>
          </div>

          <div className="experience-content">
            <div className="experience-heading">
              <div>
                <h3>IT Intern</h3>
                <p className="experience-company">Ubumwe Grande Hotel</p>
              </div>

              <span className="experience-type">IT EXPERIENCE</span>
            </div>

            <p>
              Assisted with technical support, hardware and software
              troubleshooting, network infrastructure maintenance, and resolving
              day-to-day technology issues for staff.
            </p>

            <div className="experience-tags">
              <span>IT Support</span>
              <span>Hardware Troubleshooting</span>
              <span>Software Support</span>
              <span>Networking</span>
              <span>User Assistance</span>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

export default ExperienceSection;
