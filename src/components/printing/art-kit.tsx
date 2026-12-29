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
}

/** Poppins advance widths for characters 32–126, in hundredths of an em. */
// prettier-ignore
const WIDTHS = {
  normal: [26, 32, 32, 87, 65, 79, 76, 17, 49, 49, 50, 71, 22, 58, 24, 51, 64, 35, 58, 59, 65, 64, 64, 56, 64, 64, 24, 30, 61, 77, 59, 54, 102, 70, 63, 77, 71, 52, 52, 77, 70, 26, 56, 63, 44, 88, 72, 78, 60, 79, 63, 60, 56, 69, 69, 100, 66, 60, 56, 48, 72, 48, 65, 80, 25, 68, 68, 60, 68, 62, 33, 68, 65, 26, 26, 55, 26, 104, 65, 64, 68, 68, 38, 53, 37, 65, 58, 82, 50, 58, 47, 52, 32, 52, 55],
  bold: [21, 39, 41, 90, 66, 87, 80, 22, 48, 48, 53, 63, 29, 58, 28, 45, 65, 38, 57, 60, 68, 65, 64, 54, 65, 62, 28, 35, 55, 70, 54, 54, 108, 74, 66, 76, 73, 54, 55, 76, 73, 30, 58, 70, 48, 92, 75, 79, 62, 79, 65, 62, 59, 70, 73, 105, 72, 67, 60, 51, 80, 51, 71, 78, 29, 68, 68, 60, 68, 62, 36, 68, 67, 30, 29, 62, 30, 106, 67, 64, 68, 68, 43, 56, 41, 67, 63, 87, 59, 63, 50, 50, 29, 50, 64],
};
/** Letters outside that range (such as Bangla) are estimated. */
const OTHER_WIDTH = 62;

function textWidth(text: string, weight: number): number {
  const widths = weight >= 600 ? WIDTHS.bold : WIDTHS.normal;
  return Array.from(text).reduce((sum, char) => sum + (widths[char.charCodeAt(0) - 32] ?? OTHER_WIDTH), 0) / 100;
}

/** One line of text that never runs off the paper. */
export function Fit({ children, size, max, weight = 400, ...props }: FitProps) {
  const fontSize = Math.max(Math.min(size, max / Math.max(textWidth(children, weight), 0.1)), size * 0.52);
  let text = children;
  while (text.length > 1 && textWidth(text, weight) * fontSize > max + 0.5) text = text.slice(0, -1);
  return (
    <text fontSize={fontSize} fontWeight={weight} {...props}>
      {text === children ? text : `${text.slice(0, -1).trimEnd()}…`}
    </text>
  );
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
  /** Puts a white plate behind uploaded logos that have a solid background. */
  plate?: boolean;
}

/** The uploaded logo, or a badge with the company initial until there is one. */
export function Mark({ art, id, x, y, size, fill, ink, foiled = false, plate = false }: MarkProps) {
  if (!art.logo) {
    const radius = size / 2;
    return (
      <g>
        <circle cx={x + radius} cy={y + radius} r={radius} fill={foiled ? art.foil : fill} />
        <text
          x={x + radius}
          y={y + radius + size * 0.18}
          textAnchor="middle"
          fontSize={size * 0.52}
          fontWeight={700}
          fill={ink}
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
        <rect x={x} y={y} width={size} height={size} fill={art.foil} mask={`url(#${maskId})`} />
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
}

export function Contacts({ rows, x, bottom, width, columns = 1, size = 10.2, gap = 16, fill, iconFill }: ContactsProps) {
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
            <Fit x={textX} y={y} size={size} max={(row.wide ? width : columnWidth) - (textX - left) - 4} fill={fill}>
              {row.text}
            </Fit>
          </g>
        );
      })}
    </g>
  );
}
