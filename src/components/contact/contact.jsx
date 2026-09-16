import "./contact.css";
function ContactSection() {
  const email = "mhabiyaremye22@gmail.com";
  const whatsappNumber = "250780602555";
  const linkedinUrl =
    "https://www.linkedin.com/in/habiyaremye-mustakim-88b61622b/";
  const githubUrl = "https://github.com/mhabiyaremye";

  const handleSubmit = (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const name = formData.get("name")?.trim();
    const senderEmail = formData.get("email")?.trim();
    const message = formData.get("message")?.trim();

    if (!name || !senderEmail || !message) {
      return;
    }

    const subject = `Portfolio enquiry from ${name}`;

    const body = [
      `Hello Mustakim,`,
      ``,
      message,
      ``,
      `------------------------------`,
      `Sender: ${name}`,
      `Email: ${senderEmail}`,
      `Sent from: Portfolio contact form`,
    ].join("\n");

    const mailtoUrl =
      `mailto:${email}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;

    window.location.href = mailtoUrl;
  };

  return (
    <section id="contact" className="contact-section">
      <div className="contact-header">
        <div className="contact-heading">
          <span className="contact-label">CONTACT</span>

          <h2>
            Let’s turn an idea
            <span> into something useful.</span>
          </h2>
        </div>

        <div className="contact-intro">
          <p>
            I’m open to opportunities where I can contribute through software
            development, IT support, systems, and practical digital solutions.
          </p>
        </div>
      </div>

      <div className="contact-main">
        <aside className="contact-sidebar">
          <div className="contact-availability">
            <span className="contact-detail-label">OPEN TO</span>

            <div className="availability-list">
              <span>Software Development</span>
              <span>IT Support &amp; Systems</span>
              <span>Technical Projects</span>
              <span>Digital Solutions</span>
            </div>
          </div>

          <div className="contact-details">
            <div className="contact-detail">
              <span className="contact-detail-label">EMAIL</span>

              <a href={`mailto:${email}`}>{email}</a>
            </div>

            <div className="contact-detail">
              <span className="contact-detail-label">WHATSAPP</span>

              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp me <span>↗</span>
              </a>
            </div>

            <div className="contact-detail">
              <span className="contact-detail-label">LINKEDIN</span>

              <a href={linkedinUrl} target="_blank" rel="noreferrer">
                LinkedIn Profile <span>↗</span>
              </a>
            </div>

            <div className="contact-detail">
              <span className="contact-detail-label">GITHUB</span>

              <a href={githubUrl} target="_blank" rel="noreferrer">
                github.com/mhabiyaremye <span>↗</span>
              </a>
            </div>
          </div>
        </aside>

        <div className="contact-form-wrapper">
          <div className="contact-form-heading">
            <span className="contact-detail-label">START A CONVERSATION</span>

            <h3>Have a project or opportunity in mind?</h3>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="name">Your name</label>

                <input
                  type="text"
                  id="name"
                  name="name"
                  placeholder="Enter your name"
                  autoComplete="name"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="email">Your email</label>

                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="message">Your message</label>

              <textarea
                id="message"
                name="message"
                rows="7"
                placeholder="Tell me about the opportunity, project, or idea..."
                required
              ></textarea>
            </div>

            <div className="contact-submit-row">
              <p>Your message will open in your email app, ready to send.</p>

              <button type="submit" className="contact-submit">
                Send message
                <span>↗</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default ContactSection;
