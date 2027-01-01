import { useEffect, useRef, useState } from "react";

const stops = [
  { id: "about", label: "About" },
  { id: "capabilities", label: "What I do" },
  { id: "work", label: "Selected work" },
  { id: "experience", label: "Experience" },
  { id: "credentials", label: "Credentials" },
  { id: "contact", label: "Contact" },
] as const;

export default function PortfolioJourney() {
  const navigationRef = useRef<HTMLElement>(null);
  const [activeStop, setActiveStop] = useState("about");

  useEffect(() => {
    let frame = 0;
    const updateProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollableHeight > 0
          ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight))
          : 0;
        navigationRef.current?.style.setProperty("--journey-progress", String(progress));
        navigationRef.current?.style.setProperty("--journey-position", String(progress * 100) + "%");
      });
    };
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveStop((visible.target as HTMLElement).id);
    }, { rootMargin: "-35% 0px -45% 0px", threshold: [0, 0.2, 0.5, 0.8] });

    for (const stop of stops) {
      const section = document.getElementById(stop.id);
      if (section) observer.observe(section);
    }
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  return (
    <nav ref={navigationRef} className="portfolio-journey" aria-label="Portfolio journey">
      <div className="journey-road" aria-hidden="true">
        <span className="journey-road-progress" />
        <span className="journey-car">
          <svg viewBox="0 0 48 28" aria-hidden="true">
            <path d="M8 18 11 9q1-3 4-3h17q3 0 4 3l3 9v5H8z" fill="currentColor" />
            <path d="m15 8-2 7h22l-2-7q-.5-1-2-1H17q-1.5 0-2 1Z" fill="#f3f0e9" />
            <circle cx="15" cy="22" r="3" fill="#24251f" />
            <circle cx="33" cy="22" r="3" fill="#24251f" />
          </svg>
        </span>
      </div>
      <ol className="journey-stops">
        {stops.map((stop, index) => (
          <li className="journey-stop" key={stop.id}>
            <a
              href={"#" + stop.id}
              aria-label={"Go to " + stop.label}
              aria-current={activeStop === stop.id ? "location" : undefined}
            >
              <span className="journey-obstacle" aria-hidden="true">{index + 1}</span>
              <span className="journey-stop-label">{stop.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
