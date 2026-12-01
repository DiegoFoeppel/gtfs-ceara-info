import Link from "next/link";
import { notFound } from "next/navigation";
import { listSourceDepartures } from "@/db/queries/gtfs-source";

export const dynamic = "force-dynamic";

export default async function TestRoutePage({
  params,
}: PageProps<"/teste/[routeId]">) {
  const { routeId } = await params;
  const groups = await listSourceDepartures(routeId);
  if (groups.length === 0) notFound();

  return (
    <>
      <Link href="/teste" className="text-sm underline">
        Voltar às linhas
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">Linha {routeId}</h1>
      {groups.map((group) => (
        <section
          key={`${group.shapeId}-${group.serviceId}-${group.origin}`}
          className="mt-4"
        >
          <h2 className="font-medium">
            {group.shapeId} · serviço {group.serviceId} · saindo de{" "}
            {group.origin}
          </h2>
          <p className="mt-1 text-sm tabular-nums">{group.times.join("  ")}</p>
        </section>
      ))}
    </>
  );
}
