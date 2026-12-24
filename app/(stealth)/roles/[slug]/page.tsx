import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StealthJob } from "@/components/mirror/stealth";
import { NO_ROLE, jobAt, jobParams } from "@/lib/jobs";

// One Ashby role: its description mirrored here, Apply on Ashby. Out of search, like /roles.
export const dynamicParams = false;
export function generateStaticParams() {
  return jobParams().map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: jobAt((await params).slug)?.title ?? "Open roles",
    robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
    alternates: { canonical: null },
  };
}

export default async function Role({ params }: Props) {
  const { slug } = await params;
  const job = jobAt(slug);
  if (!job && slug !== NO_ROLE) notFound();
  return <StealthJob job={job} />;
}
