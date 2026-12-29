import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function OccasionPageHeader({ title, subtitle, back }: {
  title: string;
  subtitle?: string;
  back: { href: string; label: string };
}) {
  return (
    <div className="mb-6">
      <Link
        href={back.href}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition hover:text-teal"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> {back.label}
      </Link>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">{title}</h1>
      {subtitle && <p className="mt-0.5 font-mono text-sm text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

export function PublishedBadge({ published }: { published: boolean }) {
  return <Badge variant={published ? "default" : "outline"}>{published ? "Published" : "Draft"}</Badge>;
}

export function PublishButton({ id, name, published, action }: {
  id: string;
  name: string;
  published: boolean;
  action: (formData: FormData) => Promise<void>;
}) {
  const label = published ? "Unpublish" : "Publish";
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="published" value={String(!published)} />
      <Button type="submit" variant="outline" size="sm" aria-label={`${label} ${name}`}>
        {label}
      </Button>
    </form>
  );
}
