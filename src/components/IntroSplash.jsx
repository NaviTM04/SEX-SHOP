import { useEffect, useState } from "react";
import SilkWaves from "./SilkWaves";
import SnakeApple from "./SnakeApple";
import { LINES, STAR, WORDMARK } from "../data/snakeLogo";
import silkMobile from "../assets/loading-silk-mobile.jpg";
import silkDesktop from "../assets/loading-silk.jpg";

const SPLASH_DURATION = 3000;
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
      <SilkWaves mobile={silkMobile} desktop={silkDesktop} />
      <div className="intro-splash__stage">
        <SnakeApple className="intro-splash__logo" />

        <svg className="intro-splash__wordmark" viewBox="674 122 874 180" fill="currentColor" fillRule="evenodd" aria-hidden="true">
          <path d={WORDMARK} />
        </svg>
        <p className="intro-splash__slogan">Explora tu lado más audaz</p>

        <svg className="intro-splash__loader" viewBox="704 300 806 106" fill="currentColor" aria-hidden="true">
          <path className="intro-splash__track" d={LINES.join("")} />
          <path className="intro-splash__lines" d={LINES.join("")} />
          <path className="intro-splash__star" d={STAR} />
        </svg>
      </div>
    </div>
  );
}
