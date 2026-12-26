import { NextRequest, NextResponse } from "next/server";
import {
  CATEGORY_META,
  DESIGN_SYSTEMS,
  DESIGN_SYSTEM_STATS,
  filterDesignSystems,
  toDesignSystemSummary,
  type AestheticStyle,
  type DesignSystemCategory,
  type TokenStatus,
} from "@/lib/design-systems";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const category = (searchParams.get("category") || "all") as DesignSystemCategory | "all";
  const style = (searchParams.get("style") || "all") as AestheticStyle | "all";
  const status = (searchParams.get("status") || "all") as TokenStatus | "all";
  const query = searchParams.get("q") || searchParams.get("query") || "";

  const matched = filterDesignSystems(DESIGN_SYSTEMS, {
    category,
    style,
    status,
    query,
  }).map(toDesignSystemSummary);

  return NextResponse.json(
    {
      name: "kilo-ui-design-systems",
      stats: DESIGN_SYSTEM_STATS,
      categories: CATEGORY_META,
      count: matched.length,
      designSystems: matched,
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    }
  );
}
