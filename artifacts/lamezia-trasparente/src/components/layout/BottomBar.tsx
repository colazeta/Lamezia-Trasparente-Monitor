import { Link, useLocation, useSearch } from "wouter";
import { Menu } from "lucide-react";
import { Participation } from "./Participation";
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
      <Link
        href={today.href}
        aria-current={
          tab === "oggi" && !location.startsWith("/esplora")
            ? "page"
            : undefined
        }
      >
        <today.Icon size={21} aria-hidden="true" />
        {today.label}
      </Link>
      <Participation current={tab === "partecipa"} />
      <Link
        href="/esplora"
        aria-current={
          location.startsWith("/esplora") ||
          (!!tab && tab !== "oggi" && tab !== "partecipa")
            ? "page"
            : undefined
        }
      >
        <Menu size={21} aria-hidden="true" />
        Esplora
      </Link>
    </nav>
  );
}
