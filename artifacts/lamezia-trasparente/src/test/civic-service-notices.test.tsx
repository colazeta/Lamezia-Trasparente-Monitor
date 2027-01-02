import { act, cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CivicServiceAgenda, CivicServiceNotices, visibleServices } from "@/components/CivicServiceNotices";
import { Avvisi } from "@/pages/Avvisi";
import CityNote from "@/pages/openings/CityNote";
import { SERVICE_NOTICE_META, isServiceNoticeCurrent } from "@/lib/serviceNoticeRegistry";

afterEach(cleanup);

it("uses the same registry for cards and agenda visibility at both civil and hourly cutoffs",()=>{
  for(const time of ["2026-12-10T12:00:00+01:00","2027-01-02T12:00:00+01:00","2027-01-05T11:59:59+01:00","2027-01-05T12:00:00+01:00","2027-02-17T00:00:00+01:00","2027-04-01T00:00:00+02:00"]){
    const now=new Date(time);
    expect(visibleServices(now).map(notice=>notice.key)).toEqual(SERVICE_NOTICE_META.filter(notice=>isServiceNoticeCurrent(notice,now)).map(notice=>notice.key));
  }
});


describe("Carta Dedicata a te civic notice", () => {
  it("distinguishes purchase from letter collection and links only public notices", () => {
    render(<CivicServiceNotices now={new Date("2026-12-12T10:00:00Z")} />);
    const card = screen.getByRole("region", { name: /primo acquisto entro il 16 dicembre/i });
    expect(within(card).getByText(/mercoledì 16 dicembre 2026/i)).toHaveAttribute("datetime", "2026-12-16");
    expect(within(card).getByText(/non perdere la quota 2026 di 500 euro/i)).toBeInTheDocument();
    expect(within(card).getByText(/09:00–13:00.*ritiro della lettera/s)).toBeInTheDocument();
    expect(within(card).getByText(/lettera allo sportello comunale.*carta a Poste Italiane/s)).toBeInTheDocument();
    const links = within(card).getAllByRole("link");
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("href", "https://comune.lamezia-terme.cz.it/it/news/115184/carta-dedicata-a-te-2026-2027");
    expect(links[1].getAttribute("href")).toMatch(/^https:\/\/www\.inps\.it\//);
  });

  it("stays visible until midnight on the deadline day in Lamezia", () => {
    const { rerender } = render(<CivicServiceNotices now={new Date("2026-12-16T22:59:59Z")} />);
    expect(screen.getByRole("region", { name: /carta dedicata a te/i })).toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2026-12-16T23:00:00Z")} />);
    expect(screen.queryByRole("region", { name: /carta dedicata a te/i })).not.toBeInTheDocument();
  });

  it("does not render before the source check day", () => {
    render(<CivicServiceNotices now={new Date("2026-12-05T22:59:59Z")} />);
    expect(screen.queryByRole("region", { name: /carta dedicata a te/i })).not.toBeInTheDocument();
  });
});


describe("school transport voucher civic notice", () => {
  const name = /voucher per il trasporto scolastico/i;

  it("explains eligibility and the stated ceiling, with official notice and form", () => {
    render(<CivicServiceNotices now={new Date("2026-12-08T12:00:00Z")} />);
    const card = within(screen.getByRole("region", { name }));
    expect(card.getByText("venerdì 29 gennaio 2027")).toHaveAttribute("datetime", "2027-01-29");
    expect(card.getByText(/senza aver richiesto né utilizzato il servizio comunale/i)).toBeInTheDocument();
    const bands = within(card.getByRole("list", { name: /fasce isee e importi massimi/i })).getAllByRole("listitem");
    expect(bands).toHaveLength(3);
    expect(bands[0]).toHaveTextContent("Fino a 800 € · ISEE fino a 15.000 €");
    expect(bands[1]).toHaveTextContent("Fino a 550 € · ISEE da 15.000,01 € a 30.000 €");
    expect(bands[2]).toHaveTextContent("Fino a 300 € · ISEE oltre 30.000 € o assente");
    expect(card.getByText(/gli importi possono diminuire/i)).toBeInTheDocument();
    expect(card.getByRole("link", { name: /requisiti e allegati/i })).toHaveAttribute(
      "href", "https://comune.lamezia-terme.cz.it/it/news/2094924",
    );
    expect(card.getByRole("link", { name: /modulo del comune/i })).toHaveAttribute(
      "href", "https://comune.lamezia-terme.cz.it/s3/3458/allegati/servizi-sociali/allegato-a-modello-di-domanda.pdf",
    );
    expect(screen.getByRole("region", { name: /carta dedicata a te/i })).toBeInTheDocument();
  });

  it("uses the Lamezia calendar and is independent of the Carta notice", () => {
    const { rerender } = render(<CivicServiceNotices now={new Date("2026-12-06T22:59:59Z")} />);
    expect(screen.queryByRole("region", { name })).not.toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2026-12-06T23:00:00Z")} />);
    expect(screen.getByRole("region", { name })).toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2027-01-29T22:59:59Z")} />);
    expect(screen.getByRole("region", { name })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /carta dedicata a te/i })).not.toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2027-01-29T23:00:00Z")} />);
    expect(screen.queryByRole("region", { name })).not.toBeInTheDocument();
  });
});

describe("territorial Rottamazione quinquies civic notice", () => {
  const name = /rottamazione quinquies: domande entro il 15 dicembre/i;

  it("separates the municipal notice from the official online application", () => {
    render(<CivicServiceNotices now={new Date("2026-12-09T08:00:00Z")} />);
    const card = within(screen.getByRole("region", { name }));
    expect(card.getByText("martedì 15 dicembre 2026")).toHaveAttribute("datetime", "2026-12-15");
    expect(card.getByText(/carichi ammissibili per entrate comunali/)).toBeInTheDocument();
    const publicForm = card.getByText(/conferma subito il link della prima e-mail/);
    expect(publicForm).toHaveTextContent(/senza accedere all’area riservata/);
    expect(publicForm).toHaveTextContent(/dopo 72 ore la richiesta viene annullata/);
    expect(publicForm).toHaveTextContent(/presa in carico non è la ricevuta/);
    expect(publicForm).toHaveTextContent(/ricevuta R-DA-2026-ET/);
    expect(card.getByRole("link", { name: /avviso del comune/i })).toHaveAttribute(
      "href", "https://comune.lamezia-terme.cz.it/it/news/2053720",
    );
    expect(card.getByRole("link", { name: /domanda online su ader/i })).toHaveAttribute(
      "href", "https://www.agenziaentrateriscossione.gov.it/link-esterni/Rottamazione-quinquies-enti-territoriali",
    );
  });

  it("does not display as an active notice before verification or after the Rome deadline day", () => {
    const { rerender } = render(<CivicServiceNotices now={new Date("2026-12-08T22:59:59Z")} />);
    expect(screen.queryByRole("region", { name })).not.toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2026-12-08T23:00:00Z")} />);
    expect(screen.getByRole("region", { name })).toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2026-12-15T22:59:59Z")} />);
    expect(screen.getByRole("region", { name })).toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2026-12-15T23:00:00Z")} />);
    expect(screen.queryByRole("region", { name })).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: /carta dedicata a te/i })).toBeInTheDocument();
  });
});

describe("Natale Insieme civic notice", () => {
  const name = /natale insieme: proponi un evento/i;
  it("shows a verified application deadline and distinguishes it from the events calendar", () => {
    render(<CivicServiceNotices now={new Date("2026-12-09T12:00:00Z")} />);
    const section = screen.getByRole("region", { name });
    expect(section).toHaveAttribute("id", "natale-insieme-proposte");
    const card = within(section);
    expect(card.getByText("31 gennaio 2027")).toHaveAttribute("datetime", "2027-01-31");
    expect(card.getByText(/proposte via pec entro il/i)).toBeInTheDocument();
    expect(card.getByText(/non il calendario degli eventi/i)).toBeInTheDocument();
    expect(card.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "https://comune.lamezia-terme.cz.it/it/eventi",
      "https://comune.lamezia-terme.cz.it/it/news/2089337",
    ]);
    expect(card.getByRole("link", { name: /eventi pubblicati dal Comune/i })).toBeVisible();
    expect(card.getByRole("link", { name: /requisiti e modulo/i })).toHaveAttribute(
      "href", "https://comune.lamezia-terme.cz.it/it/news/2089337",
    );
  });

  it("limits display to the verified date window in Rome", () => {
    const { rerender } = render(<CivicServiceNotices now={new Date("2026-12-08T22:59:59Z")} />);
    expect(screen.queryByRole("region", { name })).not.toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2026-12-08T23:00:00Z")} />);
    expect(screen.getByRole("region", { name })).toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2027-01-31T22:59:59Z")} />);
    expect(screen.getByRole("region", { name })).toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2027-01-31T23:00:00Z")} />);
    expect(screen.queryByRole("region", { name })).not.toBeInTheDocument();
  });
});

describe("holiday municipal office hours", () => {
  const name = /uffici comunali: orari del 23, 24, 30 e 31 dicembre/i;

  it("pairs each date with its hours, preserves the exception and cites the Comune", () => {
    render(<CivicServiceNotices now={new Date("2026-12-11T12:00:00Z")} />);
    const section = screen.getByRole("region", { name });
    expect(section).toHaveAttribute("id", "orari-uffici-natale-2026");
    const card = within(section);
    const [closed, open] = card.getAllByRole("listitem");
    expect(closed).toHaveTextContent(/24 e 31 dicembre: 07:30–13:30, chiusi il pomeriggio/);
    expect(open).toHaveTextContent(/23 e 30 dicembre: 07:30–13:30 e 14:00–17:00/);
    expect([...section.querySelectorAll("time")].map(x => x.dateTime))
      .toEqual(["2026-12-24", "2026-12-31", "2026-12-23", "2026-12-30"]);
    expect(card.getByText(/non riguarda il Comando di Polizia Locale/i)).toBeInTheDocument();
    expect(card.getByRole("link", { name: /avviso e disposizione/i })).toHaveAttribute(
      "href", "https://www.comune.lamezia-terme.cz.it/it/news/modifica-temporanea-per-festivita-natalizie-orari-uffici-comunali?type=1",
    );
  });

  it("expires at the end of 31 December in Lamezia", () => {
    const { rerender } = render(<CivicServiceNotices now={new Date("2026-12-09T22:59:59Z")} />);
    expect(screen.queryByRole("region", { name })).not.toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2026-12-10T12:00:00Z")} />);
    expect(screen.getByRole("region", { name })).toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2026-12-31T22:59:59Z")} />);
    expect(screen.getByRole("region", { name })).toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2026-12-31T23:00:00Z")} />);
    expect(screen.queryByRole("region", { name })).not.toBeInTheDocument();
  });
});

describe("contribution for October 2024 business damage", () => {
  const name = /danni di ottobre 2024: contributi alle attività economiche/i;

  it("explains the prior C1 requirement, local event and new deadline before official links", () => {
    render(<CivicServiceNotices now={new Date("2026-12-11T12:00:00Z")} />);
    const section = screen.getByRole("region", { name });
    expect(section).toHaveAttribute("id", "contributi-attivita-ottobre-2024");
    const card = within(section);
    expect(card.getByText("Solo per chi aveva già presentato il Modulo C1")).toHaveProperty("tagName", "STRONG");
    expect(section).toHaveTextContent(/a Lamezia Terme tra il 19 e il 21 ottobre 2024.*nuova domanda al Comune/);
    expect(card.getByText("venerdì 25 dicembre 2026")).toHaveAttribute("datetime", "2026-12-25");
    expect(card.getByRole("link", { name: /avviso del Comune/i })).toHaveAttribute(
      "href", "https://comune.lamezia-terme.cz.it/it/news/contributi-per-gli-eventi-occorsi-negli-anni-2023-e-2024-a-favore-delle-attivita-economiche-e-produttive",
    );
    expect(card.getByRole("link", { name: /^istruzioni della Regione$/i })).toHaveAttribute(
      "href", "https://www.regione.calabria.it/o-c-d-p-c-n-1219-del-18-settembre-2026-disposizioni-operative-a-definire-le-modalita-di-applicazione-delle-procedure-contenute-nellordinanza-del-capo-del-dipartimento-della-protez/",
    );
    expect(section).toHaveTextContent(/domanda C\.1, dichiarazione sostitutiva e perizia asseverata/i);
    expect(section).toHaveTextContent(/Se alla data della domanda i lavori sono stati eseguiti e la spesa sostenuta, allega anche il modulo di rendicontazione/i);
    expect(card.getByRole("link", { name: /scarica i moduli della Regione \(ZIP\)/i })).toHaveAttribute(
      "href", "https://www.regione.calabria.it/wp-content/uploads/2026/11/modulistica-AEP.zip",
    );
    expect(card.queryByText(/via PEC|Euro|febbraio 2026/i)).not.toBeInTheDocument();
  });

  it("expires after the verified deadline day in Europe/Rome", () => {
    const { rerender } = render(<CivicServiceNotices now={new Date("2026-12-10T22:59:59Z")} />);
    expect(screen.queryByRole("region", { name })).not.toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2026-12-25T22:59:59Z")} />);
    expect(screen.getByRole("region", { name })).toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2026-12-25T23:00:00Z")} />);
    expect(screen.queryByRole("region", { name })).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: /uffici comunali: orari/i })).toBeInTheDocument();
  });
});

describe("saldo IMU 2026", () => {
  it("links the municipal 2026 rates and expires independently in Rome", () => {
    const title = /saldo imu 2026: 16 dicembre/i;
    const { rerender } = render(<CivicServiceNotices now={new Date("2026-12-12T22:59:59Z")} />);
    expect(screen.queryByRole("region", { name: title })).not.toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2026-12-16T22:59:59Z")} />);
    const section = screen.getByRole("region", { name: title });
    expect(section).toHaveAttribute("id", "saldo-imu-2026");
    expect(section).toHaveTextContent(/Per chi deve versare il saldo/);
    expect(section).toHaveTextContent("13766");
    expect(section.querySelector("time")).toHaveAttribute("datetime", "2026-12-16");
    expect(within(section).getByRole("link", { name: /prospetto imu 2026 del comune/i }))
      .toHaveAttribute("href", "https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/tributi/id-prospetto-imu.pdf");
    expect(screen.queryByRole("region", { name: /rottamazione quinquies/i })).not.toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2026-12-16T23:00:00Z")} />);
    expect(screen.queryByRole("region", { name: title })).not.toBeInTheDocument();
  });
});

describe("via SS. Salvatore traffic notice", () => {
  it("links from the agenda, shows distinct hours and expires locally", () => {
    const view = (now: Date) => <><CivicServiceAgenda now={now} /><CivicServiceNotices now={now} /></>;
    const { rerender } = render(view(new Date("2026-12-15T12:00:00Z")));
    const agenda = screen.getByRole("navigation", { name: "Date utili" });
    const shortcut = within(agenda).getByRole("link", { name: /via ss. salvatore/i });
    expect(shortcut).toHaveAttribute("href", "#viabilita-via-ss-salvatore");
    expect(shortcut.querySelector("time")).toBeNull();
    const card = screen.getByRole("region", { name: /via ss. salvatore/i });
    expect(card).toHaveTextContent(/15 dicembre · 13:00–16:00/);
    expect(card).toHaveTextContent(/16 dicembre · 07:30–13:00/);
    expect(card).toHaveTextContent(/segnaletica temporanea/);
    expect(within(card).getByRole("link", { name: /ordinanza comunale n. 329/i })).toHaveAttribute("href", "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/292588?p_p_state=pop_up");
    expect(shortcut).toHaveTextContent("via Trento");
    const trento = within(card).getByRole("heading", { name: /via Trento · solo divieto di sosta/i }).parentElement!;
    expect(trento).toHaveTextContent("07:00–13:00");
    expect(trento).toHaveTextContent(/eccetto veicoli di polizia e di emergenza/i);
    expect(trento).not.toHaveTextContent(/civici|trasloco/i);
    expect(within(trento).getByRole("link", { name: /ordinanza comunale n. 327/i })).toHaveAttribute("href", "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/292573?p_p_state=pop_up");
    rerender(view(new Date("2026-12-16T23:00:00Z")));
    expect(screen.queryByRole("region", { name: /via ss. salvatore/i })).not.toBeInTheDocument();
    expect(within(agenda).queryByRole("link", { name: /via ss. salvatore/i })).not.toBeInTheDocument();
  });
});

describe("agenda of service notices", () => {
  it("links dated actions to their full notices, separating office hours from deadlines", () => {
    const now = new Date("2026-12-12T10:00:00Z");
    render(
      <>
        <CivicServiceAgenda now={now} />
        <CivicServiceNotices now={now} />
      </>,
    );
    const agenda = screen.getByRole("navigation", { name: "Date utili" });
    const links = within(agenda).getAllByRole("link");
    expect(links).toHaveLength(6);
    expect([...agenda.querySelectorAll("time")].map((time) => time.dateTime)).toEqual([
      "2026-12-15", "2026-12-16", "2026-12-25", "2027-01-29", "2027-01-31",
    ]);
    for (const link of links) {
      const target = document.getElementById(link.getAttribute("href")!.slice(1));
      expect(target).toBeInTheDocument();
      const date = link.querySelector("time")?.dateTime;
      if (date) {
        expect(target!.closest("section")!.querySelector("time")?.dateTime).toBe(date);
      }
    }
    const offices = within(agenda).getByRole("link", { name: /orari degli uffici/i });
    expect(offices.querySelector("time")).toBeNull();
    expect(offices).toHaveTextContent("23 dicembre · 07:30–13:30 e 14:00–17:00");
  });

  it("shows the next municipal schedule first when it comes before other deadlines", () => {
    const { rerender } = render(<CivicServiceAgenda now={new Date("2026-12-22T12:00:00Z")} />);
    const nav = screen.getByRole("navigation", { name: "Date utili" });
    const first = () => within(nav).getAllByRole("link")[0];
    expect(first()).toHaveAttribute("href", "#orari-uffici-natale-2026");
    expect(first()).toHaveTextContent("23 dicembre · 07:30–13:30 e 14:00–17:00");
    rerender(<CivicServiceAgenda now={new Date("2026-12-23T23:00:00Z")} />);
    expect(first()).toHaveTextContent("24 dicembre · 07:30–13:30, pomeriggio chiuso");
    rerender(<CivicServiceAgenda now={new Date("2026-12-24T23:00:00Z")} />);
    expect(first()).toHaveAttribute("href", "#contributi-attivita-ottobre-2024");
    rerender(<CivicServiceAgenda now={new Date("2026-12-31T23:00:00Z")} />);
    expect(within(nav).queryByRole("link", { name: /orari degli uffici/i })).not.toBeInTheDocument();
  });

  it("removes expired links on the Rome date boundary and hides the empty agenda", () => {
    const { rerender } = render(<CivicServiceAgenda now={new Date("2026-12-15T22:59:59Z")} />);
    const tax = () => screen.queryByRole("link", { name: /rottamazione/i });
    expect(tax()).toBeInTheDocument();
    rerender(<CivicServiceAgenda now={new Date("2026-12-15T23:00:00Z")} />);
    expect(tax()).toBeNull();
    expect(screen.getByRole("link", { name: /primo acquisto/i })).toBeVisible();
    rerender(<CivicServiceAgenda now={new Date("2027-03-31T22:00:00Z")} />);
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});

describe("Una Casa per Tutti civic notice", () => {
  it("shows reported payments and pending months without suggesting a new application", () => {
    const now = new Date("2026-12-15T12:00:00Z");
    render(<><CivicServiceAgenda now={now} /><CivicServiceNotices now={now} /></>);
    const card = within(screen.getByRole("region", { name: /una casa per tutti/i }));
    expect(card.getByText(/166 nuclei beneficiari/)).toHaveTextContent(/5 mensilità.*primi 68.*ai proprietari/);
    expect(card.getByText(/trasferimenti regionali/)).toHaveTextContent(/non apre nuove domande/);
    expect(card.getByRole("link")).toHaveAttribute("href", expect.stringContaining("2097235"));
    const entry = screen.getByRole("link", { name: /una casa per tutti/i });
    expect(entry).toHaveAttribute("href", "#una-casa-per-tutti");
    expect(entry.querySelector("time")).toBeNull();
  });
});

describe("/avvisi", () => {
  it("lists the notices still open, with the page of the Comune", () => {
    render(<Avvisi now={new Date("2026-12-27T12:00:00Z")} />);
    expect(screen.getByRole("heading", { level: 1, name: "Avvisi" })).toBeInTheDocument();
    const agenda = screen.getByRole("navigation", { name: "Date utili" });
    expect(within(agenda).getAllByRole("link")).toHaveLength(11);
    expect(screen.getByRole("link", { name: /Tutti gli avvisi sul sito del Comune/ })).toHaveAttribute(
      "href", "https://www.comune.lamezia-terme.cz.it/it/news",
    );
  });

  it("says so when none is open", () => {
    render(<Avvisi now={new Date("2027-04-01T12:00:00Z")} />);
    expect(screen.getByText("Nessun avviso in questo momento.")).toBeInTheDocument();
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});

describe("consultazione PIAO e aggiornamenti sociali", () => {
  it("espone la scadenza PIAO e separa gli aggiornamenti senza termini inventati", () => {
    render(<Avvisi now={new Date("2027-01-01T10:00:00Z")} />);
    const agenda = screen.getByRole("navigation", { name: "Date utili" });
    const dates = [...agenda.querySelectorAll("time")].map(time => time.dateTime);
    expect(dates).toEqual(["2027-01-04", "2027-01-05", "2027-01-05", "2027-01-15", "2027-01-29", "2027-01-31", "2027-02-16"]);
    expect(within(agenda).getByRole("heading", { name: "Aggiornamenti e altri avvisi" })).toBeVisible();
    const [cie, poverty, welfare, rent, fees, housing] = within(agenda).getAllByRole("link").slice(-6);
    expect(cie).toHaveAttribute("href", "#carta-identita-cartacea-2027");
    expect(poverty).toHaveAttribute("href", "#buono-servizio-esiti-2026");
    expect(welfare).toHaveAttribute("href", "#tavoli-tematici-welfare");
    expect(rent).toHaveAttribute("href", "#contributo-affitto-2026");
    expect(fees).toHaveAttribute("href", "#diritti-segreteria-sue-suap");
    expect(housing).toHaveAttribute("href", "#una-casa-per-tutti");
    for (const link of [cie, poverty, welfare, rent, fees, housing]) expect(link.querySelector("time")).toBeNull();

    const piao = within(screen.getByRole("region", { name: /PIAO 2027–2029: invia le osservazioni/i }));
    expect(piao.getByText("12:00 di martedì 5 gennaio 2027")).toHaveAttribute("datetime", "2027-01-05T12:00:00+01:00");
    expect(piao.getByText(/tramite PEC e con il modulo del Comune/)).toBeInTheDocument();
    expect(piao.getByRole("link", { name: /avviso e modulo del Comune/i })).toHaveAttribute("href",
      "https://www.comune.lamezia-terme.cz.it/it/news/avviso-pubblico-per-la-consultazione-sul-piao-2027-2029");
    expect(piao.getByRole("link", { name: /avviso firmato/i })).toHaveAttribute("href",
      "https://comune.lamezia-terme.cz.it/s3/3458/allegati/segreteria-generale/piao/avviso-piao-2027-2029-signed.pdf");

    const esiti = screen.getByRole("region", { name: /buono servizio contro la povertà: esiti 2026/i });
    expect(esiti).toHaveTextContent(/atto 2169 del 23 dicembre/);
    expect(esiti).toHaveTextContent(/due finestre e gli esclusi.*Questo avviso non apre nuove domande/);
    expect(within(esiti).getAllByRole("link")).toHaveLength(1);
    expect(within(esiti).getByRole("link")).toHaveAttribute("href", "https://comune.lamezia-terme.cz.it/it/news/2102561");
    const tavoli = screen.getByRole("region", { name: /welfare locale: avvio dei tavoli/i });
    expect(tavoli).toHaveTextContent(/determina 2168.*dispone l’avvio/);
    expect(tavoli).toHaveTextContent(/non indica un calendario degli incontri/);
    expect(within(tavoli).getAllByRole("link")).toHaveLength(1);
    expect(within(tavoli).getByRole("link")).toHaveAttribute("href", "https://comune.lamezia-terme.cz.it/it/news/2101326");
  });

  it("rimuove la consultazione a mezzogiorno italiano anche se la pagina resta aperta", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2027-01-05T10:59:59Z"));
      render(<Avvisi />);
      expect(screen.getByRole("region", { name: /PIAO 2027–2029: invia le osservazioni/ })).toBeVisible();
      act(() => vi.advanceTimersByTime(1000));
      expect(screen.queryByRole("region", { name: /PIAO 2027–2029: invia le osservazioni/ })).toBeNull();
      expect(screen.queryByRole("link", { name: /consultazione PIAO/i })).toBeNull();
      expect(screen.getByRole("region", { name: /PIAO: inclusione e accessibilità/i })).toBeVisible();
      expect(screen.getByRole("region", { name: /buono servizio contro la povertà: esiti 2026/i })).toBeVisible();
    } finally {
      cleanup();
      vi.useRealTimers();
    }
  });

  it("ritira l'ultimo avviso PIAO a mezzanotte anche senza ricaricare", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2027-01-05T22:59:59Z"));
      render(<Avvisi />);
      expect(screen.getByRole("region", { name: /PIAO: inclusione e accessibilità/i })).toBeVisible();
      act(() => vi.advanceTimersByTime(1000));
      expect(screen.queryByRole("region", { name: /PIAO: inclusione e accessibilità/i })).toBeNull();
      expect(screen.queryByRole("link", { name: /PIAO: inclusione e accessibilità/i })).toBeNull();
    } finally {
      cleanup();
      vi.useRealTimers();
    }
  });

  it("non annuncia gli esiti prima dell'avviso e li ritira dopo la finestra editoriale", () => {
    const { rerender } = render(<Avvisi now={new Date("2026-12-29T22:59:59Z")} />);
    expect(screen.queryByRole("region", { name: /buono servizio contro la povertà: esiti 2026/i })).toBeNull();
    rerender(<Avvisi now={new Date("2026-12-29T23:00:00Z")} />);
    expect(screen.getByRole("region", { name: /buono servizio contro la povertà: esiti 2026/i })).toBeVisible();
    rerender(<Avvisi now={new Date("2027-01-31T23:00:00Z")} />);
    expect(screen.queryByRole("region", { name: /buono servizio contro la povertà: esiti 2026/i })).toBeNull();
    expect(screen.queryByRole("region", { name: /welfare locale: avvio dei tavoli/i })).toBeNull();
  });
});

describe("Fondo affitto e consultazione inclusione", () => {
  it("non scambia un termine relativo o l'integrazione ISE/ISEE per il termine della domanda", () => {
    const { rerender } = render(<Avvisi now={new Date("2027-01-01T10:00:00Z")} />);
    const card = screen.getByRole("region", { name: "Contributo affitto 2026" });
    expect(card).toHaveTextContent(/Domanda entro 60 giorni dalla pubblicazione/);
    expect(card).toHaveTextContent(/non riporta il giorno finale/);
    expect(card).toHaveTextContent(/31 marzo 2027.*non proroga della domanda/);
    expect(card).toHaveTextContent(/DSU 2027 è integrabile entro il termine del bando/);
    expect(card).toHaveTextContent(/ISE\/ISEE 2027.*modulo A.*2026/);
    expect(card).toHaveTextContent(/lunga residenza.*norma dichiarata incostituzionale/);
    expect(within(card).getByRole("link", { name: "Sentenza 166/2018" })).toHaveAttribute("href", "https://www.cortecostituzionale.it/scheda-pronuncia/2018/166");
    expect(within(card).getByRole("link", { name: /Modulo A/i })).toHaveAttribute("href", "https://comune.lamezia-terme.cz.it/s3/3458/allegati/all-a-mod-domandaaffittoanno2026.pdf");
    const link = screen.getByRole("link", { name: /Contributo affitto 2026/i });
    expect(link.querySelector("time")).toBeNull();
    rerender(<Avvisi now={new Date("2027-03-31T21:59:59Z")} />);
    expect(screen.getByRole("navigation", { name: "Altri avvisi" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Torna all’elenco" })).toHaveAttribute("href", "#service-agenda-title");
    expect(screen.getByRole("region", { name: "Contributo affitto 2026" })).toBeVisible();
    rerender(<Avvisi now={new Date("2027-03-31T22:00:00Z")} />);
    expect(screen.queryByRole("region", { name: "Contributo affitto 2026" })).toBeNull();
  });

  it("distingue la consultazione performance e il suo termine dall'avviso generale", () => {
    const { rerender } = render(<Avvisi now={new Date("2027-01-05T11:00:00Z")} />);
    const card = screen.getByRole("region", { name: /PIAO: inclusione e accessibilità/i });
    expect(card).toHaveTextContent(/solo alle associazioni rappresentative.*RUNTS.*Lamezia/);
    expect(within(card).getByText("5 gennaio 2027")).toHaveAttribute("datetime", "2027-01-05");
    expect(within(card).getByRole("link")).toHaveAttribute("href", "https://www.comune.lamezia-terme.cz.it/it/news/consultazione-pubblica-per-la-sezione-performance-e-inclusione-sociale-del-piao-2027-2029");
    expect(screen.queryByRole("region", { name: /PIAO 2027–2029: invia le osservazioni/ })).toBeNull();
    rerender(<Avvisi now={new Date("2027-01-05T23:00:00Z")} />);
    expect(screen.queryByRole("region", { name: /PIAO: inclusione e accessibilità/i })).toBeNull();
  });
});

it("il collegamento Esplora conta gli avvisi senza chiamare aperte le domande concluse", () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date("2027-01-01T10:00:00Z"));
    render(<CityNote of="/avvisi" />);
    expect(screen.getByText("13 avvisi")).toBeVisible();
    vi.setSystemTime(new Date("2027-03-01T10:00:00Z"));
    act(() => window.dispatchEvent(new Event("pageshow")));
    expect(screen.getByText("1 avviso")).toBeVisible();
  } finally {
    cleanup();
    vi.useRealTimers();
  }
});

it("aggiorna il conteggio degli avvisi esattamente a mezzogiorno per il PIAO generale",()=>{
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2027-01-05T11:59:59+01:00"));
  const {unmount}=render(<CityNote of="/avvisi"/>);
  try {
    expect(screen.getByText("15 avvisi")).toBeVisible();
    act(()=>vi.advanceTimersByTime(1000));
    expect(screen.getByText("14 avvisi")).toBeVisible();
  } finally {unmount();vi.useRealTimers();}
});

it("mostra l'anticipo del mercato senza mantenere una data passata tra le scadenze", () => {
  const { rerender } = render(<Avvisi now={new Date("2027-01-01T10:00:00Z")} />);
  const agenda = screen.getByRole("navigation", { name: "Date utili" });
  const first = within(agenda).getAllByRole("link")[0];
  expect(first).toHaveAttribute("href", "#mercato-via-misiani-gennaio-2027");
  expect(first.querySelector("time")).toHaveAttribute("datetime", "2027-01-04");
  const card = screen.getByRole("region", { name: /mercato di via misiani/i });
  expect(card).toHaveTextContent(/lunedì 4 gennaio 2027.*invece di mercoledì 6 gennaio/);
  expect(card).toHaveTextContent(/non specifica gli orari/);
  expect(within(card).getByRole("link")).toHaveAttribute("href",
    "https://comune.lamezia-terme.cz.it/it/news/mercato-del-mercoledi-via-misiani-anticipato-al-4-gennaio-2027");
  rerender(<Avvisi now={new Date("2027-01-05T10:00:00Z")} />);
  const updated = screen.getByRole("link", { name: /Mercato di via Misiani/ });
  expect(updated.querySelector("time")).toBeNull();
  expect(updated).toHaveTextContent("Sostituito il mercato del 6 gennaio");
  rerender(<Avvisi now={new Date("2027-01-06T22:59:59Z")} />);
  expect(screen.getByRole("region", { name: /mercato di via misiani/i })).toBeVisible();
  rerender(<Avvisi now={new Date("2027-01-06T23:00:00Z")} />);
  expect(screen.queryByRole("region", { name: /mercato di via misiani/i })).toBeNull();
});

it("distingue la durata delle iscrizioni dall'avvio del laboratorio welfare e ritira l'avviso a termine", () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date("2027-01-15T22:59:59Z"));
    render(<Avvisi />);
    const card = screen.getByRole("region", { name: /Welfare di comunità: laboratorio gratuito/i });
    expect(card).toHaveTextContent(/Iscrizioni entro il 15 gennaio 2027/);
    expect(card).toHaveTextContent(/non specifica l’orario di chiusura delle iscrizioni/);
    expect(card).toHaveTextContent(/avvio il 29 gennaio 2027/);
    expect(card).toHaveTextContent(/almeno due anni di lavoro nelle reti territoriali/);
    expect(within(card).getByRole("link", { name: /Avviso e iscrizioni/i })).toHaveAttribute("href", "https://comune.lamezia-terme.cz.it/it/eventi/738868");
    const link = screen.getByRole("link", { name: /Welfare di comunità: formazione/i });
    expect(link).toHaveAttribute("href", "#formazione-welfare-di-comunita");
    expect(link.querySelector("time")).toHaveAttribute("datetime", "2027-01-15");
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole("region", { name: /Welfare di comunità: laboratorio gratuito/i })).toBeNull();
    expect(screen.queryByRole("link", { name: /Welfare di comunità: formazione/i })).toBeNull();
  } finally {
    cleanup();
    vi.useRealTimers();
  }
});

it("espone il tariffario SUE/SUAP come aggiornamento, non scadenza o importo definitivo", () => {
  const { rerender } = render(<Avvisi now={new Date("2026-12-21T22:59:59Z")} />);
  expect(screen.queryByRole("region", { name: /Diritti di segreteria: edilizia e attività produttive/i })).toBeNull();
  rerender(<Avvisi now={new Date("2027-01-01T10:00:00Z")} />);
  const card = screen.getByRole("region", { name: /Diritti di segreteria: edilizia e attività produttive/i });
  expect(card).toHaveAttribute("id", "diritti-segreteria-sue-suap");
  expect(card).toHaveTextContent(/delibera 311.*senza effetto retroattiv/i);
  expect(card).toHaveTextContent(/PagoPA.*presentazione/i);
  expect(card).toHaveTextContent(/CILA.*100 €.*SCIA.*150 €/);
  expect(card).toHaveTextContent(/archivio corrente.*25 €.*archivio di deposito.*30 €/i);
  expect(card).toHaveTextContent(/Bed and Breakfast.*100 €/i);
  expect(card).toHaveTextContent(/non.*costo complessivo/i);
  expect(card).toHaveTextContent(/esecutività.*giorno successivo/);
  expect(card).toHaveTextContent(/barriere architettoniche.*esenzione.*100 €/i);
  expect(within(card).getByRole("link", { name: /Tariffario ufficiale/i })).toHaveAttribute("href", "https://comune.lamezia-terme.cz.it/s3/3458/allegati/sue/adeguamento-diritti-di-segreteria_delibera-311_2026.pdf");
  expect(within(card).getByRole("link", { name: /Delibera 311/i })).toHaveAttribute("href", "https://comune.lamezia-terme.cz.it/s3/3458/allegati/sue/dlg_00311_21-12-2026.pdf");
  expect(within(card).getByRole("link", { name: /Avviso del Comune/i })).toHaveAttribute("href", "https://comune.lamezia-terme.cz.it/it/news/2100240");
  const link = screen.getByRole("link", { name: /Diritti di segreteria.*tariffario/i });
  expect(link).toHaveAttribute("href", "#diritti-segreteria-sue-suap");
  expect(link.querySelector("time")).toBeNull();
  rerender(<Avvisi now={new Date("2027-01-31T22:59:59Z")} />);
  expect(screen.getByRole("region", { name: /Diritti di segreteria: edilizia e attività produttive/i })).toBeVisible();
  rerender(<Avvisi now={new Date("2027-01-31T23:00:00Z")} />);
  expect(screen.queryByRole("region", { name: /Diritti di segreteria: edilizia e attività produttive/i })).toBeNull();
  expect(screen.queryByRole("link", { name: /Diritti di segreteria.*tariffario/i })).toBeNull();
});


it("distingue la proroga della carta cartacea dalla scadenza del documento e dall’espatrio", () => {
  const { rerender } = render(<Avvisi now={new Date("2026-12-31T22:59:59Z")} />);
  expect(screen.queryByRole("region", { name: /Carta d’identità cartacea: proroga limitata/i })).toBeNull();
  rerender(<Avvisi now={new Date("2026-12-31T23:00:00Z")} />);
  expect(screen.getByText(/Avvisi selezionati dal sito del Comune e aggiornamenti normativi di interesse locale/)).toBeVisible();
  const card = screen.getByRole("region", { name: /Carta d’identità cartacea: proroga limitata/i });
  expect(card).toHaveAttribute("id", "carta-identita-cartacea-2027");
  expect(within(card).getByText("31 dicembre 2027")).toHaveAttribute("datetime", "2027-12-31");
  expect(card).toHaveTextContent(/244 del 31 dicembre 2026, art. 1 comma 24.*in vigore dal 1 gennaio 2027/);
  expect(card).toHaveTextContent(/deve ancora essere convertito in legge/);
  expect(card).toHaveTextContent(/avviso comunale.*precedente termine del 31 gennaio 2027/);
  expect(card).toHaveTextContent(/non scaduta.*Non è una proroga generale della scadenza personale/);
  expect(card).toHaveTextContent(/Non valida per l’espatrio dal 3 agosto 2026/);
  expect(card).toHaveTextContent(/disciplina dei contratti già stipulati entro il 3 agosto 2026/);
  expect(card).toHaveTextContent(/Non abbiamo verificato la disponibilità degli appuntamenti/);
  const source = within(card).getByRole("link", { name: /Gazzetta Ufficiale.*DL 244/i });
  expect(source).toHaveAttribute("href", "https://www.gazzettaufficiale.it/atto/serie_generale/caricaArticoloDefault/originario?atto.codiceRedazionale=26G00265&atto.dataPubblicazioneGazzetta=2026-12-31&atto.tipoProvvedimento=DECRETO-LEGGE");
  expect(within(card).getByRole("link", { name: /Avviso comunale precedente/i })).toHaveAttribute("href", "https://comune.lamezia-terme.cz.it/it/news/115171/avviso-carte-di-identita-cartacee");
  expect(within(card).getByRole("link", { name: /Agenda CIE del Ministero/i })).toHaveAttribute("href", "https://www.prenotazionicie.interno.gov.it/cittadino/n/sc/wizardAppuntamentoCittadino/sceltaComune");
  expect(within(card).getByRole("link", { name: /Prenotazione sul portale comunale/i })).toHaveAttribute("href", "https://www.comune.lamezia-terme.cz.it/it/book");
  const link = screen.getByRole("link", { name: /Carta d’identità cartacea.*Proroga limitata/i });
  expect(link).toHaveAttribute("href", "#carta-identita-cartacea-2027");
  expect(link.querySelector("time")).toBeNull();
  rerender(<Avvisi now={new Date("2027-01-31T22:59:59Z")} />);
  expect(screen.getByRole("region", { name: /Carta d’identità cartacea: proroga limitata/i })).toBeVisible();
  rerender(<Avvisi now={new Date("2027-01-31T23:00:00Z")} />);
  expect(screen.queryByRole("region", { name: /Carta d’identità cartacea: proroga limitata/i })).toBeNull();
});


describe("Iscrizioni scolastiche 2027/2028", () => {
  it("separates the national online hours from the paper application", () => {
    const {rerender}=render(<Avvisi now={new Date("2026-12-22T22:59:59Z")}/>);
    const card=()=>screen.queryByRole("region",{name:"Iscrizioni scolastiche 2027/2028"});
    expect(card()).toBeNull();
    rerender(<Avvisi now={new Date("2027-01-12T06:59:59Z")}/>);
    expect(card()).toHaveTextContent("Iscrizioni online non ancora aperte");
    expect(within(card()!).getByText("8:00 del 12 gennaio 2027")).toHaveAttribute("datetime","2027-01-12T08:00:00+01:00");
    expect(within(card()!).getByText("20:00 del 16 febbraio 2027")).toHaveAttribute("datetime","2027-02-16T20:00:00+01:00");
    expect(card()).toHaveTextContent(/domanda cartacea.*L’orario delle 20:00 riguarda soltanto la procedura online/);
    expect(within(card()!).getByRole("link",{name:"Piattaforma Unica: iscrizioni"})).toHaveAttribute("href","https://unica.istruzione.gov.it/it/orientamento/iscrizioni");
    expect(within(card()!).getAllByRole("link")).toHaveLength(3);
    rerender(<Avvisi now={new Date("2027-01-12T07:00:00Z")}/>);
    expect(card()).toHaveTextContent("Finestra online in corso");
    rerender(<Avvisi now={new Date("2027-02-16T18:59:59Z")}/>);
    expect(card()).toHaveTextContent("Finestra online in corso");
    rerender(<Avvisi now={new Date("2027-02-16T19:00:00Z")}/>);
    expect(card()).toHaveTextContent("Finestra online conclusa");
    expect(card()).toHaveTextContent("domanda cartacea");
    expect(screen.getByRole("link",{name:/Iscrizioni scolastiche.*Online concluse/})).toBeVisible();
    rerender(<Avvisi now={new Date("2027-02-16T23:00:00Z")}/>);
    expect(card()).toBeNull();
    expect(screen.queryByRole("link",{name:/Iscrizioni scolastiche/})).toBeNull();
  });
  it.each([["2027-01-12T06:59:59Z","Finestra online in corso"],["2027-02-16T18:59:59Z","Finestra online conclusa"]])("updates punctual state on an open page at %s",(instant,after)=>{
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date(instant)); render(<Avvisi/>);
      act(()=>vi.advanceTimersByTime(1000));
      expect(screen.getByRole("region",{name:"Iscrizioni scolastiche 2027/2028"})).toHaveTextContent(after);
    } finally {cleanup();vi.useRealTimers();}
  });
});

it("reports the two housing populations with their separate source dates and no inferred new payment", () => {
  const {rerender} = render(<CivicServiceNotices now={new Date("2027-01-01T22:59:59Z")} />);
  const region = () => within(screen.getByRole("region", {name:/una casa per tutti/i}));
  expect(region().queryByText(/168 nuclei/)).not.toBeInTheDocument();
  rerender(<CivicServiceNotices now={new Date("2027-01-01T23:00:00Z")} />);
  expect(region().getByText(/166 nuclei beneficiari/)).toHaveTextContent(/5 mensilità.*primi 68/);
  expect(region().getByText(/168 nuclei/)).toHaveTextContent(/166 nuclei.*non chiarisce la differenza né attesta altri accrediti/);
  expect(region().getByRole("link",{name:/comunicato del 29 dicembre/i})).toHaveAttribute("href","https://comune.lamezia-terme.cz.it/it/news/la-persona-al-centro");
});

it("adds dated welfare report aggregates without treating admissions as distinct entities or adding mixed periods", () => {
  const {rerender} = render(<CivicServiceNotices now={new Date("2027-01-01T22:59:59Z")} />);
  const region = () => within(screen.getByRole("region", {name:/welfare locale: avvio dei tavoli tematici/i}));
  expect(region().queryByText(/5 tavoli e 41 ammissioni/)).not.toBeInTheDocument();
  rerender(<CivicServiceNotices now={new Date("2027-01-01T23:00:00Z")} />);
  expect(region().getByText(/5 tavoli e 41 ammissioni/).parentElement).toHaveTextContent(/non necessariamente 41 enti distinti.*Non sono riportate le prossime date/);
  expect(region().getByText(/311 alunni/)).toHaveTextContent(/2026\/27.*520 famiglie e 1.433 persone.*gennaio–aprile 2026.*174 progetti di vita, 156 firmati.*non sommabili/);
  expect(region().getByRole("link",{name:/comunicato del 29 dicembre sui dati/i})).toHaveAttribute("href","https://comune.lamezia-terme.cz.it/it/news/la-persona-al-centro");
});


describe("Mensa scolastica 2026/2027", () => {
  it("espone le informazioni operative e le fonti senza inventare scadenze o tariffe", () => {
    const {rerender}=render(<Avvisi now={new Date("2027-01-01T22:59:59Z")}/>);
    const card=()=>screen.queryByRole("region",{name:"Mensa scolastica 2026/2027"});
    expect(card()).toBeNull();
    rerender(<Avvisi now={new Date("2027-01-01T23:00:00Z")}/>);
    expect(card()).toHaveTextContent(/Nuovi utenti: iscrizione online durante l’anno scolastico.*riconferma automatica/);
    expect(card()).toHaveTextContent(/L’iscrizione a scuola non iscrive automaticamente alla mensa/);
    expect(within(card()!).getByRole("link",{name:"Portale Genitori"})).toHaveAttribute("href","https://www6.itcloudweb.com/lameziatermeportalegen");
    expect(within(card()!).getByRole("link",{name:"Menù ufficiale 2026/2027"})).toHaveAttribute("href","https://www.comune.lamezia-terme.cz.it/it/public_documents/menu-refezione-scolastica-anno-2024");
    expect(within(card()!).getByRole("link",{name:/Avviso, tariffe e modulistica/})).toHaveAttribute("href","https://comune.lamezia-terme.cz.it/it/news/2028689");
    expect(card()).toHaveTextContent(/Non abbiamo verificato l’allegato tariffario 2027/);
    const agenda=screen.getByRole("link",{name:/Mensa scolastica 2026\/2027.*Iscrizioni, menù e tariffe/});
    expect(agenda).toHaveAttribute("href","#mensa-scolastica-2026-2027");
    expect(agenda.querySelector("time")).toBeNull();
    rerender(<Avvisi now={new Date("2027-01-31T23:00:00Z")}/>);
    expect(card()).toBeNull();
    expect(screen.queryByRole("link",{name:/Mensa scolastica 2026\/2027/})).toBeNull();
  });
});

describe("Manifesto lista di leva 2010", () => {
  it("separa l’iscrizione amministrativa dalla chiamata e non inventa un termine", () => {
    const { rerender } = render(<Avvisi now={new Date("2027-01-01T22:59:59Z")} />);
    expect(screen.queryByRole("region", { name: "Lista di leva 2010" })).toBeNull();
    rerender(<Avvisi now={new Date("2027-01-01T23:00:00Z")} />);
    const card = within(screen.getByRole("region", { name: "Lista di leva 2010" }));
    expect(card.getByText(/compiono 17 anni nel 2027/)).toBeVisible();
    expect(card.getByText("Non è una convocazione al servizio militare.")).toBeVisible();
    expect(card.getByText(/Il manifesto non indica un termine/)).toBeVisible();
    expect(card.getByText("22 dicembre 2026")).toHaveAttribute("datetime", "2026-12-22");
    expect(card.getByRole("link", { name: /avviso e manifesto/i })).toHaveAttribute("href", "https://comune.lamezia-terme.cz.it/it/news/formazione-della-lista-di-leva-giovani-nati-nel-2010");
    const agenda = screen.getByRole("link", { name: /Lista di leva 2010/i });
    expect(agenda).toHaveAttribute("href", "#lista-leva-2010");
    expect(agenda.querySelector("time")).toBeNull();
    rerender(<Avvisi now={new Date("2027-01-31T23:00:00Z")} />);
    expect(screen.queryByRole("region", { name: "Lista di leva 2010" })).toBeNull();
  });
});
