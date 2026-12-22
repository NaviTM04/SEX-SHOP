import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export default function LoopVideo({ video, poster, position, className = "cat-hero-video" }) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const element = videoRef.current;
    if (!playing) {
      element.pause();
      return;
    }
    // Se detiene al salir de la pantalla para no gastar batería.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) element.play().catch(() => { /* Bloqueado: queda la imagen fija. */ });
      else element.pause();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [playing]);

  return (
    <>
      <video
        ref={videoRef}
        className={className}
        style={{ objectPosition: position }}
        src={video}
        poster={poster}
        preload={playing ? "auto" : "none"}
        aria-hidden="true"
        tabIndex={-1}
        muted
        loop
        playsInline
      />
      <button
        type="button"
        className="cat-hero-pause"
        aria-label={playing ? "Pausar video" : "Reproducir video"}
        onClick={() => setPlaying(!playing)}
      >
        {playing ? <Pause size={14} /> : <Play size={14} />}
      </button>
    </>
  );
}
