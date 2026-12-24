// The legal notice in the /mirror grammar, for both prototypes: a short black
// head, then German and English side by side on sand, each entry a numbered
// row like the job facts. The text itself lives in lib/imprint.tsx.

import { IMPRINT_DE, IMPRINT_EN, type ImprintBlock } from "@/lib/imprint";

const pad = (n: number) => String(n).padStart(2, "0");

function Column({ lang, label, blocks }: { lang: string; label: string; blocks: ImprintBlock[] }) {
  return (
    <div lang={lang} className="mr-imprint__col">
      <span className="mr-eyebrow">{label}</span>
      <dl className="mr-imprint__list">
        {blocks.map((b, i) => (
          <div key={b.title}>
            <dt className="mr-num">
              {pad(i + 1)} <i>/</i> {b.title.replace(/:$/, "")}
            </dt>
            <dd>{b.body}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ImprintBody() {
  return (
    <>
      <section className="mr-band mr-pagehero" data-tone="black">
        <div className="mr-wrap">
          <span className="mr-eyebrow">Legal notice</span>
          <h1 className="mr-display">Imprint</h1>
          <p className="mr-lede">Arqus GmbH, Landsberger Str. 366, 80687 Munich</p>
        </div>
      </section>
      <section className="mr-band" data-tone="sand">
        <div className="mr-wrap mr-imprint">
          <Column lang="de" label="Impressum" blocks={IMPRINT_DE} />
          <Column lang="en" label="Imprint" blocks={IMPRINT_EN} />
        </div>
      </section>
    </>
  );
}
