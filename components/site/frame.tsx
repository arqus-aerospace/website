import SiteFooter from "@/components/site/footer";
import SiteHeader from "@/components/site/header";
import SiteMotion from "@/components/site/motion";

export default function SiteFrame({
  overlay = false,
  children,
}: {
  overlay?: boolean;
  children: React.ReactNode;
}) {
  return (
    <>
      <a className="site-skip" href="#content">Skip to content</a>
      <SiteHeader overlay={overlay} />
      {children}
      <SiteFooter />
      <SiteMotion />
    </>
  );
}
