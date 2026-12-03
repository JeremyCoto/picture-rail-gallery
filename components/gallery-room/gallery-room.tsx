"use client";

import { useEffect, type ReactNode } from "react";

import { useAmbience } from "@/hooks/use-ambience";
import type { WallId } from "@/lib/gallery-ambience";
import { runRootTransition } from "@/lib/view-transition";

import { AmbienceDock } from "./ambience-dock";
import { VistaScene } from "./vista-scene";

const WALL_FADE = { keyframes: [{ opacity: 0 }, { opacity: 1 }], duration: 280, easing: "cubic-bezier(.16,1,.3,1)" };
// Respuesta inmediata: la mayor parte del cambio ocurre en el primer fotograma tras el clic.
const LIGHTS_FADE = { keyframes: [{ opacity: 0 }, { opacity: 1 }], duration: 360, easing: "cubic-bezier(.16,1,.3,1)" };

interface GalleryRoomProps {
  children: ReactNode;
}

/**
 * Sala alrededor del Picture Rail Gallery: acabado de pared y modo "after hours".
 * No modifica el componente: solo vuelve transparentes sus fondos para que se vea la pared
 * y, de noche, aplica los tokens .dark a esta sala.
 */
export function GalleryRoom({ children }: GalleryRoomProps) {
  const { ambience, setWall, setNight } = useAmbience();
  const { wall, night } = ambience;

  // La vista de detalle del cuadro vive en un portal fuera de esta sala: se le comunica la pared
  // y la noche por atributos en <html> (ver styles/gallery-detail.css).
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.galleryWall = wall;
    if (night) root.dataset.galleryNight = "";
    else delete root.dataset.galleryNight;
    return () => {
      delete root.dataset.galleryWall;
      delete root.dataset.galleryNight;
    };
  }, [wall, night]);

  const changeWall = (next: WallId) => {
    if (next !== wall) runRootTransition(() => setWall(next), WALL_FADE);
  };
  const changeNight = (next: boolean) => runRootTransition(() => setNight(next), LIGHTS_FADE);

  return (
    <div
      data-gallery-room
      data-wall={wall}
      data-night={night || undefined}
      className={`relative isolate w-full bg-background text-foreground [&_[data-picture-demo]]:bg-transparent [&_[data-slot=picture-rail-gallery]]:bg-transparent ${wall === "gallery" ? "" : "room-legible"} ${night ? "dark" : ""}`}
    >
      <div aria-hidden="true" className={`wall-${wall} pointer-events-none absolute inset-0 -z-10`}>
        {wall === "vista" && <VistaScene />}
      </div>
      {night && <div aria-hidden="true" className="room-night-shade pointer-events-none absolute inset-0 -z-10" />}
      <AmbienceDock wall={wall} night={night} onWallChange={changeWall} onNightChange={changeNight} />
      {children}
    </div>
  );
}
