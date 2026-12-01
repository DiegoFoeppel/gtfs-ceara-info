/**
 * Consultas TEMPORÁRIAS direto no GTFS de origem, só para a página `/teste`.
 * Somente leitura. Remover junto com a página quando a conferência acabar.
 */
import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";

type SourceRoute = { routeId: string; code: string; name: string };

type SourceDepartures = {
  shapeId: string;
  serviceId: string;
  origin: string;
  times: string[];
};

export async function listSourceRoutes(): Promise<SourceRoute[]> {
  const result = await db.execute<SourceRoute>(sql`
    select route_id as "routeId", route_short_name as "code",
           route_long_name as "name"
    from gtfs_fortaleza.routes
    order by route_id
  `);
  return result.rows;
}

export async function listSourceDepartures(
  routeId: string,
): Promise<SourceDepartures[]> {
  const result = await db.execute<SourceDepartures>(sql`
    with first_stop as (
      select distinct on (st.trip_id)
             t.shape_id, t.service_id, st.stop_id, st.departure_time
      from gtfs_fortaleza.trips t
      join gtfs_fortaleza.stop_times st on st.trip_id = t.trip_id
      where t.route_id = ${routeId}
      order by st.trip_id, st.stop_sequence
    )
    select f.shape_id as "shapeId", f.service_id as "serviceId",
           s.stop_name as "origin",
           array_agg(distinct left(f.departure_time, 5)
                     order by left(f.departure_time, 5)) as "times"
    from first_stop f
    join gtfs_fortaleza.stops s on s.stop_id = f.stop_id
    group by 1, 2, 3
    order by 1, 2, 3
  `);
  return result.rows;
}
