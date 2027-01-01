export type SnapshotSource = {
  key: string;
  title: string;
  path: string;
  role: "public_projection" | "derived_dataset" | "source_snapshot";
  upstreamUrls: string[];
  /** Optional, exact predecessor for a reviewed descriptor correction; never changes a release. */
  previousDescriptor?: { title: string; upstreamUrls: string[] };
  collections: Record<string, string>;
  /** Typed producer observation semantics; distinct from source edition dates. */
  observationKind?: "dataset_observed_at" | "latest_row_observed_on";
};

/** Explicit scope: adding a file requires a reviewed source/collection mapping. */
export const sourceSnapshotManifest: SnapshotSource[] = [
  {
    key: "lamezia.albo.current",
    title: "Albo corrente — export pubblico del progetto",
    path: "data/public/albo/latest.json",
    role: "public_projection",
    upstreamUrls: ["https://albo.tinnvision.cloud/?ente=00301390795"],
    collections: { items: "id", excluded: "id" },
  },
  {
    key: "lamezia.albo.delibere",
    title: "Archivio delibere — export pubblico del progetto",
    path: "data/public/albo/delibere-archive.json",
    role: "public_projection",
    upstreamUrls: ["https://albo.tinnvision.cloud/?ente=00301390795"],
    collections: { items: "id" },
  },
  {
    key: "lamezia.pnrr.municipal",
    title: "PNRR — schede comunali, OpenCUP ed evidenze Albo",
    path: "artifacts/lamezia-trasparente/src/data/generated/lameziaPnrrProjects.json",
    role: "derived_dataset",
    upstreamUrls: [
      "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr",
      "https://www.opencup.gov.it/portale/web/opencup/home",
      "https://albo.tinnvision.cloud/?ente=00301390795",
    ],
    collections: { projects: "source_id", albo_evidence: "id" },
  },
  {
    key: "lamezia.anac.cig",
    title: "ANAC per CIG — snapshot e stato acquisizione",
    path: "data/public/contracts/anac-bdncp/latest.json",
    role: "source_snapshot",
    upstreamUrls: ["https://dati.anticorruzione.it/"],
    collections: { records: "cig" },
  },
  {
    key: "lamezia.anac.authority",
    title: "ANAC per amministrazione — snapshot e stato acquisizione",
    path: "data/public/contracts/anac-authority/latest.json",
    role: "source_snapshot",
    upstreamUrls: ["https://dati.anticorruzione.it/"],
    collections: { records: "cig" },
  },

  {
    key: "lamezia.albo.jcitygov.registry",
    title: "Registro Albo — storico Tinnvision e acquisizioni JCityGov",
    path: "data/public/albo/registro.json",
    role: "public_projection",
    upstreamUrls: [
      "https://albo.tinnvision.cloud/?ente=00301390795",
      "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/igrid/4531/3713",
    ],
    previousDescriptor: {
      title: "Registro Albo JCityGov — proiezione pubblica",
      upstreamUrls: [
        "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/igrid/4531/3713",
      ],
    },
    collections: { records: "number" },
    observationKind: "dataset_observed_at",
  },
  {
    key: "lamezia.albo.jcitygov.aggregate",
    title: "Albo JCityGov — conteggi attivi per categoria",
    path: "data/public/albo/jcitygov-current.json",
    role: "public_projection",
    upstreamUrls: [
      "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/igrid/4531/3713",
    ],
    collections: { categoryCounts: "category" },
    observationKind: "dataset_observed_at",
  },
  {
    key: "lamezia.albo.jcitygov.delibere",
    title: "Delibere JCityGov — proiezione pubblica",
    path: "data/public/albo/delibere-jcitygov.json",
    role: "public_projection",
    upstreamUrls: [
      "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/igrid/4531/3713",
    ],
    collections: { records: "registration" },
    observationKind: "latest_row_observed_on",
  },
];
