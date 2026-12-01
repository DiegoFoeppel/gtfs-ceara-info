import Link from "next/link";
import { listSourceRoutes } from "@/db/queries/gtfs-source";

export const dynamic = "force-dynamic";

export default async function TestPage() {
  const routes = await listSourceRoutes();

  return (
    <>
      <h1 className="text-2xl font-semibold">Teste: GTFS atual</h1>
      <p className="mt-2 text-muted-foreground">
        {routes.length} linhas lidas direto de <code>gtfs_fortaleza</code>, sem
        tratamento.
      </p>
      <ul className="mt-4 divide-y">
        {routes.map((route) => (
          <li key={route.routeId}>
            <Link
              href={`/teste/${route.routeId}`}
              prefetch={false}
              className="block py-2 hover:underline"
            >
              <strong>{route.code}</strong> {route.name}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
