import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Shell from "@/components/mirror/shell";
import { JobDetail } from "@/components/mirror/job";
import { r } from "@/lib/mirror/content";
import { NO_ROLE, jobAt, jobParams } from "@/lib/jobs";

// One Ashby role under the prototype's careers page: /mirror/careers/<role>.
// Only careers has children; every other page stays a single slug.
export const dynamicParams = false;
export function generateStaticParams() {
  return jobParams().map((job) => ({ slug: "careers", job }));
}

type Props = { params: Promise<{ slug: string; job: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: jobAt((await params).job)?.title ?? "Open roles" };
}

export default async function MirrorCareersJob({ params }: Props) {
  const { slug, job: jobSlug } = await params;
  const job = jobAt(jobSlug);
  if (slug !== "careers" || (!job && jobSlug !== NO_ROLE)) notFound();
  return (
    <Shell nav="light">
      <JobDetail job={job} back={`${r("careers")}#roles`} />
    </Shell>
  );
}
