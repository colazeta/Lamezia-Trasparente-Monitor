import { Link, useLocation, useSearch } from "wouter";
import { Participation } from "./Participation";
import { currentTab, destinations } from "./navState";
import "./branches.css";
import "./bottomBar.css";

const [today, atlas, archive, observatory] = destinations;

export function BottomBar() {
  const [location] = useLocation();
  const tab = currentTab(location, useSearch());
  const link = ({ tab: key, href, label, Icon }: (typeof destinations)[number]) => (
    <Link href={href} aria-current={tab === key ? "page" : undefined}>
      <Icon size={20} aria-hidden="true" />
      {label}
    </Link>
  );
  return (
    <nav className="civic-bar" aria-label="Navigazione principale">
      {link(today)}
      {link(atlas)}
      <Participation current={tab === "partecipa"} />
      {link(archive)}
      {link(observatory)}
    </nav>
  );
}
