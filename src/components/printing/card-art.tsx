import { Contacts, contactRows, Fit, inkOn, Mark, mix, readableOnDark, readableOnPaper, type Art } from "./art-kit";

/** Visiting card artwork, drawn on a 340 × 200 card. */
export const CARD_WIDTH = 340;
export const CARD_HEIGHT = 200;

const PALETTE: Record<string, { accent: string; paper: (accent: string) => string; back: (accent: string) => string }> = {
  classic: { accent: "#1f6f8b", paper: () => "#fdfcfa", back: (accent) => accent },
  midnight: { accent: "#d9a441", paper: () => "#18202b", back: () => "#18202b" },
  diagonal: { accent: "#b3282d", paper: () => "#fdfcfa", back: (accent) => accent },
  heritage: { accent: "#7a4a16", paper: () => "#f6eedf", back: () => "#f6eedf" },
  bold: { accent: "#0f6e56", paper: (accent) => accent, back: () => "#fdfcfa" },
  minimal: { accent: "#4b3fb0", paper: () => "#f4f4f3", back: (accent) => accent },
};

export function cardColours(template: string, brand: string | null) {
  const { accent, paper, back } = PALETTE[template];
  const colour = brand ?? accent;
  return { accent: colour, paper: paper(colour), back: back(colour) };
}

interface CardArtProps {
  template: string;
  art: Art;
  /** Special finishes apply to this side. */
  finished: boolean;
}

export function CardFront({ template, art, finished }: CardArtProps) {
  const { accent, paper } = cardColours(template, art.brand);
  const { details } = art;
  const foiled = finished && art.has("foil");
  const raised = finished && art.has("emboss") ? { filter: art.raise } : {};
  // The die cut takes the two right corners and leaves a hole, so text stops earlier.
  const right = art.has("die") ? 280 : 316;
  const rows = contactRows(details);
  const company = details.company.trim() || "Your company";
  const name = details.name.trim() || "Your name";
  const title = details.title.trim();
  const onPaper = foiled ? art.foil : readableOnPaper(accent);

  switch (template) {
    case "classic":
      return (
        <>
          <path d="M0 0H7V200H0Z" fill={foiled ? art.foil : accent} />
          <g {...raised}>
            <Mark art={art} id="f" x={26} y={22} size={40} fill={accent} ink={foiled ? "#fdfcfa" : inkOn(accent)} foiled={foiled} />
            <Fit x={76} y={41} size={17} weight={700} max={right - 76} fill={onPaper}>{company}</Fit>
          </g>
          {details.tagline.trim() && <Fit x={76} y={56} size={8.5} max={right - 76} fill="#5b6670">{details.tagline.trim()}</Fit>}
          <Fit x={26} y={101} size={17} weight={600} max={right - 26} fill="#1d1d1d">{name}</Fit>
          <Fit x={26} y={115} size={9.5} weight={500} max={right - 26} fill={onPaper}>{title}</Fit>
          <Contacts rows={rows} x={26} bottom={181} width={right - 26} columns={2} fill="#33393f" iconFill={readableOnPaper(accent)} />
        </>
      );
    case "midnight": {
      const light = foiled ? art.foil : readableOnDark(accent);
      return (
        <>
          <g {...raised}>
            <Mark art={art} id="f" x={30} y={52} size={62} fill={readableOnDark(accent)} ink={paper} foiled={foiled} plate />
            <Fit x={61} y={138} size={11} weight={600} max={106} textAnchor="middle" fill={light}>{company}</Fit>
          </g>
          <path d="M128 36V164" stroke={light} strokeWidth={0.9} />
          <Fit x={144} y={58} size={17} weight={600} max={right - 144} fill="#f5f3ee">{name}</Fit>
          <Fit x={144} y={73} size={9.5} weight={500} max={right - 144} fill={light}>{title}</Fit>
          <Contacts rows={rows} x={144} bottom={164} width={right - 144} fill="#dfe3e8" iconFill={readableOnDark(accent)} />
        </>
      );
    }
    case "diagonal":
      return (
        <>
          <path d="M214 0H340V200H268Z" fill={mix(accent, "#000000", 0.28)} />
          <path d="M226 0H340V200H280Z" fill={accent} />
          <path d="M214 0L268 200" stroke={foiled ? art.foil : "#ffffff"} strokeWidth={2.4} />
          <g {...raised}>
            <Mark art={art} id="f" x={art.has("die") ? 258 : 272} y={22} size={44} fill="#ffffff" ink={readableOnPaper(accent)} foiled={foiled} plate />
            <Fit x={24} y={39} size={16} weight={700} max={186} fill={onPaper}>{company}</Fit>
          </g>
          <Fit x={24} y={80} size={17} weight={600} max={196} fill="#1d1d1d">{name}</Fit>
          <Fit x={24} y={94} size={9.5} weight={500} max={200} fill={onPaper}>{title}</Fit>
          <Contacts rows={rows} x={24} bottom={180} width={222} fill="#33393f" iconFill={readableOnPaper(accent)} gap={15} />
        </>
      );
    case "heritage": {
      const dark = foiled ? art.foil : readableOnPaper(accent);
      const middle = art.has("die") ? 150 : 170;
      const room = art.has("die") ? 236 : 284;
      return (
        <>
          {!art.has("die") && (
            <>
              <rect x={9} y={9} width={322} height={182} rx={2} fill="none" stroke={dark} strokeWidth={1.4} />
              <rect x={13} y={13} width={314} height={174} rx={1} fill="none" stroke={dark} strokeWidth={0.5} />
            </>
          )}
          <g {...raised}>
            <Mark art={art} id="f" x={middle - 18} y={22} size={36} fill={readableOnPaper(accent)} ink={paper} foiled={foiled} />
            <Fit x={middle} y={76} size={15} weight={700} max={room} textAnchor="middle" fill={dark}>{company}</Fit>
          </g>
          <path d={`M${middle - 36} 84H${middle + 36}`} stroke={dark} strokeWidth={0.8} />
          <Fit x={middle} y={104} size={15.5} weight={600} max={room} textAnchor="middle" fill="#33271a">{name}</Fit>
          <Fit x={middle} y={117} size={9} weight={500} max={room} textAnchor="middle" fill={dark}>{title}</Fit>
          <Contacts rows={rows} x={middle - room / 2 + 6} bottom={176} width={room - 6} columns={2} size={9.4} gap={14.5} fill="#4a3a28" iconFill={readableOnPaper(accent)} />
        </>
      );
    }
    case "bold": {
      const ink = inkOn(accent);
      const strong = foiled ? art.foil : ink;
      return (
        <>
          <text x={right - 6} y={214} textAnchor="end" fontSize={250} fontWeight={800} fill={ink} opacity={0.07}>
            {(company[0] ?? "L").toUpperCase()}
          </text>
          <g {...raised}>
            <Mark art={art} id="f" x={24} y={22} size={42} fill={ink} ink={accent} foiled={foiled} plate />
            <Fit x={78} y={49} size={18} weight={700} max={right - 78} fill={strong}>{company}</Fit>
          </g>
          <Fit x={24} y={102} size={18} weight={600} max={right - 24} fill={ink}>{name}</Fit>
          <Fit x={24} y={117} size={9.5} weight={500} max={right - 24} fill={mix(ink, accent, 0.18)}>{title}</Fit>
          <Contacts rows={rows} x={24} bottom={180} width={right - 24} columns={2} fill={ink} iconFill={ink} />
        </>
      );
    }
    default:
      return (
        <>
          <Fit x={24} y={45} size={22} weight={600} max={art.has("die") ? 200 : 226} fill="#1d1d1d">{name}</Fit>
          <Fit x={24} y={61} size={10} weight={500} max={220} fill={onPaper}>{title}</Fit>
          <g {...raised}>
            <Mark art={art} id="f" x={art.has("die") ? 232 : 272} y={22} size={44} fill={accent} ink={foiled ? paper : inkOn(accent)} foiled={foiled} />
            <Fit x={24} y={108} size={13} weight={700} max={right - 24} fill={onPaper}>{company}</Fit>
          </g>
          <path d={`M24 119H${art.has("die") ? 270 : 316}`} stroke={foiled ? art.foil : "#c9c9c6"} strokeWidth={foiled ? 1.2 : 0.7} />
          <Contacts rows={rows} x={24} bottom={180} width={right - 24} columns={2} fill="#33393f" iconFill={readableOnPaper(accent)} />
        </>
      );
  }
}

export function CardBack({ template, art, finished }: CardArtProps) {
  const { accent, back } = cardColours(template, art.brand);
  const { details } = art;
  const foiled = finished && art.has("foil");
  const raised = finished && art.has("emboss") ? { filter: art.raise } : {};
  const ink = inkOn(back);
  const lightBack = ink === "#1d1d1d";
  const accentInk = lightBack ? readableOnPaper(accent) : template === "midnight" ? readableOnDark(accent) : ink;
  const strong = foiled ? art.foil : accentInk;

  return (
    <>
      {template === "classic" && <path d="M0 200L120 0H0Z" fill={ink} opacity={0.07} />}
      {template === "midnight" && (
        <g fill="none" stroke={accentInk} strokeWidth={0.7} opacity={0.4}>
          {[70, 95, 120, 145, 170].map((radius) => <circle key={radius} cx={340} cy={200} r={radius} />)}
        </g>
      )}
      {template === "diagonal" && <path d="M0 0H70L16 200H0Z" fill="#000000" opacity={0.25} />}
      {template === "heritage" && (
        <rect x={9} y={9} width={322} height={182} rx={2} fill="none" stroke={strong} strokeWidth={1.2} opacity={art.has("die") ? 0 : 1} />
      )}
      {template === "bold" && <path d="M0 176H340V200H0Z" fill={accent} />}
      {template === "minimal" && <circle cx={340} cy={0} r={92} fill={ink} opacity={0.1} />}
      <g {...raised}>
        <Mark art={art} id="b" x={140} y={28} size={60} fill={accentInk} ink={back} foiled={foiled} plate />
        <Fit x={170} y={116} size={21} weight={700} max={250} textAnchor="middle" fill={strong}>
          {details.company.trim() || "Your company"}
        </Fit>
      </g>
      <Fit x={170} y={134} size={10.5} max={250} textAnchor="middle" fill={ink}>{details.tagline.trim()}</Fit>
      <Fit x={170} y={164} size={10} weight={500} max={230} textAnchor="middle" fill={ink}>{details.website.trim()}</Fit>
    </>
  );
}
