import { useState } from "react";
import "./hero.css";

const orbitItems = [
  { label: "SOFTWARE", className: "orbit-item orbit-item--software" },
  { label: "SYSTEMS", className: "orbit-item orbit-item--systems" },
  { label: "OPERATIONS", className: "orbit-item orbit-item--operations" },
];

function HeroSection() {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const handlePointerMove = (event) => {
    if (event.pointerType === "touch") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    setPointer({ x: x * 12, y: y * 12 });
  };

  const resetPointer = () => setPointer({ x: 0, y: 0 });

  return (
    <section id="home" className="hero-section">
      <div className="hero-content">
        <div className="hero-eyebrow">
          <span className="hero-line"></span>
          <span>IT PROFESSIONAL / SOFTWARE DEVELOPER</span>
        </div>

        <h1>
          Building practical
          <span> digital solutions.</span>
        </h1>

        <p className="hero-description">
          I combine IT support, systems knowledge, and software development to
          build practical applications and digital solutions that solve real
          problems.
        </p>

        <div className="hero-actions">
          <a href="#projects" className="hero-primary-link">
            Explore my work
            <span aria-hidden="true">↗</span>
          </a>

          <a href="#contact" className="hero-secondary-link">
            Let's connect
          </a>
        </div>

        <a className="hero-scroll-cue" href="#about">
          <span className="hero-scroll-cue__line" aria-hidden="true"></span>
          <span>SCROLL TO EXPLORE</span>
          <span aria-hidden="true">↓</span>
        </a>
      </div>

      <div
        className="hero-visual hero-constellation"
        role="img"
        aria-label="An animated constellation with a personal HM monogram and floating project cards representing software, systems, and operations"
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        style={{
          "--pointer-x": `${pointer.x}px`,
          "--pointer-y": `${pointer.y}px`,
        }}
      >
        <div className="constellation-noise" aria-hidden="true"></div>
        <div className="constellation-orbit constellation-orbit--outer" aria-hidden="true"></div>
        <div className="constellation-orbit constellation-orbit--inner" aria-hidden="true"></div>
        <div className="constellation-glow constellation-glow--one" aria-hidden="true"></div>
        <div className="constellation-glow constellation-glow--two" aria-hidden="true"></div>

        <div className="constellation-caption constellation-caption--top">
          <span className="constellation-live-dot"></span>
          <span>DESIGNING / BUILDING / IMPROVING</span>
        </div>

        <div className="constellation-core">
          <div className="constellation-core__halo" aria-hidden="true"></div>
          <div className="constellation-monogram">
            <span>H</span>
            <span>M</span>
          </div>
          <span className="constellation-core__caption">IDEAS INTO SYSTEMS</span>
        </div>

        {orbitItems.map((item) => (
          <div className={item.className} key={item.label}>
            <span className="orbit-item__dot"></span>
            {item.label}
          </div>
        ))}

        <div className="constellation-project constellation-project--fleet">
          <span className="constellation-project__index">01 / PRODUCT</span>
          <strong>Fleet Master</strong>
          <span>Fleet operations platform</span>
        </div>

        <div className="constellation-project constellation-project--support">
          <span className="constellation-project__index">02 / PLATFORM</span>
          <strong>HelpDesk</strong>
          <span>IT service workflows</span>
        </div>

        <div className="constellation-caption constellation-caption--bottom">
          <span>PEOPLE</span>
          <span className="constellation-caption__separator"></span>
          <span>PROCESS</span>
          <span className="constellation-caption__separator"></span>
          <span>TECHNOLOGY</span>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
