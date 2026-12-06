import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SiteFrame from "@/components/site/frame";
import { MAIL } from "@/lib/site/media";

export const metadata: Metadata = {
  title: "Thesis",
  description:
    "Two hundred years ago, whoever controlled the seas controlled trade, power, and the future. Today, that high ground is moving to orbit.",
};

export default function ThesisPage() {
  return (
    <SiteFrame>
      <main id="content" className="site-sub">
        <article className="site-doc">
          <h1 className="site-h1">
            Building the
            <br />
            space arsenal.
          </h1>
          <div className="site-measure site-doc__intro">
            <p className="site-body">
              Two hundred years ago, whoever controlled the seas controlled trade, power, and the future.
            </p>
            <p className="site-body">
              Fifty years ago, the same was true of airspace, and the US spent roughly $2&nbsp;trillion on air dominance because the alternative was losing.
            </p>
            <p className="site-body">Today, that high ground is moving to orbit. And almost nobody has noticed.</p>
            <p className="site-body">
              Europe needs dominance in this final frontier. We&rsquo;re building the space arsenal.
            </p>
            <p className="site-doc__actions">
              <a className="site-btn site-btn--primary" href={MAIL}>
                Contact <ArrowRight aria-hidden="true" size={18} />
              </a>
              <Link href="/#guardian-fleet">See the fleet</Link>
            </p>
          </div>
        </article>
      </main>
    </SiteFrame>
  );
}
