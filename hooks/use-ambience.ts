"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

import { parseAmbience, type Ambience, type WallId } from "@/lib/gallery-ambience";

const STORAGE_KEY = "picture-rail:ambience";
const CHANGE_EVENT = "picture-rail:ambience-change";

// Respaldo en memoria cuando localStorage no está disponible (p. ej. modo privado estricto).
let memory: string | null = null;

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function getSnapshot(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? memory;
  } catch {
    return memory;
  }
}

function getServerSnapshot(): string | null {
  return null;
}

function write(next: Ambience) {
  memory = JSON.stringify(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, memory);
  } catch (error: unknown) {
    console.error("Could not persist gallery ambience", error);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useAmbience() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ambience = useMemo(() => parseAmbience(raw), [raw]);

  const setWall = useCallback((wall: WallId) => write({ ...parseAmbience(getSnapshot()), wall }), []);
  const setNight = useCallback((night: boolean) => write({ ...parseAmbience(getSnapshot()), night }), []);

  return { ambience, setWall, setNight };
}
