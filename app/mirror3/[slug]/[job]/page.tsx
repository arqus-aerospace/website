import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Shell3, { ROOT3 } from "@/components/mirror3/shell";
import JobDetail3 from "@/components/mirror3/job";
import { NO_ROLE, jobAt, jobParams } from "@/lib/jobs";

export const dynamicParams = false;
export function generateStaticParams() {
  return jobParams().map((job) => ({ slug: "careers", job }));
}

type Props = { params: Promise<{ slug: string; job: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: jobAt((await params).job)?.title ?? "Open roles" };
}

export default async function Mirror3CareersJob({ params }: Props) {
  const { slug, job: jobSlug } = await params;
  const job = jobAt(jobSlug);
  if (slug !== "careers" || (!job && jobSlug !== NO_ROLE)) notFound();
  return (
    <Shell3>
      <JobDetail3 job={job} back={`${ROOT3}/careers#roles`} />
    </Shell3>
  );
}
