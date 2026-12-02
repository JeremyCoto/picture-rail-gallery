# Session log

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
