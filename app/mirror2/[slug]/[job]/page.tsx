import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Shell2, { ROOT2 } from "@/components/mirror2/shell";
import JobDetail2 from "@/components/mirror2/job";
import { NO_ROLE, jobAt, jobParams } from "@/lib/jobs";

export const dynamicParams = false;
export function generateStaticParams() {
  return jobParams().map((job) => ({ slug: "careers", job }));
}

type Props = { params: Promise<{ slug: string; job: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: jobAt((await params).job)?.title ?? "Open roles" };
}

export default async function Mirror2CareersJob({ params }: Props) {
  const { slug, job: jobSlug } = await params;
  const job = jobAt(jobSlug);
  if (slug !== "careers" || (!job && jobSlug !== NO_ROLE)) notFound();
  return (
    <Shell2>
      <JobDetail2 job={job} back={`${ROOT2}/careers#roles`} />
    </Shell2>
  );
}
