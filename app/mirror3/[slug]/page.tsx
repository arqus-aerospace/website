import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Shell3 from "@/components/mirror3/shell";
import { PAGES, pageAt } from "@/lib/mirror/content";

export const dynamicParams = false;
export function generateStaticParams() {
  return PAGES.filter((p) => p.path).map((p) => ({ slug: p.path }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = pageAt((await params).slug);
  return p ? { title: p.title, description: p.description } : {};
}

export default async function Mirror3Page({ params }: Props) {
  const p = pageAt((await params).slug);
  if (!p) notFound();
  return <Shell3 page={p} />;
}
