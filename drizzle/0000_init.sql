CREATE SCHEMA "transit";
--> statement-breakpoint
CREATE TYPE "transit"."day_type" AS ENUM('weekday', 'saturday', 'sunday');--> statement-breakpoint
CREATE TYPE "transit"."direction" AS ENUM('outbound', 'inbound');--> statement-breakpoint
CREATE TABLE "transit"."agencies" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"valid_from" date NOT NULL,
	"valid_until" date NOT NULL,
	"imported_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "transit"."departures" (
	"direction_id" integer NOT NULL,
	"day_type" "transit"."day_type" NOT NULL,
	"origin_stop_id" integer NOT NULL,
	"minutes" smallint NOT NULL,
	CONSTRAINT "departures_direction_id_day_type_origin_stop_id_minutes_pk" PRIMARY KEY("direction_id","day_type","origin_stop_id","minutes")
);
--> statement-breakpoint
CREATE TABLE "transit"."direction_stops" (
	"direction_id" integer NOT NULL,
	"position" smallint NOT NULL,
	"stop_id" integer NOT NULL,
	CONSTRAINT "direction_stops_direction_id_position_pk" PRIMARY KEY("direction_id","position")
);
--> statement-breakpoint
CREATE TABLE "transit"."holidays" (
	"agency_id" text NOT NULL,
	"date" date NOT NULL,
	"day_type" "transit"."day_type" NOT NULL,
	CONSTRAINT "holidays_agency_id_date_pk" PRIMARY KEY("agency_id","date")
);
--> statement-breakpoint
CREATE TABLE "transit"."route_directions" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "transit"."route_directions_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"route_id" integer NOT NULL,
	"direction" "transit"."direction" NOT NULL,
	"origin_name" text NOT NULL,
	"destination_name" text NOT NULL,
	CONSTRAINT "route_directions_route_direction_unique" UNIQUE("route_id","direction")
);
--> statement-breakpoint
CREATE TABLE "transit"."routes" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "transit"."routes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"agency_id" text NOT NULL,
	"gtfs_id" text NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	CONSTRAINT "routes_slug_unique" UNIQUE("slug"),
	CONSTRAINT "routes_agency_gtfs_unique" UNIQUE("agency_id","gtfs_id")
);
--> statement-breakpoint
CREATE TABLE "transit"."stops" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "transit"."stops_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"agency_id" text NOT NULL,
	"gtfs_id" text NOT NULL,
	"name" text NOT NULL,
	"street_id" integer,
	"terminal_id" integer,
	CONSTRAINT "stops_agency_gtfs_unique" UNIQUE("agency_id","gtfs_id")
);
--> statement-breakpoint
CREATE TABLE "transit"."street_routes" (
	"street_id" integer NOT NULL,
	"route_id" integer NOT NULL,
	CONSTRAINT "street_routes_street_id_route_id_pk" PRIMARY KEY("street_id","route_id")
);
--> statement-breakpoint
CREATE TABLE "transit"."streets" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "transit"."streets_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	"slug" text NOT NULL,
	CONSTRAINT "streets_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "transit"."terminal_routes" (
	"terminal_id" integer NOT NULL,
	"route_id" integer NOT NULL,
	CONSTRAINT "terminal_routes_terminal_id_route_id_pk" PRIMARY KEY("terminal_id","route_id")
);
--> statement-breakpoint
CREATE TABLE "transit"."terminals" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "transit"."terminals_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	"slug" text NOT NULL,
	CONSTRAINT "terminals_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "transit"."departures" ADD CONSTRAINT "departures_direction_id_route_directions_id_fk" FOREIGN KEY ("direction_id") REFERENCES "transit"."route_directions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transit"."departures" ADD CONSTRAINT "departures_origin_stop_id_stops_id_fk" FOREIGN KEY ("origin_stop_id") REFERENCES "transit"."stops"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transit"."direction_stops" ADD CONSTRAINT "direction_stops_direction_id_route_directions_id_fk" FOREIGN KEY ("direction_id") REFERENCES "transit"."route_directions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transit"."direction_stops" ADD CONSTRAINT "direction_stops_stop_id_stops_id_fk" FOREIGN KEY ("stop_id") REFERENCES "transit"."stops"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transit"."holidays" ADD CONSTRAINT "holidays_agency_id_agencies_id_fk" FOREIGN KEY ("agency_id") REFERENCES "transit"."agencies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transit"."route_directions" ADD CONSTRAINT "route_directions_route_id_routes_id_fk" FOREIGN KEY ("route_id") REFERENCES "transit"."routes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transit"."routes" ADD CONSTRAINT "routes_agency_id_agencies_id_fk" FOREIGN KEY ("agency_id") REFERENCES "transit"."agencies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transit"."stops" ADD CONSTRAINT "stops_agency_id_agencies_id_fk" FOREIGN KEY ("agency_id") REFERENCES "transit"."agencies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transit"."stops" ADD CONSTRAINT "stops_street_id_streets_id_fk" FOREIGN KEY ("street_id") REFERENCES "transit"."streets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transit"."stops" ADD CONSTRAINT "stops_terminal_id_terminals_id_fk" FOREIGN KEY ("terminal_id") REFERENCES "transit"."terminals"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transit"."street_routes" ADD CONSTRAINT "street_routes_street_id_streets_id_fk" FOREIGN KEY ("street_id") REFERENCES "transit"."streets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transit"."street_routes" ADD CONSTRAINT "street_routes_route_id_routes_id_fk" FOREIGN KEY ("route_id") REFERENCES "transit"."routes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transit"."terminal_routes" ADD CONSTRAINT "terminal_routes_terminal_id_terminals_id_fk" FOREIGN KEY ("terminal_id") REFERENCES "transit"."terminals"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transit"."terminal_routes" ADD CONSTRAINT "terminal_routes_route_id_routes_id_fk" FOREIGN KEY ("route_id") REFERENCES "transit"."routes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "routes_code_idx" ON "transit"."routes" USING btree ("code");--> statement-breakpoint
CREATE INDEX "stops_street_idx" ON "transit"."stops" USING btree ("street_id");--> statement-breakpoint
CREATE INDEX "stops_terminal_idx" ON "transit"."stops" USING btree ("terminal_id");--> statement-breakpoint
CREATE INDEX "street_routes_route_idx" ON "transit"."street_routes" USING btree ("route_id");--> statement-breakpoint
CREATE INDEX "terminal_routes_route_idx" ON "transit"."terminal_routes" USING btree ("route_id");