import type { Metadata } from "next";
import styles from "./poster.module.css";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: { absolute: "Arqus Aerospace" },
  description: "You will never see us coming. Inspector spacecraft, and the software that flies them.",
  robots: { index: false, follow: false },
};

/**
 * Hero study, kept off the main pages. Paper, one red sentence, and a
 * notional satellite, smeared so it stays unclear.
 */
export default function PosterHero() {
  return (
    <main className={styles.poster}>
      <p className={styles.meta}>
        <a href={`${BASE}/`}>Arqus</a>
        <a href="mailto:contact@arqusaerospace.com?subject=Arqus">Contact</a>
      </p>
      <h1 className={styles.title}>
        <span>You</span>
        <span>Will</span>
        <span>Never</span>
        <span>See</span>
        <span>Us</span>
        <span>Coming</span>
      </h1>
      <img
        className={styles.sat}
        src={`${BASE}/assets/poster/satellite.png`}
        alt=""
        width={568}
        height={1200}
      />
    </main>
  );
}
