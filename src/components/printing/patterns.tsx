import * as React from "react";

import { FONT_FAMILY, luminance, mix, readableOnDark, readableOnPaper, type Art } from "./art-kit";

/** Visiting cards are drawn at 340 × 200. */
export const CARD_WIDTH = 340;
export const CARD_HEIGHT = 200;

export type CardMaterial = "paper" | "frosted" | "clear";
export type CardSurface = "slate" | "travertine" | "leather";

export const GOLD_ON_DARK = "#cda968";
export const GOLD_ON_LIGHT = "#97702f";

interface CardDesign {
  paper: string;
  back: string;
  /** The table each design is photographed on. */
  surface: CardSurface;
  /** Dark designs take the brand colour as their paper; light ones use it as the accent. */
  brandPaper?: boolean;
}

const DESIGNS: Record<string, CardDesign> = {
  noir: { paper: "#161517", back: "#161517", surface: "travertine" },
  ivory: { paper: "#f4eee2", back: "#2b221b", surface: "slate" },
  heirloom: { paper: "#4b1626", back: "#4b1626", surface: "leather", brandPaper: true },
  emerald: { paper: "#0e3a32", back: "#0e3a32", surface: "travertine", brandPaper: true },
  monolith: { paper: "#f8f6f2", back: "#1c1d20", surface: "leather" },
  contour: { paper: "#15253f", back: "#15253f", surface: "slate", brandPaper: true },
};

export interface CardScheme {
  /** Null on plastic: nothing is printed behind the text. */
  paper: string | null;
  ink: string;
  soft: string;
  metal: string;
  /** Tone-on-tone lines. */
  tone: string;
  dark: boolean;
}

export const cardSurface = (template: string): CardSurface => DESIGNS[template].surface;

/** A brand colour deep enough to serve as luxury paper. */
export function deepen(colour: string): string {
  let deep = colour;
  while (luminance(deep) > 0.045) deep = mix(deep, "#000000", 0.18);
  return deep;
}

export function cardScheme(template: string, face: "front" | "back", brand: string | null, material: CardMaterial): CardScheme {
  const design = DESIGNS[template];
  const base = face === "front" ? design.paper : design.back;
  const paper = brand && (design.brandPaper || (face === "back" && template !== "noir")) ? deepen(brand) : base;
  // On plastic the table shows through, so the ink follows the table instead of the paper.
  const dark = material === "paper" ? luminance(paper) < 0.3 : design.surface !== "travertine";
  const accent = brand && !design.brandPaper ? (dark ? readableOnDark(brand) : readableOnPaper(brand)) : null;
  return {
    paper: material === "paper" ? paper : null,
    dark,
    ink: dark ? "#f3efe7" : "#1f1c19",
    soft: dark ? "#cfc8bb" : "#4d463e",
    metal: accent ?? (dark ? GOLD_ON_DARK : GOLD_ON_LIGHT),
    tone: material === "paper" ? mix(paper, dark ? "#ffffff" : "#5a4526", dark ? 0.13 : 0.11) : dark ? "#ffffff" : "#5a4526",
  };
}

export interface PatternProps {
  art: Art;
  scheme: CardScheme;
  /** Spot UV on this side: the pattern turns glossy. */
  glossy: boolean;
  opacity?: number;
}

/** Draws lines tone on tone, with a glossy coat over them when spot UV is on. */
function Lines({ scheme, art, glossy, opacity = 1, width, children }: PatternProps & { width: number; children: React.ReactNode }) {
  const faint = scheme.paper ? opacity : opacity * 0.4;
  return (
    <>
      <g fill="none" stroke={scheme.tone} strokeWidth={width} opacity={faint}>{children}</g>
      {glossy && (
        <>
          {!scheme.dark && <g fill="none" stroke="#000000" strokeOpacity={0.16} strokeWidth={width * 1.5}>{children}</g>}
          <g fill="none" stroke={art.gloss} strokeWidth={width * 1.4} opacity={scheme.dark ? 0.55 : 0.9}>{children}</g>
        </>
      )}
    </>
  );
}

/** Interlaced eight-point stars. */
export function StarLattice({ x, y, width, height, size = 34, ...props }: PatternProps & { x: number; y: number; width: number; height: number; size?: number }) {
  const cells: React.ReactNode[] = [];
  const r = size * 0.36;
  for (let row = 0; row * size < height + size; row += 1) {
    for (let col = 0; col * size < width + size; col += 1) {
      const cx = x + col * size;
      const cy = y + row * size;
      const d = r * Math.SQRT2;
      cells.push(
        <path
          key={`${row}-${col}`}
          d={`M${cx - r} ${cy - r}h${2 * r}v${2 * r}h${-2 * r}ZM${cx} ${cy - d}l${d} ${d}l${-d} ${d}l${-d} ${-d}ZM${cx + d} ${cy}H${cx + size - d}M${cx} ${cy + d}V${cy + size - d}`}
        />,
      );
    }
  }
  return <Lines {...props} width={0.75}>{cells}</Lines>;
}

/** Art deco rays and arcs from one point. */
export function Rays({ x, y, from, to, count, reach = 420, radii = [36, 44, 78], ...props }: PatternProps & {
  x: number;
  y: number;
  from: number;
  to: number;
  count: number;
  reach?: number;
  /** Inner circle, short-ray start and long-ray start. */
  radii?: [number, number, number];
}) {
  const at = (angle: number, radius: number) => `${(x + Math.cos(angle) * radius).toFixed(1)} ${(y + Math.sin(angle) * radius).toFixed(1)}`;
  return (
    <Lines {...props} width={0.8}>
      {Array.from({ length: count + 1 }, (_, index) => {
        const angle = ((from + ((to - from) * index) / count) * Math.PI) / 180;
        return <path key={index} d={`M${at(angle, index % 2 ? radii[2] : radii[1])}L${at(angle, reach)}`} />;
      })}
      {radii.map((radius) => <circle key={radius} cx={x} cy={y} r={radius} />)}
    </Lines>
  );
}

/** Map contours that swell towards the right. */
export function Contours({ width = CARD_WIDTH, height = CARD_HEIGHT, ...props }: PatternProps & { width?: number; height?: number }) {
  // An odd number of points: one start, then pairs for each curve.
  const steps = Math.ceil((width + 20) / 40) * 2 + 1;
  return (
    <Lines {...props} width={0.75}>
      {Array.from({ length: Math.ceil((height + 90) / 17) }, (_, row) => {
        const base = -46 + row * 17;
        const points = Array.from({ length: steps }, (_, step) => {
          const px = step * 20;
          const lift = Math.sin(px / 52 + row * 0.33) * (5 + Math.min(px, 340) / 24) + Math.cos(px / 88 - row * 0.21) * (4 + Math.min(px, 340) / 34);
          return `${px} ${(base + lift).toFixed(1)}`;
        });
        return <path key={row} d={`M${points[0]}${points.slice(1).map((point, index) => (index % 2 === 0 ? `Q${point}` : ` ${point}`)).join("")}`} />;
      })}
    </Lines>
  );
}

/** Very large pale initial, or the logo itself, used as a watermark. */
export function Ghost({ art, scheme, glossy, x, y, size }: PatternProps & { x: number; y: number; size: number }) {
  if (art.logo?.transparent) {
    return (
      <g opacity={scheme.dark ? 0.12 : 0.07} style={{ filter: "grayscale(1)" }}>
        <image href={art.logo.url} x={x - size * 0.36} y={y - size * 0.72} width={size * 0.72} height={size * 0.72} />
      </g>
    );
  }
  const letter = {
    x,
    y,
    textAnchor: "middle" as const,
    fontSize: size,
    fontWeight: 600,
    fontFamily: FONT_FAMILY.serif,
    children: (art.details.company.trim()[0] ?? "L").toUpperCase(),
  };
  return (
    <>
      <text {...letter} fill={scheme.tone} opacity={scheme.paper ? 0.75 : 0.16} />
      {glossy && (
        <>
          <text {...letter} fill="#000000" fillOpacity={scheme.dark ? 0 : 0.08} />
          <text {...letter} fill={art.gloss} />
        </>
      )}
    </>
  );
}

/** Double keyline with stepped deco corners. */
export function DecoFrame({ stroke, inset = 11, width = CARD_WIDTH, height = CARD_HEIGHT }: { stroke: string; inset?: number; width?: number; height?: number }) {
  const l = inset, t = inset, r = width - inset, b = height - inset, c = 9;
  const stepped = (o: number) =>
    `M${l + c + o} ${t + o}H${r - c - o}V${t + c + o}H${r - o}V${b - c - o}H${r - c - o}V${b - o}H${l + c + o}V${b - c - o}H${l + o}V${t + c + o}H${l + c + o}Z`;
  return (
    <g fill="none" stroke={stroke}>
      <path d={stepped(0)} strokeWidth={1} />
      <path d={stepped(3.6)} strokeWidth={0.45} />
    </g>
  );
}

export const Diamond = ({ x, y, fill }: { x: number; y: number; fill: string }) => <path d={`M${x} ${y - 3}l3 3l-3 3l-3 -3Z`} fill={fill} />;
