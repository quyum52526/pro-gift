"use client";

import * as React from "react";

import type { PrintChoice, SectionId } from "@/lib/printing/catalog";
import type { PrintDetails } from "@/lib/printing/share";
import { cn } from "@/lib/utils";
import type { Art, PrintLogo } from "./art-kit";
import { CARD_HEIGHT, CARD_WIDTH, CardBack, cardColours, CardFront } from "./card-art";
import { CalendarArt, EnvelopeArt, FolderArt, IdCardArt, LetterheadArt } from "./paper-art";

/** Every mockup photo in public/printing is framed at this size. */
const STAGE_WIDTH = 887;
const STAGE_HEIGHT = 666;

export interface PrintMockupProps {
  section: SectionId;
  template: string;
  choice: PrintChoice;
  details: PrintDetails;
  logo: PrintLogo | null;
  brand: string | null;
  label: string;
  /** Visiting cards: the back lies on top. */
  flipped?: boolean;
  onFlip?: () => void;
  className?: string;
}

/** The customer's design printed on a photographed item. */
export function PrintMockup(props: PrintMockupProps) {
  const { section, choice, details, logo, brand, label, className } = props;
  const uid = `p${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const stage = React.useRef<HTMLDivElement>(null);
  const art: Art = {
    details,
    logo,
    brand,
    has: (option) => choice.options.includes(option),
    uid,
    foil: `url(#${uid}-foil)`,
    gloss: `url(#${uid}-gloss)`,
    raise: `url(#${uid}-raise)`,
  };

  // Foil and gloss catch the light as the pointer moves. Set directly: no re-render per move.
  const moveLight = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const shift = Math.round(((event.clientX - box.left) / box.width - 0.5) * 220);
    stage.current
      ?.querySelectorAll("[data-light]")
      .forEach((gradient) => gradient.setAttribute("gradientTransform", `translate(${shift} 0)`));
  };

  return (
    <div
      ref={stage}
      role="img"
      aria-label={label}
      onPointerMove={moveLight}
      className={cn("relative isolate aspect-[887/666] w-full overflow-hidden bg-surface-tint select-none", className)}
    >
      <svg width="0" height="0" className="absolute" aria-hidden>
        <Finishes uid={uid} />
      </svg>
      {section === "card" ? <CardScene {...props} art={art} /> : <PaperScene {...props} art={art} />}
    </div>
  );
}

function Finishes({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient data-light id={`${uid}-foil`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="170" y2="70" spreadMethod="reflect">
        <stop offset="0" stopColor="#8a5e12" />
        <stop offset=".28" stopColor="#d4a943" />
        <stop offset=".5" stopColor="#b5852a" />
        <stop offset=".7" stopColor="#edcb72" />
        <stop offset="1" stopColor="#96691a" />
      </linearGradient>
      <linearGradient data-light id={`${uid}-gloss`} gradientUnits="userSpaceOnUse" x1="120" y1="0" x2="330" y2="230" spreadMethod="reflect">
        <stop offset="0" stopColor="#ffffff" stopOpacity=".12" />
        <stop offset=".4" stopColor="#ffffff" stopOpacity=".22" />
        <stop offset=".5" stopColor="#ffffff" stopOpacity=".95" />
        <stop offset=".6" stopColor="#ffffff" stopOpacity=".25" />
        <stop offset="1" stopColor="#ffffff" stopOpacity=".1" />
      </linearGradient>
      <linearGradient id={`${uid}-sweep`} x1="0" y1="0" x2="1" y2="1">
        <stop offset=".12" stopColor="#ffffff" stopOpacity="0" />
        <stop offset=".3" stopColor="#ffffff" stopOpacity=".34" />
        <stop offset=".42" stopColor="#ffffff" stopOpacity=".16" />
        <stop offset=".47" stopColor="#ffffff" stopOpacity=".28" />
        <stop offset=".62" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
      <filter id={`${uid}-soft`} x="-30%" y="-30%" width="170%" height="180%">
        <feGaussianBlur stdDeviation="9" />
      </filter>
      <filter id={`${uid}-near`} x="-10%" y="-10%" width="120%" height="125%">
        <feGaussianBlur stdDeviation="2.2" />
      </filter>
      <filter id={`${uid}-raise`} x="-15%" y="-25%" width="130%" height="160%">
        <feGaussianBlur in="SourceAlpha" stdDeviation=".55" result="height" />
        <feSpecularLighting in="height" surfaceScale="1.6" specularConstant=".5" specularExponent="20" lightingColor="#ffffff" result="shine">
          <feDistantLight azimuth="225" elevation="42" />
        </feSpecularLighting>
        <feComposite in="shine" in2="SourceAlpha" operator="in" result="shine" />
        <feOffset in="height" dx="1.1" dy="1.4" result="low" />
        <feFlood floodColor="#000000" floodOpacity=".55" />
        <feComposite in2="low" operator="in" result="shadow" />
        <feOffset in="height" dx="-.8" dy="-.9" result="high" />
        <feFlood floodColor="#ffffff" floodOpacity=".75" />
        <feComposite in2="high" operator="in" result="light" />
        <feMerge>
          <feMergeNode in="light" />
          <feMergeNode in="shadow" />
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="shine" />
        </feMerge>
      </filter>
    </defs>
  );
}

/* ------------------------------------------------------------------ visiting cards */

function cardOutline(has: Art["has"]): string {
  if (has("die")) {
    return "M6 0H268Q340 0 340 72V128Q340 200 268 200H6Q0 200 0 194V6Q0 0 6 0ZM312 91a9 9 0 1 0 .01 0Z";
  }
  const r = has("round") ? 18 : 2;
  return `M${r} 0H${340 - r}Q340 0 340 ${r}V${200 - r}Q340 200 ${340 - r} 200H${r}Q0 200 0 ${200 - r}V${r}Q0 0 ${r} 0Z`;
}

/** Mirrors the outline, so a die-cut card has its cut on the other side when turned over. */
const MIRROR = `translate(${CARD_WIDTH} 0) scale(-1 1)`;

const DARK_TABLE = new Set(["midnight", "heritage", "minimal"]);

function CardScene({ template, choice, art, flipped = false, onFlip }: PrintMockupProps & { art: Art }) {
  const table = DARK_TABLE.has(template) ? "grey" : "warm";
  const outline = cardOutline(art.has);
  const colours = cardColours(template, art.brand);
  const printedBack = art.has("both");
  const edge = art.has("thick") ? 8 : 3;

  const side = (face: "front" | "back", transform: string, clipId: string) => {
    const mirrored = face === "back";
    const turn = mirrored ? MIRROR : undefined;
    const paper = face === "front" ? colours.paper : printedBack ? colours.back : "#fbfaf7";
    const finished = face === "front" || choice.finishBothSides;
    return (
      <g transform={transform}>
        <g fill="#1a1410" fillRule="evenodd">
          <path d={outline} transform={`translate(${9 + edge} ${13 + edge})${turn ? ` ${turn}` : ""}`} opacity={0.38} filter={`url(#${art.uid}-soft)`} />
          <path d={outline} transform={`translate(${2 + edge * 0.6} ${3 + edge * 0.8})${turn ? ` ${turn}` : ""}`} opacity={0.42} filter={`url(#${art.uid}-near)`} />
        </g>
        {Array.from({ length: edge }, (_, index) => {
          const depth = (edge - index) * 0.62;
          return (
            <path key={index} d={outline} fillRule="evenodd" fill={index % 2 ? "#e4ded2" : "#cfc7b8"} transform={`translate(${depth * 0.55} ${depth})${turn ? ` ${turn}` : ""}`} />
          );
        })}
        <clipPath id={clipId}>
          <path d={outline} clipRule="evenodd" transform={turn} />
        </clipPath>
        <g clipPath={`url(#${clipId})`} style={{ isolation: "isolate" }}>
          <rect width={CARD_WIDTH} height={CARD_HEIGHT} fill={paper} />
          {face === "front" ? (
            <CardFront template={template} art={art} finished={finished} />
          ) : (
            printedBack && <CardBack template={template} art={art} finished={finished} />
          )}
          {art.has("uv") && finished && (face === "front" || printedBack) && (
            <UvPattern gloss={art.gloss} at={face === "back" ? UV_BACK : (UV_FRONT[template] ?? UV_CORNER)} />
          )}
          {/* The table's own light falls across the card too. */}
          <image href={`/printing/shade-${table}.webp`} x={-150} y={-120} width={600} height={451} preserveAspectRatio="none" style={{ mixBlendMode: "multiply" }} opacity={0.75} />
        </g>
        <path d={outline} transform={turn} fill="none" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={0.6} />
      </g>
    );
  };

  const top = flipped ? "back" : "front";
  const under = flipped ? "front" : "back";
  return (
    <svg viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`} className="absolute inset-0 size-full" aria-hidden>
      <image href={`/printing/surface-${table}.webp`} width={STAGE_WIDTH} height={STAGE_HEIGHT} preserveAspectRatio="none" />
      <g onClick={onFlip} className={onFlip ? "cursor-pointer" : undefined}>
        {side(under, "translate(292 62) rotate(7 170 100) scale(1.56)", `${art.uid}-under`)}
      </g>
      {/* A new key restarts the slide-in when the sides swap. */}
      <g key={top} className={onFlip ? "pg-card-swap" : undefined}>
        {side(top, "translate(92 262) rotate(-5 170 100) scale(1.66)", `${art.uid}-top`)}
      </g>
    </svg>
  );
}

/** Ring centre and sizes, placed where each design has no text. */
interface UvPlace {
  x: number;
  y: number;
  radii: readonly number[];
}
const UV_CORNER: UvPlace = { x: 334, y: 6, radii: [26, 44, 62, 80] };
const UV_FRONT: Record<string, UvPlace> = {
  diagonal: { x: 334, y: 196, radii: [26, 44, 62] },
  minimal: { x: 340, y: 112, radii: [14, 28] },
};
const UV_BACK: UvPlace = { x: 6, y: 194, radii: [30, 50, 70, 90] };

function UvPattern({ gloss, at }: { gloss: string; at: UvPlace }) {
  return (
    <g fill="none" strokeWidth={9}>
      {at.radii.map((radius) => (
        <React.Fragment key={radius}>
          <circle cx={at.x} cy={at.y} r={radius} stroke="#000000" strokeOpacity={0.12} />
          <circle cx={at.x} cy={at.y} r={radius} stroke={gloss} />
        </React.Fragment>
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ everything else */

const PAPER: Record<Exclude<SectionId, "card" | "calendar">, { photo: string; x: number; y: number; width: number; height: number; radius: number; view: string }> = {
  letterhead: { photo: "letterhead", x: 271, y: 86, width: 345, height: 493, radius: 0, view: "85 62 720 541" },
  folder: { photo: "folder", x: 258, y: 82, width: 356, height: 499, radius: 2, view: "90 60 720 541" },
  envelope: { photo: "envelope", x: 146, y: 186, width: 595, height: 293, radius: 2, view: "98 74 690 518" },
  id: { photo: "id-card", x: 301, y: 192, width: 286, height: 456, radius: 14, view: "40 60 807 606" },
};
const WALL = { photo: "wall-calendar", x: 271, y: 98, width: 345, height: 492, radius: 0, view: "84 72 720 541" };

function PaperScene({ section, template, choice, art }: PrintMockupProps & { art: Art }) {
  if (section === "calendar" && choice.variant !== "wall") return <DeskCalendar template={template} art={art} />;
  const wall = section === "calendar";
  const place = wall ? WALL : PAPER[section as keyof typeof PAPER];
  const clipId = `${art.uid}-paper`;
  const foldX = section === "folder" ? 26 : 0;

  return (
    <svg viewBox={place.view} className="absolute inset-0 size-full" style={{ isolation: "isolate" }} aria-hidden>
      <image href={`/printing/${place.photo}.webp`} width={STAGE_WIDTH} height={STAGE_HEIGHT} preserveAspectRatio="none" />
      <clipPath id={clipId}>
        <rect width={place.width} height={place.height} rx={place.radius} />
      </clipPath>
      {section === "letterhead" && art.has("pad") && <PadEdge {...place} />}
      {section === "id" && art.has("lanyard") && <Lanyard art={art} />}
      <g transform={`translate(${place.x} ${place.y})`} style={{ mixBlendMode: "multiply" }}>
        <g clipPath={`url(#${clipId})`}>
          <g transform={foldX ? `translate(${foldX} 0)` : undefined}>
            {section === "letterhead" && <LetterheadArt template={template} art={art} />}
            {section === "folder" && <FolderArt template={template} art={art} />}
            {section === "envelope" && <EnvelopeArt template={template} art={art} />}
            {section === "id" && <IdCardArt template={template} art={art} />}
            {wall && <CalendarArt template={template} art={art} wall />}
          </g>
        </g>
      </g>
      <g transform={`translate(${place.x} ${place.y})`}>
        {section === "envelope" && art.has("window") && <EnvelopeWindow sweep={`url(#${art.uid}-sweep)`} />}
        {/* Glossy film. Spot UV has to be painted again here: multiply hides white highlights. */}
        {section === "folder" && art.has("uv") && (
          <g clipPath={`url(#${clipId})`} fill="none" stroke={art.gloss} strokeWidth={13} opacity={0.7}>
            {[50, 85, 120, 155].map((radius) => (
              <circle key={radius} cx={356} cy={template === "full" ? 499 : 60} r={radius} />
            ))}
          </g>
        )}
        {art.has("gloss") && <rect width={place.width} height={place.height} rx={place.radius} fill={`url(#${art.uid}-sweep)`} />}
        {section === "id" && art.has("holder") && <Holder sweep={`url(#${art.uid}-sweep)`} />}
        {section === "id" && <Clip id={`${art.uid}-clip`} />}
      </g>
    </svg>
  );
}

function PadEdge({ x, y, width, height }: { x: number; y: number; width: number; height: number }) {
  return (
    <g>
      {[7, 6, 5, 4, 3, 2, 1].map((step) => (
        <rect key={step} x={x + step * 0.7} y={y + step * 1.3} width={width} height={height} fill={step % 2 ? "#d8d4cc" : "#f3f1ec"} />
      ))}
      <rect x={x} y={y} width={width} height={height} fill="#f2f1ef" />
      <rect x={x} y={y - 5} width={width} height={6} fill="#33393f" />
    </g>
  );
}

function Lanyard({ art }: { art: Art }) {
  const maskId = `${art.uid}-lanyard`;
  return (
    <>
      <mask id={maskId} style={{ maskType: "alpha" }}>
        <image href="/printing/lanyard-mask.webp" width={STAGE_WIDTH} height={STAGE_HEIGHT} preserveAspectRatio="none" />
      </mask>
      <rect width={STAGE_WIDTH} height={150} fill={art.brand ?? "#1f6f8b"} mask={`url(#${maskId})`} style={{ mixBlendMode: "multiply" }} />
    </>
  );
}

/** The photo's metal clip and slot, copied back over the artwork. */
function Clip({ id }: { id: string }) {
  return (
    <svg x={100} y={-56} width={86} height={102} viewBox="401 136 86 102">
      <clipPath id={id}>
        <path d="M422 136H466V212H474Q482 214 482 222T474 236H414Q406 234 406 224T414 212H422Z" />
      </clipPath>
      <image href="/printing/id-card.webp" width={STAGE_WIDTH} height={STAGE_HEIGHT} preserveAspectRatio="none" clipPath={`url(#${id})`} />
    </svg>
  );
}

function Holder({ sweep }: { sweep: string }) {
  return (
    <g>
      <rect x={-11} y={-9} width={308} height={476} rx={20} fill="#ffffff" fillOpacity={0.12} stroke="#ffffff" strokeOpacity={0.75} strokeWidth={2} />
      <rect x={-5} y={-3} width={296} height={464} rx={16} fill="none" stroke="#000000" strokeOpacity={0.16} strokeWidth={1.4} />
      <rect x={-11} y={-9} width={308} height={476} rx={20} fill={sweep} opacity={0.8} />
    </g>
  );
}

function EnvelopeWindow({ sweep }: { sweep: string }) {
  return (
    <g transform="translate(300 128)">
      <rect width={236} height={92} rx={10} fill="#efeeeb" />
      <rect width={236} height={92} rx={10} fill="none" stroke="#000000" strokeOpacity={0.28} strokeWidth={1.4} />
      <g fill="#2b2b2b" fontSize={11}>
        <text x={18} y={28} fontWeight={600}>The Managing Director</text>
        <text x={18} y={46}>Client Company Ltd.</text>
        <text x={18} y={64}>Dhaka, Bangladesh</text>
      </g>
      <rect width={236} height={92} rx={10} fill={sweep} opacity={0.9} />
    </g>
  );
}

/* ------------------------------------------------------------------ desk calendar */

const DESK = { width: 560, height: 408 };
/** Page corners in the photo: top left, top right, bottom right, bottom left. */
const DESK_QUAD = [[171, 143], [726, 141], [698, 571], [136, 527]] as const;

/** CSS matrix3d that lays the flat page onto the four corners. */
function deskMatrix(): string {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = DESK_QUAD;
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det;
  const h = (dx1 * sy - sx * dy1) / det;
  const { width: w, height: t } = DESK;
  const values = [
    (x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w,
    (x3 - x0 + h * x3) / t, (y3 - y0 + h * y3) / t, 0, h / t,
    0, 0, 1, 0,
    x0, y0, 0, 1,
  ];
  return `matrix3d(${values.map((value) => Number(value.toFixed(8))).join(",")})`;
}
const DESK_MATRIX = deskMatrix();

function DeskCalendar({ template, art }: { template: string; art: Art }) {
  const holder = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState<number | null>(null);
  React.useEffect(() => {
    const element = holder.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / STAGE_WIDTH));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={holder} className="absolute inset-0">
      <svg viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`} className="absolute inset-0 size-full" aria-hidden>
        <image href="/printing/desk-calendar.webp" width={STAGE_WIDTH} height={STAGE_HEIGHT} preserveAspectRatio="none" />
      </svg>
      {scale !== null && (
        <div className="absolute top-0 left-0 origin-top-left" style={{ width: STAGE_WIDTH, height: STAGE_HEIGHT, transform: `scale(${scale})`, mixBlendMode: "multiply" }}>
          <svg
            viewBox={`0 0 ${DESK.width} ${DESK.height}`}
            width={DESK.width}
            height={DESK.height}
            className="absolute top-0 left-0 origin-top-left overflow-hidden"
            style={{ transform: DESK_MATRIX }}
            aria-hidden
          >
            <CalendarArt template={template} art={art} wall={false} />
          </svg>
        </div>
      )}
      <svg viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`} className="absolute inset-0 size-full" aria-hidden>
        {art.has("gloss") && <path d="M171 143L726 141L698 571L136 527Z" fill={`url(#${art.uid}-sweep)`} />}
      </svg>
    </div>
  );
}
