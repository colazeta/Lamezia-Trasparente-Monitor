import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import {
  addFavorites,
  removeFavorite,
  useFavorites,
  type FavoriteKey,
} from "@/lib/favorites";
import "./favorites.css";

/** Il cuore accanto a una parola, un detto, una poesia o una leggenda. */
export function SaveButton({
  item,
  name,
}: {
  item: FavoriteKey;
  /** In a list: only the heart, and the name of the row for screen readers. */
  name?: string;
}) {
  const saved = useFavorites().includes(item);
  const [path, navigate] = useLocation();

  function toggle() {
    if (saved) return void removeFavorite(item);
    const kept = addFavorites([item]);
    if (path.startsWith("/preferiti")) return;
    toast(
      kept
        ? "Salvato nei preferiti"
        : "Salvato solo per questa visita: il browser non lo conserva",
      { action: { label: "Apri", onClick: () => navigate("/preferiti") } },
    );
  }

  return (
    <button
      type="button"
      className="save-button"
      data-saved={saved || undefined}
      data-compact={name ? true : undefined}
      aria-label={
        (saved ? "Salvato. Togli dai preferiti" : "Salva nei preferiti") +
        (name ? `: ${name}` : "")
      }
      onClick={toggle}
    >
      <Heart size={name ? 21 : 17} aria-hidden="true" />
      {!name && (saved ? "Salvato" : "Salva")}
    </button>
  );
}
