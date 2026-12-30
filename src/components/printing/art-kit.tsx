import type { LucideIcon } from "lucide-react";
import { Globe, Mail, MapPin, Phone } from "lucide-react";

import { SocialIcon } from "@/components/ui/social-icons";
import type { PrintLogo } from "@/lib/printing/logo";
import type { PrintDetails } from "@/lib/printing/share";

/** Everything an artwork needs. `foil` and `gloss` are fills that live in the mockup's <defs>. */
export interface Art {
  details: PrintDetails;
  logo: PrintLogo | null;
  /** The customer's own version for dark surfaces, when they have one. */
  darkLogo: PrintLogo | null;
  /** Employee photo on the ID card. */
  photo: string | null;
  brand: string | null;
  /** The colour picked for this one design. It is used exactly as picked, on both sides. */
  paper: string | null;
  has: (option: string) => boolean;
  /** Prefix that keeps ids unique when the same design is drawn twice. */
  uid: string;
  foil: string;
  /** A darker gold that stays readable on light paper. */
  foilDeep: string;
  gloss: string;
  raise: string;
}

export function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(one: string, other: string): number {
  const [low, high] = [luminance(one), luminance(other)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
}

/** The version of the logo made for this surface, or the only one there is. */
const logoFor = (art: Art, dark: boolean) => (dark ? (art.darkLogo ?? art.logo) : (art.logo ?? art.darkLogo));

/** Mixes `hex` with `other`; 0 keeps `hex`, 1 gives `other`. */
export function mix(hex: string, other: string, amount: number): string {
  const channels = [1, 3, 5].map((start) => {
    const from = parseInt(hex.slice(start, start + 2), 16);
    const to = parseInt(other.slice(start, start + 2), 16);
    return Math.round(from + (to - from) * amount).toString(16).padStart(2, "0");
  });
  return `#${channels.join("")}`;
}

/** A brand colour that stays readable as text on paper. */
export const readableOnPaper = (hex: string) => (luminance(hex) > 0.4 ? mix(hex, "#000000", 0.45) : hex);
/** A brand colour that stays readable as text on a dark card. */
export const readableOnDark = (hex: string) => (luminance(hex) < 0.22 ? mix(hex, "#ffffff", 0.5) : hex);

interface FitProps extends Omit<React.SVGProps<SVGTextElement>, "children"> {
  children: string;
  x: number;
  y: number;
  size: number;
  /** Text shrinks to stay inside this width, then is cut with an ellipsis. */
  max: number;
  weight?: number;
  font?: PrintFont;
  /** How far the text may shrink before it is cut; people's names go further. */
  least?: number;
  /** Letter spacing, in em. */
  track?: number;
}

/** Advance widths for characters 32–126, in hundredths of an em: Poppins, Cormorant Garamond and Jost. */
// prettier-ignore
const WIDTHS = {
  normal: [26, 32, 32, 87, 65, 79, 76, 17, 49, 49, 50, 71, 22, 58, 24, 51, 64, 35, 58, 59, 65, 64, 64, 56, 64, 64, 24, 30, 61, 77, 59, 54, 102, 70, 63, 77, 71, 52, 52, 77, 70, 26, 56, 63, 44, 88, 72, 78, 60, 79, 63, 60, 56, 69, 69, 100, 66, 60, 56, 48, 72, 48, 65, 80, 25, 68, 68, 60, 68, 62, 33, 68, 65, 26, 26, 55, 26, 104, 65, 64, 68, 68, 38, 53, 37, 65, 58, 82, 50, 58, 47, 52, 32, 52, 55],
  bold: [21, 39, 41, 90, 66, 87, 80, 22, 48, 48, 53, 63, 29, 58, 28, 45, 65, 38, 57, 60, 68, 65, 64, 54, 65, 62, 28, 35, 55, 70, 54, 54, 108, 74, 66, 76, 73, 54, 55, 76, 73, 30, 58, 70, 48, 92, 75, 79, 62, 79, 65, 62, 59, 70, 73, 105, 72, 67, 60, 51, 80, 51, 71, 78, 29, 68, 68, 60, 68, 62, 36, 68, 67, 30, 29, 62, 30, 106, 67, 64, 68, 68, 43, 56, 41, 67, 63, 87, 59, 63, 50, 50, 29, 50, 64],
  serif: [23, 26, 30, 53, 42, 57, 71, 15, 31, 31, 45, 40, 22, 32, 20, 35, 48, 33, 40, 39, 45, 41, 46, 43, 49, 46, 20, 23, 41, 47, 41, 34, 73, 71, 58, 68, 70, 55, 52, 72, 76, 34, 33, 65, 54, 85, 73, 77, 55, 77, 69, 51, 64, 70, 66, 92, 65, 62, 60, 27, 35, 27, 39, 40, 21, 42, 51, 42, 51, 41, 30, 45, 50, 27, 26, 49, 26, 77, 52, 49, 51, 50, 37, 34, 34, 50, 44, 68, 44, 43, 40, 29, 17, 28, 44],
  fine: [30, 32, 49, 63, 60, 82, 71, 29, 32, 32, 59, 64, 31, 22, 31, 55, 62, 47, 60, 58, 63, 60, 61, 56, 58, 61, 31, 36, 64, 62, 64, 58, 77, 69, 60, 69, 70, 57, 52, 79, 74, 28, 28, 62, 48, 84, 78, 80, 58, 82, 60, 58, 50, 66, 69, 102, 61, 60, 57, 32, 53, 32, 51, 51, 38, 50, 59, 48, 59, 54, 31, 59, 54, 27, 26, 50, 25, 80, 55, 56, 59, 59, 37, 42, 27, 55, 48, 71, 46, 47, 48, 35, 31, 35, 57],
};
/** Letters outside that range (such as Bangla) are estimated. */
const OTHER_WIDTH = 62;

export type PrintFont = "sans" | "serif" | "fine";
export const FONT_FAMILY: Record<PrintFont, string | undefined> = {
  sans: undefined,
  serif: "var(--font-print-serif), Georgia, serif",
  fine: "var(--font-print-fine), var(--font-poppins), sans-serif",
};

function textWidth(text: string, weight: number, font: PrintFont, track: number): number {
  const widths = font === "sans" ? (weight >= 600 ? WIDTHS.bold : WIDTHS.normal) : WIDTHS[font];
  return Array.from(text).reduce((sum, char) => sum + (widths[char.charCodeAt(0) - 32] ?? OTHER_WIDTH) / 100 + track, 0);
}

/** One line of text that never runs off the paper. */
export function Fit({ children, size, max, weight = 400, font = "sans", track = 0, least = 0.52, ...props }: FitProps) {
  const width = (value: string) => textWidth(value, weight, font, track);
  const fontSize = Math.max(Math.min(size, max / Math.max(width(children), 0.1)), size * least);
  let text = children;
  while (text.length > 1 && width(text) * fontSize > max + 0.5) text = text.slice(0, -1);
  return (
    <text
      fontSize={fontSize}
      fontWeight={weight}
      fontFamily={FONT_FAMILY[font]}
      letterSpacing={track ? track * fontSize : undefined}
      {...props}
    >
      {text === children ? text : `${text.slice(0, -1).trimEnd()}…`}
    </text>
  );
}

/** Small spaced capitals, the quiet second voice on every card. */
export function Caps({ children, track = 0.2, ...props }: FitProps) {
  return <Fit font="fine" weight={500} track={track} {...props}>{children.toUpperCase()}</Fit>;
}

interface MarkProps {
  art: Art;
  id: string;
  /** The space the logo may fill. It keeps its shape and fills as much as it can. */
  x: number;
  y: number;
  width: number;
  height: number;
  align?: "start" | "middle";
  /** The surface is dark. */
  dark: boolean;
  /** Colour of the stand-in logo. */
  fill: string;
  /** The stand-in for a round space: initial only, no name. */
  initialOnly?: boolean;
  foiled?: boolean;
  foil?: string;
  /** Spot UV over the logo. */
  glossy?: boolean;
}

/** The uploaded logo or, until there is one, a stand-in made from the company name. */
export function Mark({ art, id, x, y, width, height, align = "start", dark, fill, initialOnly = false, foiled = false, foil = art.foil, glossy = false }: MarkProps) {
  const logo = logoFor(art, dark);
  if (!logo) {
    const standIn = { art, x, y, width, height, align, initialOnly };
    return (
      <>
        <StandIn {...standIn} paint={foiled ? foil : fill} />
        {glossy && <g opacity={0.6}><StandIn {...standIn} paint={art.gloss} /></g>}
      </>
    );
  }

  const drawn = Math.min(width, height * logo.ratio);
  const box = {
    x: align === "middle" ? x + (width - drawn) / 2 : x,
    y: y + (height - drawn / logo.ratio) / 2,
    width: drawn,
    height: drawn / logo.ratio,
  };
  const maskId = `${art.uid}-${id}`;
  const stamp = (paint: string) => <rect {...box} fill={paint} mask={`url(#${maskId})`} />;
  const mask = (
    <mask id={maskId} style={{ maskType: "alpha" }}>
      <image href={logo.url} {...box} />
    </mask>
  );
  if (foiled && logo.transparent) {
    return (
      <>
        {mask}
        {stamp(foil)}
        {glossy && <g opacity={0.45}>{stamp(art.gloss)}</g>}
      </>
    );
  }
  // A logo file with a solid background gets a white plate on dark paper.
  const plated = dark && !logo.transparent;
  const pad = plated ? Math.min(box.width, box.height) * 0.07 : 0;
  return (
    <g>
      {plated && <rect {...box} rx={pad} fill="#ffffff" />}
      <image
        href={dark ? logo.onDark : logo.onLight}
        x={box.x + pad}
        y={box.y + pad}
        width={box.width - pad * 2}
        height={box.height - pad * 2}
      />
      {glossy && mask}
      {glossy && <g opacity={0.45}>{stamp(art.gloss)}</g>}
    </g>
  );
}

/** The largest box of the logo's shape that fits in a circle. */
export function roundSpace(art: Art, dark: boolean, cx: number, cy: number, radius: number) {
  const logo = logoFor(art, dark);
  const ratio = logo?.ratio ?? 1;
  const reach = logo ? radius * 0.87 : radius * 1.02;
  const height = (reach * 2) / Math.hypot(ratio, 1);
  const width = height * ratio;
  return { x: cx - width / 2, y: cy - height / 2, width, height, align: "middle" as const, initialOnly: true };
}

function StandIn({ art, x, y, width, height, align, initialOnly, paint }: { art: Art; x: number; y: number; width: number; height: number; align: "start" | "middle"; initialOnly: boolean; paint: string }) {
  const company = art.details.company.trim() || "Your logo";
  const stacked = align === "middle" && !initialOnly;
  const size = initialOnly ? Math.min(width, height) : stacked ? height * 0.6 : Math.min(height, width * 0.26);
  const radius = size / 2;
  const cx = align === "middle" ? x + width / 2 : x + radius;
  const cy = stacked ? y + radius : y + height / 2;
  const name = { font: "serif" as const, weight: 600, fill: paint };
  return (
    <g>
      <circle cx={cx} cy={cy} r={radius - 0.6} fill="none" stroke={paint} strokeWidth={size * 0.022} />
      <circle cx={cx} cy={cy} r={radius * 0.88} fill="none" stroke={paint} strokeWidth={size * 0.01} />
      <text x={cx} y={cy + size * 0.19} textAnchor="middle" fontSize={size * 0.6} fontWeight={600} fontFamily={FONT_FAMILY.serif} fill={paint}>
        {company[0].toUpperCase()}
      </text>
      {!initialOnly &&
        (stacked ? (
          <Fit {...name} x={cx} y={y + height * 0.91} size={Math.min(height * 0.27, width * 0.2)} max={width} textAnchor="middle">{company}</Fit>
        ) : (
          <Fit {...name} x={x + size * 1.22} y={cy + size * 0.15} size={size * 0.52} max={width - size * 1.22}>{company}</Fit>
        ))}
    </g>
  );
}

const CONTACTS: { field: keyof PrintDetails; icon: LucideIcon | "whatsapp" | "facebook" }[] = [
  { field: "phone", icon: Phone },
  { field: "whatsapp", icon: "whatsapp" },
  { field: "email", icon: Mail },
  { field: "website", icon: Globe },
  { field: "facebook", icon: "facebook" },
  { field: "address", icon: MapPin },
];

function ContactIcon({ icon, x, y, size, fill }: { icon: LucideIcon | "whatsapp" | "facebook"; x: number; y: number; size: number; fill: string }) {
  if (typeof icon === "string") {
    return <SocialIcon platform={icon} x={x} y={y} width={size} height={size} fill={fill} />;
  }
  const Icon = icon;
  return <Icon x={x} y={y} width={size} height={size} stroke={fill} strokeWidth={2.4} aria-hidden />;
}

export interface ContactRow {
  icon: LucideIcon | "whatsapp" | "facebook";
  text: string;
  wide: boolean;
}

/** Only the details the customer filled in. */
export function contactRows(details: PrintDetails): ContactRow[] {
  return CONTACTS.flatMap(({ field, icon }) => {
    const text = details[field].trim();
    return text ? [{ icon, text, wide: field === "address" }] : [];
  });
}

interface ContactsProps {
  rows: ContactRow[];
  x: number;
  /** Baseline of the last row; the list grows upwards so it always ends in the same place. */
  bottom: number;
  width: number;
  columns?: 1 | 2;
  size?: number;
  gap?: number;
  fill: string;
  iconFill: string;
  font?: PrintFont;
}

/** Splits a long address in two near its middle, at a comma where there is one. */
function inTwoLines(text: string): string[] {
  const breaks = [...text.matchAll(/,\s*|\s+/g)].map((match) => ({
    end: match.index + match[0].length,
    cost: Math.abs(match.index - text.length / 2) + (match[0].startsWith(",") ? 0 : text.length * 0.15),
  }));
  if (breaks.length === 0) return [text];
  const { end } = breaks.reduce((best, next) => (next.cost < best.cost ? next : best));
  return [text.slice(0, end).trim(), text.slice(end).trim()].filter(Boolean);
}

export function Contacts({ rows, x, bottom, width, columns = 1, size = 10.2, gap = 16, fill, iconFill, font = "sans" }: ContactsProps) {
  // Columns fill downwards, so the WhatsApp number always sits right under the phone number.
  const narrow = rows.filter((row) => columns === 1 || !row.wide);
  const wide = rows.filter((row) => columns > 1 && row.wide);
  const perColumn = Math.max(Math.ceil(narrow.length / columns), columns > 1 && narrow.some(({ icon }) => icon === "whatsapp") ? 2 : 0);
  const cells = [
    ...narrow.map((row, index) => ({ row, column: Math.floor(index / Math.max(perColumn, 1)), line: index % Math.max(perColumn, 1) })),
    ...wide.map((row, index) => ({ row, column: 0, line: perColumn + index })),
  ];
  const lastLine = Math.max(0, ...cells.map(({ line }) => line));
  const columnWidth = width / columns;
  const indent = size * 1.05 + 5;
  const address = rows.find((row) => row.wide);
  // An address that would have to shrink much gets a second line instead.
  const addressLines = address && textWidth(address.text, 400, font, 0) * size > (width - indent - 4) * 1.3 ? inTwoLines(address.text) : null;
  // Both lines take the size that the longer one needs.
  const addressSize = Math.min(size, ...(addressLines ?? []).map((line) => (width - indent - 4) / textWidth(line, 400, font, 0)));
  const lineHeight = addressSize * 1.15;
  const lift = addressLines ? (addressLines.length - 1) * lineHeight : 0;
  return (
    <g>
      {cells.map(({ row, column: at, line: lineAt }) => {
        const left = x + at * columnWidth;
        const y = bottom - lift - (lastLine - lineAt) * gap;
        const icon = size * 1.05;
        const textX = left + icon + 5;
        return (
          <g key={row.text + at + lineAt}>
            <ContactIcon icon={row.icon} x={left} y={y - icon * 0.86} size={icon} fill={iconFill} />
            {(row === address && addressLines ? addressLines : [row.text]).map((line, index) => (
              <Fit key={index} font={font} x={textX} y={y + index * lineHeight} size={row === address && addressLines ? Math.max(addressSize, size * 0.6) : size} max={(row.wide ? width : columnWidth) - (textX - left) - 4} fill={fill}>
                {line}
              </Fit>
            ))}
          </g>
        );
      })}
    </g>
  );
}
