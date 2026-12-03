# Session log

### [2026-12-02 19:45] — Controles instantáneos: sin latencia ni clics perdidos
- Medido en Chrome real: clic→inicio del cambio 22–40 ms; clic→pintado 56–72 ms (modo dev). 0 long tasks.
- Transiciones acortadas con salida rápida (expo-out): tema 650→380 ms, pared 700→280 ms, luces 1100→360 ms, ícono sol/luna 500→260 ms.
- Bug: clics rápidos se perdían (durante una View Transition Chrome manda el puntero a <html>) y saltar/iniciar otra transición en ese momento tumbaba el renderer. Fix en lib/view-transition.ts: con transición activa el cambio se aplica directo (la capa nueva es en vivo) y el clic se reentrega al control bajo el puntero (por caja de layout).
- Bug: la etiqueta "Wall · X" cambiaba de ancho y desplazaba los círculos bajo el cursor; ahora ancho fijo (grid apilado).
- Theme toggle calcula el siguiente tema sobre la intención (ref), no sobre estado React aún no actualizado.
- Nueva e2e "Instant controls": ráfaga a 40 ms en tema/paredes/luces → estado final exacto, sin crash, sin desplazamiento. 60/60 con --repeat-each 3.

### [2026-12-02 19:10] — Vista realista, cuadro abierto sobre la pared elegida, regreso sin corte
- Proyecto: picture-rail-gallery. Componente y demo originales intactos (git diff limpio).
- Vista de día rehecha como atardecer fotográfico: nubes volumétricas por ruido fractal (vientre encendido), sol poniéndose sobre agua abierta con camino de destellos, montañas a contraluz con bruma de valle, pradera a contraluz con hierba de puntas doradas, aves, grano de película y viñeta.
- Vista de noche: Vía Láctea, luna con cráteres, aurora en dos capas animadas, lago con reflejos, luciérnagas. Quitados los montantes (las 2 rayas divisorias) y la franja oscura diagonal.
- Fix: el reflejo del lago compartía transform con su clipPath y pintaba un velo lila sobre el cielo.
- Detalle del cuadro: GalleryRoom publica data-gallery-wall / data-gallery-night en <html>; styles/gallery-detail.css vuelve cristal el velo (solo paredes ≠ gallery), ficha en panel de vidrio, tokens oscuros en After hours.
- Regreso sin corte: el riel se oculta solo mientras el velo tiene opacity-100; reaparece en 240 ms y está completo antes de que el cuadro aterrice (560 ms). Cubierto por e2e.
- Rendimiento: 60 fps, 0 frames > 33 ms (atardecer y cuadro abierto). Tests: 19 (76/76 con --repeat-each 4).
- Pendiente: autorización para GitHub/Vercel. Detalle original del componente: los cordeles aparecen al aterrizar (requiere tocar el componente; no hecho).

### [2026-12-02 18:20] — Paredes premium: madera, Vista (paisaje día/noche) y texturas mejoradas

- **Proyecto:** `picture-rail-gallery`.
- **Decisiones:**
  - Texturas en `styles/walls.css`, generadas con `scripts/generate-walls.py` (`python3 scripts/generate-walls.py styles/walls.css`). Solo CSS y SVG en línea, sin imágenes remotas.
  - Las capas de nube son una sola imagen a pantalla completa, para evitar costuras de mosaico.
  - Mejoras: estuco veneciano; concreto con poros, paneles biselados y amarres (variante oscura propia); ladrillo con mosaico de 512×240, caras variadas y mortero hundido.
  - Nuevas: Wood (listones de roble, nogal en oscuro) y Vista (ventanal con montañas, lago y reflejo). De día es un amanecer con neblina; de noche, luna, aurora, estrellas en tres capas que parpadean y estrella fugaz.
  - Geometría del paisaje determinista (`lib/vista-scene.ts`), igual en servidor y cliente.
  - Las animaciones solo mueven opacity y transform y respetan `prefers-reduced-motion`.
  - Velo de lectura difuso detrás del encabezado y del pie en las paredes con textura.
- **Rendimiento:** 60 fps sin frames perdidos en todas las paredes (p95 ≈ 17 ms).
- **Pruebas:** 16/16 (6 unitarias nuevas), 48/48 con `--repeat-each 3`. Componente y demo intactos.
- **Pendiente:** autorización para GitHub/Vercel.

### [2026-12-02 17:55] — Ambiente de galería (paredes + After hours)

- **Proyecto:** `picture-rail-gallery`.
- **Decisiones:** capa `GalleryRoom` alrededor del componente (sin modificarlo), con 4 acabados de pared CSS/SVG (Gallery, Plaster, Concrete, Brick) y modo After hours con tokens `.dark` locales, viñeta y luz cálida de riel. Crossfade con la View Transitions API (700 ms pared, 1100 ms luces). Dock con radiogroup accesible (flechas, Home/End) y lámpara de latón. Estado persistido en localStorage vía `useSyncExternalStore` con validación.
- **Skills usadas:** frontend-design y make-interfaces-feel-better (ya instaladas; no se descargaron skills externas).
- **Resultado:** lint y tsc sin errores, e2e 8/8. Con pared Gallery y luces encendidas se ve como el original.
- **Pendiente:** autorización para GitHub/Vercel.

### [2026-12-02 17:40] — Toggle claro/oscuro premium

- **Proyecto:** `picture-rail-gallery`.
- **Decisiones:** `next-themes` (ThemeProvider, tema por defecto claro como la preview, persistido en localStorage). Botón sol↔luna con morph SVG (ícono derivado de la clase `.dark`, sin desajuste de hidratación) y revelado circular con la View Transitions API. Respeta `prefers-reduced-motion`.
- **Componente original intacto.** e2e 7/7.
- **Pendiente:** elegir features premium; autorización para GitHub/Vercel.

### [2026-12-02 17:06] — Replicar Picture Rail Gallery de 21st.dev con REA

- **Proyecto:** `picture-rail-gallery` (Next.js 16.5, React 19.3, Tailwind 4.3, TypeScript strict).
- **Ingeniería inversa (REA):** la demo vive en un iframe de `cdn.21st.dev` (Vite + Tailwind 4.1.10). Tema light, tokens neutral de shadcn con charts a color, fuente del sistema, `dark` como `:is(.dark *)`.
- **Decisiones:**
  - Componente y demo copiados literalmente desde el archivo adjunto. El registro `21st.dev/r/...` pide autenticación.
  - Cada literal, constante y coeficiente de la física se verificó contra el bundle JS que sirve la preview.
  - Se quitaron los extras de `shadcn init` que no se usan: `button.tsx`, `@base-ui/react`, `class-variance-authority` y `lucide-react`.
  - Override de ESLint (`no-img-element`) solo para el archivo del componente.
  - Las pruebas e2e corren contra el build de producción en el puerto 3100.
- **Resultado:** lint, tsc y build sin errores. 6/6 pruebas e2e pasan (18/18 con `--repeat-each 3`). Diferencia de píxeles 0.0000% frente a la preview en reposo, con el detalle abierto y con el reverso.
- **Pendiente:** autorización para crear `JeremyCoto/picture-rail-gallery` en GitHub y desplegar en Vercel.
