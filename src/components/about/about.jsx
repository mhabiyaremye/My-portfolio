import "./about.css";

function AboutSection() {
  return (
    <section id="about" className="about-section">
      <div className="section-heading">
        <span>ABOUT</span>
        <h2>Practical thinking. Thoughtful technology.</h2>
      </div>
      <div className="about-content">
        <div className="about-intro">
          <p>
            I’m an IT professional and software developer based in Kigali,
            Rwanda. My work sits at the intersection of technical support,
            systems thinking and building software that makes everyday work
            simpler.
          </p>
        </div>
        <div className="about-details">
          <p>
            In my IT role, I help people work through technical problems,
            support workplace devices and systems, and keep technology
            dependable. In software development, I enjoy turning operational
            needs into clear workflows, useful interfaces and maintainable
            applications.
          </p>
          <p>
            I’m especially interested in business systems, backend
            development, databases, application security and the engineering
            practices that make software reliable beyond the demo.
          </p>
          <p>
            I value learning by building, understanding the reason behind
            technical decisions, and improving a system through careful,
            incremental work.
          </p>
        </div>
      </div>
      <div className="about-footer">
        <span>BASED IN</span><strong>Kigali, Rwanda</strong>
        <span>PROFESSIONAL FOCUS</span><strong>IT SUPPORT & SOFTWARE DEVELOPMENT</strong>
      </div>
    </section>
  );
}

export default AboutSection;
