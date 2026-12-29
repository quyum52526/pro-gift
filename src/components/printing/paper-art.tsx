import { CALENDAR_YEAR } from "@/lib/printing/catalog";
import { Contacts, contactRows, Fit, inkOn, Mark, mix, readableOnPaper, type Art } from "./art-kit";

/** Artwork for every flat item except visiting cards. White areas stay unpainted: the photo's own paper shows. */
interface PaperArtProps {
  template: string;
  art: Art;
}

const ONE_COLOUR = "#2b2b2b";
const DEFAULT_ACCENT = "#1f6f8b";

const companyOf = (art: Art) => art.details.company.trim() || "Your company";
const contactLine = (art: Art, fields: ("phone" | "email" | "website" | "address")[]) =>
  fields.map((field) => art.details[field].trim()).filter(Boolean).join("  |  ");

/** 345 × 493 */
export function LetterheadArt({ template, art }: PaperArtProps) {
  const accent = art.has("colour") ? (art.brand ?? DEFAULT_ACCENT) : ONE_COLOUR;
  const text = readableOnPaper(accent);
  const company = companyOf(art);
  const left = template === "side" ? 62 : 30;
  const lines = [150, 160, 170, 180, 198, 208, 218, 228, 238, 256, 266, 276];
  return (
    <>
      {art.has("watermark") && (
        <g opacity={0.09} style={{ filter: art.has("colour") ? undefined : "grayscale(1)" }}>
          <Mark art={art} id="w" x={102} y={176} size={150} fill={accent} ink="#ffffff" />
        </g>
      )}
      <g style={{ filter: art.has("colour") ? undefined : "grayscale(1)" }}>
        {template === "band" && (
          <>
            <path d="M0 0H345V62H0Z" fill={accent} />
            <path d="M0 62H345V66H0Z" fill={mix(accent, "#000000", 0.3)} />
            <Mark art={art} id="l" x={28} y={14} size={35} fill={inkOn(accent)} ink={accent} plate />
            <Fit x={74} y={36} size={16} weight={700} max={240} fill={inkOn(accent)}>{company}</Fit>
            <Fit x={74} y={48} size={7} max={240} fill={inkOn(accent)}>{art.details.tagline.trim()}</Fit>
            <path d="M0 479H345V493H0Z" fill={accent} />
          </>
        )}
        {template === "side" && (
          <>
            <path d="M0 0H36V493H0Z" fill={accent} />
            <path d="M36 0H40V493H36Z" fill={mix(accent, "#ffffff", 0.55)} />
            <Mark art={art} id="l" x={62} y={26} size={36} fill={accent} ink={inkOn(accent)} />
            <Fit x={108} y={46} size={16} weight={700} max={210} fill={text}>{company}</Fit>
            <Fit x={108} y={58} size={7} max={210} fill="#5b6670">{art.details.tagline.trim()}</Fit>
          </>
        )}
        {template === "centre" && (
          <>
            <Mark art={art} id="l" x={153.5} y={18} size={38} fill={accent} ink={inkOn(accent)} />
            <Fit x={172.5} y={73} size={15} weight={700} max={280} textAnchor="middle" fill={text}>{company}</Fit>
            <path d="M30 84H315" stroke={text} strokeWidth={1} />
            <path d="M30 87H315" stroke={text} strokeWidth={0.4} />
          </>
        )}
      </g>
      <text x={left} y={114} fontSize={7} fill="#4a4a4a">Ref: ____________</text>
      <text x={315} y={114} fontSize={7} textAnchor="end" fill="#4a4a4a">Date: ____ / ____ / ______</text>
      <text x={left} y={138} fontSize={7} fill="#4a4a4a">Dear Sir or Madam,</text>
      {lines.map((y, index) => (
        <rect key={y} x={left} y={y - 3} width={(315 - left) * ([3, 8, 11].includes(index) ? 0.55 : 1)} height={2.6} rx={1.3} fill="#000000" opacity={0.1} />
      ))}
      <path d={`M${left} 344H${left + 74}`} stroke="#4a4a4a" strokeWidth={0.5} />
      <text x={left} y={354} fontSize={7} fill="#4a4a4a">Authorised signature</text>
      <Fit x={template === "side" ? 190 : 172.5} y={456} size={7.4} weight={500} max={250} textAnchor="middle" fill={text}>
        {contactLine(art, ["phone", "email", "website"])}
      </Fit>
      <Fit x={template === "side" ? 190 : 172.5} y={467} size={7} max={250} textAnchor="middle" fill="#5b6670">
        {art.details.address.trim()}
      </Fit>
    </>
  );
}

/** 330 × 499: the cover to the right of the folded spine. */
export function FolderArt({ template, art }: PaperArtProps) {
  const accent = art.brand ?? DEFAULT_ACCENT;
  const dark = mix(accent, "#000000", 0.32);
  const foiled = art.has("foil");
  const raised = art.has("emboss") ? { filter: art.raise } : {};
  const company = companyOf(art);
  const full = template === "full";
  const ink = inkOn(accent);
  const strong = foiled ? art.foil : full ? ink : readableOnPaper(accent);
  const rows = contactRows(art.details);
  return (
    <>
      {full && <path d="M-26 0H330V499H-26Z" fill={accent} />}
      {full && <path d="M330 190V499H60Z" fill={dark} />}
      {template === "block" && (
        <>
          <path d="M-26 300L330 214V499H-26Z" fill={accent} />
          <path d="M-26 340L330 414V499H-26Z" fill={dark} opacity={0.8} />
        </>
      )}
      {template === "line" && (
        <>
          <path d="M-26 0H-4V499H-26Z" fill={accent} />
          <path d="M30 330H300" stroke={foiled ? art.foil : accent} strokeWidth={2} />
        </>
      )}
      {art.has("uv") && (
        <g fill="none" stroke={art.gloss} strokeWidth={15} opacity={0.95}>
          {[50, 85, 120, 155].map((radius) => <circle key={radius} cx={330} cy={full ? 499 : 60} r={radius} />)}
        </g>
      )}
      <g {...raised}>
        <Mark art={art} id="o" x={template === "line" ? 30 : 116} y={92} size={template === "line" ? 78 : 92} fill={full ? ink : accent} ink={full ? accent : foiled ? "#ffffff" : ink} foiled={foiled} plate={full} />
        <Fit x={template === "line" ? 30 : 162} y={template === "line" ? 204 : 216} size={25} weight={700} max={280} textAnchor={template === "line" ? "start" : "middle"} fill={strong}>
          {company}
        </Fit>
      </g>
      <Fit x={template === "line" ? 30 : 162} y={template === "line" ? 222 : 234} size={11.5} max={270} textAnchor={template === "line" ? "start" : "middle"} fill={full ? ink : "#4a4a4a"}>
        {art.details.tagline.trim()}
      </Fit>
      <Contacts rows={rows} x={30} bottom={466} width={275} size={10.5} gap={17} fill={template === "line" ? "#33393f" : inkOn(dark)} iconFill={template === "line" ? readableOnPaper(accent) : inkOn(dark)} />
    </>
  );
}

/** 595 × 293 */
export function EnvelopeArt({ template, art }: PaperArtProps) {
  const accent = art.has("colour") ? (art.brand ?? DEFAULT_ACCENT) : ONE_COLOUR;
  const foiled = art.has("foil");
  const text = readableOnPaper(accent);
  const left = template === "edge" ? 58 : 32;
  return (
    <>
      <g style={{ filter: art.has("colour") ? undefined : "grayscale(1)" }}>
        {template === "edge" && (
          <>
            <path d="M0 0H26V293H0Z" fill={accent} />
            <path d="M26 0H31V293H26Z" fill={mix(accent, "#ffffff", 0.55)} />
          </>
        )}
        {template === "wave" && (
          <>
            <path d="M0 262C140 226 260 292 400 258S560 222 595 236V293H0Z" fill={mix(accent, "#ffffff", 0.55)} />
            <path d="M0 278C150 246 280 304 420 272S565 244 595 254V293H0Z" fill={accent} />
          </>
        )}
        {template === "corner" && <path d="M595 0V74L521 0Z" fill={accent} />}
      </g>
      <g style={{ filter: art.has("colour") || foiled ? undefined : "grayscale(1)" }}>
        <Mark art={art} id="e" x={left} y={26} size={44} fill={accent} ink={foiled ? "#ffffff" : inkOn(accent)} foiled={foiled} />
        <Fit x={left + 56} y={50} size={18} weight={700} max={300} fill={foiled ? art.foil : text}>{companyOf(art)}</Fit>
      </g>
      <Fit x={left + 56} y={65} size={9} max={300} fill="#4a4a4a">{art.details.address.trim() || art.details.tagline.trim()}</Fit>
      {!art.has("window") && (
        <g stroke="#000000" strokeOpacity={0.25} strokeWidth={0.8}>
          <text x={300} y={152} fontSize={10} fill="#4a4a4a" stroke="none">To</text>
          <path d="M322 153H540M300 175H540M300 197H480" />
        </g>
      )}
      <Fit x={left} y={template === "wave" ? 228 : 268} size={9} weight={500} max={template === "wave" ? 255 : 480} fill={text}>
        {contactLine(art, ["phone", "email", "website"])}
      </Fit>
    </>
  );
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Sunday-first month, with the Bangladeshi weekend (Friday and Saturday) in the accent colour. */
function Month({ month, x, y, width, height, accent }: { month: number; x: number; y: number; width: number; height: number; accent: string }) {
  const first = new Date(Date.UTC(CALENDAR_YEAR, month, 1)).getUTCDay();
  const days = new Date(Date.UTC(CALENDAR_YEAR, month + 1, 0)).getUTCDate();
  const column = width / 7;
  const rows = Math.ceil((first + days) / 7);
  const size = Math.min(column * 0.42, height / 13);
  const top = y + size * 3.6;
  const step = (height - size * 3.6) / rows;
  const middle = (index: number) => x + column * (index + 0.5);
  return (
    <g textAnchor="middle">
      <text x={x + column * 0.2} y={y + size} fontSize={size * 1.5} fontWeight={700} textAnchor="start" fill={accent}>
        {MONTHS[month]} <tspan fontWeight={400}>{CALENDAR_YEAR}</tspan>
      </text>
      {DAYS.map((day, index) => (
        <text key={day} x={middle(index)} y={y + size * 2.7} fontSize={size * 0.72} fontWeight={600} fill={index > 4 ? accent : "#5b6670"}>
          {day}
        </text>
      ))}
      {Array.from({ length: days }, (_, index) => {
        const cell = first + index;
        return (
          <text key={index} x={middle(cell % 7)} y={top + Math.floor(cell / 7) * step + size} fontSize={size} fontWeight={500} fill={cell % 7 > 4 ? accent : "#2b2b2b"}>
            {index + 1}
          </text>
        );
      })}
    </g>
  );
}

/** Abstract picture area, so the sample needs no stock photo. */
function Picture({ template, accent, width, height }: { template: string; accent: string; width: number; height: number }) {
  if (template === "blocks") {
    const unit = Math.max(width, height) / 5;
    return (
      <g>
        <rect width={width} height={height} fill={accent} />
        {[0, 1, 2, 3, 4].flatMap((row) =>
          [0, 1, 2, 3, 4].map((col) => (
            <path
              key={`${row}-${col}`}
              d={(row + col) % 2 ? `M${col * unit} ${row * unit}h${unit}a${unit} ${unit} 0 0 1 ${-unit} ${unit}Z` : `M${(col + 1) * unit} ${(row + 1) * unit}h${-unit}a${unit} ${unit} 0 0 1 ${unit} ${-unit}Z`}
              fill={mix(accent, (row * 2 + col) % 3 ? "#ffffff" : "#000000", [0.22, 0.45, 0.32][(row + col * 2) % 3])}
            />
          )),
        )}
      </g>
    );
  }
  return (
    <g>
      <rect width={width} height={height} fill={mix(accent, "#ffffff", 0.8)} />
      <circle cx={width * 0.7} cy={height * 0.3} r={Math.min(width, height) * 0.13} fill="#f6c649" />
      <path d={`M0 ${height * 0.62}C${width * 0.25} ${height * 0.36} ${width * 0.45} ${height * 0.7} ${width} ${height * 0.42}V${height}H0Z`} fill={mix(accent, "#ffffff", 0.52)} />
      <path d={`M0 ${height * 0.78}C${width * 0.35} ${height * 0.5} ${width * 0.6} ${height * 0.9} ${width} ${height * 0.62}V${height}H0Z`} fill={mix(accent, "#ffffff", 0.24)} />
      <path d={`M0 ${height * 0.9}C${width * 0.3} ${height * 0.74} ${width * 0.65} ${height * 1.02} ${width} ${height * 0.82}V${height}H0Z`} fill={accent} />
    </g>
  );
}

/** Desk: 560 × 408. Wall: 345 × 492. */
export function CalendarArt({ template, art, wall }: PaperArtProps & { wall: boolean }) {
  const accent = art.brand ?? DEFAULT_ACCENT;
  const text = readableOnPaper(accent);
  const foiled = art.has("foil");
  const single = art.has("twelve");
  const plain = template === "plain";
  const rows = contactRows(art.details).filter((row) => !row.wide).slice(0, 2);
  const brandRow = (x: number, y: number, width: number, onColour: boolean) => {
    const ink = onColour ? inkOn(accent) : text;
    return (
      <>
        <Mark art={art} id="c" x={x} y={y} size={36} fill={onColour ? ink : accent} ink={onColour ? accent : foiled ? "#ffffff" : inkOn(accent)} foiled={foiled} plate={onColour} />
        <Fit x={x + 46} y={y + 17} size={15} weight={700} max={width - 46} fill={foiled ? art.foil : ink}>{companyOf(art)}</Fit>
        <Fit x={x + 46} y={y + 30} size={8.5} max={width - 46} fill={onColour ? ink : "#4a4a4a"}>
          {rows.map((row) => row.text).join("  |  ") || art.details.tagline.trim()}
        </Fit>
      </>
    );
  };

  if (wall) {
    const pictureHeight = plain ? 84 : 214;
    const top = pictureHeight + 24;
    const height = 432 - top;
    return (
      <>
        {!plain && (
          <svg width={345} height={pictureHeight}>
            <Picture template={template} accent={accent} width={345} height={pictureHeight} />
          </svg>
        )}
        {plain && <path d="M22 78H323" stroke={accent} strokeWidth={2} />}
        {plain && brandRow(22, 30, 300, false)}
        {single ? (
          <Month month={0} x={18} y={top} width={309} height={height - 6} accent={text} />
        ) : (
          <>
            <Month month={0} x={plain ? 30 : 14} y={top} width={plain ? 285 : 152} height={plain ? 168 : height - 20} accent={text} />
            <Month month={1} x={plain ? 30 : 179} y={plain ? top + 190 : top} width={plain ? 285 : 152} height={plain ? 168 : height - 20} accent={text} />
          </>
        )}
        {!plain && (
          <>
            <path d="M0 440H345V492H0Z" fill={accent} />
            {brandRow(22, 448, 300, true)}
          </>
        )}
      </>
    );
  }

  const pictureWidth = plain ? 0 : 214;
  const room = 560 - pictureWidth;
  return (
    <>
      {!plain && (
        <svg width={pictureWidth} height={346}>
          <Picture template={template} accent={accent} width={pictureWidth} height={346} />
        </svg>
      )}
      {single ? (
        <Month month={0} x={pictureWidth + 22} y={50} width={room - 44} height={274} accent={text} />
      ) : plain ? (
        <>
          <Month month={0} x={20} y={60} width={250} height={220} accent={text} />
          <Month month={1} x={292} y={60} width={250} height={220} accent={text} />
        </>
      ) : (
        <>
          <Month month={0} x={pictureWidth + 26} y={48} width={room - 56} height={132} accent={text} />
          <Month month={1} x={pictureWidth + 26} y={202} width={room - 56} height={132} accent={text} />
        </>
      )}
      <path d="M0 346H560V408H0Z" fill={plain ? "none" : accent} />
      {plain && <path d="M20 340H540" stroke={accent} strokeWidth={2} />}
      {brandRow(22, 359, 500, !plain)}
    </>
  );
}

/** 286 × 456. The clip and slot take the top 48 units. */
export function IdCardArt({ template, art }: PaperArtProps) {
  const accent = art.brand ?? DEFAULT_ACCENT;
  const dark = mix(accent, "#000000", 0.32);
  const text = readableOnPaper(accent);
  const ink = inkOn(accent);
  const name = art.details.name.trim() || "Employee name";
  const header = template === "solid" ? 178 : template === "arc" ? 150 : 0;
  const photoY = template === "stripe" ? 128 : 112;
  return (
    <>
      {template === "solid" && <path d={`M0 0H286V${header}H0Z`} fill={accent} />}
      {template === "arc" && (
        <>
          <path d="M0 0H286V150C220 206 66 206 0 150Z" fill={mix(accent, "#ffffff", 0.5)} />
          <path d="M0 0H286V138C220 194 66 194 0 138Z" fill={accent} />
        </>
      )}
      {template === "stripe" && (
        <>
          <path d="M0 0H20V456H0Z" fill={accent} />
          <path d="M20 0H25V456H20Z" fill={mix(accent, "#ffffff", 0.5)} />
        </>
      )}
      <Mark art={art} id="i" x={template === "stripe" ? 44 : 30} y={56} size={34} fill={header ? ink : accent} ink={header ? accent : ink} plate={header > 0} />
      <Fit x={template === "stripe" ? 88 : 74} y={78} size={15} weight={700} max={template === "stripe" ? 180 : 190} fill={header ? ink : text}>{companyOf(art)}</Fit>
      <g transform={`translate(${template === "stripe" ? 155 : 143} ${photoY})`}>
        <circle cy={62} r={62} fill="#ffffff" />
        <clipPath id={`${art.uid}-photo`}><circle cy={62} r={57} /></clipPath>
        <g clipPath={`url(#${art.uid}-photo)`}>
          <circle cy={62} r={57} fill="#dfe6ea" />
          <circle cy={47} r={22} fill="#9fb0ba" />
          <path d="M-46 128C-46 92 -26 78 0 78S46 92 46 128Z" fill="#9fb0ba" />
        </g>
        <circle cy={62} r={58} fill="none" stroke={accent} strokeWidth={3} />
      </g>
      <Fit x={template === "stripe" ? 155 : 143} y={photoY + 158} size={20} weight={700} max={template === "stripe" ? 230 : 250} textAnchor="middle" fill="#1d1d1d">{name}</Fit>
      <Fit x={template === "stripe" ? 155 : 143} y={photoY + 177} size={12} weight={500} max={230} textAnchor="middle" fill={text}>{art.details.title.trim() || "Designation"}</Fit>
      {[["ID No", "0001"], ["Blood group", "—"]].map(([label, value], index) => (
        <g key={label} fontSize={11}>
          <text x={template === "stripe" ? 58 : 52} y={photoY + 212 + index * 19} fill="#5b6670">{label}</text>
          <text x={template === "stripe" ? 150 : 144} y={photoY + 212 + index * 19} fontWeight={600} fill="#1d1d1d">{value}</text>
        </g>
      ))}
      <path d="M0 418H286V456H0Z" fill={template === "stripe" ? accent : dark} />
      <Fit x={143} y={441} size={11} weight={500} max={250} textAnchor="middle" fill={inkOn(template === "stripe" ? accent : dark)}>
        {art.details.website.trim() || art.details.phone.trim()}
      </Fit>
    </>
  );
}
