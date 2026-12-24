import type { Metadata } from "next";
import { IMPRINT_DE, IMPRINT_EN, type ImprintBlock } from "@/lib/imprint";

// The legal notice (Impressum), German and English, on a plain orange page.
export const metadata: Metadata = {
  title: "Imprint",
};

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

function Blocks({ blocks }: { blocks: ImprintBlock[] }) {
  return blocks.map((b) => (
    <section key={b.title} className="arq-imprint__block">
      <h2>{b.title}</h2>
      <p>{b.body}</p>
    </section>
  ));
}

export default function Imprint() {
  return (
    <main className="arq-imprint">
      <a className="arq-imprint__home" href={`${BASE}/`}>
        ← Arqus
      </a>
      <h1>Impressum / Imprint</h1>

      <div className="arq-imprint__cols">
        <div lang="de">
          <Blocks blocks={IMPRINT_DE} />
        </div>
        <div lang="en">
          <Blocks blocks={IMPRINT_EN} />
        </div>
      </div>
    </main>
  );
}
