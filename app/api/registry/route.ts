import { NextResponse } from "next/server";
import { REGISTRY_META } from "@/registry/registry-meta";

export async function GET() {
  const list = Object.values(REGISTRY_META).map((item) => ({
    name: item.name,
    title: item.title,
    category: item.category,
    type: item.type || "components:ui",
    tags: item.tags || [],
    description: item.description,
    dependencies: item.dependencies,
  }));

  return NextResponse.json(
    {
      name: "kilo-ui",
      version: "1.48.0",
      description: "Official Kilo UI Component Registry",
      components: list,
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    }
  );
}
