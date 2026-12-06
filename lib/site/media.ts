const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const media = (path: string) => `${BASE}${path}`;

export const MAIL = "mailto:contact@arqusaerospace.com";

export const icon = media("/assets/site/marks/arqus-icon.png");

export const render = {
  hero: media("/assets/site/renders/hero-inspector.jpg"),
  craft: media("/assets/site/renders/statement-craft.jpg"),
  transfer: media("/assets/site/renders/statement-transfer.jpg"),
  earth: media("/assets/site/renders/statement-earth.jpg"),
  camera: media("/assets/site/renders/statement-camera.jpg"),
  shadowing: media("/assets/site/renders/behaviour-shadowing.jpg"),
  stalking: media("/assets/site/renders/behaviour-stalking.jpg"),
  grappling: media("/assets/site/renders/behaviour-grappling.jpg"),
  approach: media("/assets/site/renders/chain-approach.jpg"),
  detect: media("/assets/site/renders/chain-detect.jpg"),
  responder: media("/assets/site/renders/chain-responder.jpg"),
  lambert: media("/assets/site/renders/chain-transfer.jpg"),
  frame: media("/assets/site/renders/chain-frame.jpg"),
  review: media("/assets/site/renders/chain-review.jpg"),
  inspect: media("/assets/site/renders/chain-inspect.jpg"),
  fleet: media("/assets/site/renders/fleet-constellation.jpg"),
  earthcare: media("/assets/site/renders/earthcare-approach.jpg"),
  meteosat: media("/assets/site/renders/meteosat-approach.jpg"),
  safety: media("/assets/site/renders/safety-approach.jpg"),
  avionics: media("/assets/site/renders/role-avionics.jpg"),
  mechanical: media("/assets/site/renders/role-mechanical.jpg"),
  thermal: media("/assets/site/renders/role-thermal.jpg"),
  optics: media("/assets/site/renders/role-optics.jpg"),
  antenna: media("/assets/site/renders/role-antenna.jpg"),
  workshop: media("/assets/site/renders/role-workshop.jpg"),
  contact: media("/assets/site/renders/contact-banner.jpg"),
  footerLeft: media("/assets/site/renders/footer-left.jpg"),
  footerRight: media("/assets/site/renders/footer-right.jpg"),
  footerOrbit: media("/assets/site/renders/footer-orbit.jpg"),
};
