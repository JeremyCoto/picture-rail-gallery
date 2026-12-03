"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, type MouseEvent } from "react";

import { runRootTransition } from "@/lib/view-transition";

// Corto y con salida rápida: el cambio se ve casi completo en los primeros ~80 ms.
const REVEAL_DURATION_MS = 380;
const REVEAL_EASING = "cubic-bezier(.16,1,.3,1)";
const SUN_RAYS = [0, 45, 90, 135, 180, 225, 270, 315] as const;

type Theme = "light" | "dark";

function applyThemeClass(theme: Theme) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
  root.style.colorScheme = theme;
}

/** Círculo que se expande desde (x, y) hasta cubrir la esquina más lejana del viewport. */
function circleReveal(x: number, y: number): Keyframe[] {
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  return [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${radius}px at ${x}px ${y}px)` }];
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // Último tema pedido: con clics rápidos, el siguiente se calcula sobre la intención y no sobre
  // un estado de React que aún no se ha actualizado (la transición anterior sigue en curso).
  const intent = useRef<Theme | null>(null);

  useEffect(() => {
    if (resolvedTheme === intent.current) intent.current = null;
  }, [resolvedTheme]);

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const shown = intent.current ?? (resolvedTheme === "dark" ? "dark" : "light");
    const next: Theme = shown === "dark" ? "light" : "dark";
    intent.current = next;
    const box = event.currentTarget.getBoundingClientRect();

    runRootTransition(
      () => {
        applyThemeClass(next);
        setTheme(next);
      },
      {
        keyframes: circleReveal(box.left + box.width / 2, box.top + box.height / 2),
        duration: REVEAL_DURATION_MS,
        easing: REVEAL_EASING,
      },
    );
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      className="group fixed right-5 top-5 z-40 inline-flex size-10 items-center justify-center rounded-full border border-border bg-background/70 text-foreground shadow-[0_1px_2px_color-mix(in_oklab,var(--color-foreground)_8%,transparent),0_8px_24px_-12px_color-mix(in_oklab,var(--color-foreground)_25%,transparent)] outline-none backdrop-blur-md transition-[transform,background-color,box-shadow] duration-150 hover:-translate-y-px hover:bg-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-0 active:scale-95 motion-reduce:transition-none"
    >
      {/* El ícono se deriva de la clase .dark (CSS), así no hay desajuste de hidratación. */}
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px] overflow-visible transition-transform duration-[260ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:rotate-12 dark:-rotate-90 dark:group-hover:-rotate-[78deg] motion-reduce:transition-none">
        <mask id="theme-toggle-moon">
          <rect width="24" height="24" fill="white" />
          <circle cx="30" cy="2" r="7" fill="black" className="transition-[cx,cy] duration-[260ms] ease-[cubic-bezier(.16,1,.3,1)] dark:[cx:17] dark:[cy:7] motion-reduce:transition-none" />
        </mask>
        <circle cx="12" cy="12" r="5" fill="currentColor" mask="url(#theme-toggle-moon)" className="origin-center transition-[r] duration-[260ms] ease-[cubic-bezier(.16,1,.3,1)] dark:[r:9] motion-reduce:transition-none" />
        <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="origin-center transition-[opacity,transform] duration-[260ms] ease-[cubic-bezier(.16,1,.3,1)] dark:scale-50 dark:opacity-0 motion-reduce:transition-none">
          {SUN_RAYS.map((angle) => (
            <line key={angle} x1="12" y1="1.5" x2="12" y2="3.5" transform={`rotate(${angle} 12 12)`} />
          ))}
        </g>
      </svg>
    </button>
  );
}
