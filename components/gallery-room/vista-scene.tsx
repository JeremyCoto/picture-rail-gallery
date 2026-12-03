import type { CSSProperties } from "react";

import { FIREFLIES, FLOWERS, FRONT_GRASS, FRONT_HILL, SVG_FRAME } from "./vista-shapes";
import { VistaNight } from "./vista-night";
import { VistaSunset } from "./vista-sunset";

/** Pradera del primer plano: una sola silueta para día y noche; la luz la pone el tema. */
function Meadow() {
  return (
    <svg {...SVG_FRAME} className="absolute inset-0 size-full">
      <defs>
        <linearGradient id="meadow-day" x1="0" y1="800" x2="0" y2="900" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8c8a44" />
          <stop offset=".35" stopColor="#4c5a28" />
          <stop offset="1" stopColor="#1e2712" />
        </linearGradient>
        {/* Contraluz: las puntas de la hierba atrapan el sol; la base queda en sombra. */}
        <linearGradient id="meadow-grass-day" x1="0" y1="800" x2="0" y2="872" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f0cd78" />
          <stop offset=".35" stopColor="#9d9046" />
          <stop offset="1" stopColor="#2f3a19" />
        </linearGradient>
        <linearGradient id="meadow-night" x1="0" y1="800" x2="0" y2="900" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#12282a" />
          <stop offset="1" stopColor="#030807" />
        </linearGradient>
      </defs>
      <path d={FRONT_HILL.path} className="fill-[url(#meadow-day)] stroke-[#ffd98c]/60 [stroke-width:1.5] dark:fill-[url(#meadow-night)] dark:stroke-transparent" />
      <path d={FRONT_GRASS} className="fill-[url(#meadow-grass-day)] dark:fill-[#050d0c]" />
      <g strokeLinecap="round" className="dark:hidden">
        <path d={FLOWERS.gold} stroke="#ffd877" strokeWidth="3.2" opacity=".75" />
        <path d={FLOWERS.coral} stroke="#f39a80" strokeWidth="2.8" opacity=".6" />
      </g>
    </svg>
  );
}

/** Luciérnagas: cada una es su propia capa y vaga con transform/opacity. */
function Fireflies() {
  return (
    <div className="absolute inset-0 hidden dark:block">
      {FIREFLIES.map((fly) => (
        <span
          key={`${fly.left}-${fly.bottom}`}
          className="absolute rounded-full bg-[#ffe98f] opacity-0 shadow-[0_0_10px_3px_rgb(255_222_110/0.65)] will-change-transform motion-reduce:hidden animate-[vista-firefly_var(--fly-duration)_ease-in-out_var(--fly-delay)_infinite]"
          style={
            {
              left: `${fly.left}%`,
              bottom: `${fly.bottom}%`,
              width: fly.size,
              height: fly.size,
              "--fly-duration": `${fly.duration}s`,
              "--fly-delay": `${fly.delay}s`,
              "--fly-x": `${fly.dx}px`,
              "--fly-y": `${fly.dy}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/**
 * Ventanal panorámico detrás del riel. En claro, un atardecer dorado sobre lago y pradera;
 * en oscuro, una noche con Vía Láctea, aurora y luciérnagas. Solo se animan opacity y transform.
 */
export function VistaScene() {
  return (
    <div aria-hidden="true" data-vista className="pointer-events-none absolute inset-0 overflow-hidden">
      <VistaSunset />
      <VistaNight />
      <Meadow />
      <Fireflies />
      {/* Grano de película y viñeta suave: rompen el bandeado de los degradados y dan acabado fotográfico. */}
      <div className="absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:var(--vista-grain)] dark:opacity-[0.05]" />
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_60%_55%,transparent_55%,rgb(25_15_40/0.28))] dark:bg-[radial-gradient(120%_90%_at_60%_45%,transparent_55%,rgb(0_0_8/0.35))]" />
    </div>
  );
}
