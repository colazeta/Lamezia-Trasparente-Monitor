import { visibleServices } from "@/components/CivicServiceNotices";
import { weekIndexAt, weeks } from "@/data/stagioni";
import { registro } from "@/data/terzoSettore";
import { useNow } from "@/lib/useNow";

/** Il valore del giorno accanto alle strade di Vivere Lamezia. */
export default function CityNote({ of }: { of: string }) {
  const now = useNow();
  if (of === "/avvisi") {
    const notices = visibleServices(now).length;
    return notices === 1 ? "1 avviso" : notices ? `${notices} avvisi` : "Nessun avviso";
  }
  if (of === "/stagioni") {
    const { min, max } = weeks[weekIndexAt(now)];
    return `${Math.round(min)}–${Math.round(max)} °C, media storica`;
  }
  return `${registro.length} enti iscritti al RUNTS`;
}
