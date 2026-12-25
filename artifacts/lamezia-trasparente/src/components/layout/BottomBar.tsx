import { CalendarDays, LibraryBig } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import { currentTab } from "./navState";
import { Participation } from "./Participation";
import "./branches.css";
import "./bottomBar.css";

/** Phone and tablet navigation: today, take part, explore. */
export function BottomBar() {
  const [location] = useLocation();
  const tab = currentTab(location, useSearch());
  return (
    <nav className="civic-bar" aria-label="Navigazione principale">
      <Link href="/" aria-current={tab === "oggi" ? "page" : undefined}>
        <CalendarDays size={22} aria-hidden="true" />
        Oggi
      </Link>
      <Participation current={tab === "partecipa"} />
      <Link
        href="/esplora"
        aria-current={tab === "esplora" ? "page" : undefined}
      >
        <LibraryBig size={22} aria-hidden="true" />
        Esplora
      </Link>
    </nav>
  );
}
