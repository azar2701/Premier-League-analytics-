import Link from "next/link";

const items = [
  ["/", "Overview"],
  ["/standings", "Standings"],
  ["/matches", "Matches"],
  ["/teams", "Teams"],
  ["/players", "Players"],
  ["/analysis", "Analysis"],
];

export default function SiteNav() {
  return <nav className="site-nav" aria-label="Main navigation">
    <Link href="/" className="nav-brand">PL <span>/</span> ANALYTICS</Link>
    <div className="nav-links">{items.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</div>
    <span className="nav-source">FREE DATA</span>
  </nav>;
}
