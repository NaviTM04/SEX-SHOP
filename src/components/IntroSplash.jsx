import { useEffect, useState } from "react";
import silkMobile from "../assets/loading-silk-mobile.jpg";
import silkDesktop from "../assets/loading-silk.jpg";
import heartLogo from "../assets/CorazonDiabolico.webp";

const SPLASH_DURATION = 2000;
const SPLASH_FADE = 320;

export default function IntroSplash({ onFinish }) {
  const [isVisible, setIsVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (!isVisible) return undefined;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = prefersReducedMotion ? 500 : SPLASH_DURATION;
    const exitTimer = window.setTimeout(() => {
      setIsExiting(true);
      onFinish?.();
    }, duration);
    const hideTimer = window.setTimeout(() => setIsVisible(false), duration + SPLASH_FADE);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
    };
  }, [isVisible, onFinish]);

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
        <img
          className="intro-splash__logo"
          src={heartLogo}
          alt=""
          aria-hidden="true"
        />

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
