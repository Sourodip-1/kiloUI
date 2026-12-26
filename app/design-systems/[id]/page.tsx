import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DESIGN_SYSTEMS, getDesignSystemById } from "@/lib/design-systems";
import { DesignSystemDetail } from "@/components/design-systems/design-system-detail";

export function generateStaticParams() {
  return DESIGN_SYSTEMS.map((system) => ({ id: system.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const system = getDesignSystemById(id);
  if (!system) {
    return { title: "Design System Not Found" };
  }
  return {
    title: `${system.company} ${system.name} Design System`,
    description: system.summary,
  };
}

export default async function DesignSystemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const system = getDesignSystemById(id);
  if (!system) {
    notFound();
  }
  return <DesignSystemDetail system={system} />;
}
