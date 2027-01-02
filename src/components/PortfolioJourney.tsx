import { useEffect, useRef, useState } from "react";

const stops = [
  {
    id: "about",
    label: "About",
    icon: <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20c.5-3.5 2.8-5.4 6.5-5.4s6 1.9 6.5 5.4" /></svg>,
  },
  {
    id: "capabilities",
    label: "What I do",
    icon: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13.2 2.8-8 10h6l-.5 8.4 8.1-11h-6.1l.5-7.4Z" /></svg>,
  },
  {
    id: "work",
    label: "Selected work",
    icon: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.5h7l2 2H21v9.8H3z" /><path d="M3 7.5V5h7l2 2.5" /></svg>,
  },
  {
    id: "experience",
    label: "Experience",
    icon: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="1.5" /><path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2" /></svg>,
  },
  {
    id: "credentials",
    label: "Credentials",
    icon: <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="5.5" /><path d="m8.5 14-1 7 4.5-2.7 4.5 2.7-1-7" /></svg>,
  },
  {
    id: "contact",
    label: "Contact",
    icon: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.5" /><path d="m4 7 8 6 8-6" /></svg>,
  },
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
        navigationRef.current?.style.setProperty("--journey-vertical-position", `calc(7% + ${progress * 86}%)`);
        navigationRef.current?.style.setProperty("--journey-horizontal-position", `calc(8.333% + ${progress * 83.334}%)`);
      });
    };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("journey-is-visible");
        }
      }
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
        {stops.map((stop) => (
          <li className="journey-stop" key={stop.id}>
            <a
              href={"#" + stop.id}
              aria-label={"Go to " + stop.label}
              aria-current={activeStop === stop.id ? "location" : undefined}
            >
              <span className="journey-obstacle" aria-hidden="true">{stop.icon}</span>
              <span className="journey-stop-label">{stop.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
