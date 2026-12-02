interface RootTransition {
  keyframes: Keyframe[] | PropertyIndexedKeyframes;
  duration: number;
  easing: string;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Aplica `update` dentro de una View Transition y anima la nueva instantánea de la página.
 * Sin soporte del navegador o con movimiento reducido, aplica el cambio directamente.
 */
export function runRootTransition(update: () => void, { keyframes, duration, easing }: RootTransition): void {
  if (!document.startViewTransition || prefersReducedMotion()) {
    update();
    return;
  }

  const transition = document.startViewTransition(update);
  transition.ready
    .then(() => {
      document.documentElement.animate(keyframes, { duration, easing, pseudoElement: "::view-transition-new(root)" });
    })
    .catch((error: unknown) => console.error("View transition failed", error));
}
