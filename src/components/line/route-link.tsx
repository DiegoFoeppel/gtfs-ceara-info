import Link from "next/link";
import { Badge } from "@/components/ui/badge";

type Props = { slug: string; code: string; name: string; detail?: string };

/** Item de lista que leva à página de uma linha. */
export function RouteLink({ slug, code, name, detail }: Props) {
  return (
    <Link
      href={`/linha/${slug}`}
      // Listas longas: sem pré-carregar centenas de páginas no celular.
      prefetch={false}
      className="flex items-start gap-3 py-3 hover:bg-muted/50"
    >
      <Badge className="min-w-12 tabular-nums">{code}</Badge>
      <span>
        <span className="font-medium">{name}</span>
        {detail && <span className="block text-sm text-muted-foreground">{detail}</span>}
      </span>
    </Link>
  );
}
