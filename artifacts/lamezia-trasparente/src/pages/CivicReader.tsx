import { SectionCover } from "@/components/layout/SectionCover";
import { useLocation } from "wouter";
import { ArrowUp, ChevronDown, List } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import "./civicReader.css";

type ChapterProps = {
  id: string;
  title: string;
  label?: string;
  children: ReactNode;
};

export function Chapter({ id, title, children }: ChapterProps) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} tabIndex={-1}>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function CivicReader({
  title,
  intro,
  children,
}: {
  title: string;
  intro: ReactNode;
  children: ReactElement<ChapterProps>[];
}) {
  const [location] = useLocation();
  const page = useRef<HTMLDivElement>(null);
  const index = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [current, setCurrent] = useState(children[0].props.id);

  useEffect(() => {
    const nav = index.current!;
    const headings = Array.from(
      page.current!.querySelectorAll<HTMLElement>("h2[id]"),
    );
    let threshold = 0;
    function resize() {
      threshold =
        (parseFloat(getComputedStyle(nav).top) || 0) +
        (toggle.current?.offsetHeight ?? 0) +
        32;
      update();
    }
    let frame = 0;
    function update() {
      frame = 0;
      let id = headings[0].id;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > threshold) break;
        id = heading.id;
      }
      setCurrent(id);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    // Fragment navigation may have completed before this lazy route mounted.
    function followFragment() {
      const target = document.getElementById(window.location.hash.slice(1));
      if (
        !target ||
        !page.current?.contains(target) ||
        !target.matches("h1, h2")
      )
        return;
      setExpanded(false);
      target.focus({ preventScroll: true });
      target.scrollIntoView?.({ block: "start" });
    }
    followFragment();
    resize();
    window.addEventListener("hashchange", followFragment);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("hashchange", followFragment);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!expanded) return;
    function dismiss(event: Event) {
      if (!index.current?.contains(event.target as Node)) setExpanded(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [expanded]);

  return (
    <div className="civic-wrap civic-reader" ref={page}>
      <SectionCover title={title} section={location.replace(/\/$/, "") === "/metodologia" ? "dati" : "progetto"} titleId="v0-section-title">
        <p>{intro}</p>
      </SectionCover>
      <div className="reader-layout">
        <nav
          ref={index}
          className="reader-index"
          aria-label="Indice della pagina"
          onKeyDown={(event) => {
            if (event.key === "Escape" && expanded) {
              setExpanded(false);
              toggle.current?.focus();
            }
          }}
          onBlur={(event) => {
            if (
              event.relatedTarget &&
              !event.currentTarget.contains(event.relatedTarget)
            )
              setExpanded(false);
          }}
        >
          <button
            type="button"
            ref={toggle}
            aria-expanded={expanded}
            aria-controls="reader-chapters"
            onClick={() => setExpanded(!expanded)}
          >
            <List size={18} aria-hidden="true" />
            Indice della pagina
            <ChevronDown size={17} aria-hidden="true" />
          </button>
          <div id="reader-chapters">
            {children.map(({ props: { id, title, label } }, position) => (
              <a
                key={id}
                href={"#" + id}
                aria-current={current === id ? "location" : undefined}
                onClick={() => setExpanded(false)}
              >
                <span aria-hidden="true">
                  {String(position + 1).padStart(2, "0")}
                </span>
                {label ?? title}
              </a>
            ))}
          </div>
        </nav>
        <article className="reader-text" aria-labelledby="v0-section-title">
          {children}
          <a className="reader-return" href="#v0-section-title">
            <ArrowUp size={16} aria-hidden="true" /> Torna all’inizio
          </a>
        </article>
      </div>
    </div>
  );
}

export function ReaderScope({
  findItems,
  missingItems,
  sourceLimit,
}: {
  findItems: string[];
  missingItems: string[];
  sourceLimit: string;
}) {
  return (
    <details>
      <summary>Copertura, contenuti e limiti</summary>
      <h3>Cosa trovi qui</h3>
      <ul>
        {findItems.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h3>Cosa manca ancora</h3>
      <ul>
        {missingItems.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h3>Fonti e limiti</h3>
      <p>{sourceLimit}</p>
    </details>
  );
}
