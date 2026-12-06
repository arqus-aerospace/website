import type { Metadata } from "next";
import Link from "next/link";
import LaunchShell, { Arrow, EMAIL } from "@/components/launch/shell";

export const metadata: Metadata = {
  title: "Thesis",
  description:
    "Two hundred years ago, whoever controlled the seas controlled trade, power, and the future. Today, that high ground is moving to orbit.",
};

export default function ThesisPage() {
  return (
    <LaunchShell theme="archival">
      <main className="lp-page lp-thesis-page">
        <h1 className="lp-display lp-display--xl" data-reveal>
          Building the
          <br />
          space arsenal.
        </h1>
        <div className="lp-thesis-page__body">
          <p className="lp-thesis-page__lead" data-reveal>
            Two hundred years ago, whoever controlled the seas controlled trade, power, and the future.
          </p>
          <p data-reveal>
            Fifty years ago, the same was true of airspace, and the US spent roughly $2&nbsp;trillion on air
            dominance because the alternative was losing.
          </p>
          <p data-reveal>Today, that high ground is moving to orbit. And almost nobody has noticed.</p>
          <p className="lp-thesis-page__lead" data-reveal>
            Europe needs dominance in this final frontier. We&rsquo;re building the space arsenal.
          </p>
          <div className="lp-thesis-page__actions">
            <a className="lp-button lp-button--solid" href={`mailto:${EMAIL}`}>
              Get in touch
            </a>
            <Link href="/#fleet" className="lp-link">
              See the fleet <Arrow />
            </Link>
          </div>
        </div>
      </main>
    </LaunchShell>
  );
}
