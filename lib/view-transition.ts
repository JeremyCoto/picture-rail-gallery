interface RootTransition {
  keyframes: Keyframe[] | PropertyIndexedKeyframes;
  duration: number;
  easing: string;
}

interface BlockedPress {
  x: number;
  y: number;
}

const INTERACTIVE = 'button, [role="radio"], a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

// Transición en curso (como mucho una a la vez).
let current: ViewTransition | null = null;
// Pulsación que cayó sobre la capa de la transición (el navegador la dirige a <html>).
let blocked: BlockedPress | null = null;
let guarding = false;

/**
 * Control bajo el punto según su caja de layout. Durante la transición el hit-testing del navegador
 * (y elementFromPoint) solo devuelve <html>, pero las cajas de layout siguen siendo exactas.
 */
function controlAt(x: number, y: number): HTMLElement | null {
  const hits = [...document.querySelectorAll<HTMLElement>(INTERACTIVE)].filter((node) => {
    const box = node.getBoundingClientRect();
    return box.width > 0 && x >= box.left && x <= box.right && y >= box.top && y <= box.bottom && getComputedStyle(node).visibility !== "hidden";
  });
  return hits.at(-1) ?? null;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Mientras una View Transition está activa, Chrome dirige todos los punteros a <html>: el control
 * bajo el cursor no recibe el clic. Aquí el clic se entrega al control que realmente estaba bajo el
 * puntero, y su cambio se aplica al instante sobre la transición que ya está en pantalla.
 */
function guardPointer() {
  if (guarding) return;
  guarding = true;
  window.addEventListener(
    "pointerdown",
    (event) => {
      if (!current || event.target !== document.documentElement) return;
      blocked = { x: event.clientX, y: event.clientY };
    },
    true,
  );
  window.addEventListener(
    "click",
    (event) => {
      const press = blocked;
      blocked = null;
      if (!press) return;
      const control = controlAt(press.x, press.y);
      const target = event.target instanceof Node ? event.target : null;
      if (!control || (target && control.contains(target))) return;
      event.stopPropagation();
      control.click();
    },
    true,
  );
}

/**
 * Aplica `update` dentro de una View Transition y anima la nueva instantánea de la página.
 * Sin soporte del navegador o con movimiento reducido, aplica el cambio directamente.
 */
export function runRootTransition(update: () => void, { keyframes, duration, easing }: RootTransition): void {
  // Con una transición en curso, el cambio se aplica directo: la capa nueva de la transición es una
  // vista en vivo de la página, así que se ve al instante. Iniciar o saltar otra transición en ese
  // momento tumba el renderer de Chromium (verificado con clics rápidos), por eso no se hace.
  if (current || !document.startViewTransition || prefersReducedMotion()) {
    update();
    return;
  }

  guardPointer();
  const transition = document.startViewTransition(update);
  current = transition;
  transition.finished
    .catch(() => undefined)
    .finally(() => {
      if (current === transition) current = null;
    });
  transition.ready
    .then(() => {
      document.documentElement.animate(keyframes, { duration, easing, pseudoElement: "::view-transition-new(root)" });
    })
    .catch((error: unknown) => {
      // Saltarla a propósito (un cambio más rápido la reemplazó) no es un error.
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("View transition failed", error);
    });
}
