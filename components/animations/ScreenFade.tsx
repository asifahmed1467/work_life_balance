"use client";
/**
 * STUB. Full-screen overlay (above the bottom nav) that dims to black over `duration` seconds.
 * Tapping it or pressing Escape calls onCancel. onComplete fires once the screen is black.
 */
export type ScreenFadeProps = {
  active: boolean;
  duration: number;
  onComplete?: () => void;
  onCancel?: () => void;
};
export function ScreenFade({ active, onCancel }: ScreenFadeProps) {
  if (!active) return null;
  return <button type="button" aria-label="Wake screen" onClick={onCancel} className="fixed inset-0 z-50 bg-black/90" />;
}
