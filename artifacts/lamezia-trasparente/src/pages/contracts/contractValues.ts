import { civilDayKey } from "@/components/civic/CivicDateStamp";

const readers = {
  short: new Intl.DateTimeFormat("it-IT", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }),
  long: new Intl.DateTimeFormat("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }),
  updated: new Intl.DateTimeFormat("it-IT", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Rome",
  }),
  fractionalEuro: new Intl.NumberFormat("it-IT", {
    style: "currency", useGrouping: "always",
    currency: "EUR",
  }),
  euro: new Intl.NumberFormat("it-IT", {
    style: "currency", useGrouping: "always",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }),
};

export function formatDate(
  value: string | null | undefined,
  width: "short" | "long" = "long",
) {
  const day = civilDayKey(value);
  return day ? readers[width].format(new Date(day)) : "—";
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return "—";
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? readers.updated.format(timestamp) : "—";
}

export function formatEuro(value: number) {
  return (Number.isInteger(value) ? readers.euro : readers.fractionalEuro).format(value);
}
