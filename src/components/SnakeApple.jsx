import { useEffect, useId, useRef } from "react";
import { APPLE, LEAF, SNAKE_BAND, SNAKE_TOP, TONGUE } from "../data/snakeLogo";

// Recorrido de la cabeza: primero por delante de la manzana y luego desde atrás hacia arriba.
const FRONT = "M235 425C205 440 178 468 150 467C108 460 88 436 91 412C95 382 130 366 175 355C240 340 300 345 378 285L475 210";
const BACK = "M215 340C160 300 138 260 150 213C162 150 215 95 300 73C330 66 360 66 385 76";
const NECK = { x: 385, y: 76, angle: 21.8 };
const TIMES = { front: [250, 1150], back: [1080, 1900], tongue: [1900, 2650] };

// Zonas donde la manzana tapa a la serpiente.
const FRONT_VISIBLE = "M0 0H325V243L385 254L407 269L392 283L380 303L370 315L366 337L372 362L410 398L372 460V560H0ZM141 402L124 414L150 455L180 480L222 489L400 489V402Z";
const BACK_VISIBLE = "M-60 -60H640V600H-60ZM93 312L97 280L110 256L132 238L160 226L195 222L232 231L270 249L304 234L350 222L395 235L437 273L410 398L372 460H150L93 340Z";

const progress = (time, [from, to]) => Math.min(1, Math.max(0, (time - from) / (to - from)));

export default function SnakeApple({ className }) {
  const rootRef = useRef(null);
  // Puede haber dos serpientes a la vez: cada una necesita sus propias máscaras.
  const id = useId().replace(/\W/g, "");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const part = (name) => rootRef.current.querySelector(`[data-part="${name}"]`);
    const frontPath = part("front-path");
    const backPath = part("back-path");
    const frontHead = part("front-head");
    const backHead = part("back-head");
    const tongue = part("tongue");
    const apple = part("apple");
    const lengths = new Map([frontPath, backPath].map((path) => [path, path.getTotalLength()]));

    const place = (path, head, amount, scale) => {
      const total = lengths.get(path);
      const at = total * amount;
      path.style.strokeDasharray = `${at} ${total + 10}`;
      const a = path.getPointAtLength(Math.max(0, at - 5));
      const b = path.getPointAtLength(Math.min(total, at + 5));
      const point = path.getPointAtLength(at);
      const angle = amount === 1 ? 0 : Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI - NECK.angle;
      head.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${angle}) scale(${scale}) translate(${-NECK.x} ${-NECK.y})`);
      head.style.visibility = amount > 0 ? "visible" : "hidden";
    };

    let frame;
    let time = 0;
    let previous;
    const draw = (now) => {
      // Si el navegador se traba al cargar, la serpiente continúa en vez de saltar.
      time += Math.min(50, now - (previous ?? now));
      previous = now;

      const front = progress(time, TIMES.front);
      place(frontPath, frontHead, front * (.65 + .35 * front), .62);
      if (front === 1) frontHead.style.visibility = "hidden";

      const back = progress(time, TIMES.back);
      const eased = 1 - (1 - back) ** 2;
      place(backPath, backHead, eased, .66 + .34 * eased);

      // Al cerrarse, aprieta un poco la manzana.
      const squeeze = Math.sin(Math.PI * progress(time, [1650, 2100])) * .035;
      apple.setAttribute("transform", `translate(265 356) scale(${1 - squeeze} ${1 + squeeze * .5}) translate(-265 -356)`);

      const flick = progress(time, TIMES.tongue);
      const reach = flick === 1 ? 1 : Math.abs(Math.sin(flick * Math.PI * 2.5));
      tongue.setAttribute("transform", `translate(455 143) rotate(${Math.sin(flick * Math.PI * 5) * 7}) scale(${reach}) translate(-455 -143)`);

      if (time < TIMES.tongue[1]) frame = window.requestAnimationFrame(draw);
    };
    draw(performance.now());
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const head = <path d={SNAKE_TOP} clipPath={`url(#snake-head-${id})`} />;

  return (
    <svg ref={rootRef} className={className} viewBox="34 34 512 464" fill="currentColor" fillRule="evenodd" aria-hidden="true">
      <defs>
        <clipPath id={`snake-head-${id}`}><path d="M388 30L354 112V210H560V30Z" /></clipPath>
        <clipPath id={`snake-front-${id}`}><path d={FRONT_VISIBLE} clipRule="evenodd" /></clipPath>
        <clipPath id={`snake-back-${id}`}><path d={BACK_VISIBLE} clipRule="evenodd" /></clipPath>
        <mask id={`snake-band-mask-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="560">
          <path data-part="front-path" d={FRONT} fill="none" stroke="#fff" strokeWidth="64" />
        </mask>
        <mask id={`snake-top-mask-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="560">
          <path data-part="back-path" d={BACK} fill="none" stroke="#fff" strokeWidth="96" />
        </mask>
      </defs>
      <g data-part="apple">
        <g className="intro-splash__apple"><path d={APPLE} /><path d={LEAF} /></g>
      </g>
      <path d={SNAKE_BAND} mask={`url(#snake-band-mask-${id})`} />
      <path d={SNAKE_TOP} mask={`url(#snake-top-mask-${id})`} />
      <g clipPath={`url(#snake-front-${id})`}><g data-part="front-head" visibility="hidden">{head}</g></g>
      <g clipPath={`url(#snake-back-${id})`}><g data-part="back-head">{head}<path data-part="tongue" d={TONGUE} /></g></g>
    </svg>
  );
}
