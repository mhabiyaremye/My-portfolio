import "./about.css";

function AboutSection() {
  return (
    <section id="about" className="about-section">
      <div className="section-heading">
        <span>ABOUT</span>
        <h2>Technology with a practical mindset.</h2>
      </div>

      <div className="about-content">
        <div className="about-intro">
          <p>
            I’m an IT Professional and Software Developer focused on building
            practical digital solutions.
          </p>
        </div>

        <div className="about-details">
          <p>
            My background in Information Technology has given me experience
            across IT support, hardware and software troubleshooting, systems,
            networking, user support, and databases.
          </p>

          <p>
            As I have moved further into software development, I have focused on
            learning by building real applications. I work with frontend
            development, backend services, APIs, authentication, databases, and
            application workflows.
          </p>

          <p>
            My current development work includes Fleet Master Rwanda, a
            multi-company fleet management SaaS for organizations operating
            vehicles in Rwanda. It brings vehicle availability, driver
            assignments and history, maintenance, fuel budgeting, trips,
            expenses, document workflows, and operational administration into one
            system, with firm-level data boundaries and role-based access.
          </p>

          <p>
            I’m also building an authenticated IT support platform and
            designing a configurable procurement, inventory, and asset
            management product. These projects help me apply software
            engineering principles to real operational problems.
          </p>

          <p>
            I’m continuing to grow as a software developer while bringing the
            troubleshooting, systems thinking, and practical problem-solving
            mindset I developed through IT support and real-world work
            environments.
          </p>
        </div>
      </div>

      <div className="about-footer">
        <span>BASED IN</span>
        <strong>Kigali, Rwanda</strong>

        <span>FOCUS</span>
        <strong>IT / SOFTWARE DEVELOPMENT</strong>
      </div>
    </section>
  );
}

export default AboutSection;
