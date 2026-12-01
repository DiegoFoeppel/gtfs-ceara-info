import type { Metadata } from "next";
import { RouteDirectory } from "@/components/line/route-directory";
import { listRoutes } from "@/db/queries/routes";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: { absolute: "Ônibus de Fortaleza: linhas e horários" },
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const routes = await listRoutes();

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">
        Linhas e horários de ônibus de Fortaleza
      </h1>
      <p className="mt-2 text-muted-foreground">
        Busque pelo nome ou número para ver horários e paradas.
      </p>
      <RouteDirectory routes={routes} />
    </>
  );
}
