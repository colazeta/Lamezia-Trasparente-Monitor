import { Link, useLocation, useSearch } from "wouter";
import { currentTab, destinations } from "./navState";
import "./branches.css";
import "./bottomBar.css";

export function BottomBar() {
  const [location] = useLocation();
  const tab = currentTab(location, useSearch());
  return (
    <nav className="civic-bar" aria-label="Navigazione principale">
      {destinations.map(({ tab: key, href, label, Icon }) => (
        <Link key={href} href={href} aria-current={tab === key ? "page" : undefined}>
          <Icon size={20} aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
