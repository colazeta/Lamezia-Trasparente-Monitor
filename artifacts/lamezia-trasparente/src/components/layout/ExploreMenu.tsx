import { useEffect, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { ChevronDown, Heart, LibraryBig, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { SheetOverlay } from "@/components/ui/sheet";
import { normalise, searchSections } from "@/components/search/sectionSearch";
import { BRANCHES, OFF_MENU } from "./branches";
import { findPlace } from "./navState";

const recentKey = "lumera:recent-sections";
const sections = BRANCHES.flatMap((branch) => branch.items);
const catalog = new Map(sections.map((item) => [item.href, item]));

function readRecent(): string[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(recentKey) ?? "[]");
    if (Array.isArray(saved))
      return saved.filter((href) => catalog.has(href)).slice(0, 3);
  } catch {
    // Browsers can disable session storage.
  }
  return [];
}

interface Props {
  current: boolean;
  location: string;
  search: string;
  children: ReactNode;
}

export function ExploreMenu({ current, location, search, children }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>(readRecent);
  const place = findPlace(location, search);
  const active = place?.item?.href;

  useEffect(() => {
    setOpen(false);
    setQuery("");
    if (!active || active === "/preferiti") return;
    // Keep only catalogue entries in this tab, never detail URLs or user queries.
    const next = [active, ...readRecent().filter((href) => href !== active)].slice(0, 3);
    setRecent(next);
    try {
      sessionStorage.setItem(recentKey, JSON.stringify(next));
    } catch {
      // Navigation works even without storage.
    }
  }, [active, location, search]);

  function changeOpen(value: boolean) {
    setOpen(value);
    if (!value) setQuery("");
  }
  const close = () => changeOpen(false);
  const term = normalise(query);
  const previous = recent.filter((href) => href !== active);
  const groups = BRANCHES.map((branch) => ({
    ...branch,
    items: branch.items.filter((item) =>
      term
        ? normalise([branch.label, item.label, item.description].join(" ")).includes(term)
        : item.href !== "/preferiti",
    ),
  })).filter((group) => group.items.length || normalise(group.label).includes(term));
  const other = term ? searchSections.filter((item) =>
    Object.prototype.hasOwnProperty.call(OFF_MENU, item.href) &&
    normalise(item.label + " " + item.keywords).includes(term),
  ) : [];
  const archive = !term || "archivio".includes(term);

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Trigger className="civic-explore-trigger" data-current={current || undefined}>
        {children}
      </Dialog.Trigger>
      <Dialog.Portal>
        <SheetOverlay className="civic-sheet-veil" />
        <Dialog.Content className="civic-sheet civic-explore">
          <div>
            <div className="civic-explore-head">
              <Dialog.Title>Esplora</Dialog.Title>
              <Dialog.Close className="civic-sheet-close" aria-label="Chiudi">
                <X size={22} aria-hidden="true" />
              </Dialog.Close>
              <Dialog.Description className="sr-only">
                Cerca una sezione o apri una raccolta.
              </Dialog.Description>
              <input type="search" aria-label="Cerca una sezione" placeholder="Cerca una sezione"
                value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
            {!term && (
              <>
                <Link href="/preferiti" onClick={close}>
                  <Heart size={18} aria-hidden="true" /> Preferiti
                </Link>
                {previous.length > 0 && (
                  <section>
                    <h3>Visitati di recente</h3>
                    {previous.map((href) => (
                      <Link key={href} href={href} onClick={close}>{catalog.get(href)?.label}</Link>
                    ))}
                  </section>
                )}
              </>
            )}
            {archive && (
              <Link href="/esplora" onClick={close}>
                <LibraryBig size={18} aria-hidden="true" /> Archivio
              </Link>
            )}
            {groups.map((group) => (
              <details key={group.slug + (term ? "-search" : "")}
                open={!!term || place?.branch.slug === group.slug}>
                <summary>
                  {group.label}
                  <ChevronDown size={19} aria-hidden="true" />
                </summary>
                <Link href={group.href} onClick={close}>Apri {group.label}</Link>
                {group.items.map(({ href, label }) => (
                  <Link key={href} href={href} onClick={close}
                    aria-current={active === href && place?.exact ? "page" : undefined}>
                    {label}
                  </Link>
                ))}
              </details>
            ))}
            {other.map(({ href, label }) => (
              <Link key={href} href={href} onClick={close}>{label}</Link>
            ))}
            {!archive && !groups.length && !other.length && (
              <p role="status">Nessuna sezione trovata</p>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
