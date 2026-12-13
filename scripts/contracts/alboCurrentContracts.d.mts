export type CurrentAlboContracts = {
  schemaVersion: "albo-current-contracts.v1";
  observedAt: string;
  officialUrl: string;
  records: Array<{
    cig: string;
    publicationNumber: string;
    actDate: string;
    publicationDate: string;
    expiresOn: string;
    kind:
      | "decision"
      | "award"
      | "liquidation"
      | "progress"
      | "other"
      | "subcontract"
      | "change"
      | "regularExecution";
    direct: boolean;
    subject: string;
  }>;
};

export function requireSafeContractSnapshot(
  snapshot: unknown,
): asserts snapshot is CurrentAlboContracts;
