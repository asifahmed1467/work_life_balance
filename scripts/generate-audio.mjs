// Synthesises the placeholder sleep sounds, so there is nothing to license.
// Usage: node scripts/generate-audio.mjs [name ...]   (no names: write every file)
// Every file loops seamlessly: noise beds are crossfaded tail-into-head, and
// events (drops, birds, notes) wrap around the end of the buffer.
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const RATE = 22050;
const OUT = fileURLToPath(new URL("../public/audio/", import.meta.url));
const TAU = Math.PI * 2;

let seed = 1;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const noise = () => random() * 2 - 1;

const lowpass = (cutoff) => {
  const a = 1 - Math.exp((-TAU * cutoff) / RATE);
  let y = 0;
  return (x) => (y += a * (x - y));
};

/** Builds `seconds` of a continuous signal and crossfades the overflow into the start. */
function bed(seconds, make, fadeSeconds = 1.5) {
  const n = Math.round(seconds * RATE);
  const fade = Math.round(fadeSeconds * RATE);
  const raw = new Float64Array(n + fade);
  const next = make();
  for (let i = 0; i < RATE; i++) next(); // let filters settle
  for (let i = 0; i < raw.length; i++) raw[i] = next();
  const out = raw.slice(0, n);
  for (let i = 0; i < fade; i++) {
    const x = (i / fade) * (Math.PI / 2);
    out[i] = raw[i] * Math.sin(x) + raw[n + i] * Math.cos(x); // equal power
  }
  return out;
}

/** Adds a short sound at `start` seconds, wrapping past the end. */
function addEvent(buffer, start, seconds, sample) {
  const offset = Math.round(start * RATE);
  for (let i = 0; i < seconds * RATE; i++) buffer[(offset + i) % buffer.length] += sample(i / RATE);
}

const brownNoise = () => {
  let v = 0;
  const hp = lowpass(20);
  return () => {
    v = (v + 0.02 * noise()) / 1.02;
    return v - hp(v);
  };
};

const sounds = {
  rain() {
    const out = bed(10, () => {
      const lp = lowpass(3500);
      const hp = lowpass(500);
      return () => {
        const x = lp(noise());
        return x - hp(x);
      };
    });
    for (let d = 0; d < 700; d++) {
      const f = 900 + random() * 3000;
      const amp = 0.02 + random() ** 3 * 0.18;
      addEvent(out, random() * 10, 0.02, (t) => amp * Math.exp(-t * 260) * Math.sin(TAU * f * t));
    }
    return out;
  },

  ocean() {
    const seconds = 14;
    const out = bed(seconds, () => {
      const brown = brownNoise();
      const lp = lowpass(1800);
      return () => brown() * 2.5 + lp(noise()) * 0.35;
    });
    // Two waves per loop; the swell repeats exactly, so the seam is silent.
    return out.map((x, i) => x * (0.15 + 0.85 * Math.sin((Math.PI * 2 * i) / out.length) ** 2));
  },

  forest() {
    const seconds = 14;
    const out = bed(seconds, () => {
      const lp = lowpass(700);
      const lp2 = lowpass(700);
      return () => lp2(lp(noise())) * 0.5;
    });
    for (let call = 0; call < 9; call++) {
      const start = random() * seconds;
      const f = 2200 + random() * 1800;
      const amp = 0.025 + random() * 0.045;
      const chirps = 2 + Math.floor(random() * 4);
      for (let c = 0; c < chirps; c++) {
        addEvent(out, start + c * 0.16, 0.1, (t) =>
          amp * Math.sin((Math.PI * t) / 0.1) ** 2 * Math.sin(TAU * (f * t + 3000 * t * t)));
      }
    }
    return out;
  },

  "brown-noise": () => bed(10, brownNoise),

  piano() {
    const seconds = 16;
    const out = new Float64Array(seconds * RATE);
    const note = (midi, start, amp) => {
      const f = 440 * 2 ** ((midi - 69) / 12);
      addEvent(out, start, 5, (t) => {
        const envelope = Math.min(1, t / 0.015) * Math.exp(-t * 1.1) * Math.min(1, (5 - t) / 0.5);
        return amp * envelope *
          (Math.sin(TAU * f * t) + 0.35 * Math.exp(-t * 2) * Math.sin(TAU * 2 * f * t) +
            0.12 * Math.exp(-t * 3) * Math.sin(TAU * 3 * f * t));
      });
    };
    // Cmaj7, Am7, Fmaj7, G6: slow and soft.
    const chords = [[48, 64, 67, 71], [45, 60, 64, 67], [41, 57, 60, 64], [43, 59, 62, 64]];
    chords.forEach((chord, c) => {
      chord.forEach((midi, i) => note(midi, c * 4 + i * 0.5, i === 0 ? 0.22 : 0.16));
      note(chord[2] + 12, c * 4 + 2.75, 0.08);
    });
    return out;
  },

  fan() {
    const out = bed(10, () => {
      const lp = lowpass(900);
      const lp2 = lowpass(1600);
      const brown = brownNoise();
      return () => lp2(lp(noise())) * 0.8 + brown() * 1.2;
    });
    // Whole numbers of cycles repeat exactly in a 10 s loop, so the seam stays silent.
    return out.map((x, i) => {
      const t = i / RATE;
      const blades = 1 + 0.09 * Math.sin(TAU * 7 * t) + 0.04 * Math.sin(TAU * 0.3 * t);
      return x * blades + 0.025 * Math.sin(TAU * 100 * t) + 0.012 * Math.sin(TAU * 200 * t);
    });
  },

  monsoon() {
    const seconds = 14;
    const out = bed(seconds, () => {
      const lp = lowpass(5000);
      const hp = lowpass(250);
      const brown = brownNoise();
      return () => {
        const x = lp(noise());
        return x - hp(x) + brown() * 0.5;
      };
    });
    // Gusts: the downpour swells twice per loop.
    for (let i = 0; i < out.length; i++) out[i] *= 0.85 + 0.15 * Math.sin((TAU * 2 * i) / out.length);
    for (let d = 0; d < 1800; d++) { // heavy drops
      const f = 500 + random() * 2500;
      const amp = 0.02 + random() ** 3 * 0.2;
      addEvent(out, random() * seconds, 0.025, (t) => amp * Math.exp(-t * 220) * Math.sin(TAU * f * t));
    }
    // One soft, far-off roll of thunder.
    const brown = brownNoise();
    const muffle = lowpass(160);
    addEvent(out, 5, 6, (t) => muffle(brown()) * 2.2 * Math.sin((Math.PI * t) / 6) ** 2);
    return out;
  },
};

function writeWav(name, samples) {
  // Remove DC offset and level every file to the same peak.
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  let peak = 0;
  for (const x of samples) peak = Math.max(peak, Math.abs(x - mean));
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((x, i) => data.writeInt16LE(Math.round(((x - mean) / peak) * 0.7 * 32767), i * 2));

  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(data.length, 40);
  writeFileSync(`${OUT}${name}.wav`, Buffer.concat([header, data]));
  console.log(`${name}.wav ${((data.length + 44) / 1024).toFixed(0)} KB`);
}

mkdirSync(OUT, { recursive: true });
const wanted = process.argv.slice(2);
for (const [name, make] of Object.entries(sounds)) {
  const samples = make(); // always made, so the random sequence matches a full run
  if (wanted.length === 0 || wanted.includes(name)) writeWav(name, samples);
}
