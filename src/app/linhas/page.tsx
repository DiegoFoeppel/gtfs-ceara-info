import type { Metadata } from "next";
import { RouteDirectory } from "@/components/line/route-directory";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { listRoutes } from "@/db/queries/routes";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Todas as linhas de ônibus de Fortaleza",
  description:
    "Lista das linhas de ônibus de Fortaleza por número, com origem, destino e horários de cada uma.",
  // A página inicial tem a mesma lista; é ela que deve ser indexada.
  alternates: { canonical: "/" },
};

export default async function RoutesPage() {
  const routes = await listRoutes();

  return (
    <>
      <PageBreadcrumbs trail={[{ label: "Início", href: "/" }]} current="Linhas" />
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">
        Linhas de ônibus de Fortaleza
      </h1>
      <p className="mt-2 text-muted-foreground">
        Busque pelo nome ou número para ver horários e paradas.
      </p>
      <RouteDirectory routes={routes} />
    </>
  );
}
