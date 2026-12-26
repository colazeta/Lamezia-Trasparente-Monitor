import { Link, useLocation, useSearch } from "wouter";
import { Menu } from "lucide-react";
import { Participation } from "./Participation";
import { ExploreMenu } from "./ExploreMenu";
import { currentTab, destinations } from "./navState";
import "./branches.css";
import "./bottomBar.css";

const [today] = destinations;

export function BottomBar() {
  const [location] = useLocation();
  const search = useSearch();
  const tab = currentTab(location, search);
  return (
    <nav className="civic-bar" aria-label="Navigazione principale">
      <Link href={today.href} aria-current={tab === "oggi" ? "page" : undefined}>
        <today.Icon size={21} aria-hidden="true" />
        {today.label}
      </Link>
      <Participation current={tab === "partecipa"} />
      <ExploreMenu
        current={!!tab && tab !== "oggi" && tab !== "partecipa"}
        location={location}
        search={search}
      >
        <Menu size={21} aria-hidden="true" />
        Esplora
      </ExploreMenu>
    </nav>
  );
}
