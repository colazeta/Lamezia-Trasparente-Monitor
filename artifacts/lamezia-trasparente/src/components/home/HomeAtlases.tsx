import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { AtlasGroups } from "@/components/atlas/AtlasGroups";
import type { AtlasStage } from "./HomeAtlasStage";
import { canAnimate } from "./motion/clock";

const HomeAtlasStage = lazy<ComponentType<AtlasStage>>(() =>
  import("./HomeAtlasStage").catch(() => ({ default: () => null })),
);

/** The list of the atlases, with a map that follows the one being read. */
export function HomeAtlases() {
  const nav = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [active, setActive] = useState("");
  useEffect(() => {
    if (!canAnimate || !nav.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        setNear(true);
      },
      { rootMargin: "900px" },
    );
    observer.observe(nav.current);
    return () => observer.disconnect();
  }, []);
  return (
    <nav
      ref={nav}
      className="home-atlases"
      data-stage={canAnimate || undefined}
      aria-labelledby="atlanti"
    >
      <h2 id="atlanti" tabIndex={-1}>
        Gli atlanti di Lamezia
      </h2>
      {canAnimate && (
        <div className="home-atlas-stage">
          {near && (
            <Suspense fallback={null}>
              <HomeAtlasStage list={nav} active={active} onActive={setActive} />
            </Suspense>
          )}
        </div>
      )}
      <div className="home-atlas-list">
        <AtlasGroups>
          {({ href, title, description, Icon }) => (
            <Link
              href={href}
              key={href}
              data-atlas={href}
              data-active={active === href || undefined}
            >
              <Icon size={24} strokeWidth={1.7} aria-hidden="true" />
              <span>
                <strong>{title}</strong>
                <small>{description}</small>
              </span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          )}
        </AtlasGroups>
      </div>
    </nav>
  );
}
