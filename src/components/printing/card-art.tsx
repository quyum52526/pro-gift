import { Caps, Contacts, contactRows, Fit, luminance, Mark, mix, readableOnDark, readableOnPaper, FONT_FAMILY, type Art } from "./art-kit";

/** Visiting card artwork, drawn on a 340 × 200 card. */
export const CARD_WIDTH = 340;
export const CARD_HEIGHT = 200;

export type CardMaterial = "paper" | "frosted" | "clear";
export type CardSurface = "slate" | "travertine" | "leather";

const GOLD_ON_DARK = "#cda968";
const GOLD_ON_LIGHT = "#97702f";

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
function deepen(colour: string): string {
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

/* ------------------------------------------------------------------ patterns */

interface PatternProps {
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
function StarLattice({ x, y, width, height, size = 34, ...props }: PatternProps & { x: number; y: number; width: number; height: number; size?: number }) {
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
function Rays({ x, y, from, to, count, ...props }: PatternProps & { x: number; y: number; from: number; to: number; count: number }) {
  const at = (angle: number, radius: number) => `${(x + Math.cos(angle) * radius).toFixed(1)} ${(y + Math.sin(angle) * radius).toFixed(1)}`;
  return (
    <Lines {...props} width={0.8}>
      {Array.from({ length: count + 1 }, (_, index) => {
        const angle = ((from + ((to - from) * index) / count) * Math.PI) / 180;
        return <path key={index} d={`M${at(angle, index % 2 ? 78 : 44)}L${at(angle, 420)}`} />;
      })}
      {[36, 44, 78].map((radius) => <circle key={radius} cx={x} cy={y} r={radius} />)}
    </Lines>
  );
}

/** Map contours that swell towards the right. */
function Contours(props: PatternProps) {
  return (
    <Lines {...props} width={0.75}>
      {Array.from({ length: 17 }, (_, row) => {
        const base = -46 + row * 17;
        const points = Array.from({ length: 19 }, (_, step) => {
          const px = step * 20;
          const lift = Math.sin(px / 52 + row * 0.33) * (5 + px / 24) + Math.cos(px / 88 - row * 0.21) * (4 + px / 34);
          return `${px} ${(base + lift).toFixed(1)}`;
        });
        return <path key={row} d={`M${points[0]}${points.slice(1).map((point, index) => (index % 2 === 0 ? `Q${point}` : ` ${point}`)).join("")}`} />;
      })}
    </Lines>
  );
}

/** Very large pale initial, or the logo itself, used as a watermark. */
function Ghost({ art, scheme, glossy, x, y, size }: PatternProps & { x: number; y: number; size: number }) {
  if (art.logo?.transparent) {
    return (
      <g opacity={0.12} style={{ filter: "grayscale(1)" }}>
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
function DecoFrame({ stroke, inset = 11 }: { stroke: string; inset?: number }) {
  const l = inset, t = inset, r = CARD_WIDTH - inset, b = CARD_HEIGHT - inset, c = 9;
  const stepped = (o: number) =>
    `M${l + c + o} ${t + o}H${r - c - o}V${t + c + o}H${r - o}V${b - c - o}H${r - c - o}V${b - o}H${l + c + o}V${b - c - o}H${l + o}V${t + c + o}H${l + c + o}Z`;
  return (
    <g fill="none" stroke={stroke}>
      <path d={stepped(0)} strokeWidth={1} />
      <path d={stepped(3.6)} strokeWidth={0.45} />
    </g>
  );
}

const Diamond = ({ x, y, fill }: { x: number; y: number; fill: string }) => <path d={`M${x} ${y - 3}l3 3l-3 3l-3 -3Z`} fill={fill} />;

/* ------------------------------------------------------------------ cards */

export interface CardArtProps {
  template: string;
  art: Art;
  scheme: CardScheme;
  /** Special finishes apply to this side. */
  finished: boolean;
}

export function CardFront({ template, art, scheme, finished }: CardArtProps) {
  const { details } = art;
  const foiled = finished && art.has("foil");
  const glossy = finished && art.has("uv");
  const raised = finished && art.has("emboss") ? { filter: art.raise } : {};
  const foil = scheme.dark ? art.foil : art.foilDeep;
  const metal = foiled ? foil : scheme.metal;
  const badgeInk = scheme.paper ?? (scheme.dark ? "#26211d" : "#f7f3ec");
  const pattern = { art, scheme, glossy };
  // The die cut takes the two right corners and leaves a hole, so text stops earlier.
  const die = art.has("die");
  const right = die ? 284 : 316;
  const rows = contactRows(details);
  const company = details.company.trim() || "Your company";
  const name = details.name.trim() || "Your name";
  const title = details.title.trim();
  const contacts = { rows, font: "fine" as const, size: 8.8, gap: 13.4, fill: scheme.soft, iconFill: scheme.metal };
  const mark = { art, id: "f", fill: scheme.metal, ink: badgeInk, foiled, foil, plate: scheme.dark };

  switch (template) {
    case "noir":
      return (
        <>
          <Rays {...pattern} opacity={0.5} x={170} y={214} from={180} to={360} count={36} />
          {!die && <DecoFrame stroke={metal} />}
          <g {...raised}>
            <Mark {...mark} x={68} y={48} size={54} outline />
            <Caps x={95} y={125} size={9} max={118} textAnchor="middle" fill={metal}>{company}</Caps>
          </g>
          <Fit font="fine" x={95} y={138} size={7} max={116} textAnchor="middle" fill={scheme.soft}>{details.tagline.trim()}</Fit>
          <path d="M168 46V154" stroke={metal} strokeWidth={0.7} />
          <Diamond x={168} y={100} fill={metal} />
          <Fit font="serif" weight={600} x={184} y={62} size={20} max={right - 200 + (die ? 14 : 0)} fill={scheme.ink}>{name}</Fit>
          <Caps x={184} y={75} size={6.6} max={right - 198} fill={metal}>{title}</Caps>
          <Contacts {...contacts} x={184} bottom={154} width={right - 192} />
        </>
      );
    case "ivory":
      return (
        <>
          <g {...raised}><Ghost {...pattern} x={die ? 222 : 252} y={166} size={210} /></g>
          <g {...raised}>
            <Mark {...mark} x={24} y={22} size={26} outline />
            <Caps x={58} y={38} size={8} max={150} track={0.24} fill={metal}>{company}</Caps>
          </g>
          <Fit font="serif" weight={600} x={24} y={92} size={27} max={right - 60} fill={scheme.ink}>{name}</Fit>
          <Caps x={24.5} y={106} size={7} max={200} fill={metal}>{title}</Caps>
          <path d="M24 117H56" stroke={metal} strokeWidth={1.1} />
          <Contacts {...contacts} x={24} bottom={180} width={rows.length > 4 ? 250 : 220} columns={rows.length > 4 ? 2 : 1} gap={rows.length > 4 ? 14 : 13.4} />
        </>
      );
    case "heirloom":
      return (
        <>
          <svg width={112} height={200}>
            <StarLattice {...pattern} scheme={{ ...scheme, tone: scheme.paper ? mix(scheme.paper, scheme.metal, 0.42) : scheme.metal }} x={5} y={15} width={112} height={200} />
          </svg>
          <path d="M112 0V200M115.5 0V200" stroke={metal} strokeWidth={0.8} />
          <g>
            <circle cx={56} cy={100} r={36} fill={scheme.paper ?? (scheme.dark ? "#3a302a" : "#efe8dc")} stroke={metal} strokeWidth={1} />
            <g {...raised}><Mark {...mark} x={34} y={78} size={44} outline /></g>
          </g>
          <g {...raised}><Caps x={134} y={42} size={8.6} max={right - 134} track={0.22} fill={metal}>{company}</Caps></g>
          <Fit font="serif" weight={600} x={133} y={80} size={24} max={right - 133} fill={scheme.ink}>{name}</Fit>
          <Caps x={134} y={93} size={6.8} max={right - 134} fill={metal}>{title}</Caps>
          <Contacts {...contacts} x={134} bottom={174} width={right - 134} gap={rows.length > 5 ? 12.4 : 13.4} />
        </>
      );
    case "emerald":
      return (
        <>
          <Rays {...pattern} scheme={{ ...scheme, tone: scheme.paper ? mix(scheme.paper, scheme.metal, 0.4) : scheme.metal }} x={340} y={0} from={90} to={180} count={16} />
          <path d="M340 0V44A44 44 0 0 1 296 0Z" fill={metal} opacity={die ? 0 : 1} />
          <g {...raised}>
            <Mark {...mark} x={24} y={24} size={34} />
            <Fit font="serif" weight={600} x={68} y={46} size={17} max={die ? 160 : 170} fill={metal}>{company}</Fit>
          </g>
          <Fit font="serif" weight={600} x={24} y={104} size={24} max={200} fill={scheme.ink}>{name}</Fit>
          <Caps x={24.5} y={117} size={6.8} max={200} fill={metal}>{title}</Caps>
          <path d={`M24 128H${right}`} stroke={metal} strokeWidth={0.6} />
          <Contacts {...contacts} x={24} bottom={178} width={right - 24} columns={2} size={8.6} />
        </>
      );
    case "monolith": {
      const panel = art.brand ? deepen(art.brand) : "#1c1d20";
      const onPanel = foiled ? art.foil : GOLD_ON_DARK;
      return (
        <>
          <path d="M0 0H92V200H0Z" fill={panel} opacity={scheme.paper ? 1 : 0.94} />
          {glossy && <path d="M0 0H92V200H0Z" fill={art.gloss} opacity={0.28} />}
          <path d="M92 0V200" stroke={metal} strokeWidth={1.6} />
          <g {...raised}>
            <Mark art={art} id="f" x={27} y={24} size={38} fill={GOLD_ON_DARK} ink={panel} foiled={foiled} plate outline />
            <g transform="rotate(-90 52 180)">
              <Caps x={52} y={180} size={10} max={104} track={0.18} fill={onPanel}>{company}</Caps>
            </g>
          </g>
          <Fit font="fine" weight={400} x={116} y={52} size={21} max={right - 116} fill={scheme.ink}>{name}</Fit>
          <Caps x={116.5} y={67} size={6.8} max={right - 116} fill={metal}>{title}</Caps>
          <path d="M117 82H139" stroke={metal} strokeWidth={1.6} />
          <Contacts {...contacts} x={117} bottom={176} width={right - 117} />
        </>
      );
    }
    default:
      return (
        <>
          <Contours {...pattern} />
          <g {...raised}>
            <Mark {...mark} x={24} y={24} size={36} outline />
            <Caps x={71} y={46} size={10} max={right - 71} track={0.22} fill={metal}>{company}</Caps>
          </g>
          <Fit font="serif" weight={600} x={24} y={160} size={21} max={150} fill={scheme.ink}>{name}</Fit>
          <Caps x={24.5} y={173} size={6.6} max={146} fill={metal}>{title}</Caps>
          <path d="M184 116V176" stroke={metal} strokeWidth={0.7} />
          <Contacts {...contacts} x={196} bottom={173} width={right - 194} size={8.4} gap={12.6} />
        </>
      );
  }
}

export function CardBack({ template, art, scheme, finished }: CardArtProps) {
  const { details } = art;
  const foiled = finished && art.has("foil");
  const glossy = finished && art.has("uv");
  const raised = finished && art.has("emboss") ? { filter: art.raise } : {};
  const foil = scheme.dark ? art.foil : art.foilDeep;
  const metal = foiled ? foil : scheme.metal;
  const pattern = { art, scheme, glossy };
  const company = details.company.trim() || "Your company";
  const warm = { ...scheme, tone: mix(scheme.paper ?? "#000000", scheme.metal, 0.28) };
  const mark = { art, id: "b", fill: scheme.metal, ink: scheme.paper ?? "#1c1d20", foiled, plate: true };
  const framed = !art.has("die");

  if (template === "monolith") {
    return (
      <>
        <Ghost {...pattern} x={262} y={196} size={260} />
        <g {...raised}>
          <Mark {...mark} x={26} y={26} size={42} outline />
          <Fit font="serif" weight={600} x={26} y={150} size={33} max={288} fill={metal}>{company}</Fit>
        </g>
        <Caps x={27} y={168} size={7.4} max={286} fill={scheme.soft}>{details.tagline.trim() || details.website.trim()}</Caps>
      </>
    );
  }

  return (
    <>
      {template === "noir" && <Rays {...pattern} x={170} y={214} from={180} to={360} count={36} />}
      {template === "heirloom" && <StarLattice {...pattern} scheme={warm} x={0} y={15} width={340} height={200} />}
      {template === "emerald" && <Rays {...pattern} scheme={warm} x={170} y={-6} from={0} to={180} count={32} />}
      {template === "contour" && <Contours {...pattern} />}
      {template === "ivory" && <Ghost {...pattern} x={170} y={176} size={230} />}
      {(template === "heirloom" || template === "emerald") && (
        <path d="M84 40H256L272 56V144L256 160H84L68 144V56Z" fill={scheme.paper ?? "none"} stroke={metal} strokeWidth={1} />
      )}
      {framed && (template === "noir" || template === "ivory") && <DecoFrame stroke={metal} />}
      <g {...raised}>
        <Mark {...mark} x={148} y={template === "contour" ? 48 : 50} size={44} outline />
        <Fit font="serif" weight={600} x={170} y={120} size={21} track={0.04} max={template === "heirloom" || template === "emerald" ? 184 : 256} textAnchor="middle" fill={metal}>
          {company}
        </Fit>
      </g>
      <Caps x={170} y={135} size={6.8} max={template === "heirloom" || template === "emerald" ? 176 : 240} textAnchor="middle" fill={scheme.soft}>
        {details.tagline.trim() || details.website.trim()}
      </Caps>
      {(template === "noir" || template === "contour" || template === "ivory") && details.tagline.trim() && (
        <Fit font="fine" x={170} y={164} size={8} track={0.08} max={220} textAnchor="middle" fill={scheme.soft}>{details.website.trim()}</Fit>
      )}
    </>
  );
}
