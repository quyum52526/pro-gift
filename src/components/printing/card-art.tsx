import { Caps, Contacts, contactRows, Fit, Mark, mix, roundSpace, type Art } from "./art-kit";
import { cardScheme, type CardScheme, Contours, DecoFrame, Diamond, Rays, StarLattice } from "./patterns";

/** Visiting card artwork. */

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
  const pattern = { art, scheme, glossy };
  // The die cut takes the two right corners and leaves a hole, so text stops earlier.
  const die = art.has("die");
  const right = die ? 284 : 316;
  const rows = contactRows(details);
  const name = details.name.trim() || "Your name";
  const title = details.title.trim();
  const contacts = { rows, font: "fine" as const, size: 8.8, gap: 13.4, fill: scheme.soft, iconFill: scheme.metal };
  const mark = { art, id: "f", fill: scheme.metal, dark: scheme.dark, foiled, foil };
  const tagline = details.tagline.trim();

  switch (template) {
    case "noir":
      return (
        <>
          <Rays {...pattern} opacity={0.5} x={170} y={214} from={180} to={360} count={36} />
          {!die && <DecoFrame stroke={metal} />}
          <g {...raised}>
            <Mark {...mark} x={33} y={tagline ? 42 : 46} width={122} height={tagline ? 98 : 108} align="middle" />
          </g>
          <Fit font="fine" x={94} y={157} size={7} max={122} textAnchor="middle" fill={scheme.soft}>{tagline}</Fit>
          <path d="M168 46V154" stroke={metal} strokeWidth={0.7} />
          <Diamond x={168} y={100} fill={metal} />
          <Fit least={0.34} font="serif" weight={600} x={184} y={62} size={20} max={right - 200 + (die ? 14 : 0)} fill={scheme.ink}>{name}</Fit>
          <Caps x={184} y={75} size={6.6} max={right - 198} fill={metal}>{title}</Caps>
          <Contacts {...contacts} x={184} bottom={154} width={right - 192} />
        </>
      );
    case "ivory":
      return (
        <>
          <g {...raised}><Mark {...mark} x={right - 132} y={42} width={126} height={116} align="middle" glossy={glossy} /></g>
          <Fit least={0.34} font="serif" weight={600} x={24} y={56} size={24} max={right - 172} fill={scheme.ink}>{name}</Fit>
          <Caps x={24.5} y={71} size={7} max={right - 172} fill={metal}>{title}</Caps>
          <path d="M24 82H56" stroke={metal} strokeWidth={1.1} />
          <Contacts {...contacts} x={24} bottom={175} width={right - 168} />
        </>
      );
    case "heirloom":
      return (
        <>
          <svg width={128} height={200}>
            <StarLattice {...pattern} scheme={{ ...scheme, tone: scheme.paper ? mix(scheme.paper, scheme.metal, 0.42) : scheme.metal }} x={5} y={15} width={128} height={200} />
          </svg>
          <path d="M128 0V200M131.5 0V200" stroke={metal} strokeWidth={0.8} />
          <g>
            <circle cx={64} cy={100} r={55} fill={scheme.paper ?? (scheme.dark ? "#3a302a" : "#efe8dc")} stroke={metal} strokeWidth={1} />
            <g {...raised}><Mark {...mark} {...roundSpace(art, scheme.dark, 64, 100, 55)} /></g>
          </g>
          <Fit least={0.34} font="serif" weight={600} x={147} y={64} size={23} max={right - 147} fill={scheme.ink}>{name}</Fit>
          <Caps x={148} y={78} size={6.8} max={right - 148} fill={metal}>{title}</Caps>
          <Contacts {...contacts} x={148} bottom={172} width={right - 148} gap={rows.length > 5 ? 12.4 : 13.4} />
        </>
      );
    case "emerald":
      return (
        <>
          <Rays {...pattern} scheme={{ ...scheme, tone: scheme.paper ? mix(scheme.paper, scheme.metal, 0.4) : scheme.metal }} x={340} y={0} from={90} to={180} count={16} />
          <path d="M340 0V44A44 44 0 0 1 296 0Z" fill={metal} opacity={die ? 0 : 1} />
          <g {...raised}>
            <Mark {...mark} x={24} y={13} width={200} height={72} />
          </g>
          <Fit least={0.34} font="serif" weight={600} x={24} y={112} size={22} max={230} fill={scheme.ink}>{name}</Fit>
          <Caps x={24.5} y={123} size={6.8} max={200} fill={metal}>{title}</Caps>
          <path d={`M24 131H${right}`} stroke={metal} strokeWidth={0.6} />
          <Contacts {...contacts} x={24} bottom={178} width={right - 24} columns={2} size={8.6} gap={rows.length > 4 ? 11.2 : 13.4} />
        </>
      );
    case "monolith": {
      const side = cardScheme("monolith", "back", art.brand, "paper", art.paper);
      const panel = side.paper ?? "#1c1d20";
      return (
        <>
          <path d="M0 0H122V200H0Z" fill={panel} opacity={scheme.paper ? 1 : 0.94} />
          {glossy && <path d="M0 0H122V200H0Z" fill={art.gloss} opacity={0.28} />}
          <path d="M122 0V200" stroke={metal} strokeWidth={1.6} />
          <g {...raised}>
            <Mark {...mark} x={13} y={42} width={96} height={116} align="middle" dark={side.dark} fill={side.metal} foil={side.dark ? art.foil : art.foilDeep} />
          </g>
          <Fit least={0.34} font="fine" weight={400} x={143} y={52} size={20} max={right - 143} fill={scheme.ink}>{name}</Fit>
          <Caps x={143.5} y={67} size={6.8} max={right - 143} fill={metal}>{title}</Caps>
          <path d="M144 82H166" stroke={metal} strokeWidth={1.6} />
          <Contacts {...contacts} x={144} bottom={176} width={right - 144} />
        </>
      );
    }
    default:
      return (
        <>
          <Contours {...pattern} />
          <g {...raised}>
            <Mark {...mark} x={24} y={20} width={220} height={78} />
          </g>
          <Fit least={0.34} font="serif" weight={600} x={24} y={160} size={21} max={150} fill={scheme.ink}>{name}</Fit>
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
  const warm = { ...scheme, tone: mix(scheme.paper ?? "#000000", scheme.metal, 0.28) };
  const mark = { art, id: "b", fill: scheme.metal, dark: scheme.dark, foiled, foil };
  const framed = !art.has("die");
  const plaque = template === "heirloom" || template === "emerald";

  if (template === "monolith") {
    return (
      <>
        <g {...raised}>
          <Mark {...mark} x={26} y={38} width={288} height={98} align="middle" glossy={glossy} />
        </g>
        <Caps x={170} y={166} size={7.4} max={286} textAnchor="middle" fill={scheme.soft}>{details.tagline.trim() || details.website.trim()}</Caps>
      </>
    );
  }

  return (
    <>
      {template === "noir" && <Rays {...pattern} x={170} y={214} from={180} to={360} count={36} />}
      {template === "heirloom" && <StarLattice {...pattern} scheme={warm} x={0} y={15} width={340} height={200} />}
      {template === "emerald" && <Rays {...pattern} scheme={warm} x={170} y={-6} from={0} to={180} count={32} />}
      {template === "contour" && <Contours {...pattern} />}
      {plaque && (
        <path d="M84 40H256L272 56V144L256 160H84L68 144V56Z" fill={scheme.paper ?? "none"} stroke={metal} strokeWidth={1} />
      )}
      {framed && (template === "noir" || template === "ivory") && <DecoFrame stroke={metal} />}
      <g {...raised}>
        <Mark {...mark} {...(plaque ? { x: 88, y: 50, width: 164, height: 78 } : { x: 60, y: 34, width: 220, height: 104 })} align="middle" glossy={glossy && template === "ivory"} />
      </g>
      <Caps x={170} y={plaque ? 145 : 155} size={6.8} max={plaque ? 176 : 240} textAnchor="middle" fill={scheme.soft}>
        {details.tagline.trim() || details.website.trim()}
      </Caps>
      {(template === "noir" || template === "contour" || template === "ivory") && details.tagline.trim() && (
        <Fit font="fine" x={170} y={170} size={8} track={0.08} max={220} textAnchor="middle" fill={scheme.soft}>{details.website.trim()}</Fit>
      )}
    </>
  );
}
