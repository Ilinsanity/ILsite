// Menu sound effects (Kenney "Interface Sounds", CC0) with a site-wide
// mute switch. Starts muted; the visitor's choice is remembered.
import { useSyncExternalStore } from "react";

const FILES = {
  select: "/sfx/select", // cursor moves to another item
  confirm: "/sfx/confirm", // open a section
  back: "/sfx/back", // return to the menu
} as const;

// Each sound ships as .ogg and .mp3; use .mp3 only where the browser
// can't play Ogg Vorbis (older Safari).
const EXT =
  typeof Audio !== "undefined" && new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? "ogg" : "mp3";

// Per-sound volume, 0-1.
const VOLUME: Record<Sfx, number> = { select: 0.35, confirm: 0.5, back: 0.45 };

export type Sfx = keyof typeof FILES;

const STORAGE_KEY = "sfx-muted";
let muted = localStorage.getItem(STORAGE_KEY) !== "false";
const listeners = new Set<() => void>();
const cache = new Map<Sfx, HTMLAudioElement>();

export function playSfx(name: Sfx) {
  if (muted) return;
  let audio = cache.get(name);
  if (!audio) {
    audio = new Audio(`${FILES[name]}.${EXT}`);
    audio.volume = VOLUME[name];
    cache.set(name, audio);
  }
  // Restart from the top so rapid presses each make a sound.
  audio.currentTime = 0;
  audio.play().catch(() => {
    // Blocked (no user gesture yet) or unsupported format: stay silent.
  });
}

export function setMuted(value: boolean) {
  muted = value;
  localStorage.setItem(STORAGE_KEY, String(value));
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useMuted() {
  return useSyncExternalStore(subscribe, () => muted);
}
