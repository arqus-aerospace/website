import type { Metadata } from "next";
import { Inter, Instrument_Serif } from "next/font/google";
import "./globals.css";
// the mirror grammar (all .mr-* classes), here too so the root 404 is styled
import "@/components/mirror/mirror.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const SITE_URL = "https://arqusaerospace.com";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: {
    default: "Arqus Aerospace",
    template: "%s | Arqus Aerospace",
  },
  description:
    "Europe's guardian in orbit. Arqus Aerospace watches what moves in space, so Europe can act early and calmly. Based in Munich.",
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  authors: [{ name: "Arqus Aerospace" }],
  creator: "Arqus Aerospace",
  publisher: "Arqus Aerospace",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Arqus Aerospace",
    title: "Arqus Aerospace",
    description:
      "Europe's guardian in orbit. Arqus Aerospace watches what moves in space, so Europe can act early and calmly. Based in Munich.",
    images: [
      {
        url: "/logo/icon.png",
        width: 512,
        height: 512,
        alt: "Arqus Aerospace",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Arqus Aerospace",
    description:
      "Europe's guardian in orbit. Arqus Aerospace watches what moves in space, so Europe can act early and calmly. Based in Munich.",
    images: ["/logo/icon.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    // the Arqus wordmark, bone on the brand black; the PNG for browsers without SVG icons
    icon: [
      { url: `${BASE}/logo/favicon.svg`, type: "image/svg+xml" },
      { url: `${BASE}/logo/icon.png`, type: "image/png", sizes: "512x512" },
    ],
    apple: `${BASE}/logo/icon.png`,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Arqus Aerospace",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo/icon.png`,
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Munich",
        addressCountry: "DE",
      },
      contactPoint: {
        "@type": "ContactPoint",
        email: "contact@arqusaerospace.com",
        contactType: "general",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Arqus Aerospace",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrumentSerif.variable}`}
      // /mirror marks <html> before paint to arm its scroll reveals
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
