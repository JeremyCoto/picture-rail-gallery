import random, sys
# Genera styles/walls.css. Uso: python3 scripts/generate-walls.py styles/walls.css
out = sys.argv[1]

def svg_url(body, w, h):
    s = f"<svg xmlns='http://www.w3.org/2000/svg' width='{w}' height='{h}'>{body}</svg>"
    return 'url("data:image/svg+xml;utf8,' + s.replace('#', '%23') + '")'

def noise(freq, octaves, rgb, a_mul, a_off, size, seed):
    r, g, b = rgb
    w, h = size if isinstance(size, tuple) else (size, size)
    body = (f"<filter id='n' x='0' y='0'><feTurbulence type='fractalNoise' baseFrequency='{freq}' numOctaves='{octaves}' seed='{seed}' stitchTiles='stitch'/>"
            f"<feColorMatrix values='0 0 0 0 {r}  0 0 0 0 {g}  0 0 0 0 {b}  {a_mul} 0 0 0 {a_off}'/></filter>"
            "<rect width='100%' height='100%' filter='url(#n)'/>")
    return svg_url(body, w, h)

def bricks(dark):
    rnd = random.Random(11)
    W, rows, row_h, mortar, pitch = 512, 8, 30, 4, 64
    H = rows * row_h
    p = []
    mo = .55 if dark else .14
    for r in range(rows):
        y0 = r * row_h
        p.append(f"<rect x='0' y='{y0}' width='{W}' height='{mortar}' fill='black' fill-opacity='{mo}'/>")
        off = 0 if r % 2 == 0 else pitch // 2
        for k in range(-1, W // pitch + 1):
            jx = off + k * pitch
            tone = rnd.random()
            for dx in (0, -W, W):
                x = jx + dx
                if x + pitch < 0 or x > W:
                    continue
                p.append(f"<rect x='{x}' y='{y0+mortar}' width='{mortar}' height='{row_h-mortar}' fill='black' fill-opacity='{mo}'/>")
                bx, by, bw, bh = x + mortar, y0 + mortar, pitch - mortar, row_h - mortar
                if dark:
                    p.append(f"<rect x='{bx}' y='{by}' width='{bw}' height='{bh}' rx='1.5' fill='white' fill-opacity='{(tone**2)*.07:.3f}'/>")
                    p.append(f"<rect x='{bx}' y='{by}' width='{bw}' height='1' fill='white' fill-opacity='.07'/>")
                    p.append(f"<rect x='{bx}' y='{by+bh-1.5}' width='{bw}' height='1.5' fill='black' fill-opacity='.35'/>")
                else:
                    p.append(f"<rect x='{bx}' y='{by}' width='{bw}' height='{bh}' rx='1.5' fill='black' fill-opacity='{(tone**2)*.07:.3f}'/>")
                    p.append(f"<rect x='{bx}' y='{by}' width='{bw}' height='1.2' fill='white' fill-opacity='.85'/>")
                    p.append(f"<rect x='{bx}' y='{by}' width='1' height='{bh}' fill='white' fill-opacity='.5'/>")
                    p.append(f"<rect x='{bx}' y='{by+bh-1.2}' width='{bw}' height='1.2' fill='black' fill-opacity='.07'/>")
                    p.append(f"<rect x='{bx+bw-1}' y='{by}' width='1' height='{bh}' fill='black' fill-opacity='.04'/>")
    return svg_url(''.join(p), W, H)

css = f'''/*
 * Acabados de pared de la sala (components/gallery-room). Todo es CSS + SVG en línea: sin imágenes
 * remotas ni JavaScript, así cada pared pinta en el primer frame. Archivo generado; las texturas
 * SVG son ruido fractal (feTurbulence) y teselas de ladrillo deterministas.
 */
@layer components {{
  /* El halo radial ya lo pinta el componente; la pared original es el fondo liso. */
  .wall-gallery {{
    background: var(--background);
  }}

  /* Estuco veneciano: nubes cálidas, brillo pulido de llana y grano fino. */
  .wall-plaster {{
    --plaster-cloud: {noise('.0035', 4, (.55, .42, .3), .9, -.36, (1600, 1000), 3)};
    --plaster-sheen: {noise('.006', 3, (1, 1, 1), 1.6, -.78, (1600, 1000), 9)};
    --plaster-grain: {noise('.9', 2, (.3, .25, .2), .25, -.06, 160, 5)};
    background: var(--plaster-grain), var(--plaster-sheen) center / cover no-repeat, var(--plaster-cloud) center / cover no-repeat,
      radial-gradient(80% 55% at 50% 0%, color-mix(in oklab, white 55%, transparent), transparent 72%),
      radial-gradient(120% 80% at 50% 110%, color-mix(in oklab, #8a6a4a 10%, transparent), transparent 70%),
      oklch(0.952 0.014 78);
  }}
  .dark .wall-plaster {{
    --plaster-cloud: {noise('.0035', 4, (.85, .7, .55), .55, -.22, (1600, 1000), 3)};
    --plaster-sheen: {noise('.006', 3, (1, .95, .85), .9, -.47, (1600, 1000), 9)};
    --plaster-grain: {noise('.9', 2, (1, 1, 1), .14, -.04, 160, 5)};
    background: var(--plaster-grain), var(--plaster-sheen) center / cover no-repeat, var(--plaster-cloud) center / cover no-repeat,
      radial-gradient(80% 55% at 50% 0%, color-mix(in oklab, #ffe2b0 9%, transparent), transparent 72%),
      oklch(0.255 0.012 62);
  }}

  /* Hormigón visto: paneles de encofrado biselados, amarres, nubes de fraguado y poros. */
  .wall-concrete {{
    --concrete-ties: radial-gradient(circle at 50% 50%, color-mix(in oklab, black 30%, transparent) 0 2.6px, color-mix(in oklab, black 10%, transparent) 3.4px, color-mix(in oklab, white 45%, transparent) 4.4px, transparent 6px);
    --concrete-cloud: {noise('.004', 4, (.2, .2, .22), .75, -.3, (1600, 1000), 21)};
    --concrete-pores: {noise('.75', 2, (0, 0, 0), 3, -1.95, 200, 4)};
    --concrete-grain: {noise('1.1', 2, (0, 0, 0), .2, -.05, 140, 8)};
    background: var(--concrete-ties) 60px 60px / 300px 150px,
      linear-gradient(to right, color-mix(in oklab, black 9%, transparent) 1px, color-mix(in oklab, white 40%, transparent) 1px 2px, transparent 2px) 0 0 / 300px 100%,
      linear-gradient(to bottom, color-mix(in oklab, black 8%, transparent) 1px, color-mix(in oklab, white 35%, transparent) 1px 2px, transparent 2px) 0 0 / 100% 150px,
      var(--concrete-pores), var(--concrete-grain), var(--concrete-cloud) center / cover no-repeat,
      radial-gradient(80% 55% at 50% 0%, color-mix(in oklab, white 35%, transparent), transparent 72%),
      oklch(0.84 0.004 80);
  }}
  .dark .wall-concrete {{
    --concrete-ties: radial-gradient(circle at 50% 50%, color-mix(in oklab, black 70%, transparent) 0 2.6px, color-mix(in oklab, black 30%, transparent) 3.4px, color-mix(in oklab, white 10%, transparent) 4.4px, transparent 6px);
    --concrete-cloud: {noise('.004', 4, (.75, .77, .8), .5, -.2, (1600, 1000), 21)};
    --concrete-pores: {noise('.75', 2, (0, 0, 0), 6, -3.6, 200, 4)};
    --concrete-grain: {noise('1.1', 2, (1, 1, 1), .16, -.045, 140, 8)};
    background: var(--concrete-ties) 60px 60px / 300px 150px,
      linear-gradient(to right, color-mix(in oklab, black 55%, transparent) 1px, color-mix(in oklab, white 6%, transparent) 1px 2px, transparent 2px) 0 0 / 300px 100%,
      linear-gradient(to bottom, color-mix(in oklab, black 50%, transparent) 1px, color-mix(in oklab, white 5%, transparent) 1px 2px, transparent 2px) 0 0 / 100% 150px,
      var(--concrete-pores), var(--concrete-grain), var(--concrete-cloud) center / cover no-repeat,
      radial-gradient(80% 55% at 50% 0%, color-mix(in oklab, white 7%, transparent), transparent 72%),
      oklch(0.3 0.006 250);
  }}

  /* Ladrillo pintado: caras con variación, cantos con luz y mortero hundido. */
  .wall-brick {{
    --brick-tiles: {bricks(False)};
    --brick-paint: {noise('.6', 3, (.35, .3, .25), .35, -.1, 180, 13)};
    --brick-patina: {noise('.004', 3, (.4, .33, .25), .5, -.2, (1600, 1000), 17)};
    background: var(--brick-paint), var(--brick-patina) center / cover no-repeat, var(--brick-tiles) 0 0 / 512px 240px,
      radial-gradient(80% 55% at 50% 0%, color-mix(in oklab, white 45%, transparent), transparent 72%),
      radial-gradient(120% 80% at 50% 115%, color-mix(in oklab, black 6%, transparent), transparent 70%),
      oklch(0.965 0.008 85);
  }}
  .dark .wall-brick {{
    --brick-tiles: {bricks(True)};
    --brick-paint: {noise('.6', 3, (1, 1, 1), .18, -.06, 180, 13)};
    background: var(--brick-paint), var(--brick-tiles) 0 0 / 512px 240px,
      radial-gradient(80% 55% at 50% 0%, color-mix(in oklab, #ffe2b0 7%, transparent), transparent 72%),
      oklch(0.235 0.006 50);
  }}

  /* Listones de roble (nogal en oscuro): juntas en sombra, cantos con luz, veta vertical. */
  .wall-wood {{
    --wood-grain: {noise('.9 .006', 3, (.42, .26, .12), .75, -.28, (320, 640), 31)};
    --wood-figure: {noise('.05 .002', 2, (.5, .3, .15), .6, -.25, (1600, 1000), 2)};
    background: repeating-linear-gradient(90deg, color-mix(in oklab, black 42%, transparent) 0 6px, color-mix(in oklab, white 35%, transparent) 6px 7px, transparent 7px 54px, color-mix(in oklab, black 10%, transparent) 54px 56px),
      repeating-linear-gradient(90deg, transparent 0 56px, color-mix(in oklab, #7a4a20 7%, transparent) 56px 112px, color-mix(in oklab, white 10%, transparent) 112px 168px, color-mix(in oklab, #7a4a20 4%, transparent) 168px 224px, transparent 224px 280px),
      repeating-linear-gradient(90deg, transparent 0 168px, color-mix(in oklab, #5a3415 5%, transparent) 168px 224px, transparent 224px 392px),
      var(--wood-grain), var(--wood-figure) center / cover no-repeat,
      radial-gradient(80% 55% at 50% 0%, color-mix(in oklab, white 30%, transparent), transparent 72%),
      linear-gradient(to bottom, transparent 70%, color-mix(in oklab, black 8%, transparent)),
      oklch(0.84 0.055 74);
  }}
  .dark .wall-wood {{
    --wood-grain: {noise('.9 .006', 3, (0, 0, 0), .9, -.32, (320, 640), 31)};
    --wood-figure: {noise('.05 .002', 2, (.95, .7, .45), .35, -.15, (1600, 1000), 2)};
    background: repeating-linear-gradient(90deg, color-mix(in oklab, black 75%, transparent) 0 6px, color-mix(in oklab, #ffd9a8 12%, transparent) 6px 7px, transparent 7px 54px, color-mix(in oklab, black 30%, transparent) 54px 56px),
      repeating-linear-gradient(90deg, transparent 0 56px, color-mix(in oklab, black 14%, transparent) 56px 112px, color-mix(in oklab, #ffd9a8 5%, transparent) 112px 168px, color-mix(in oklab, black 8%, transparent) 168px 224px, transparent 224px 280px),
      repeating-linear-gradient(90deg, transparent 0 168px, color-mix(in oklab, black 10%, transparent) 168px 224px, transparent 224px 392px),
      var(--wood-grain), var(--wood-figure) center / cover no-repeat,
      radial-gradient(80% 55% at 50% 0%, color-mix(in oklab, #ffcf8a 10%, transparent), transparent 72%),
      oklch(0.31 0.04 48);
  }}

  /* Grano fotográfico del ventanal: tesela pequeña de ruido, sin coste de red. */
  [data-vista] {{
    --vista-grain: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1.4 -.2'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23g)'/%3E%3C/svg%3E");
  }}

  /* Vista: base del ventanal (la escena SVG va encima); también sirve de muestra en el selector. */
  .wall-vista {{
    background: radial-gradient(40% 30% at 74% 62%, #fff1c4, transparent 70%),
      linear-gradient(170deg, transparent 60%, #9a6588 61% 70%, #4f7d2a 71%),
      linear-gradient(to bottom, #2a4585, #b9739d 40%, #fbac64 58%, #ffd487);
  }}
  .dark .wall-vista {{
    background: radial-gradient(14% 10% at 72% 26%, #f4f1e4, transparent 70%),
      linear-gradient(170deg, transparent 60%, #1c2c58 61% 70%, #0a1414 71%),
      linear-gradient(to bottom, #01030b, #0e2149 50%, #2a8f8a 66%, #0b1730);
  }}

  /* Velo de lectura: halo difuso del color de fondo tras el encabezado y el pie del componente. */
  .room-legible {{
    --legible-width: 48%;
  }}
  @media (min-width: 768px) {{
    .room-legible {{
      --legible-width: 30%;
    }}
  }}
  .room-legible [data-slot="picture-rail-gallery"] > header,
  .room-legible [data-slot="picture-rail-gallery"] > div:last-child {{
    background: radial-gradient(var(--legible-width) 50% at 50% 50%, color-mix(in oklab, var(--background) 82%, transparent) 0%, color-mix(in oklab, var(--background) 62%, transparent) 45%, color-mix(in oklab, var(--background) 22%, transparent) 75%, transparent 100%);
  }}

  /* After hours: la sala se apaga y solo quedan las lámparas sobre los cuadros. */
  .room-night-shade {{
    background: linear-gradient(to bottom, color-mix(in oklab, gold 6%, transparent), transparent 42%),
      radial-gradient(130% 95% at 50% 32%, transparent 30%, color-mix(in oklab, black 62%, transparent) 100%);
  }}
}}

@keyframes vista-twinkle {{
  0%, 100% {{ opacity: 1; }}
  50% {{ opacity: 0.25; }}
}}

@keyframes vista-drift {{
  from {{ transform: translate3d(-4%, 0, 0); }}
  to {{ transform: translate3d(4%, 0, 0); }}
}}

@keyframes vista-aurora {{
  from {{ transform: translate3d(-1.5%, 0, 0) scaleY(0.94); opacity: 0.7; }}
  to {{ transform: translate3d(1.5%, 0, 0) scaleY(1.05); opacity: 1; }}
}}

@keyframes vista-firefly {{
  0%, 100% {{ transform: translate3d(0, 0, 0); opacity: 0; }}
  25% {{ opacity: 0.95; }}
  50% {{ transform: translate3d(var(--fly-x), var(--fly-y), 0); opacity: 0.35; }}
  75% {{ opacity: 1; }}
}}

@keyframes vista-flight {{
  from {{ transform: translate3d(-12vw, 0, 0); }}
  to {{ transform: translate3d(112vw, -48px, 0); }}
}}

@keyframes vista-flap {{
  0%, 100% {{ transform: scaleY(1); }}
  50% {{ transform: scaleY(0.55); }}
}}

@keyframes vista-meteor {{
  0% {{ transform: translate3d(0, 0, 0) rotate(20deg); opacity: 0; }}
  1.5% {{ opacity: 1; }}
  6% {{ transform: translate3d(560px, 204px, 0) rotate(20deg); opacity: 0; }}
  100% {{ transform: translate3d(560px, 204px, 0) rotate(20deg); opacity: 0; }}
}}
'''
open(out, 'w').write(css)
print(len(css))
