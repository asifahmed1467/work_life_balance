"use client";

import type { Engine, ISourceOptions } from "@tsparticles/engine";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import { memo, useEffect, useId, useState } from "react";

let engineReady: Promise<void> | null = null;

function loadEngine() {
  engineReady ??= initParticlesEngine(async (engine: Engine) => {
    await loadSlim(engine);
  });
  return engineReady;
}

function isLowPower() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return window.innerWidth < 640 || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
}

function starOptions(low: boolean): ISourceOptions {
  return {
    fullScreen: { enable: false },
    background: { color: "transparent" },
    fpsLimit: low ? 30 : 60,
    detectRetina: !low,
    pauseOnBlur: true,
    pauseOnOutsideViewport: true,
    particles: {
      number: { value: low ? 40 : 90, density: { enable: false } },
      color: { value: ["#ffffff", "#f5d7a1", "#a8a3d9"] },
      shape: { type: "circle" },
      size: { value: { min: 0.6, max: 1.8 } },
      // Opacity drifting up and down over several seconds is the twinkle.
      opacity: {
        value: { min: 0.15, max: 0.85 },
        animation: { enable: true, speed: 0.2, sync: false, startValue: "random" },
      },
      move: { enable: true, speed: 0.04, direction: "none", random: true, outModes: { default: "out" } },
    },
  };
}

// The Particles component reloads whenever its props object changes, so it must be memoised.
const Stars = memo(Particles);

export default function StarField() {
  const id = `stars-${useId().replace(/:/g, "")}`;
  const [options] = useState(() => starOptions(isLowPower()));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadEngine()
      .then(() => {
        if (mounted) setReady(true);
      })
      .catch(() => {
        // The static stars underneath remain, so a failure needs no message.
        engineReady = null;
      });
    return () => {
      mounted = false;
    };
  }, []);

  return ready ? <Stars id={id} options={options} className="absolute inset-0 [&>canvas]:size-full" /> : null;
}
