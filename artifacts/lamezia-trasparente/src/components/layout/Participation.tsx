import { useState } from "react";
import { Link } from "wouter";
import { ChevronRight, Plus, X } from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetDescription,
  SheetOverlay,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import * as SheetPrimitive from "@radix-ui/react-dialog";
import picture from "@/assets/raccolte/partecipa.webp";
import { PARTICIPATION } from "./branches";

const ACTIONS = PARTICIPATION.items.slice(0, 3);

/** The participation button in the desktop header or mobile bar, with the three things a citizen can start. */
export function Participation({ current }: { current: boolean }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="civic-participate"
          aria-label="Partecipa"
          data-current={current || undefined}
        >
          <Plus size={21} strokeWidth={2.3} aria-hidden="true" />
          <span className="hidden min-[1120px]:inline">Partecipa</span>
        </button>
      </SheetTrigger>
      <SheetPortal>
        <SheetOverlay className="civic-sheet-veil" />
        <SheetPrimitive.Content className="civic-sheet">
          <img src={picture} width={640} height={560} alt="" />
          <SheetClose asChild>
            <button type="button" className="civic-sheet-close" aria-label="Chiudi">
              <X size={22} aria-hidden="true" />
            </button>
          </SheetClose>
          <div>
            <SheetTitle>{PARTICIPATION.label}</SheetTitle>
            <SheetDescription className="sr-only">
              Scegli da dove cominciare
            </SheetDescription>
            <ul>
              {ACTIONS.map(({ href, label, description }) => (
                <li key={href}>
                  <Link href={href} className="civic-row" onClick={close}>
                    <span>
                      <strong>{label}</strong>
                      <small>{description}</small>
                    </span>
                    <ChevronRight size={19} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href={PARTICIPATION.href}
              className="civic-sheet-more"
              onClick={close}
            >
              Tutto su Partecipa
            </Link>
          </div>
        </SheetPrimitive.Content>
      </SheetPortal>
    </Sheet>
  );
}
