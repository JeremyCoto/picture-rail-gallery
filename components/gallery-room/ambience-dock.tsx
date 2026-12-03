"use client";

import { useRef, type KeyboardEvent } from "react";

import { WALLS, type WallId } from "@/lib/gallery-ambience";

const BRASS_RING = "color-mix(in oklab, goldenrod 80%, white)";
const PRESS = "transition-[transform,box-shadow,opacity] duration-200 ease-out active:scale-[0.94] motion-reduce:transition-none";

interface AmbienceDockProps {
  wall: WallId;
  night: boolean;
  onWallChange: (wall: WallId) => void;
  onNightChange: (night: boolean) => void;
}

export function AmbienceDock({ wall, night, onWallChange, onNightChange }: AmbienceDockProps) {
  const swatches = useRef<(HTMLButtonElement | null)[]>([]);
  const current = WALLS.find((item) => item.id === wall) ?? WALLS[0];

  // Radiogroup accesible: las flechas mueven la selección y el foco juntos.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const index = WALLS.findIndex((item) => item.id === wall);
    const last = WALLS.length - 1;
    const next =
      event.key === "Home" ? 0
      : event.key === "End" ? last
      : event.key === "ArrowRight" || event.key === "ArrowDown" ? (index + 1) % WALLS.length
      : (index - 1 + WALLS.length) % WALLS.length;
    const target = WALLS[next];
    if (!target) return;
    onWallChange(target.id);
    swatches.current[next]?.focus();
  };

  return (
    <div
      data-ambience-dock
      className="fixed left-5 top-5 z-40 flex h-10 items-center gap-1 rounded-full border border-border bg-background/70 pl-4 pr-1 text-foreground shadow-[0_1px_2px_color-mix(in_oklab,var(--color-foreground)_8%,transparent),0_8px_24px_-12px_color-mix(in_oklab,var(--color-foreground)_25%,transparent)] backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-500 motion-reduce:animate-none"
    >
      <p className="mr-2 hidden whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.28em] text-muted-foreground sm:block">
        Wall <span aria-hidden="true" className="mx-1 opacity-50">·</span>
        {/* Ancho fijo (el del nombre más largo): los círculos nunca se desplazan bajo el cursor. */}
        <span className="inline-grid text-foreground">
          {WALLS.map((item) => (
            <span
              key={item.id}
              aria-hidden={item.id !== current.id}
              className={`[grid-area:1/1] ${item.id === current.id ? "animate-in fade-in duration-200 motion-reduce:animate-none" : "invisible"}`}
            >
              {item.label}
            </span>
          ))}
        </span>
      </p>

      <div role="radiogroup" aria-label="Wall finish" className="flex items-center" onKeyDown={onKeyDown}>
        {WALLS.map((item, i) => {
          const selected = item.id === wall;
          return (
            <button
              key={item.id}
              ref={(node) => { swatches.current[i] = node; }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={item.label}
              title={item.label}
              tabIndex={selected ? 0 : -1}
              onClick={() => onWallChange(item.id)}
              className={`group/swatch inline-flex size-8 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring ${PRESS}`}
            >
              <span
                aria-hidden="true"
                className={`wall-${item.id} block size-5 rounded-full transition-[transform,box-shadow] duration-300 ease-out group-hover/swatch:scale-110 motion-reduce:transition-none`}
                style={{
                  boxShadow: selected
                    ? `0 0 0 1.5px var(--background), 0 0 0 3px ${BRASS_RING}, 0 2px 6px -1px color-mix(in oklab, goldenrod 45%, transparent)`
                    : "inset 0 0 0 1px color-mix(in oklab, var(--foreground) 16%, transparent)",
                }}
              />
            </button>
          );
        })}
      </div>

      <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />

      <button
        type="button"
        aria-pressed={night}
        aria-label="After hours"
        title={night ? "Gallery lights on" : "After hours"}
        onClick={() => onNightChange(!night)}
        className={`relative inline-flex size-8 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring ${PRESS} ${night ? "bg-foreground/[0.06]" : "hover:bg-foreground/[0.05]"}`}
      >
        {/* Lámpara de cuadro: brazo, campana de latón y haz de luz que se enciende en modo noche. */}
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px] overflow-visible">
          <defs>
            <linearGradient id="dock-brass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="color-mix(in oklab, gold 35%, white)" />
              <stop offset=".45" stopColor="color-mix(in oklab, goldenrod 80%, white)" />
              <stop offset="1" stopColor="color-mix(in oklab, darkgoldenrod 70%, black)" />
            </linearGradient>
            <radialGradient id="dock-beam" cx=".5" cy="0" r="1">
              <stop offset="0" stopColor="color-mix(in oklab, gold 70%, white)" stopOpacity=".95" />
              <stop offset="1" stopColor="gold" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d="M12 3v4" stroke="currentColor" strokeOpacity=".55" strokeWidth="1.4" strokeLinecap="round" />
          <rect x="5" y="6.5" width="14" height="3" rx="1.5" fill="url(#dock-brass)" />
          <path
            d="M6.5 10h11l3.5 10H3z"
            fill="url(#dock-beam)"
            className={`origin-top transition-[opacity,transform] duration-500 ease-[cubic-bezier(.22,.85,.3,1)] motion-reduce:transition-none ${night ? "scale-100 opacity-100" : "scale-y-50 opacity-0"}`}
          />
          <rect x="7" y="13" width="10" height="7" rx=".6" fill="none" stroke="currentColor" strokeWidth="1.4" className={`transition-opacity duration-300 ${night ? "opacity-90" : "opacity-55"}`} />
        </svg>
      </button>
    </div>
  );
}
