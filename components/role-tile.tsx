import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export type Role = { title: string; team: string; place: string; href: string; action: string; external?: boolean;
  /** which ways the role can be taken, e.g. "Internship / Thesis / Working Student" */
  format?: string };

/** One open role as a portrait tile: the team and the arrow top left, the
    place top right, the title and how it can be taken at the foot. The whole
    tile is the link: out to whoever is hiring for it, or in to the posting's
    own page (through Link, which knows the base path). */
export default function RoleTile({ role, index = 0 }: { role: Role; index?: number }) {
  const body = (
    <>
      <span className="arq-tile__top">
        <span className="arq-tile__team">
          <ArrowUpRight size={16} aria-hidden="true" className="arq-arrow arq-arrow--up" />
          <span className="arq-label">{role.team}</span>
        </span>
        <span className="arq-label arq-tile__place">{role.place}</span>
      </span>
      <span className="arq-tile__foot">
        <span className="arq-tile__title">{role.title}</span>
        {role.format ? <span className="arq-tile__format">{role.format}</span> : null}
        <span className="arq-label arq-label--accent arq-tile__action">{role.action.replace(/\s*→\s*$/, "")}</span>
      </span>
    </>
  );
  return (
    <li className="arq-tile" data-reveal="sequence" data-reveal-index={index % 4}>
      {role.external ? (
        <a className="arq-tile__link" href={role.href} target="_blank" rel="noopener noreferrer">
          {body}
        </a>
      ) : (
        <Link className="arq-tile__link" href={role.href}>
          {body}
        </Link>
      )}
    </li>
  );
}
