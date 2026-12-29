import { CALENDAR_YEAR } from "@/lib/printing/catalog";
import { Caps, Contacts, contactRows, Fit, FONT_FAMILY, Mark, mix, type Art } from "./art-kit";
import { cardScheme, type CardScheme, Contours, DecoFrame, Diamond, Ghost, GOLD_ON_LIGHT, Rays, StarLattice } from "./patterns";

/**
 * Artwork for every item except visiting cards. Each design name carries the same colours and
 * pattern as the visiting card of that name, so an office set matches.
 */
interface PaperArtProps {
  template: string;
  art: Art;
}

const ONE_COLOUR = "#2b2b2b";
const NOTE = "#5a544c";

const companyOf = (art: Art) => art.details.company.trim() || "Your company";
const contactLine = (art: Art, fields: ("phone" | "email" | "website" | "address")[]) =>
  fields.map((field) => art.details[field].trim()).filter(Boolean).join("   ·   ");

/** The design's own scheme, or a single dark ink when full colour is off. */
function schemeFor(template: string, art: Art, colour = true): CardScheme & { paper: string } {
  const scheme = cardScheme(template, "back", art.brand, "paper");
  const paper = colour ? (scheme.paper ?? ONE_COLOUR) : ONE_COLOUR;
  if (colour) return { ...scheme, paper };
  return { paper, dark: true, ink: "#ffffff", soft: "#e4e4e4", metal: "#d9d9d9", tone: "#5a5a5a" };
}

/** Pattern lines warmed with the design's gold. */
const warmed = (scheme: CardScheme & { paper: string }, amount = 0.4) => ({ ...scheme, tone: mix(scheme.paper, scheme.metal, amount) });

/* ------------------------------------------------------------------ letterhead */

export const LETTERHEAD = { width: 345, height: 493 };

export function LetterheadArt({ template, art }: PaperArtProps) {
  const { width, height } = LETTERHEAD;
  const colour = art.has("colour");
  const scheme = schemeFor(template, art, colour);
  const gold = colour ? GOLD_ON_LIGHT : ONE_COLOUR;
  const grey = colour ? undefined : { filter: "grayscale(1)" };
  const company = companyOf(art);
  const tagline = art.details.tagline.trim();
  const heirloom = template === "heirloom";
  const left = heirloom ? 70 : 34;
  const right = width - 34;
  const middle = heirloom ? (left + right) / 2 : width / 2;
  const lines = [170, 180, 190, 200, 218, 228, 238, 248, 258, 276, 286, 296];
  return (
    <>
      {art.has("watermark") && (
        <g opacity={0.08} style={grey}>
          <Mark art={art} id="w" x={middle - 78} y={178} size={156} fill={scheme.paper} ink="#ffffff" outline />
        </g>
      )}
      <g style={grey}>
        {template === "noir" && (
          <>
            <DecoFrame stroke={gold} width={width} height={height} inset={13} />
            <Mark art={art} id="l" x={middle - 19} y={29} size={38} fill={gold} ink="#ffffff" outline />
            <Fit font="serif" weight={600} track={0.05} x={middle} y={89} size={19} max={250} textAnchor="middle" fill="#1f1c19">{company}</Fit>
            <Caps x={middle} y={100} size={5.6} max={230} textAnchor="middle" fill={gold}>{tagline}</Caps>
            <path d={`M${left + 10} 113H${middle - 9}M${middle + 9} 113H${right - 10}`} stroke={gold} strokeWidth={0.7} />
            <Diamond x={middle} y={113} fill={gold} />
          </>
        )}
        {heirloom && (
          <>
            <svg width={38} height={height}>
              <rect width={38} height={height} fill={scheme.paper} />
              <StarLattice art={art} scheme={warmed(scheme, 0.46)} glossy={false} x={4} y={12} width={38} height={height} size={30} />
            </svg>
            <path d={`M38 0V${height}M41 0V${height}`} stroke={gold} strokeWidth={0.9} />
            <Mark art={art} id="l" x={left} y={32} size={38} fill={colour ? scheme.paper : ONE_COLOUR} ink="#ffffff" outline />
            <Fit font="serif" weight={600} x={left + 50} y={53} size={21} max={right - left - 50} fill={scheme.paper}>{company}</Fit>
            <Caps x={left + 50.5} y={65} size={5.6} max={right - left - 50} fill={gold}>{tagline}</Caps>
            <path d={`M${left} 86H${right}`} stroke={gold} strokeWidth={0.7} />
          </>
        )}
        {template === "contour" && (
          <>
            <svg width={width} height={92}>
              <rect width={width} height={92} fill={scheme.paper} />
              <Contours art={art} scheme={scheme} glossy={false} width={width} height={92} />
            </svg>
            <path d={`M0 93.2H${width}`} stroke={gold} strokeWidth={1.6} />
            <Mark art={art} id="l" x={34} y={26} size={40} fill={scheme.metal} ink={scheme.paper} plate outline />
            <Fit font="serif" weight={600} x={86} y={49} size={21} max={right - 86} fill={scheme.ink}>{company}</Fit>
            <Caps x={86.5} y={61} size={5.8} max={right - 86} fill={scheme.metal}>{tagline}</Caps>
            <path d={`M0 ${height - 7}H${width}V${height}H0Z`} fill={scheme.paper} />
          </>
        )}
      </g>
      <g fontFamily={FONT_FAMILY.fine} fontSize={7} fill={NOTE}>
        <text x={left} y={134}>Ref: ______________</text>
        <text x={right} y={134} textAnchor="end">Date: ____ / ____ / ______</text>
        <text x={left} y={158}>Dear Sir or Madam,</text>
        <text x={left} y={382}>Authorised signature</text>
      </g>
      {lines.map((y, index) => (
        <rect key={y} x={left} y={y - 3} width={(right - left) * ([3, 8, 11].includes(index) ? 0.55 : 1)} height={2} rx={1} fill="#000000" opacity={0.09} />
      ))}
      <path d={`M${left} 372H${left + 78}`} stroke={NOTE} strokeWidth={0.5} />
      <path d={`M${middle - 24} 437H${middle + 24}`} stroke={gold} strokeWidth={0.7} />
      <Fit font="fine" weight={500} track={0.03} x={middle} y={451} size={7.6} max={right - left - 8} textAnchor="middle" fill={colour ? mix(scheme.paper, "#000000", 0.1) : ONE_COLOUR}>
        {contactLine(art, ["phone", "email", "website"])}
      </Fit>
      <Fit font="fine" x={middle} y={462} size={7} max={right - left - 8} textAnchor="middle" fill={NOTE}>{art.details.address.trim()}</Fit>
    </>
  );
}

/* ------------------------------------------------------------------ folder */

export const FOLDER = { width: 336, height: 480 };

export const folderPaper = (template: string, art: Art) => schemeFor(template, art).paper;

export function FolderFront({ template, art }: PaperArtProps) {
  const { width, height } = FOLDER;
  const scheme = schemeFor(template, art);
  const metal = art.has("foil") ? art.foil : scheme.metal;
  const raised = art.has("emboss") ? { filter: art.raise } : {};
  const pattern = { art, glossy: art.has("uv") };
  const company = companyOf(art);
  const tagline = art.details.tagline.trim();
  const mark = { art, fill: scheme.metal, ink: scheme.paper, foiled: art.has("foil"), plate: true, outline: true };
  const line = contactLine(art, ["phone", "website"]);
  const rows = contactRows(art.details);
  const contacts = { rows, font: "fine" as const, fill: scheme.soft, iconFill: scheme.metal, size: 9.4, gap: 15 };

  if (template === "heirloom") {
    return (
      <>
        <svg width={104} height={height}>
          <StarLattice {...pattern} scheme={warmed(scheme)} x={14} y={16} width={104} height={height} size={42} />
        </svg>
        <path d={`M104 0V${height}M108.5 0V${height}`} stroke={metal} strokeWidth={1.1} />
        <circle cx={104} cy={150} r={47} fill={scheme.paper} stroke={metal} strokeWidth={1.2} />
        <g {...raised}><Mark {...mark} id="o" x={74} y={120} size={60} /></g>
        <g {...raised}><Fit font="serif" weight={600} x={132} y={258} size={28} max={184} fill={metal}>{company}</Fit></g>
        <Caps x={133} y={275} size={7} max={184} fill={scheme.soft}>{tagline}</Caps>
        <path d="M133 290H163" stroke={metal} strokeWidth={1.4} />
        <Contacts {...contacts} x={133} bottom={444} width={186} />
      </>
    );
  }
  if (template === "emerald") {
    return (
      <>
        <Rays {...pattern} scheme={warmed(scheme)} x={width} y={0} from={90} to={180} count={22} reach={640} radii={[74, 88, 142]} />
        <path d={`M${width} 0V62A62 62 0 0 1 ${width - 62} 0Z`} fill={metal} />
        <g {...raised}>
          <Mark {...mark} id="o" x={32} y={238} size={62} />
          <Fit font="serif" weight={600} x={31} y={340} size={31} max={274} fill={metal}>{company}</Fit>
        </g>
        <Caps x={33} y={358} size={7.4} max={260} fill={scheme.soft}>{tagline}</Caps>
        <path d={`M33 376H${width - 33}`} stroke={metal} strokeWidth={0.8} />
        <Contacts {...contacts} x={33} bottom={rows.length > 4 ? 446 : 440} width={270} columns={2} />
      </>
    );
  }
  return (
    <>
      <Rays {...pattern} scheme={scheme} x={width / 2} y={height + 10} from={180} to={360} count={40} reach={620} radii={[62, 76, 128]} />
      <DecoFrame stroke={metal} width={width} height={height} inset={18} />
      <g {...raised}>
        <Mark {...mark} id="o" x={width / 2 - 41} y={122} size={82} />
        <Fit font="serif" weight={600} track={0.03} x={width / 2} y={250} size={28} max={256} textAnchor="middle" fill={metal}>{company}</Fit>
      </g>
      <path d={`M${width / 2 - 62} 266H${width / 2 - 9}M${width / 2 + 9} 266H${width / 2 + 62}`} stroke={metal} strokeWidth={0.8} />
      <Diamond x={width / 2} y={266} fill={metal} />
      <Caps x={width / 2} y={285} size={7.4} max={240} textAnchor="middle" fill={scheme.soft}>{tagline}</Caps>
      <Fit font="fine" track={0.05} x={width / 2} y={438} size={9} max={250} textAnchor="middle" fill={scheme.soft}>{line}</Fit>
    </>
  );
}

export function FolderBack({ template, art }: PaperArtProps) {
  const { width, height } = FOLDER;
  const scheme = schemeFor(template, art);
  const metal = art.has("foil") ? art.foil : scheme.metal;
  const pattern = { art, glossy: art.has("uv") };
  return (
    <>
      {template === "heirloom" && <StarLattice {...pattern} scheme={warmed(scheme, 0.3)} x={14} y={16} width={width} height={height} size={42} />}
      {template === "emerald" && <Rays {...pattern} scheme={warmed(scheme, 0.3)} x={0} y={0} from={0} to={90} count={22} reach={640} radii={[74, 88, 142]} />}
      {template === "noir" && <Rays {...pattern} scheme={scheme} x={width / 2} y={height + 10} from={180} to={360} count={40} reach={620} radii={[62, 76, 128]} />}
      <circle cx={width / 2} cy={height / 2} r={50} fill={scheme.paper} stroke={metal} strokeWidth={1} />
      <Mark art={art} id="ob" x={width / 2 - 30} y={height / 2 - 30} size={60} fill={scheme.metal} ink={scheme.paper} foiled={art.has("foil")} plate outline />
    </>
  );
}

/* ------------------------------------------------------------------ envelope */

export const ENVELOPE = { width: 595, height: 293 };

export function EnvelopeFront({ template, art }: PaperArtProps) {
  const { width, height } = ENVELOPE;
  const colour = art.has("colour");
  const foiled = art.has("foil");
  const scheme = schemeFor(template, art, colour);
  const gold = colour ? GOLD_ON_LIGHT : ONE_COLOUR;
  const metal = foiled ? art.foilDeep : gold;
  const grey = colour || foiled ? undefined : { filter: "grayscale(1)" };
  const left = template === "heirloom" ? 78 : 36;
  return (
    <>
      {template === "noir" && <DecoFrame stroke={gold} width={width} height={height} inset={14} />}
      {template === "heirloom" && (
        <>
          <svg width={44} height={height}>
            <rect width={44} height={height} fill={scheme.paper} />
            <StarLattice art={art} scheme={warmed(scheme, 0.46)} glossy={false} x={5} y={14} width={44} height={height} size={34} />
          </svg>
          <path d={`M44 0V${height}M48 0V${height}`} stroke={gold} strokeWidth={1.1} />
        </>
      )}
      {template === "contour" && (
        <>
          <svg y={height - 42} width={width} height={42}>
            <rect width={width} height={42} fill={scheme.paper} />
            <Contours art={art} scheme={scheme} glossy={false} width={width} height={42} />
          </svg>
          <path d={`M0 ${height - 43}H${width}`} stroke={gold} strokeWidth={1.8} />
        </>
      )}
      <g style={grey}>
        <Mark art={art} id="e" x={left} y={32} size={50} fill={gold} ink="#ffffff" foiled={foiled} foil={art.foilDeep} outline />
        <Fit font="serif" weight={600} x={left + 64} y={58} size={25} max={330} fill={foiled ? metal : colour ? scheme.paper : ONE_COLOUR}>{companyOf(art)}</Fit>
      </g>
      <Caps x={left + 65} y={73} size={7} max={330} fill={gold}>{art.details.tagline.trim()}</Caps>
      {!art.has("window") && (
        <g>
          <text x={300} y={150} fontSize={15} fontFamily={FONT_FAMILY.serif} fontWeight={600} fill={NOTE}>To</text>
          <path d="M324 152H540M300 176H540M300 200H470" stroke={gold} strokeOpacity={0.55} strokeWidth={0.7} />
        </g>
      )}
      <Fit font="fine" weight={500} track={0.03} x={left} y={template === "contour" ? height - 17 : height - 34} size={9} max={template === "contour" ? 520 : 250} fill={template === "contour" ? scheme.ink : NOTE}>
        {template === "contour" ? contactLine(art, ["phone", "email", "website"]) : contactLine(art, ["phone", "website"])}
      </Fit>
      {template !== "contour" && <Fit font="fine" x={left} y={height - 48} size={9} max={250} fill={NOTE}>{art.details.address.trim()}</Fit>}
    </>
  );
}

/** The side that seals: paper folds, and the flap printed when that option is on. */
export function EnvelopeBack({ template, art }: PaperArtProps) {
  const { width, height } = ENVELOPE;
  const colour = art.has("colour");
  const scheme = schemeFor(template, art, colour);
  const printed = art.has("flap");
  const clipId = `${art.uid}-flap`;
  const middle = width / 2;
  const flap = `M0 0H${width}L${width - 46} 112Q${width - 52} 124 ${width - 66} 124H66Q52 124 46 112Z`;
  const pattern = { art, scheme: warmed(scheme), glossy: false };
  const metal = art.has("foil") ? art.foil : scheme.metal;
  return (
    <>
      <path d={`M0 ${height}L74 96M${width} ${height}L${width - 74} 96`} stroke="#000000" strokeOpacity={0.12} strokeWidth={1} />
      <path d={flap} fill="#000000" opacity={0.3} transform="translate(0 5)" filter={`url(#${art.uid}-near)`} />
      <path d={flap} fill={printed ? scheme.paper : "#fbfaf7"} />
      <clipPath id={clipId}><path d={flap} /></clipPath>
      {printed && (
        <g clipPath={`url(#${clipId})`}>
          {template === "noir" && <Rays {...pattern} x={middle} y={-8} from={0} to={180} count={36} reach={420} radii={[70, 84, 118]} />}
          {template === "heirloom" && <StarLattice {...pattern} x={12} y={14} width={width} height={124} size={38} />}
          {template === "contour" && <Contours {...pattern} scheme={scheme} width={width} height={124} />}
          <circle cx={middle} cy={62} r={37} fill={scheme.paper} stroke={metal} strokeWidth={1.1} />
          <Mark art={art} id="eb" x={middle - 24} y={38} size={48} fill={scheme.metal} ink={scheme.paper} foiled={art.has("foil")} plate outline />
        </g>
      )}
      <path d={flap} fill="none" stroke={printed ? metal : "#000000"} strokeOpacity={printed ? 1 : 0.18} strokeWidth={printed ? 1.6 : 0.8} />
    </>
  );
}

/* ------------------------------------------------------------------ calendars */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Sunday-first month, with the Bangladeshi weekend (Friday and Saturday) in the accent colour. */
function Month({ month, x, y, width, height, accent, title }: { month: number; x: number; y: number; width: number; height: number; accent: string; title: string }) {
  const first = new Date(Date.UTC(CALENDAR_YEAR, month, 1)).getUTCDay();
  const days = new Date(Date.UTC(CALENDAR_YEAR, month + 1, 0)).getUTCDate();
  const column = width / 7;
  const rows = Math.ceil((first + days) / 7);
  const size = Math.min(column * 0.44, height / 12.5);
  const top = y + size * 3.9;
  const step = (height - size * 3.9) / rows;
  const middle = (index: number) => x + column * (index + 0.5);
  return (
    <g textAnchor="middle" fontFamily={FONT_FAMILY.fine}>
      <text x={x + column * 0.2} y={y + size} fontSize={size * 1.95} fontWeight={600} fontFamily={FONT_FAMILY.serif} textAnchor="start" fill={title}>
        {MONTHS[month]}
      </text>
      <text x={x + width - column * 0.2} y={y + size} fontSize={size * 0.95} letterSpacing={size * 0.18} textAnchor="end" fill={accent}>{CALENDAR_YEAR}</text>
      <path d={`M${x + column * 0.2} ${y + size * 1.55}H${x + width - column * 0.2}`} stroke={accent} strokeWidth={0.6} />
      {DAYS.map((day, index) => (
        <text key={day} x={middle(index)} y={y + size * 2.85} fontSize={size * 0.7} fontWeight={500} letterSpacing={size * 0.08} fill={index > 4 ? accent : "#6b645b"}>
          {day.toUpperCase()}
        </text>
      ))}
      {Array.from({ length: days }, (_, index) => {
        const cell = first + index;
        return (
          <text key={index} x={middle(cell % 7)} y={top + Math.floor(cell / 7) * step + size} fontSize={size * 1.05} fontWeight={500} fill={cell % 7 > 4 ? accent : "#26221e"}>
            {index + 1}
          </text>
        );
      })}
    </g>
  );
}

/** The decorative half: pattern, a large month numeral and the logo. */
function CalendarPanel({ template, art, width, height, single }: PaperArtProps & { width: number; height: number; single: boolean }) {
  const scheme = schemeFor(template, art);
  const metal = art.has("foil") ? art.foil : scheme.metal;
  const pattern = { art, scheme: warmed(scheme), glossy: false };
  const tall = height > width;
  const middle = width / 2;
  const numeral = Math.min(width, height) * (single ? 0.62 : tall ? 0.33 : 0.46);
  const centre = height * (tall ? 0.5 : 0.52);
  return (
    <svg width={width} height={height}>
      <rect width={width} height={height} fill={scheme.paper} />
      {template === "emerald" && (
        <>
          <Rays {...pattern} x={middle} y={height + 6} from={180} to={360} count={34} reach={560} radii={[46, 58, 100]} />
          <path d={`M${middle - 38} ${height}a38 38 0 0 1 76 0Z`} fill={metal} />
        </>
      )}
      {template === "heirloom" && (
        <>
          <StarLattice {...pattern} x={10} y={16} width={width} height={height} size={40} />
          <path d={`M${width * 0.14} ${centre - numeral * 0.72}H${width * 0.86}V${centre + numeral * 0.62}H${width * 0.14}Z`} fill={scheme.paper} stroke={metal} strokeWidth={1.1} />
        </>
      )}
      <text x={middle} y={centre + numeral * 0.24} textAnchor="middle" fontSize={numeral} fontWeight={600} fontFamily={FONT_FAMILY.serif} fill={metal}>
        {single ? "01" : "01·02"}
      </text>
      <Caps x={middle} y={centre + numeral * 0.24 + 20} size={8.6} track={0.32} max={width * 0.66} textAnchor="middle" fill={scheme.soft}>
        {single ? "January" : "Jan – Feb"}
      </Caps>
    </svg>
  );
}

/** Desk: 560 × 408. Wall: 345 × 492. */
export function CalendarArt({ template, art, wall }: PaperArtProps & { wall: boolean }) {
  const scheme = schemeFor(template, art);
  const foiled = art.has("foil");
  const single = art.has("twelve");
  const gold = GOLD_ON_LIGHT;
  const ivory = template === "ivory";
  const lineText = contactLine(art, ["phone", "website"]) || art.details.tagline.trim();
  const month = { accent: gold, title: scheme.paper };
  const brandRow = (x: number, y: number, width: number) => (
    <>
      <Mark art={art} id="c" x={x} y={y} size={38} fill={gold} ink="#ffffff" foiled={foiled} foil={art.foilDeep} outline />
      <Fit font="serif" weight={600} x={x + 49} y={y + 17} size={20} max={width - 49} fill={foiled ? art.foilDeep : scheme.paper}>{companyOf(art)}</Fit>
      <Fit font="fine" track={0.04} x={x + 49.5} y={y + 32.5} size={8.8} max={width - 49} fill={NOTE}>{lineText}</Fit>
    </>
  );
  const ghost = (x: number, y: number, size: number) => (
    <Ghost art={art} scheme={{ ...scheme, tone: "#f3ecdf", dark: false }} glossy={false} x={x} y={y} size={size} />
  );

  if (wall) {
    return (
      <>
        {ivory ? (
          <>
            {ghost(172, 380, 420)}
            {brandRow(26, 32, 296)}
            <path d="M26 84H319" stroke={gold} strokeWidth={0.9} />
          </>
        ) : (
          <CalendarPanel template={template} art={art} width={345} height={206} single={single} />
        )}
        {!ivory && <path d="M0 207H345" stroke={gold} strokeWidth={2} />}
        {ivory && !single ? (
          <>
            <Month {...month} month={0} x={22} y={112} width={301} height={164} />
            <Month {...month} month={1} x={22} y={302} width={301} height={164} />
          </>
        ) : single ? (
          <Month {...month} month={0} x={20} y={ivory ? 122 : 238} width={305} height={ivory ? 330 : 176} />
        ) : (
          <>
            <Month {...month} month={0} x={13} y={240} width={154} height={160} />
            <Month {...month} month={1} x={178} y={240} width={154} height={160} />
          </>
        )}
        {!ivory && (
          <>
            <path d="M22 432H323" stroke={gold} strokeWidth={0.8} />
            {brandRow(22, 443, 300)}
          </>
        )}
      </>
    );
  }

  const panel = ivory ? 0 : 208;
  const room = 560 - panel;
  return (
    <>
      {ivory ? ghost(280, 350, 440) : (
        <>
          <CalendarPanel template={template} art={art} width={panel} height={408} single={single} />
          <path d={`M${panel + 1} 0V408`} stroke={gold} strokeWidth={2} />
        </>
      )}
      {single ? (
        <Month {...month} month={0} x={panel + 24} y={62} width={room - 48} height={256} />
      ) : ivory ? (
        <>
          <Month {...month} month={0} x={22} y={64} width={246} height={226} />
          <Month {...month} month={1} x={292} y={64} width={246} height={226} />
        </>
      ) : (
        <>
          <Month {...month} month={0} x={panel + 40} y={54} width={room - 80} height={124} />
          <Month {...month} month={1} x={panel + 40} y={204} width={room - 80} height={124} />
        </>
      )}
      <path d={`M${panel + 28} 344H532`} stroke={gold} strokeWidth={0.8} />
      {brandRow(panel + 28, 355, room - 60)}
    </>
  );
}

/* ------------------------------------------------------------------ ID card */

/** 286 × 456. The clip and slot take the top 48 units. */
export function IdCardArt({ template, art }: PaperArtProps) {
  const scheme = schemeFor(template, art);
  const pattern = { art, scheme: warmed(scheme), glossy: false };
  const noir = template === "noir";
  const heirloom = template === "heirloom";
  const metal = scheme.metal;
  const gold = noir ? metal : GOLD_ON_LIGHT;
  const ink = noir ? scheme.ink : "#1f1c19";
  const middle = heirloom ? 165 : 143;
  const photoY = heirloom ? 124 : 120;
  const name = art.details.name.trim() || "Employee name";
  const rowX = middle - 78;
  return (
    <>
      {noir && (
        <>
          <rect width={286} height={456} fill={scheme.paper} />
          <Rays art={art} scheme={scheme} glossy={false} x={143} y={466} from={180} to={360} count={36} reach={560} radii={[50, 62, 104]} />
          <path d="M16 62V440H270V62" fill="none" stroke={metal} strokeWidth={1.1} />
          <path d="M20 66V436H266V66" fill="none" stroke={metal} strokeWidth={0.5} />
        </>
      )}
      {heirloom && (
        <>
          <svg width={44} height={456}>
            <rect width={44} height={456} fill={scheme.paper} />
            <StarLattice {...pattern} x={5} y={14} width={44} height={456} size={34} />
          </svg>
          <path d="M44 0V456M48 0V456" stroke={gold} strokeWidth={1.1} />
        </>
      )}
      {template === "contour" && (
        <>
          <svg width={286} height={186}>
            <rect width={286} height={186} fill={scheme.paper} />
            <Contours art={art} scheme={scheme} glossy={false} width={286} height={186} />
          </svg>
          <path d="M0 187H286" stroke={gold} strokeWidth={2} />
          <path d="M0 448H286V456H0Z" fill={scheme.paper} />
        </>
      )}
      <Mark art={art} id="i" x={heirloom ? 66 : 32} y={60} size={36} fill={heirloom ? gold : metal} ink={heirloom ? "#ffffff" : scheme.paper} plate={!heirloom} outline />
      <Fit font="serif" weight={600} x={heirloom ? 111 : 78} y={83} size={19} max={heirloom ? 158 : 178} fill={heirloom ? scheme.paper : noir ? metal : scheme.ink}>{companyOf(art)}</Fit>
      <g transform={`translate(${middle} ${photoY})`}>
        <circle cy={62} r={64} fill={noir ? scheme.paper : "#ffffff"} />
        <clipPath id={`${art.uid}-photo`}><circle cy={62} r={56} /></clipPath>
        <g clipPath={`url(#${art.uid}-photo)`}>
          <circle cy={62} r={57} fill="#e6e0d6" />
          <circle cy={47} r={22} fill="#b0a697" />
          <path d="M-46 128C-46 92 -26 78 0 78S46 92 46 128Z" fill="#b0a697" />
        </g>
        <circle cy={62} r={57} fill="none" stroke={gold} strokeWidth={1.4} />
        <circle cy={62} r={61.5} fill="none" stroke={gold} strokeWidth={0.6} />
      </g>
      <Fit font="serif" weight={600} x={middle} y={photoY + 160} size={26} max={heirloom ? 206 : 230} textAnchor="middle" fill={ink}>{name}</Fit>
      <Caps x={middle} y={photoY + 177} size={8.4} max={210} textAnchor="middle" fill={gold}>{art.details.title.trim() || "Designation"}</Caps>
      <path d={`M${middle - 26} ${photoY + 190}H${middle + 26}`} stroke={gold} strokeWidth={0.8} />
      {[["ID NO", "0001"], ["BLOOD GROUP", "—"]].map(([label, value], index) => (
        <g key={label} fontFamily={FONT_FAMILY.fine}>
          <text x={rowX} y={photoY + 214 + index * 20} fontSize={9} letterSpacing={1.2} fill={noir ? scheme.soft : "#6b645b"}>{label}</text>
          <text x={middle + 78} y={photoY + 214 + index * 20} fontSize={12} fontWeight={500} textAnchor="end" fill={ink}>{value}</text>
        </g>
      ))}
      <Fit font="fine" track={0.06} x={middle} y={424} size={10} max={200} textAnchor="middle" fill={noir ? scheme.soft : gold}>
        {art.details.website.trim() || art.details.phone.trim()}
      </Fit>
    </>
  );
}
