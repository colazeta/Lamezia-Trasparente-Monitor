import { Snowflake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setSnow, useSnow } from "@/lib/snow";

/** Nella testata, finché nevica. La scelta resta salvata nel browser. */
export function SnowToggle() {
  const falling = useSnow();
  const label = falling ? "Ferma la neve" : "Fai nevicare";
  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={label}
      title={label}
      onClick={() => setSnow(!falling)}
    >
      <Snowflake
        className={
          falling
            ? "h-[1.15rem] w-[1.15rem] text-primary"
            : "h-[1.15rem] w-[1.15rem] opacity-60"
        }
      />
    </Button>
  );
}
