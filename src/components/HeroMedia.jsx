import { useEffect, useRef, useState } from "react";
import satenVideo from "../assets/hero-saten.mp4";
import satenPoster from "../assets/hero-saten.webp";
import encajeVideo from "../assets/hero-encaje.mp4";
import encajePoster from "../assets/hero-encaje.webp";
import rosaVideo from "../assets/hero-rosa.mp4";
import rosaPoster from "../assets/hero-rosa.webp";

// Mismo orden que las portadas de Home.jsx.
const media = [
  { name: "saten", video: satenVideo, poster: satenPoster },
  { name: "encaje", video: encajeVideo, poster: encajePoster },
  { name: "rosa", video: rosaVideo, poster: rosaPoster },
];

function HeroSlide({ item, active, playing }) {
  const videoRef = useRef(null);
  // El video se descarga solo cuando le toca salir; hasta entonces se ve la imagen fija.
  const [requested, setRequested] = useState(false);
  const shouldPlay = active && playing;
  if (shouldPlay && !requested) setRequested(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (shouldPlay) {
      video.play().catch(() => { /* El navegador bloqueó la reproducción: queda la imagen fija. */ });
    } else {
      video.pause();
    }
  }, [shouldPlay, requested]);

  return (
    <div className={`hero-media-slide hero-media-slide--${item.name}${active ? " is-active" : ""}`}>
      <img className="hero-media-fill" src={item.poster} alt="" />
      {requested && <video ref={videoRef} className="hero-media-fill" src={item.video} poster={item.poster} muted loop playsInline />}
    </div>
  );
}

export default function HeroMedia({ activeSlide, playing }) {
  return (
    <div className="hero-media" aria-hidden="true">
      {media.map((item, index) => <HeroSlide key={item.name} item={item} active={index === activeSlide} playing={playing} />)}
    </div>
  );
}
