import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ContractIndex } from "@/lib/contractIndex";
import type { Journeys } from "@/lib/contractJourney";
import { Contracts } from "@/pages/Contracts";
import { ContractTrail } from "@/pages/contracts/ContractTrail";

const stamp = "2026-07-04T00:00:00.000Z";
const archive =
  "https://dati.anticorruzione.it/opendata/download/dataset/stati-avanzamento/filesystem/stati-avanzamento_csv.zip";
const journeys = {
  B123456780: {
    id: 1,
    headline: "Scuola",
    method: "Affidamento diretto",
    outcome: "AGGIUDICATA",
    awardAmount: 1200,
    cup: "C83I22000170006",
    events: [
      {
        kinds: ["decision", "award"],
        date: "2025-11-02",
        source: "Albo comunale",
        label: "Decisione e affidamento",
      },
      {
        kinds: ["progress"],
        date: "2026-03-10",
        source: "ANAC · Esecuzione",
        archive,
      },
      {
        kinds: ["completion"],
        date: "2026-04-15",
        source: "ANAC · Esecuzione",
      },
    ],
  },
  B123456781: {
    id: 2,
    method: "Procedura aperta",
    outcome: "ANNULLATA/REVOCATA DOPO L'APERTURA DELLE BUSTE",
    events: [{ kinds: ["outcome"], date: "2026-04-03", source: "ANAC · CIG" }],
  },
  B123456782: {
    id: 3,
    method: null,
    outcome: null,
    events: [
      { kinds: ["decision"], date: "2026-06-05", source: "Albo comunale" },
    ],
  },
} satisfies Journeys;

const contracts = Object.entries(journeys).map(([cig, row]) => ({
  id: row.id,
  cig,
  title: ["Ristrutturazione del plesso", "Giardino", "Palestra"][row.id - 1],
  supplier: "Non disponibile",
  amount: 0,
  procedureType:
    row.id === 2
      ? "ANAC: Procedura aperta"
      : "Non determinabile dagli atti pubblici collegati",
}));
const register: ContractIndex["register"] = {
  generatedAt: stamp,
  acquiredAt: stamp,
  archives: 1,
  anac: 2,
  local: 2,
  overlap: 1,
  lastPublication: "2026-04-01",
  lastAct: "2026-06-05",
  refs: {
    B123456780: {
      source: "Albo e ANAC",
      day: "2025-11-02",
      publication: "2025-11-01",
      tender: 1800,
    },
    B123456781: {
      source: "ANAC",
      day: "2026-04-01",
      publication: "2026-04-01",
      tender: 6000,
    },
    B123456782: {
      source: "Albo",
      day: "2026-06-05",
      publication: null,
      tender: null,
    },
  },
  observation: { journeys, awardsAt: stamp, executionAt: stamp },
};

let selectedRegister = register;

vi.mock("@/lib/useContractIndex", () => ({
  useContractIndex: () => selectedRegister,
}));
vi.mock("@workspace/api-client-react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@workspace/api-client-react")>()),
  useListThemes: () => ({ data: [] }),
  useGetContractsFeedStatus: () => ({ data: { lastUpdatedAt: stamp } }),
  // The worker only knows the local procedure for a CIG shared by both sources.
  useListContracts: ({
    procedureType,
    search,
  }: {
    procedureType?: string;
    search?: string;
  }) => ({
    data: contracts.filter(
      (c) =>
        (!procedureType || c.procedureType === procedureType) &&
        (!search || c.title?.toLowerCase().includes(search.toLowerCase())),
    ),
  }),
}));

function list(query: string) {
  window.history.replaceState(null, "", "/contratti?" + query);
  return render(<Contracts />);
}
function results() {
  return within(screen.getByRole("table", { name: "Contratti pubblici" }))
    .getAllByRole("link")
    .map((link) => link.textContent);
}

describe("Unified register", () => {
  const local: ContractIndex["register"] = {
    ...register,
    albo: {
      observedAt: stamp,
      currentItems: 1,
      officialUrl: "https://example.test/",
    },
    observation: {
      ...register.observation!,
      journeys: {
        ...journeys,
        B123456780: {
          ...journeys.B123456780,
          anacTitle: "Oggetto nazionale",
          acts: [
            {
              number: "2025/2599",
              label: "Affidamento",
              provider: "archive",
              date: "2025-11-02",
            },
          ],
        },
        B123456782: {
          ...journeys.B123456782,
          acts: [
            {
              number: "2026/472",
              label: "Determina",
              provider: "jcitygov",
              date: "2026-06-05",
            },
          ],
        },
      },
    },
  };
  it("counts award amounts even if the lot has no national publication record", () => {
    selectedRegister = {
      ...local,
      refs: {
        ...local.refs,
        B123456780: {
          ...local.refs.B123456780!,
          tender: null,
          publication: null,
        },
      },
    };
    try {
      list("fonte=albo&q=Scuola");
      const summary = screen.getByRole("region", { name: "Quadro sintetico" });
      expect(summary).toHaveTextContent("1 importo di aggiudicazione");
      expect(summary).not.toHaveTextContent("Importi non disponibili");
      expect(results()).toEqual(["Scuola"]);
    } finally {
      selectedRegister = register;
    }
  });
  it.each(["", "fonte=albo", "fonte=anac"])(
    "shows every process and filters without choosing a source (%s)",
    (query) => {
      selectedRegister = local;
      try {
        list("vista=spese&" + query);
        expect(results()).toEqual(["Palestra", "Scuola", "Giardino"]);
        expect(
          screen.queryByRole("group", { name: "Fonti dei contratti" }),
        ).toBeNull();
        expect(
          screen.getByRole("row", { name: /Scuola/ }),
        ).not.toHaveTextContent(/Albo|ANAC/);
        expect(screen.getByRole("row", { name: /Scuola/ })).toHaveTextContent(
          /15 apr 2026/,
        );
        fireEvent.click(
          screen.getByRole("button", { name: /^Scuola e infanzia/ }),
        );
        expect(location.search).toBe("?vista=spese&categoria=scuola");
        expect(results()).toEqual(["Scuola"]);
        fireEvent.click(screen.getByRole("button", { name: /^Chiusura/ }));
        expect(location.search).toBe(
          "?vista=spese&categoria=scuola&stato=chiusura",
        );
        fireEvent.click(
          screen.getByRole("button", {
            name: "Rimuovi filtro Scuola e infanzia",
          }),
        );
        expect(results()).toEqual(["Scuola"]);
        fireEvent.click(
          screen.getByRole("button", { name: "Rimuovi filtro Chiusura" }),
        );
        expect(results()).toHaveLength(3);
      } finally {
        selectedRegister = register;
      }
    },
  );
  it.each([
    ["2025/2599", "Scuola"],
    ["Giardino", "Giardino"],
    ["Oggetto nazionale", "Scuola"],
  ])("searches %s across the full index in old links", (query, expected) => {
    selectedRegister = local;
    try {
      list("q=" + encodeURIComponent(query));
      expect(results()).toEqual([expected]);
    } finally {
      selectedRegister = register;
    }
  });
});

describe("Contract observation register", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/contratti");
  });

  it("keeps the filtered register reachable from every view", () => {
    list("fase=sal&src=home");
    const views = within(
      screen.getByRole("group", { name: "Vista contratti" }),
    );
    expect(views.getByRole("button", { name: "Elenco" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      screen.queryByRole("region", { name: "Con o senza gara" }),
    ).toBeNull();
    fireEvent.click(views.getByRole("button", { name: "Spese e fasi" }));
    expect(screen.getByText("Categorie di spesa")).toBeVisible();
    fireEvent.click(views.getByRole("button", { name: "Con o senza gara" }));
    expect(
      screen.getByRole("region", { name: "Con o senza gara" }),
    ).toBeVisible();
    expect(screen.queryByText("Categorie di spesa")).toBeNull();
    expect(results()).toEqual(["Scuola"]);
    fireEvent.click(views.getByRole("button", { name: "Elenco" }));
    expect(
      screen.queryByRole("region", { name: "Con o senza gara" }),
    ).toBeNull();
    expect(results()).toEqual(["Scuola"]);
    fireEvent.click(
      screen.getByRole("button", {
        name: "Rimuovi filtro Stati di avanzamento",
      }),
    );
    expect(results()).toHaveLength(3);
    expect(new URLSearchParams(location.search).get("src")).toBe("home");
  });

  it("opens the award routes from an old chart link and keeps the other filters", () => {
    list("grafico=it&fascia=10&soglia=140000&tipo=lavori");
    const views = within(
      screen.getByRole("group", { name: "Vista contratti" }),
    );
    expect(
      views.getByRole("button", { name: "Con o senza gara" }),
    ).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(views.getByRole("button", { name: "Spese e fasi" }));
    expect(screen.getByText("Categorie di spesa")).toBeVisible();
    expect(location.search).toBe("?tipo=lavori&vista=spese");
    fireEvent.click(views.getByRole("button", { name: "Con o senza gara" }));
    expect(location.search).toBe("?tipo=lavori&vista=gara");
    fireEvent.click(views.getByRole("button", { name: "Elenco" }));
    expect(location.search).toBe("?tipo=lavori");
  });

  it("keeps the active year removable when the filter panel is closed", () => {
    list("src=home");
    const filters = screen.getByRole("button", { name: "Filtri avanzati" });
    fireEvent.click(filters);
    const year = screen.getByRole("combobox", { name: "Anno dell’ultimo passaggio" });
    fireEvent.change(year, { target: { value: "2026" } });
    fireEvent.click(screen.getByRole("button", { name: "Chiudi filtri" }));
    expect(year).not.toBeVisible();
    expect(filters).toHaveFocus();
    expect(filters).toHaveAccessibleName("Filtri avanzati (1)");
    fireEvent.click(screen.getByRole("button", { name: "Rimuovi filtro 2026" }));
    expect(location.search).toBe("?src=home");
  });

  it("filters the register from a signal card and marks the row in plain words", () => {
    list("src=home");
    const panel = within(
      screen.getByRole("region", { name: "Segnali da verificare" }),
    );
    expect(
      panel.getByText(/Un segnale non dimostra irregolarità/),
    ).toBeVisible();
    const toggle = panel.getByRole("button", { name: "Segnali da verificare" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("link", { name: "Scuola" })).toHaveAttribute(
      "href",
      "/contratti/1",
    );
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const card = panel.getByRole("button", {
      name: /^Dati discordanti o annullati/,
    });
    expect(card).toHaveTextContent(/1\s*su 3 contratti/);
    fireEvent.click(card);
    expect(location.search).toBe("?src=home&segnale=fonti");
    expect(card).toHaveAttribute("aria-pressed", "true");
    expect(results()).toEqual(["Giardino"]);
    expect(screen.getByRole("row", { name: /Giardino/ })).toHaveTextContent(
      "Da verificare: Procedura annullata o revocata",
    );
    expect(
      panel.getByText(/Un annullamento può essere motivato/),
    ).toBeVisible();
    fireEvent.click(card);
    expect(location.search).toBe("?src=home");
    expect(results()).toHaveLength(3);
  });

  it("finds a contract by the company named in the national archive", () => {
    selectedRegister = {
      ...register,
      refs: {
        ...register.refs,
        B123456780: {
          ...register.refs.B123456780,
          suppliers: [{ name: "ALFA SERVIZI S.R.L.", key: "abc", solo: true }],
        },
      },
    };
    try {
      list("q=alfa");
      expect(results()).toEqual(["Scuola"]);
      expect(screen.getByRole("row", { name: /Scuola/ })).toHaveTextContent(
        "Alfa Servizi S.r.l.",
      );
      expect(screen.getByRole("button", { name: "Scarica CSV" })).toBeVisible();
    } finally {
      selectedRegister = register;
    }
  });

  it("offers the official CIG lookup without implying that an absent local dossier means an absent contract", () => {
    list("q=BE70C00AE9");
    expect(screen.getByText("Nessun fascicolo in questa selezione")).toBeVisible();
    expect(screen.getByText(/Il registro è parziale: un risultato mancante non dimostra l’assenza del contratto/)).toBeVisible();
    expect(screen.getByRole("link", { name: "Cerca il CIG in ANAC" })).toHaveAttribute(
      "href", "https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=BE70C00AE9",
    );
  });

  it("keeps the existing local dossier as the primary result when the CIG is present", () => {
    list("q=B123456780");
    expect(results()).toEqual(["Scuola"]);
    expect(screen.queryByRole("link", { name: "Cerca il CIG in ANAC" })).not.toBeInTheDocument();
  });

  it("does not offer a guessed ANAC record for an invalid or free-text query", () => {
    list("q=BE70C00AE");
    expect(screen.getByText("Nessun contratto trovato")).toBeVisible();
    expect(screen.queryByRole("link", { name: "Cerca il CIG in ANAC" })).not.toBeInTheDocument();
  });

  it("keeps shared links to the former signals view working", () => {
    list("vista=segnali");
    expect(
      screen.getByRole("button", { name: "Segnali da verificare" }),
    ).toHaveAttribute("aria-expanded", "true");
    expect(results()).toEqual(["Giardino"]);
    fireEvent.change(screen.getByLabelText("Settore di spesa"), {
      target: { value: "scuola" },
    });
    expect(location.search).toBe("?segnale=tutti&categoria=scuola");
    expect(screen.getByText("Nessun contratto trovato")).toBeVisible();
    expect(
      screen.getByText(/Non equivale a un controllo di regolarità/),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(location.search).toBe("");
    expect(results()).toHaveLength(3);
  });

  it.each(["scuola", "PLESSO", "C83I22000170006", "B123456780"])(
    "searches short and original titles, CUPs and CIGs for %s",
    (term) => {
      list("q=" + term);
      expect(results()).toEqual(["Scuola"]);
    },
  );

  it.each([
    "45214100-1",
    "452141001",
    "39160000-1",
    "mobili",
    "8492798",
    "S00301390795202100015",
  ])("looks up the main or secondary CPV, tender and CUI for %s", (term) => {
    selectedRegister = {
      ...register,
      refs: {
        ...register.refs,
        B123456780: {
          ...register.refs.B123456780,
          cpvCode: "45214100-1",
          secondaryCpvs: [
            { code: "39160000-1", description: "Mobili per scuole" },
          ],
          tenderId: "8492798",
          cui: "S00301390795202100015",
        },
      },
    };
    try {
      list("q=" + term);
      expect(results()).toEqual(["Scuola"]);
    } finally {
      selectedRegister = register;
    }
  });

  it("facets type, category and latest phase independently of past events", () => {
    selectedRegister = {
      ...register,
      refs: {
        ...register.refs,
        B123456780: { ...register.refs.B123456780, cpvCode: "45214100-1" },
      },
    };
    try {
      list("vista=spese&tipo=lavori&fase=sal&stato=chiusura&categoria=scuola");
      expect(results()).toEqual(["Scuola"]);
      expect(screen.getByLabelText("Tipo di acquisto")).toHaveValue("lavori");
      expect(screen.getByRole("row", { name: /Scuola/ })).toHaveTextContent(
        "Scuola e infanzia · Lavori",
      );
      const ranking = screen.getByRole("button", {
        name: /^Scuola e infanzia/,
      });
      expect(ranking).toHaveTextContent(/1\.?200\s*€/);
      expect(ranking).not.toHaveTextContent(/1\.?800\s*€/);
      fireEvent.click(screen.getByRole("button", { name: "Numero" }));
      expect(ranking).not.toHaveTextContent("€");
      fireEvent.change(screen.getByLabelText("Tipo di acquisto"), {
        target: { value: "servizi" },
      });
      expect(screen.getByText("Nessun contratto trovato")).toBeVisible();
      fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
      expect(results()).toHaveLength(3);
    } finally {
      selectedRegister = register;
    }
  });

  it("uses the latest event year, preserves other parameters and restores the selected step", () => {
    const page = list("pagina=2&src=home&vista=spese");
    fireEvent.change(screen.getByLabelText("Anno dell’ultimo passaggio"), {
      target: { value: "2026" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Tutti i passaggi" }));
    expect(
      screen.getByRole("button", { name: /^Affidamenti diretti/ }),
    ).toHaveTextContent(/1\s*su 2/);
    fireEvent.click(
      screen.getByRole("button", { name: /^Stati di avanzamento/ }),
    );
    expect(new URLSearchParams(location.search)).toEqual(
      new URLSearchParams("src=home&vista=spese&anno=2026&fase=sal"),
    );
    expect(results()).toEqual(["Scuola"]);
    page.unmount();
    render(<Contracts />);
    expect(screen.getByLabelText("Anno dell’ultimo passaggio")).toHaveValue(
      "2026",
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: "Rimuovi filtro Stati di avanzamento",
      }),
    );
    expect(location.search).toBe("?src=home&vista=spese&anno=2026");
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(location.search).toBe("?src=home&vista=spese");
    expect(results()).toHaveLength(3);
  });

  it("filters by the ANAC procedure shown on a row shared with the municipal register", () => {
    list("procedureType=ANAC%3A+Affidamento+diretto");
    expect(results()).toEqual(["Scuola"]);
    expect(screen.getByRole("row", { name: /Scuola/ })).toHaveTextContent(
      "Affidamento diretto",
    );
  });

  it("uses the verified investment identifier when the local contract lacks a CUP", () => {
    list("identifierFilter=with-cup");
    expect(results()).toEqual(["Scuola"]);
  });

  it("keeps a cancelled procedure accessible through its outcome", () => {
    list("fase=interrotta");
    expect(results()).toEqual(["Giardino"]);
    expect(screen.getByRole("row", { name: /Giardino/ })).toHaveTextContent(
      "Esito senza aggiudicazione",
    );
  });

  it.each(["needs-review", "missing-execution"])(
    "excludes cancelled procedures from %s",
    (filter) => {
      list("lifecycleFilter=" + filter);
      expect(results()).toEqual(["Palestra"]);
    },
  );

  it("keeps a completed contract without a verified final check in the evaluation filter", () => {
    list("lifecycleFilter=missing-evaluation");
    expect(results().sort()).toEqual(["Palestra", "Scuola"]);
    expect(
      screen.queryByRole("row", { name: /Giardino/ }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Filtri avanzati/ }));
    expect(
      screen.getByRole("combobox", {
        name: "Filtra per completezza della cronologia",
      }),
    ).toHaveTextContent("Verifica finale non riscontrata");
    expect(
      screen.getByText(/Questo non dimostra un inadempimento/),
    ).toBeVisible();
  });

  it.each(["inspection", "regularExecution"] as const)(
    "excludes a contract from the evaluation filter when it has %s evidence",
    (kind) => {
      const original = register.observation!;
      const school = original.journeys.B123456780!;
      register.observation = {
        ...original,
        journeys: {
          ...original.journeys,
          B123456780: {
            ...school,
            events: school.events
              .filter((event) => !event.kinds.includes("completion"))
              .concat({
                kinds: [kind],
                date: "2026-04-15",
                source: "Albo comunale",
              }),
          },
        },
      };
      try {
        list("lifecycleFilter=missing-evaluation");
        expect(results()).toEqual(["Palestra"]);
      } finally {
        register.observation = original;
      }
    },
  );

  it("still counts a completion notice as broad evidence of closure", () => {
    list("fase=chiusura");
    expect(results()).toEqual(["Scuola"]);
  });

  it("distinguishes an award amount from the tender and an absent amount", () => {
    list("minAmount=1000&maxAmount=1500");
    expect(results()).toEqual(["Scuola"]);
    expect(screen.getByRole("row", { name: /Scuola/ })).toHaveTextContent(
      "Aggiudicazione",
    );
  });

  it("links a SAL to the original archive and does not infer a payment", () => {
    render(<ContractTrail cig="B123456780" journey={journeys.B123456780} />);
    const steps = within(
      screen.getByRole("group", { name: "Filtra la storia per fase" }),
    );
    expect(steps.getAllByRole("button")).toHaveLength(6);
    fireEvent.click(screen.getByRole("button", { name: "Fasi iniziali" }));
    expect(screen.getByText("Decisione e affidamento")).toBeVisible();
    expect(screen.queryByText("Stato di avanzamento")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Tutta la storia" }),
    ).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(steps.getByRole("button", { name: /^Esecuzione/ }));
    expect(screen.getByText("Stato di avanzamento")).toBeVisible();
    expect(
      screen.getByRole("link", { name: /Archivio ZIP originale/ }),
    ).toHaveAttribute("href", archive);
    expect(screen.queryByText("Pagamento")).toBeNull();
    expect(screen.queryByText("Ultimazione effettiva")).toBeNull();
    fireEvent.click(steps.getByRole("button", { name: /^Esito e stipula/ }));
    expect(screen.getByText("Decisione e affidamento")).toBeVisible();
    expect(screen.getByText("Procedura · Esito e stipula")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Tutta la storia" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("distinguishes a cancelled procedure from a gap in the documentation", () => {
    render(<ContractTrail cig="B123456781" journey={journeys.B123456781} />);
    expect(screen.getAllByText("Non attesa")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: /^Chiusura/ }));
    expect(
      screen.getByText(/non ha portato a un’aggiudicazione/i),
    ).toBeVisible();
  });
});
