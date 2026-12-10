"use client";

/**
 * One audio engine for the whole app. Howls live at module level, so sound keeps
 * playing across client-side navigation. Nothing plays until play/toggle is
 * called from a tap.
 *
 * Howler is loaded on demand (see preloadAudio) so pages without sound controls,
 * such as the landing page, do not ship it.
 */
import type { Howl } from "howler";
import { create } from "zustand";

export const SOUNDS = [
  { id: "rain", emoji: "🌧️", en: "Rain", bn: "বৃষ্টি" },
  { id: "ocean", emoji: "🌊", en: "Ocean", bn: "সমুদ্র" },
  { id: "forest", emoji: "🌲", en: "Forest", bn: "বন" },
  { id: "brown-noise", emoji: "🟤", en: "Brown noise", bn: "ব্রাউন নয়েজ" },
  { id: "piano", emoji: "🎹", en: "Soft piano", bn: "কোমল পিয়ানো" },
  { id: "fan", emoji: "🌀", en: "Fan", bn: "ফ্যান" },
  { id: "monsoon", emoji: "⛈️", en: "Monsoon rain", bn: "বর্ষার বৃষ্টি" },
] as const;

export type SoundId = (typeof SOUNDS)[number]["id"];

export const TIMER_OPTIONS = [15, 30, 45, 60] as const;
const FADE_IN_MS = 3000;
const FADE_OUT_MS = 15_000; // sleep timer
const STOP_MS = 800; // tap to stop

type AudioState = {
  playing: SoundId[];
  volumes: Record<SoundId, number>; // 0 to 1
  timerMinutes: number | null;
  timerChosen: boolean; // a timer, or "No timer", has been set
  endsAt: number | null; // epoch ms; set only while something plays
  ending: boolean; // the timer fade-out has begun
  play: (id: SoundId) => void;
  stop: (id: SoundId) => void;
  toggle: (id: SoundId) => void;
  setVolume: (id: SoundId, volume: number) => void;
  setTimer: (minutes: number | null) => void;
  stopAll: () => void;
};

const howls = new Map<SoundId, Howl>();
let ticker: ReturnType<typeof setInterval> | undefined;
let howler: typeof import("howler") | undefined;
let loading: Promise<boolean> | undefined;
const waiting = new Set<SoundId>(); // tapped before howler arrived

/**
 * Fetches howler ahead of the tap. Call it when sound controls appear: iOS only
 * unlocks audio if the player is created inside the tap itself, so it must
 * already be here by then. Resolves false if the download failed.
 */
export function preloadAudio(): Promise<boolean> {
  loading ??= import("howler").then(
    (module) => {
      howler = module;
      return true;
    },
    () => {
      loading = undefined; // try again on the next tap
      return false;
    },
  );
  return loading;
}

function howlFor({ Howl }: typeof import("howler"), id: SoundId): Howl {
  let howl = howls.get(id);
  if (!howl) {
    howl = new Howl({
      src: [`/audio/${id}.wav`],
      loop: true,
      volume: 0,
      onloaderror: () => {
        useAudio.getState().stop(id); // also ends the countdown if nothing else plays
        howls.delete(id);
      },
    });
    howls.set(id, howl);
  }
  return howl;
}

function fadeIn(howl: Howl, volume: number) {
  howl.fade(howl.volume(), volume, FADE_IN_MS);
}

function fadeAndStop(howl: Howl, ms: number, stillWanted: () => boolean) {
  howl.off("play");
  howl.off("fade");
  if (howl.state() !== "loaded" || !howl.playing()) {
    howl.stop();
    return;
  }
  // Setting the volume cancels any running fade before we listen for the next one.
  howl.volume(howl.volume());
  howl.once("fade", () => {
    if (!stillWanted()) howl.stop();
  });
  howl.fade(howl.volume(), 0, ms);
}

export const useAudio = create<AudioState>((set, get) => {
  const clearTicker = () => {
    clearInterval(ticker);
    ticker = undefined;
  };

  const tick = () => {
    const { endsAt, ending, playing } = get();
    if (!endsAt) return clearTicker();
    const left = endsAt - Date.now();
    if (left <= 0) {
      for (const id of playing) howls.get(id)?.stop();
      clearTicker();
      set({ playing: [], endsAt: null, ending: false });
    } else if (left <= FADE_OUT_MS && !ending) {
      set({ ending: true });
      for (const id of playing) {
        const howl = howls.get(id);
        howl?.fade(howl.volume(), 0, left);
      }
    }
  };

  const startTimer = (minutes: number | null) => {
    clearTicker();
    if (minutes === null || get().playing.length === 0) return set({ endsAt: null, ending: false });
    set({ endsAt: Date.now() + minutes * 60_000, ending: false });
    ticker = setInterval(tick, 1000);
  };

  const start = (lib: typeof import("howler"), id: SoundId) => {
    const howl = howlFor(lib, id);
    howl.off("fade");
    howl.off("play");
    if (howl.state() === "loaded" && howl.playing()) {
      fadeIn(howl, get().volumes[id]);
    } else {
      howl.once("play", () => {
        if (get().playing.includes(id)) fadeIn(howl, get().volumes[id]);
        else howl.stop();
      });
      if (howl.state() === "loaded") howl.volume(0);
      howl.play();
    }
  };

  return {
    playing: [],
    volumes: { rain: 0.6, ocean: 0.6, forest: 0.6, "brown-noise": 0.5, piano: 0.5, fan: 0.5, monsoon: 0.6 },
    timerMinutes: null,
    timerChosen: false,
    endsAt: null,
    ending: false,

    play: (id) => {
      const { playing, endsAt, ending, timerMinutes } = get();
      if (playing.includes(id)) return;
      set({ playing: [...playing, id] });
      if (howler) {
        start(howler, id); // synchronous, still inside the tap
      } else if (!waiting.has(id)) {
        waiting.add(id);
        void preloadAudio().then((ok) => {
          waiting.delete(id);
          if (!get().playing.includes(id)) return;
          if (ok && howler) start(howler, id);
          else get().stop(id);
        });
      }
      // Start the countdown with the first sound, or restart it if it was winding down.
      if (!endsAt || ending) {
        startTimer(timerMinutes);
        if (ending) for (const p of playing) howls.get(p)?.volume(get().volumes[p]);
      }
    },

    stop: (id) => {
      const playing = get().playing.filter((p) => p !== id);
      set({ playing });
      const howl = howls.get(id);
      if (howl) fadeAndStop(howl, STOP_MS, () => get().playing.includes(id));
      if (playing.length === 0) {
        clearTicker();
        set({ endsAt: null, ending: false });
      }
    },

    toggle: (id) => (get().playing.includes(id) ? get().stop(id) : get().play(id)),

    setVolume: (id, volume) => {
      set((s) => ({ volumes: { ...s.volumes, [id]: volume } }));
      const howl = howls.get(id);
      if (howl && howl.state() === "loaded" && get().playing.includes(id) && !get().ending) {
        howl.volume(volume);
      }
    },

    setTimer: (minutes) => {
      const wasEnding = get().ending;
      set({ timerMinutes: minutes, timerChosen: true });
      startTimer(minutes);
      if (wasEnding) for (const id of get().playing) howls.get(id)?.volume(get().volumes[id]);
    },

    stopAll: () => {
      for (const id of get().playing) get().stop(id);
    },
  };
});
