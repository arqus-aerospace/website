import SiteNav from "@/components/site-nav";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// The bar over the stealth pages: the wordmark, the open roles (a page of
// their own, out of search) and Contact, which runs down to the footer.
export default function StealthNav() {
  return <SiteNav items={[{ label: "Open roles", href: `${BASE}/roles` }]} logoHref={`${BASE}/`} />;
}
