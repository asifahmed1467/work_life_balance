/** A soft three-note chime made with Web Audio, so there is no file to load. */

let context: AudioContext | undefined;

/** Call from a tap, so the browser lets the chime play later. */
export function unlockChime(): void {
  try {
    context ??= new AudioContext();
    if (context.state !== "running") context.resume().catch(() => {});
  } catch {
    // No Web Audio: the timer works without sound.
  }
}

export async function playChime(): Promise<void> {
  try {
    unlockChime();
    const audio = context;
    if (!audio) return;
    const asked = Date.now();
    if (audio.state !== "running") await audio.resume();
    // Allowed only much later (by some other tap): too late to be useful.
    if (audio.state !== "running" || Date.now() - asked > 2000) return;
    const now = audio.currentTime + 0.05;
    [523.25, 659.25, 783.99].forEach((frequency, i) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const start = now + i * 0.45;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.3); // fade in
      gain.gain.exponentialRampToValueAtTime(0.001, start + 2.2); // fade out
      gain.gain.linearRampToValueAtTime(0, start + 2.4);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + 2.4);
    });
  } catch {
    // Silent is fine.
  }
}
