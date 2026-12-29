"use client";

import * as React from "react";

import { activeOptions, getPrintSection, type PrintChoice, type SectionId } from "@/lib/printing/catalog";
import type { PrintDetails } from "@/lib/printing/share";
import { cn } from "@/lib/utils";
import type { PrintLogo } from "@/lib/printing/logo";
import { FONT_FAMILY, type Art } from "./art-kit";
import { CardBack, CardFront } from "./card-art";
import {
  CalendarArt,
  ENVELOPE,
  EnvelopeBack,
  EnvelopeFront,
  FOLDER,
  FolderBack,
  FolderFront,
  folderPaper,
  IdCardArt,
  LETTERHEAD,
  LetterheadArt,
} from "./paper-art";
import { CARD_HEIGHT, CARD_WIDTH, cardScheme, cardSurface, type CardMaterial, type CardSurface } from "./patterns";
import { printFontVariables } from "./print-fonts";

/** Every mockup photo in public/printing is framed at this size. */
const STAGE_WIDTH = 887;
const STAGE_HEIGHT = 666;

export interface PrintMockupProps {
  section: SectionId;
  template: string;
  choice: PrintChoice;
  details: PrintDetails;
  logo: PrintLogo | null;
  darkLogo?: PrintLogo | null;
  photo?: string | null;
  brand: string | null;
  /** The colour picked for this design alone. */
  paper?: string | null;
  label: string;
  /** Visiting cards: the back lies on top. */
  flipped?: boolean;
  onFlip?: () => void;
  className?: string;
}

/** The customer's design printed on a photographed item. */
export function PrintMockup(props: PrintMockupProps) {
  const { section, choice, details, logo, darkLogo = null, photo = null, brand, paper = null, label, className } = props;
  const uid = `p${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const stage = React.useRef<HTMLDivElement>(null);
  const active = new Set(activeOptions(getPrintSection(section), choice).map(({ id }) => id));
  const art: Art = {
    details,
    logo,
    darkLogo,
    photo,
    brand,
    paper,
    has: (option) => active.has(option),
    uid,
    foil: `url(#${uid}-foil)`,
    foilDeep: `url(#${uid}-foil-deep)`,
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
      className={cn(printFontVariables, "relative isolate aspect-[887/666] w-full overflow-hidden bg-surface-tint select-none", className)}
    >
      <svg width="0" height="0" className="absolute" aria-hidden>
        <Finishes uid={uid} />
      </svg>
      {section === "card" ? (
        <CardScene {...props} art={art} />
      ) : section === "letterhead" || section === "folder" || section === "envelope" ? (
        <SheetScene section={section} template={props.template} art={art} />
      ) : (
        <PaperScene {...props} art={art} />
      )}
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
      <linearGradient data-light id={`${uid}-foil-deep`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="170" y2="70" spreadMethod="reflect">
        <stop offset="0" stopColor="#7a5210" />
        <stop offset=".3" stopColor="#b98a34" />
        <stop offset=".5" stopColor="#8f631a" />
        <stop offset=".7" stopColor="#c99c48" />
        <stop offset="1" stopColor="#7a5210" />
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
      <linearGradient id={`${uid}-light`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity=".15" />
        <stop offset=".45" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="1" stopColor="#000000" stopOpacity=".24" />
      </linearGradient>
      <filter id={`${uid}-soft`} x="-30%" y="-30%" width="170%" height="180%">
        <feGaussianBlur stdDeviation="9" />
      </filter>
      <filter id={`${uid}-near`} x="-10%" y="-10%" width="120%" height="125%">
        <feGaussianBlur stdDeviation="2.2" />
      </filter>
      <filter id={`${uid}-raise`} x="-15%" y="-25%" width="130%" height="160%">
        <feGaussianBlur in="SourceAlpha" stdDeviation=".55" result="height" />
        <feSpecularLighting in="height" surfaceScale="1.4" specularConstant=".3" specularExponent="20" lightingColor="#fff1cf" result="shine">
          <feDistantLight azimuth="225" elevation="42" />
        </feSpecularLighting>
        <feComposite in="shine" in2="SourceAlpha" operator="in" result="shine" />
        <feOffset in="height" dx="1.1" dy="1.4" result="low" />
        <feFlood floodColor="#000000" floodOpacity=".6" />
        <feComposite in2="low" operator="in" result="shadow" />
        <feOffset in="height" dx="-.8" dy="-.9" result="high" />
        <feFlood floodColor="#ffffff" floodOpacity=".4" />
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

const TOP_PLACE = "translate(74 268) rotate(-5 170 100) scale(1.72)";
const UNDER_PLACE = "translate(306 50) rotate(8 170 100) scale(1.58)";

type CardSceneProps = PrintMockupProps & { art: Art };

function CardScene(props: CardSceneProps) {
  const { template, choice, flipped = false, onFlip } = props;
  const material = (choice.variant ?? "paper") as CardMaterial;
  const surface = `/printing/surface-${cardSurface(template)}.webp`;
  const top = flipped ? "back" : "front";

  return (
    <svg viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`} className="absolute inset-0 size-full" aria-hidden>
      <image href={surface} width={STAGE_WIDTH} height={STAGE_HEIGHT} preserveAspectRatio="none" />
      {material === "paper" ? (
        <>
          <g onClick={onFlip} className={onFlip ? "cursor-pointer" : undefined}>
            <PaperCard {...props} face={flipped ? "front" : "back"} place={UNDER_PLACE} layer="under" />
          </g>
          {/* A new key restarts the slide-in when the sides swap. */}
          <g key={top} className={onFlip ? "pg-card-swap" : undefined}>
            <PaperCard {...props} face={top} place={TOP_PLACE} layer="top" />
          </g>
        </>
      ) : (
        <PlasticCards {...props} material={material} surface={surface} />
      )}
    </svg>
  );
}

function PaperCard({ template, choice, art, brand, face, place, layer }: CardSceneProps & { face: "front" | "back"; place: string; layer: "top" | "under" }) {
  const outline = cardOutline(art.has);
  const turn = face === "back" ? MIRROR : undefined;
  const shifted = (x: number, y: number) => `translate(${x} ${y})${turn ? ` ${turn}` : ""}`;
  const scheme = cardScheme(template, face, brand, "paper", art.paper);
  const blank = face === "back" && !art.has("both");
  const finished = face === "front" || choice.finishBothSides;
  const clipId = `${art.uid}-${layer}`;
  // The card behind lies on a small stack; the one in front is a single card.
  const edge = (layer === "under" ? 9 : 2) + (art.has("thick") ? 4 : 0);
  const paper = blank ? "#f6f2ea" : (scheme.paper ?? "#ffffff");
  const Art = face === "front" ? CardFront : CardBack;

  return (
    <g transform={place}>
      <g fill="#0b0806" fillRule="evenodd">
        <path d={outline} transform={shifted(12 + edge, 17 + edge)} opacity={0.5} filter={`url(#${art.uid}-soft)`} />
        <path d={outline} transform={shifted(3 + edge * 0.7, 4 + edge)} opacity={0.55} filter={`url(#${art.uid}-near)`} />
      </g>
      {Array.from({ length: edge }, (_, index) => {
        const depth = (edge - index) * 1.05;
        return <path key={index} d={outline} fillRule="evenodd" fill={index % 2 ? "#e9e3d7" : "#a79c8a"} transform={shifted(depth * 0.5, depth)} />;
      })}
      <clipPath id={clipId}>
        <path d={outline} clipRule="evenodd" transform={turn} />
      </clipPath>
      <g clipPath={`url(#${clipId})`} style={{ isolation: "isolate" }}>
        <rect width={CARD_WIDTH} height={CARD_HEIGHT} fill={paper} />
        {!blank && <Art template={template} art={art} scheme={scheme} finished={finished} />}
        {/* Paper grain, then the light of the room. */}
        <image href="/printing/grain.webp" width={CARD_WIDTH} height={CARD_HEIGHT} preserveAspectRatio="none" style={{ mixBlendMode: "overlay" }} opacity={0.55} />
        <rect width={CARD_WIDTH} height={CARD_HEIGHT} fill={`url(#${art.uid}-light)`} />
      </g>
      <path d={outline} transform={turn} fill="none" stroke="#ffffff" strokeOpacity={scheme.dark && !blank ? 0.22 : 0.5} strokeWidth={0.5} />
    </g>
  );
}

/** Two see-through PVC cards. Only text and logo are printed, so the table shows through. */
function PlasticCards({ template, art, brand, flipped = false, onFlip, material, surface }: CardSceneProps & { material: CardMaterial; surface: string }) {
  const scheme = cardScheme(template, "front", brand, material);
  const outline = cardOutline((option) => option === "round" || art.has(option));
  const table = <image href={surface} width={STAGE_WIDTH} height={STAGE_HEIGHT} preserveAspectRatio="none" />;

  const card = (layer: "top" | "under", place: string, reversed: boolean, behind: React.ReactNode) => {
    const turn = reversed ? MIRROR : undefined;
    const clipId = `${art.uid}-${layer}`;
    return (
      <>
        <g transform={place} fill="#0b0806" fillRule="evenodd">
          <path d={outline} transform={`translate(8 12)${turn ? ` ${turn}` : ""}`} opacity={material === "clear" ? 0.24 : 0.34} filter={`url(#${art.uid}-soft)`} />
        </g>
        <clipPath id={clipId}>
          <path d={outline} clipRule="evenodd" transform={turn ? `${place} ${turn}` : place} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          {material === "frosted" && <g filter={`url(#${art.uid}-frost)`}>{table}{behind}</g>}
          <rect width={STAGE_WIDTH} height={STAGE_HEIGHT} fill="#ffffff" opacity={material === "frosted" ? (scheme.dark ? 0.17 : 0.42) : scheme.dark ? 0.05 : 0.14} />
          <g transform={place}>
            <rect width={CARD_WIDTH} height={CARD_HEIGHT} fill={`url(#${art.uid}-sweep)`} opacity={material === "clear" ? 0.75 : 0.5} />
            {/* From behind, the print is seen through the plastic, reversed. */}
            <g transform={turn} opacity={reversed ? 0.62 : 1}>
              <CardFront template={template} art={art} scheme={scheme} finished={!reversed} />
            </g>
          </g>
        </g>
        <g transform={turn ? `${place} ${turn}` : place} fill="none">
          <path d={outline} stroke="#ffffff" strokeOpacity={scheme.dark ? 0.6 : 0.95} strokeWidth={1.1} />
          <path d={outline} stroke="#000000" strokeOpacity={0.22} strokeWidth={0.5} transform="translate(.7 .8)" />
        </g>
      </>
    );
  };

  const under = card("under", UNDER_PLACE, !flipped, null);
  return (
    <>
      <filter id={`${art.uid}-frost`} filterUnits="userSpaceOnUse" x="0" y="0" width={STAGE_WIDTH} height={STAGE_HEIGHT}>
        <feGaussianBlur stdDeviation="7" />
      </filter>
      <g onClick={onFlip} className={onFlip ? "cursor-pointer" : undefined}>{under}</g>
      <g key={String(flipped)} className={onFlip ? "pg-card-swap" : undefined}>
        {card("top", TOP_PLACE, flipped, under)}
      </g>
    </>
  );
}

/* ------------------------------------------------------------------ letterheads, folders, envelopes */

/** Places an item by its centre on the stage. */
const placeAt = (size: { width: number; height: number }, [x, y, turn, scale]: readonly [number, number, number, number]) =>
  `translate(${x} ${y}) rotate(${turn}) scale(${scale}) translate(${-size.width / 2} ${-size.height / 2})`;

const SHEETS = {
  letterhead: { size: LETTERHEAD, top: [366, 344, -5, 1.17], under: [590, 336, 8, 1.1] },
  folder: { size: FOLDER, top: [352, 344, -5, 1.2], under: [592, 326, 8, 1.13] },
  envelope: { size: ENVELOPE, top: [418, 440, -5, 1.12], under: [508, 206, 6, 1.04] },
} as const;

/** White paper reads best on a darker table; dark folders on their card's own table. */
const PAPER_TABLE: Record<string, CardSurface> = { noir: "slate", heirloom: "leather", contour: "travertine" };

function SheetScene({ section, template, art }: { section: keyof typeof SHEETS; template: string; art: Art }) {
  const { size, top, under } = SHEETS[section];
  const table = section === "folder" ? cardSurface(template) : (PAPER_TABLE[template] ?? "slate");
  const shared = { art, size };
  return (
    <svg viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`} className="absolute inset-0 size-full" aria-hidden>
      <image href={`/printing/surface-${table}.webp`} width={STAGE_WIDTH} height={STAGE_HEIGHT} preserveAspectRatio="none" />
      {section === "letterhead" && (
        <>
          <Sheet {...shared} layer="under" place={placeAt(size, under)} edge={art.has("pad") ? 9 : 3}>
            <LetterheadArt template={template} art={{ ...art, uid: `${art.uid}u` }} />
            {art.has("pad") && <PadBinding width={size.width} />}
          </Sheet>
          <Sheet {...shared} layer="top" place={placeAt(size, top)} edge={art.has("heavy") ? 3 : 1}>
            <LetterheadArt template={template} art={art} />
          </Sheet>
        </>
      )}
      {section === "folder" && (
        <>
          <Sheet {...shared} layer="under" place={placeAt(size, under)} edge={4} paper={folderPaper(template, art)}>
            <FolderBack template={template} art={art} />
            <Lamination art={art} size={size} />
          </Sheet>
          <Sheet {...shared} layer="top" place={placeAt(size, top)} edge={4} paper={folderPaper(template, art)} filled>
            <FolderFront template={template} art={art} />
            {/* The fold beside the spine. */}
            <path d={`M13 0V${size.height}`} stroke="#000000" strokeOpacity={0.4} strokeWidth={1.4} />
            <path d={`M14.6 0V${size.height}`} stroke="#ffffff" strokeOpacity={0.16} strokeWidth={0.8} />
            <Lamination art={art} size={size} />
          </Sheet>
        </>
      )}
      {section === "envelope" && (
        <>
          <Sheet {...shared} layer="under" place={placeAt(size, under)} edge={2}>
            <EnvelopeBack template={template} art={art} />
          </Sheet>
          <Sheet {...shared} layer="top" place={placeAt(size, top)} edge={2}>
            <EnvelopeFront template={template} art={art} />
            {art.has("window") && <EnvelopeWindow sweep={`url(#${art.uid}-sweep)`} />}
          </Sheet>
        </>
      )}
    </svg>
  );
}

interface SheetProps {
  art: Art;
  size: { width: number; height: number };
  layer: "top" | "under";
  place: string;
  /** Number of paper edges showing below the top one. */
  edge: number;
  paper?: string;
  /** Papers peek out on the open side, as in a used folder. */
  filled?: boolean;
  children: React.ReactNode;
}

/** One flat paper item with shadow, edges, grain and light. */
function Sheet({ art, size: { width, height }, layer, place, edge, paper = "#fcfaf6", filled = false, children }: SheetProps) {
  const clipId = `${art.uid}-sheet-${layer}`;
  return (
    <g transform={place}>
      <g fill="#0b0806">
        <rect width={width} height={height} transform={`translate(${12 + edge} ${16 + edge})`} opacity={0.46} filter={`url(#${art.uid}-soft)`} />
        <rect width={width} height={height} transform={`translate(${3 + edge * 0.6} ${4 + edge * 0.8})`} opacity={0.5} filter={`url(#${art.uid}-near)`} />
      </g>
      {filled &&
        [[9, 6, 1.1], [6.5, 4, 0.5], [4, 8, 0]].map(([x, y, turn]) => (
          <rect key={x} x={x} y={y} width={width - 2} height={height - 14} fill="#f7f4ee" stroke="#000000" strokeOpacity={0.14} strokeWidth={0.5} transform={`rotate(${turn} ${width / 2} ${height / 2})`} />
        ))}
      {Array.from({ length: edge }, (_, index) => {
        const depth = (edge - index) * 0.95;
        return <rect key={index} width={width} height={height} rx={1} fill={index % 2 ? "#f1ece2" : "#b3a896"} transform={`translate(${depth * 0.5} ${depth})`} />;
      })}
      <clipPath id={clipId}>
        <rect width={width} height={height} rx={1.2} />
      </clipPath>
      <g clipPath={`url(#${clipId})`} style={{ isolation: "isolate" }}>
        <rect width={width} height={height} fill={paper} />
        {children}
        <image href="/printing/grain.webp" width={Math.max(width, 500)} height={height} preserveAspectRatio="xMidYMid slice" style={{ mixBlendMode: "overlay" }} opacity={0.5} />
        <rect width={width} height={height} fill={`url(#${art.uid}-light)`} />
      </g>
      <rect width={width} height={height} rx={1.2} fill="none" stroke="#ffffff" strokeOpacity={0.3} strokeWidth={0.6} />
    </g>
  );
}

const Lamination = ({ art, size }: { art: Art; size: { width: number; height: number } }) =>
  art.has("gloss") ? <rect {...size} fill={`url(#${art.uid}-sweep)`} opacity={0.6} /> : null;

/** Glue strip along the top of a writing pad. */
function PadBinding({ width }: { width: number }) {
  return (
    <>
      <rect width={width} height={9} fill="#201d1b" />
      <rect y={9} width={width} height={2} fill="#000000" opacity={0.16} />
    </>
  );
}

/* ------------------------------------------------------------------ everything else */

const ID_CARD = { photo: "id-card", x: 301, y: 192, width: 286, height: 456, radius: 14, view: "40 60 807 606" };
const WALL = { photo: "wall-calendar", x: 271, y: 98, width: 345, height: 492, radius: 0, view: "84 72 720 541" };

function PaperScene({ section, template, choice, art }: PrintMockupProps & { art: Art }) {
  if (section === "calendar" && choice.variant !== "wall") return <DeskCalendar template={template} art={art} />;
  const wall = section === "calendar";
  const place = wall ? WALL : ID_CARD;
  const clipId = `${art.uid}-paper`;

  return (
    <svg viewBox={place.view} className="absolute inset-0 size-full" style={{ isolation: "isolate" }} aria-hidden>
      <image href={`/printing/${place.photo}.webp`} width={STAGE_WIDTH} height={STAGE_HEIGHT} preserveAspectRatio="none" />
      <clipPath id={clipId}>
        <rect width={place.width} height={place.height} rx={place.radius} />
      </clipPath>
      {section === "id" && art.has("lanyard") && <Lanyard template={template} art={art} />}
      <g transform={`translate(${place.x} ${place.y})`} style={{ mixBlendMode: "multiply" }}>
        <g clipPath={`url(#${clipId})`}>
          {wall ? <CalendarArt template={template} art={art} wall /> : <IdCardArt template={template} art={art} />}
        </g>
      </g>
      <g transform={`translate(${place.x} ${place.y})`}>
        {art.has("gloss") && <rect width={place.width} height={place.height} rx={place.radius} fill={`url(#${art.uid}-sweep)`} />}
        {section === "id" && art.has("holder") && <Holder sweep={`url(#${art.uid}-sweep)`} />}
        {section === "id" && <Clip id={`${art.uid}-clip`} />}
      </g>
    </svg>
  );
}

function Lanyard({ template, art }: { template: string; art: Art }) {
  const maskId = `${art.uid}-lanyard`;
  return (
    <>
      <mask id={maskId} style={{ maskType: "alpha" }}>
        <image href="/printing/lanyard-mask.webp" width={STAGE_WIDTH} height={STAGE_HEIGHT} preserveAspectRatio="none" />
      </mask>
      <rect width={STAGE_WIDTH} height={150} fill={folderPaper(template, art)} mask={`url(#${maskId})`} style={{ mixBlendMode: "multiply" }} />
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
      <g fill="#2b2b2b" fontSize={12} fontFamily={FONT_FAMILY.fine}>
        <text x={18} y={28} fontWeight={500}>The Managing Director</text>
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
