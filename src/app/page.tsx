import { site } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">{site.name}</h1>
      <p className="mt-2 text-muted-foreground">{site.description}</p>
      <p className="mt-4">Em construção.</p>
    </>
  );
}
