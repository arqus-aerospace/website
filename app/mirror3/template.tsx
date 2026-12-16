// A short fade between pages (opacity only: a transform would trap the fixed nav).
export default function Mirror3Template({ children }: { children: React.ReactNode }) {
  return <div className="mr-page">{children}</div>;
}
