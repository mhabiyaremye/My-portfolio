import "./footer.css";
function LinkedInIcon() {
  return (
    <svg className="footer-social-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M20.45 20.45h-3.56v-5.58c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.95v5.67H9.35V8.99h3.42v1.57h.05c.48-.9 1.64-1.85 3.38-1.85 3.62 0 4.29 2.38 4.29 5.47v6.27ZM5.34 7.42a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14ZM3.56 20.45h3.56V8.99H3.56v11.46Z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg className="footer-social-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 .75a11.5 11.5 0 0 0-3.63 22.41c.58.11.79-.25.79-.55v-2.16c-3.23.7-3.91-1.56-3.91-1.56-.53-1.34-1.29-1.7-1.29-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.04 1.78 2.72 1.27 3.39.97.11-.75.41-1.27.74-1.56-2.58-.29-5.29-1.29-5.29-5.76 0-1.27.45-2.31 1.19-3.12-.12-.29-.52-1.48.11-3.08 0 0 .97-.31 3.18 1.19a11.02 11.02 0 0 1 5.8 0c2.21-1.5 3.18-1.19 3.18-1.19.63 1.6.23 2.79.11 3.08.74.81 1.19 1.85 1.19 3.12 0 4.48-2.72 5.46-5.31 5.75.42.36.79 1.08.79 2.18v3.23c0 .3.21.66.8.55A11.5 11.5 0 0 0 12 .75Z"
      />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg className="footer-social-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M20.52 3.48A11.91 11.91 0 0 0 12.04 0C5.46 0 .11 5.35.11 11.93c0 2.1.55 4.15 1.6 5.96L.05 24l6.28-1.64a11.9 11.9 0 0 0 5.7 1.45h.01c6.58 0 11.93-5.35 11.93-11.93 0-3.19-1.24-6.19-3.45-8.4Zm-8.48 18.28h-.01a9.86 9.86 0 0 1-5.02-1.37l-.36-.21-3.73.98.99-3.64-.23-.37a9.88 9.88 0 1 1 8.36 4.61Zm5.41-7.39c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.34.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.74-1.64-2.04-.17-.3-.02-.46.13-.61.13-.13.3-.34.45-.5.15-.17.2-.29.3-.49.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51-.17-.01-.37-.01-.57-.01s-.52.07-.79.37c-.27.3-1.03 1-1.03 2.45s1.05 2.84 1.2 3.04c.15.2 2.07 3.16 5.02 4.43.7.3 1.25.48 1.68.62.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.19-.57-.34Z"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg className="footer-social-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.5 5.5h17v13h-17z"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m4.5 7 7.5 6 7.5-6"
      />
    </svg>
  );
}

function ArrowUpIcon() {
  return (
    <svg className="footer-top-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 19V5M6.5 10.5 12 5l5.5 5.5"
      />
    </svg>
  );
}

function Footer() {
  const email = "mhabiyaremye22@gmail.com";
  const linkedinUrl =
    "https://www.linkedin.com/in/habiyaremye-mustakim-88b61622b/";
  const githubUrl = "https://github.com/mhabiyaremye";
  const whatsappUrl = "https://wa.me/250780602555";

  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-identity">
          <span className="footer-label">HABIYAREMYE MUSTAKIM</span>

          <p>
            Software development, IT support, systems, and practical digital
            solutions.
          </p>
        </div>

        <nav className="footer-navigation" aria-label="Footer navigation">
          <span className="footer-label">NAVIGATE</span>

          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>

        <div className="footer-connect">
          <span className="footer-label">CONNECT</span>

          <a href={`mailto:${email}`}>
            <MailIcon />
            Email
          </a>

          <a href={linkedinUrl} target="_blank" rel="noreferrer">
            <LinkedInIcon />
            LinkedIn
          </a>

          <a href={githubUrl} target="_blank" rel="noreferrer">
            <GitHubIcon />
            GitHub
          </a>

          <a href={whatsappUrl} target="_blank" rel="noreferrer">
            <WhatsAppIcon />
            WhatsApp
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 Habiyaremye Mustakim</span>

        <a href="#top">
          Back to top
          <ArrowUpIcon />
        </a>
      </div>
    </footer>
  );
}

export default Footer;
