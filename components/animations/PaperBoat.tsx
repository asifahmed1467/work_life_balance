"use client";
/** STUB. Mount it to release a note; it calls onDone once the boat has floated away. */
export type PaperBoatProps = { text: string; onDone?: () => void };
export function PaperBoat({ text, onDone }: PaperBoatProps) {
  return <button type="button" onClick={onDone} className="min-h-12 rounded-2xl bg-card p-4">⛵ {text}</button>;
}
