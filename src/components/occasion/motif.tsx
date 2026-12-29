import { Cake, Flower2, Gem, Gift, Heart, MoonStar, Sparkles, type LucideIcon } from "lucide-react";

/** One small motif per occasion; occasions added later in /admin get the gift icon. */
const MOTIFS: Record<string, LucideIcon> = {
  "ramadan-gifts": MoonStar,
  "eid-gifts": Sparkles,
  "valentines-day-gifts": Heart,
  "pohela-boishakh-gifts": Flower2,
  "birthday-gifts": Cake,
  "marriage-day-gifts": Gem,
};

export function OccasionMotif({ slug, className }: { slug: string; className?: string }) {
  const Icon = MOTIFS[slug] ?? Gift;
  return <Icon className={className} aria-hidden />;
}
