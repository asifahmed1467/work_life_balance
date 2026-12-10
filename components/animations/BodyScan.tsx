"use client";

import { useId } from "react";
import { usePageHidden, useReducedMotion } from "./hooks";
import styles from "./BodyScan.module.css";

/** Regions, head to toe: head, neck and shoulders, arms and hands, chest and belly, hips and legs, feet. */
export type BodyScanProps = { region: number; running?: boolean };

/** [cx, cy, rx, ry] for the left and right glow (they meet in the middle for central regions). viewBox 0 0 120 300. */
type Spot = readonly [number, number, number, number];
const REGIONS: readonly (readonly [Spot, Spot])[] = [
  [
    [60, 32, 26, 28],
    [60, 32, 26, 28],
  ], // head
  [
    [42, 66, 24, 16],
    [78, 66, 24, 16],
  ], // neck and shoulders
  [
    [16, 124, 16, 64],
    [104, 124, 16, 64],
  ], // arms and hands
  [
    [60, 116, 34, 50],
    [60, 116, 34, 50],
  ], // chest and belly
  [
    [47, 214, 17, 66],
    [73, 214, 17, 66],
  ], // hips and legs
  [
    [43, 277, 16, 11],
    [77, 277, 16, 11],
  ], // feet
];

const HALO = 1.5;

function place([cx, cy, rx, ry]: Spot, grow = 1) {
  return { transform: `translate(${cx}px, ${cy}px) scale(${rx * grow}, ${ry * grow})` };
}

/** A simple standing figure. Rendered twice: once to see, once as the clip for the inner glow. */
function Body() {
  return (
    <>
      <ellipse cx="60" cy="32" rx="17" ry="20" />
      <rect x="53" y="48" width="14" height="16" rx="5" />
      <path d="M30 66 Q60 57 90 66 Q96 68 95 80 L88 150 Q86 168 85 178 L35 178 Q34 168 32 150 L25 80 Q24 68 30 66 Z" />
      <rect x="-7" y="0" width="14" height="104" rx="7" transform="translate(29 70) rotate(10)" />
      <rect x="-7" y="0" width="14" height="104" rx="7" transform="translate(91 70) rotate(-10)" />
      <circle cx="11" cy="173" r="7.5" />
      <circle cx="109" cy="173" r="7.5" />
      <rect x="-9" y="0" width="18" height="106" rx="9" transform="translate(49 166) rotate(2)" />
      <rect x="-9" y="0" width="18" height="106" rx="9" transform="translate(71 166) rotate(-2)" />
      <ellipse cx="42" cy="278" rx="11" ry="6" />
      <ellipse cx="78" cy="278" rx="11" ry="6" />
    </>
  );
}

export function BodyScan({ region, running = true }: BodyScanProps) {
  const reduced = useReducedMotion();
  const hidden = usePageHidden();
  const id = useId().replace(/[^\w-]/g, "");
  const current = Number.isFinite(region) ? Math.min(REGIONS.length - 1, Math.max(0, Math.round(region))) : 0;
  const glow = `bodyscan-glow-${id}`;
  const clip = `bodyscan-clip-${id}`;

  // Moving: two spots glide to the new region. Reduced motion: every region has its own still spot and they cross-fade.
  const spots = (grow: number) =>
    reduced
      ? REGIONS.map((pair, i) =>
          pair.map((spot, side) => (
            <g key={`${i}-${side}`} className={styles.fade} style={{ opacity: i === current ? 1 : 0 }}>
              <g style={place(spot, grow)}>
                <circle r="1" fill={`url(#${glow})`} />
              </g>
            </g>
          )),
        )
      : REGIONS[current].map((spot, side) => (
          <g key={side} className={styles.spot} style={place(spot, grow)}>
            <circle r="1" fill={`url(#${glow})`} />
          </g>
        ));

  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 120 300"
      data-paused={!running || hidden}
      className={`mx-auto block w-auto shrink-0 overflow-visible ${styles.figure}`}
    >
      <defs>
        <radialGradient id={glow}>
          <stop offset="0%" stopColor="#f5d7a1" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#f5d7a1" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#f5d7a1" stopOpacity="0" />
        </radialGradient>
        <clipPath id={clip}>
          <Body />
        </clipPath>
      </defs>

      {/* Outline under an opaque fill, so only the outer edge of the joined shapes shows. */}
      <g fill="#a8a3d9" stroke="#a8a3d9" strokeWidth="2.5" opacity="0.45">
        <Body />
      </g>
      <g fill="#1c2656">
        <Body />
      </g>

      <g className={styles.breath}>
        <g opacity="0.3">{spots(HALO)}</g>
        <g clipPath={`url(#${clip})`}>{spots(1)}</g>
      </g>
    </svg>
  );
}
