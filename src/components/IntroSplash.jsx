import { useEffect, useState } from "react";
import silkMobile from "../assets/loading-silk-mobile.jpg";
import silkDesktop from "../assets/loading-silk.jpg";

const SPLASH_DURATION = 2000;
const SPLASH_FADE = 320;

export default function IntroSplash() {
  const [isVisible, setIsVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (!isVisible) return undefined;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = prefersReducedMotion ? 500 : SPLASH_DURATION;
    const exitTimer = window.setTimeout(() => setIsExiting(true), duration);
    const hideTimer = window.setTimeout(() => setIsVisible(false), duration + SPLASH_FADE);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
    };
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div
      className={`intro-splash ${isExiting ? "is-exiting" : ""}`}
      role="status"
      aria-label="Cargando Osadía"
      style={{
        "--intro-splash-mobile": `url(${silkMobile})`,
        "--intro-splash-desktop": `url(${silkDesktop})`,
      }}
    >
      <div className="intro-splash__stage">
        <svg className="intro-splash__logo" viewBox="0 0 120 112" aria-hidden="true">
          <defs>
            <linearGradient id="intro-splash-red" x1="6" y1="6" x2="114" y2="108" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#f0344a" />
              <stop offset=".45" stopColor="#c8102c" />
              <stop offset="1" stopColor="#7d0718" />
            </linearGradient>
          </defs>
          <g fill="url(#intro-splash-red)">
            <path d="M52 52 C 44 40 30 24 12 10 L 4 3 L 22 40 C 30 52 42 58 52 52 Z" />
            <path d="M68 52 C 76 40 90 24 108 10 L 116 3 L 98 40 C 90 52 78 58 68 52 Z" />
            <path d="M60 108 C 43 92 26 75 26 56 C 26 44 35 36 46 36 C 54 36 58 41 60 47 C 62 41 66 36 74 36 C 85 36 94 44 94 56 C 94 75 77 92 60 108 Z" />
          </g>
        </svg>

        <p className="intro-splash__wordmark">Osadía</p>
        <p className="intro-splash__slogan">Explora tu lado más audaz</p>

        <div className="intro-splash__loader">
          <span className="intro-splash__spinner" aria-hidden="true" />
          <p className="intro-splash__status">Cargando...</p>
        </div>
      </div>
    </div>
  );
}
