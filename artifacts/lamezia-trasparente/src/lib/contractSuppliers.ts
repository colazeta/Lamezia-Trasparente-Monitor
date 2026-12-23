import { companyName } from "./companyName";
import type { ContractReference } from "./contractIndex";

const letters = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toLocaleLowerCase("it");

// The same company can come from an act or from ANAC with different spelling.
export function supplierId(
  ref?: ContractReference | null,
  local?: string | null,
) {
  const name = ref?.suppliers?.[0]?.name ?? local;
  return name ? letters(name) : null;
}

export function supplierNames(ref?: ContractReference | null) {
  return ref?.suppliers?.map(({ name }) => companyName(name)) ?? [];
}

export function supplierLine(
  ref?: ContractReference | null,
  local?: string | null,
) {
  const names = supplierNames(ref);
  if (!names.length) return local || null;
  if (names.length > 1) return names.join(" con ");
  // Members left out of the source extract are not listed one by one.
  return ref!.suppliers![0].solo ? names[0] : names[0] + " e altri";
}
