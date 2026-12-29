"use client";

import * as React from "react";
import { CalendarClock } from "lucide-react";

import { formatOrderBy, todayInDhaka } from "@/lib/occasions/dates";
import { AUDIENCES, type Audience } from "@/lib/occasions/types";
import { cn } from "@/lib/utils";

const AudienceContext = React.createContext<{ audience: Audience; setAudience: (next: Audience) => void } | null>(null);

function useAudience() {
  const value = React.useContext(AudienceContext);
  if (!value) throw new Error("Wrap occasion switches and panels in <AudienceProvider>.");
  return value;
}

/** Shares the Personal / Corporate choice between the hero date, the packages and the order steps. */
export function AudienceProvider({ initial, children }: { initial: Audience; children: React.ReactNode }) {
  const [audience, setAudience] = React.useState(initial);
  const value = React.useMemo(() => ({ audience, setAudience }), [audience]);
  return <AudienceContext value={value}>{children}</AudienceContext>;
}

export function AudienceSwitch({ label }: { label: string }) {
  const { audience, setAudience } = useAudience();
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg border border-hairline bg-surface p-1">
      {AUDIENCES.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={audience === option.value}
          onClick={() => setAudience(option.value)}
          className={cn(
            "min-h-11 rounded-md px-5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            audience === option.value ? "bg-teal text-surface" : "text-ink hover:text-teal",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Always in the HTML; hidden while the other order type is selected. */
export function AudiencePanel({ audience, children }: { audience: Audience; children: React.ReactNode }) {
  return <div hidden={useAudience().audience !== audience}>{children}</div>;
}

const noSubscription = () => () => {};

/** The order-by date for the selected order type. The date itself still counts; it hides the day after. */
export function OrderByDate({ dates, today }: { dates: Record<Audience, string | null>; today: string }) {
  const { audience } = useAudience();
  // The prerendered page can be a little old, so the browser checks the date again.
  const now = React.useSyncExternalStore(noSubscription, todayInDhaka, () => today);
  const date = dates[audience];
  if (!date || date < now) return null;
  return (
    <p className="inline-flex items-center gap-2 self-start rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink">
      <CalendarClock className="size-4 shrink-0 text-(--occasion-accent)" aria-hidden />
      <span>
        {audience === "corporate" ? "Corporate" : "Personal"} orders: order by{" "}
        <time dateTime={date} className="font-semibold">
          {formatOrderBy(date)}
        </time>
      </span>
    </p>
  );
}
