export function supplierPath(key: string) {
  return `/incarichimetro?fornitore=${encodeURIComponent(key)}` as const;
}
