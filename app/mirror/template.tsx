// Re-mounts on every navigation inside /mirror: a short fade between pages.
// Opacity only: a transform here would trap the fixed nav.
export default function MirrorTemplate({ children }: { children: React.ReactNode }) {
  return <div className="mr-page">{children}</div>;
}
