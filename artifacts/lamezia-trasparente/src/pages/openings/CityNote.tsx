import { SERVICE_NOTICE_META, isServiceNoticeCurrent, nextServiceNoticeBoundary } from "@/lib/serviceNoticeRegistry";
import { weekIndexAt, weeks } from "@/data/stagioni";
import { registro } from "@/data/terzoSettore";
import { useNow } from "@/lib/useNow";

/** Il valore del giorno accanto alle strade di Vivere Lamezia. */
export default function CityNote({ of }: { of: string }) {
  const now = useNow(of === "/avvisi" ? nextServiceNoticeBoundary() : undefined);
  if (of === "/avvisi") {
    const notices = SERVICE_NOTICE_META.filter(notice => isServiceNoticeCurrent(notice,now)).length;
    return notices === 1 ? "1 avviso" : notices ? `${notices} avvisi` : "Nessun avviso";
  }
  if (of === "/stagioni") {
    const { min, max } = weeks[weekIndexAt(now)];
    return `${Math.round(min)}–${Math.round(max)} °C, media storica`;
  }
  return `${registro.length} enti iscritti al RUNTS`;
}
