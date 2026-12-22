import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import SilkWaves from "./SilkWaves";
import silkMobile from "../assets/loading-silk-mobile.jpg";
import silkDesktop from "../assets/loading-silk.jpg";
import heartLogo from "../assets/CorazonDiabolico.webp";

const SPLASH_DURATION = 2000;
const SPLASH_FADE = 320;
const LOADING_HEARTS = [0, 1, 2, 3, 4];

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
        <img
          className="intro-splash__logo"
          src={heartLogo}
          alt=""
          aria-hidden="true"
        />

        <p className="intro-splash__wordmark">Osadía</p>
        <p className="intro-splash__slogan">Explora tu lado más audaz</p>

        <div className="intro-splash__loader" aria-hidden="true">
          {LOADING_HEARTS.map((heart) => (
            <span key={heart} className="intro-splash__heart" style={{ "--heart": heart }}>
              <Heart />
              <Heart className="intro-splash__heart-fill" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
