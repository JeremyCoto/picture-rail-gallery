"use client";

import { useTheme } from "next-themes";
import type { MouseEvent } from "react";

const REVEAL_DURATION_MS = 650;
const REVEAL_EASING = "cubic-bezier(.22,.85,.3,1)";
const SUN_RAYS = [0, 45, 90, 135, 180, 225, 270, 315] as const;

type Theme = "light" | "dark";

function applyThemeClass(theme: Theme) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
  root.style.colorScheme = theme;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Círculo que se expande desde el botón hasta cubrir la esquina más lejana del viewport. */
function revealFrom(x: number, y: number) {
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  document.documentElement.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
    { duration: REVEAL_DURATION_MS, easing: REVEAL_EASING, pseudoElement: "::view-transition-new(root)" },
  );
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const next: Theme = resolvedTheme === "dark" ? "light" : "dark";
    const commit = () => {
      applyThemeClass(next);
      setTheme(next);
    };

    if (!document.startViewTransition || prefersReducedMotion()) {
      commit();
      return;
    }

    const box = event.currentTarget.getBoundingClientRect();
    const transition = document.startViewTransition(commit);
    transition.ready
      .then(() => revealFrom(box.left + box.width / 2, box.top + box.height / 2))
      .catch((error: unknown) => console.error("Theme transition failed", error));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      className="group fixed right-5 top-5 z-40 inline-flex size-10 items-center justify-center rounded-full border border-border bg-background/70 text-foreground shadow-[0_1px_2px_color-mix(in_oklab,var(--color-foreground)_8%,transparent),0_8px_24px_-12px_color-mix(in_oklab,var(--color-foreground)_25%,transparent)] outline-none backdrop-blur-md transition-[transform,background-color,box-shadow] duration-300 hover:-translate-y-px hover:bg-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-0 active:scale-95 motion-reduce:transition-none"
    >
      {/* El ícono se deriva de la clase .dark (CSS), así no hay desajuste de hidratación. */}
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px] overflow-visible transition-transform duration-500 ease-[cubic-bezier(.22,.85,.3,1)] group-hover:rotate-12 dark:-rotate-90 dark:group-hover:-rotate-[78deg] motion-reduce:transition-none">
        <mask id="theme-toggle-moon">
          <rect width="24" height="24" fill="white" />
          <circle cx="30" cy="2" r="7" fill="black" className="transition-[cx,cy] duration-500 ease-[cubic-bezier(.22,.85,.3,1)] dark:[cx:17] dark:[cy:7] motion-reduce:transition-none" />
        </mask>
        <circle cx="12" cy="12" r="5" fill="currentColor" mask="url(#theme-toggle-moon)" className="origin-center transition-[r] duration-500 ease-[cubic-bezier(.22,.85,.3,1)] dark:[r:9] motion-reduce:transition-none" />
        <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="origin-center transition-[opacity,transform] duration-500 ease-[cubic-bezier(.22,.85,.3,1)] dark:scale-50 dark:opacity-0 motion-reduce:transition-none">
          {SUN_RAYS.map((angle) => (
            <line key={angle} x1="12" y1="1.5" x2="12" y2="3.5" transform={`rotate(${angle} 12 12)`} />
          ))}
        </g>
      </svg>
    </button>
  );
}
