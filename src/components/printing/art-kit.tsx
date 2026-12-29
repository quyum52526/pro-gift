import type { LucideIcon } from "lucide-react";
import { Globe, Mail, MapPin, Phone } from "lucide-react";

import { SocialIcon } from "@/components/ui/social-icons";
import type { PrintDetails } from "@/lib/printing/share";

export interface PrintLogo {
  url: string;
  fileName: string;
  /** Has a see-through background, so foil can follow its shape. */
  transparent: boolean;
}

/** Everything an artwork needs. `foil` and `gloss` are fills that live in the mockup's <defs>. */
export interface Art {
  details: PrintDetails;
  logo: PrintLogo | null;
  brand: string | null;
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

/** Black or white, whichever reads better on `hex`. */
export const inkOn = (hex: string) => (luminance(hex) > 0.36 ? "#1d1d1d" : "#ffffff");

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
export function Fit({ children, size, max, weight = 400, font = "sans", track = 0, ...props }: FitProps) {
  const width = (value: string) => textWidth(value, weight, font, track);
  const fontSize = Math.max(Math.min(size, max / Math.max(width(children), 0.1)), size * 0.52);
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
  x: number;
  y: number;
  size: number;
  /** Badge colour, or the foil fill. */
  fill: string;
  /** Initial colour inside the badge. */
  ink: string;
  foiled?: boolean;
  foil?: string;
  /** Puts a white plate behind uploaded logos that have a solid background. */
  plate?: boolean;
  /** A thin double ring instead of a solid badge. */
  outline?: boolean;
}

/** The uploaded logo, or a badge with the company initial until there is one. */
export function Mark({ art, id, x, y, size, fill, ink, foiled = false, foil = art.foil, plate = false, outline = false }: MarkProps) {
  if (!art.logo) {
    const radius = size / 2;
    const paint = foiled ? foil : fill;
    return (
      <g>
        {outline ? (
          <>
            <circle cx={x + radius} cy={y + radius} r={radius - 0.6} fill="none" stroke={paint} strokeWidth={1.1} />
            <circle cx={x + radius} cy={y + radius} r={radius - 3.2} fill="none" stroke={paint} strokeWidth={0.45} />
          </>
        ) : (
          <circle cx={x + radius} cy={y + radius} r={radius} fill={paint} />
        )}
        <text
          x={x + radius}
          y={y + radius + size * 0.19}
          textAnchor="middle"
          fontSize={size * 0.6}
          fontWeight={600}
          fontFamily={FONT_FAMILY.serif}
          fill={outline ? paint : ink}
        >
          {(art.details.company.trim()[0] ?? "L").toUpperCase()}
        </text>
      </g>
    );
  }
  const image = { href: art.logo.url, x, y, width: size, height: size };
  if (foiled && art.logo.transparent) {
    const maskId = `${art.uid}-${id}`;
    return (
      <>
        <mask id={maskId} style={{ maskType: "alpha" }}>
          <image {...image} />
        </mask>
        <rect x={x} y={y} width={size} height={size} fill={foil} mask={`url(#${maskId})`} />
      </>
    );
  }
  return (
    <g>
      {plate && !art.logo.transparent && (
        <rect x={x - 4} y={y - 4} width={size + 8} height={size + 8} rx={6} fill="#ffffff" />
      )}
      <image {...image} />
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
  icons: (LucideIcon | "whatsapp" | "facebook")[];
  text: string;
  wide: boolean;
}

/** Only the details the customer filled in. One number for calls and WhatsApp becomes one row with two icons. */
export function contactRows(details: PrintDetails): ContactRow[] {
  const phone = details.phone.trim();
  const shared = phone !== "" && phone === details.whatsapp.trim();
  return CONTACTS.flatMap(({ field, icon }) => {
    const text = details[field].trim();
    if (!text || (field === "whatsapp" && shared)) return [];
    return [{ icons: field === "phone" && shared ? [Phone, "whatsapp" as const] : [icon], text, wide: field === "address" }];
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

export function Contacts({ rows, x, bottom, width, columns = 1, size = 10.2, gap = 16, fill, iconFill, font = "sans" }: ContactsProps) {
  const cells: { row: ContactRow; column: number; line: number }[] = [];
  let line = 0;
  let column = 0;
  for (const row of rows) {
    if (row.wide && column > 0) {
      line += 1;
      column = 0;
    }
    cells.push({ row, column, line });
    column = row.wide ? columns : column + 1;
    if (column >= columns) {
      line += 1;
      column = 0;
    }
  }
  const lastLine = cells.at(-1)?.line ?? 0;
  const columnWidth = width / columns;
  return (
    <g>
      {cells.map(({ row, column: at, line: lineAt }) => {
        const left = x + at * columnWidth;
        const y = bottom - (lastLine - lineAt) * gap;
        const icon = size * 1.05;
        const textX = left + row.icons.length * (icon + 3) + 2;
        return (
          <g key={row.text + at + lineAt}>
            {row.icons.map((name, index) => (
              <ContactIcon key={index} icon={name} x={left + index * (icon + 3)} y={y - icon * 0.86} size={icon} fill={iconFill} />
            ))}
            <Fit font={font} x={textX} y={y} size={size} max={(row.wide ? width : columnWidth) - (textX - left) - 4} fill={fill}>
              {row.text}
            </Fit>
          </g>
        );
      })}
    </g>
  );
}
