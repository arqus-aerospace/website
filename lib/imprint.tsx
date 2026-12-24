// The legal notice (Impressum), German and English: one source for every
// site that shows it (the live /imprint and the /mirror prototypes).

const DIRECTORS = "Marnix Meersman, Anton Liegert, Stijn Lafontaine";
const ODR = "https://ec.europa.eu/consumers/odr/";

export type ImprintBlock = { title: string; body: React.ReactNode };

const contact = (
  <>
    E-Mail: <a href="mailto:contact@arqusaerospace.com">contact@arqusaerospace.com</a>
    <br />
    Website: <a href="https://www.arqus.space/">https://www.arqus.space/</a>
  </>
);

export const IMPRINT_DE: ImprintBlock[] = [
  { title: "Angaben gemäß § 5 DDG:", body: <>Arqus GmbH<br />Landsberger Str. 366<br />80687 München<br />Deutschland</> },
  { title: "Vertreten durch die Geschäftsführer:", body: DIRECTORS },
  { title: "Kontakt:", body: contact },
  { title: "Registereintrag:", body: <>Eintragung im Handelsregister.<br />Registergericht: Amtsgericht München<br />Registernummer: HRB 314181</> },
  { title: "Umsatzsteuer-ID:", body: <>Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz:<br />DE464127677</> },
  { title: "Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV:", body: <>Arqus GmbH<br />Landsberger Str. 366<br />80687 München</> },
  {
    title: "EU-Streitbeilegung",
    body: (
      <>
        Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit: <a href={ODR}>{ODR}</a>.
        <br />
        Unsere E-Mail-Adresse finden Sie oben im Impressum.
      </>
    ),
  },
  { title: "Verbraucherstreitbeilegung", body: "Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen." },
];

export const IMPRINT_EN: ImprintBlock[] = [
  { title: "Information pursuant to § 5 DDG", body: <>Arqus GmbH<br />Landsberger Str. 366<br />80687 Munich<br />Germany</> },
  { title: "Represented by the Managing Directors:", body: DIRECTORS },
  { title: "Contact Information:", body: contact },
  {
    title: "Commercial Register:",
    body: (
      <>
        Registered in the Commercial Register (Handelsregister) of the local court (Amtsgericht) of Munich.
        <br />
        Registration Number: HRB 314181
      </>
    ),
  },
  {
    title: "VAT Identification Number:",
    body: (
      <>
        VAT identification number pursuant to § 27 a of the German Value Added Tax Act (Umsatzsteuergesetz):
        <br />
        DE464127677
      </>
    ),
  },
  { title: "Person Responsible for Content under § 18 Abs. 2 MStV:", body: <>Arqus GmbH<br />Landsberger Str. 366<br />80687 Munich</> },
  {
    title: "EU Dispute Resolution",
    body: (
      <>
        The European Commission provides a platform for online dispute resolution (ODR): <a href={ODR}>{ODR}</a>.
        <br />
        Our e-mail address can be found above in the legal notice.
      </>
    ),
  },
  { title: "Consumer Dispute Resolution:", body: "We are neither willing nor obliged to participate in dispute resolution proceedings before a consumer arbitration board." },
];
