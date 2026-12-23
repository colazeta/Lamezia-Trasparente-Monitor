import { cn } from "@/lib/utils";

/** Flat inks of the chiaroscuro sign, defined with the other tokens. */
const TONES = {
  paper: "hsl(var(--lumera-paper))",
  tone: "hsl(var(--lumera-tone))",
  mid: "hsl(var(--lumera-mid))",
  deep: "hsl(var(--lumera-deep))",
  ink: "hsl(var(--lumera-ink))",
  sun: "hsl(var(--lumera-sun))",
  warm: "hsl(var(--lumera-warm))",
} as const;

/**
 * The lumera: an oil lamp shaped like the Bastione di Malta, with its handle
 * and flame. Reduced drawing, readable from 28px up. The site files in
 * `public/` carry the other cuts: tab icon, one ink, full detail.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 3.5 45 45"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-8 w-8", className)}
      aria-hidden="true"
    >
      <path
        d="M32.5 23.4L34.1 22.4L35.8 21.7L37.6 21.4L39.4 21.6L41 22.2L42.4 23.5L43.3 25.1L43.7 27.2L43.5 29.2L42.9 30.8L42.1 32.1L41.1 33.2L39.9 34.1L38.7 34.7L37.4 35.2L36.1 35.6L34.8 35.9L34.4 36L33.6 33.4L33.6 33.4L34.8 32.9L35.9 32.4L36.9 31.9L37.8 31.4L38.5 30.9L39.1 30.2L39.6 29.6L39.9 28.8L40.1 27.7L40 26.6L39.7 25.8L39.3 25.3L38.7 24.9L37.9 24.7L36.9 24.7L35.7 24.9L34.5 25.4Z"
        fill={TONES.mid}
      />
      <path
        d="M36 22.5L37.6 22L39.2 22.1L40.7 22.6L42 23.7L42.9 25.3L43.2 27.2L42.9 29.1L42.3 30.5L41.4 31.6L41.4 31.6L41.9 30.3L42.2 29L42.3 27.2L42 25.6L41.3 24.3L40.3 23.4L39 22.8L37.6 22.5L36 22.5Z"
        fill={TONES.paper}
      />
      <path
        d="M1.1 40.8L18.3 46.5L18.4 35L18.4 22.1L3.7 20.4L3.7 31.7Z"
        fill={TONES.tone}
      />
      <path
        d="M18.3 46.5L36.4 41L33.8 31.8L33.8 20.5L18.4 22.1L18.4 35Z"
        fill={TONES.deep}
      />
      <path
        d="M12.6 44.6L18.3 46.5L18.4 35L13.5 33.9ZM13 40.4L11.3 40.2L9.7 40.1L8.1 40L6.6 40L6.6 40L8.1 41L9.7 41.8L11.3 42.7L13 43.5ZM13.5 35L12.4 35.1L11.4 35.2L10.4 35.3L9.4 35.6L9.4 35.6L10.4 36.4L11.4 37L12.4 37.6L13.5 38.2ZM14.2 34.1L18.4 35L18.4 26L14.2 25.4ZM14.3 30.6L13.9 30.8L13.5 31L13 31.2L12.6 31.6L12.6 31.6L13 32.1L13.5 32.5L13.9 32.9L14.3 33.3ZM14.3 26.2L13.9 26.4L13.5 26.7L13 26.9L12.6 27.3L12.6 27.3L13 27.8L13.5 28.2L13.9 28.6L14.3 28.9Z"
        fill={TONES.paper}
      />
      <path
        d="M33.7 41.8L36.4 41L33.8 31.8L31.5 32.3ZM33.3 37.8L32.3 38.4L31.2 39.1L30.2 39.7L29.1 40.6L29.1 40.6L30.2 40.8L31.2 40.9L32.3 40.9L33.3 40.9ZM32.2 33.1L31.5 33.6L30.8 34L30.2 34.6L29.5 35.3L29.5 35.3L30.2 35.6L30.8 35.8L31.5 36L32.2 36.2ZM31.9 32.2L33.8 31.8L33.8 23.9L31.9 24.2ZM32 28.8L31.6 29.2L31.2 29.5L30.9 30L30.5 30.5L30.5 30.5L30.9 30.8L31.2 31.1L31.6 31.3L32 31.5ZM32 24.8L31.6 25.2L31.2 25.5L30.9 25.9L30.5 26.4L30.5 26.4L30.9 26.8L31.2 27L31.6 27.3L32 27.5Z"
        fill={TONES.mid}
      />
      <path
        d="M2.1 36.5L3.6 37.2L5.1 37.9L6.7 38.6L8.3 39.5L8.3 39.5L6.7 39.5L5.1 39.3L3.6 39L2.1 38.8ZM3.3 32.2L4.3 32.6L5.4 33.1L6.4 33.6L7.5 34.2L7.5 34.2L6.4 34.4L5.4 34.4L4.3 34.3L3.3 34.3Z"
        fill={TONES.ink}
      />
      <path d="M3.7 23.9L18.4 26.1L18.4 22.1L3.7 20.4Z" fill={TONES.ink} />
      <path d="M18.4 26.1L33.8 24L33.8 20.5L18.4 22.1Z" fill={TONES.ink} />
      <path
        d="M3.8 22.8L5.1 23L4.3 20.7L3 20.6ZM6.6 23.2L8 23.4L7.1 21L5.8 20.9ZM9.6 23.6L11.1 23.8L10.2 21.4L8.7 21.2ZM12.8 24.1L14.3 24.3L13.4 21.8L11.9 21.6ZM16.1 24.5L17.8 24.7L16.9 22.1L15.3 22Z"
        fill={TONES.paper}
      />
      <path
        d="M19 24.7L20.7 24.5L21.6 22L19.9 22.2ZM22.6 24.3L24.2 24.1L25.1 21.6L23.5 21.8ZM26 23.9L27.5 23.7L28.4 21.3L26.9 21.4ZM29.2 23.5L30.7 23.3L31.5 20.9L30.1 21.1ZM32.3 23.1L33.6 22.9L34.5 20.6L33.1 20.8Z"
        fill={TONES.mid}
      />
      <path
        d="M8.7 32.4L8.7 27.8L9 26.5L9.6 25.5L10.5 25.3L11.4 25.8L12.1 27L12.4 28.5L12.4 33.2Z"
        fill={TONES.ink}
      />
      <path
        d="M9.2 31.8L9.2 27.8L9.4 26.8L9.9 26.2L10.5 26L11.2 26.4L11.7 27.2L11.9 28.3L11.9 32.4Z"
        fill={TONES.sun}
      />
      <path
        d="M24.7 33.3L24.7 28.5L24.9 27L25.6 25.9L26.6 25.3L27.6 25.6L28.2 26.5L28.5 27.9L28.5 32.5Z"
        fill={TONES.tone}
      />
      <path
        d="M25.2 32.5L25.2 28.3L25.4 27.2L25.9 26.4L26.6 26L27.3 26.2L27.8 26.9L28 27.9L28 31.9Z"
        fill={TONES.sun}
      />
      <path d="M1.1 19.2L18.3 20.9L36.4 19.2L19 17.9Z" fill={TONES.warm} />
      <path d="M1.1 20.7L18.3 22.7L18.3 20.9L1.1 19.2Z" fill={TONES.paper} />
      <path d="M18.3 22.7L36.4 20.7L36.4 19.2L18.3 20.9Z" fill={TONES.mid} />
      <path d="M14.2 19.2L18.6 19.6L18.6 17.4L14.2 17.1Z" fill={TONES.tone} />
      <path d="M18.6 19.6L23.2 19.2L23.2 17.1L18.6 17.4Z" fill={TONES.deep} />
      <g className="lumera-flame">
        <path
          d="M19.2 4.1C19.8 7.4 22.4 9.4 22.4 13.3C22.4 16 20.8 17.8 18.7 17.8C16.6 17.8 15 16 15 13.3C15 9.8 18.1 8 19.2 4.1Z"
          fill={TONES.sun}
        />
        <path
          d="M19 8.8C19.4 11.1 21.1 12.3 21.1 14.6C21.1 16.4 20.1 17.1 18.7 17.1C17.3 17.1 16.3 16.4 16.3 14.6C16.3 12.3 18.4 11.1 19 8.8Z"
          fill={TONES.warm}
        />
      </g>
    </svg>
  );
}

/** The name as it is always written: small article, capital L. */
export function LogoName() {
  return (
    <span className="whitespace-nowrap">
      <span className="font-medium text-brand">a</span> Lumera
    </span>
  );
}

export function Logo({
  className,
  textClassName,
  subtitle = true,
}: {
  className?: string;
  textClassName?: string;
  subtitle?: boolean;
}) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <LogoMark className="h-9 w-9 shrink-0" />
      <span className="flex min-w-0 flex-col leading-none">
        <span
          className={cn(
            "font-display font-semibold tracking-tight text-foreground",
            textClassName,
          )}
        >
          <LogoName />
        </span>
        {subtitle && (
          <span className="mt-1 hidden text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground sm:block">
            Osservatorio Civico Indipendente
          </span>
        )}
      </span>
    </span>
  );
}
