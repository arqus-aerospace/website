import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StealthJob } from "@/components/mirror/stealth";
import { NO_ROLE, jobAt, jobParams } from "@/lib/jobs";

// One Ashby role on the stealth prototype.
export const dynamicParams = false;
export function generateStaticParams() {
  return jobParams().map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: jobAt((await params).slug)?.title ?? "Open roles" };
}

export default async function MirrorStealthJob({ params }: Props) {
  const { slug } = await params;
  const job = jobAt(slug);
  if (!job && slug !== NO_ROLE) notFound();
  return <StealthJob job={job} />;
}
