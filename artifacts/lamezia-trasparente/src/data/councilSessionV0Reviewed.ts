import {
  identifyInstitutionalSessionCandidate,
  type InstitutionalSessionCandidate,
  type InstitutionalSessionCandidateInput,
} from "../../../../scripts/institutional-session-candidates";

import type {
  CouncilSessionV0,
  CouncilSessionV0ContextResearch,
  CouncilSessionV0Provenance,
} from "@/data/councilSessionV0";

import { july21CouncilSession } from "./councilSessionJuly21";

const OFFICIAL_ALBO_URL = "https://albo.tinnvision.cloud/?ente=00301390795";
const COMMISSION_NOTICE_URL =
  "https://albo.tinnvision.cloud/allegati/2026_2648_2_P?ente=00301390795";
const COMMISSION_ARCHIVED_DOCUMENT_URL =
  "/data/public/albo/documents/2026/842702b2044b4b6f9a7b21a65eac2ab59866ee3f321872e6b28fd481598be304.pdf";
const COMMISSION_VI_NOTICE_URL =
  "https://albo.tinnvision.cloud/allegati/2026_2788_2_P?ente=00301390795";
const COMMISSION_VI_ARCHIVED_DOCUMENT_URL =
  "/data/public/albo/documents/2026/165152190ac39451d35caf5815bfb4d7d6d7ee66c20abe630c98b47d62858c72.pdf";
const COMMISSION_IV_EARLY_NOTICE_URL =
  "https://albo.tinnvision.cloud/allegati/2026_2840_2_P?ente=00301390795";
const COMMISSION_IV_EARLY_ARCHIVED_DOCUMENT_URL =
  "/data/public/albo/documents/2026/365976826d174821dfcd69c4c02710fcc8eb324c24ccefe2549d3fce932abd0b.pdf";
const COMMISSION_VI_SEPTEMBER_NOTICE_URL =
  "https://albo.tinnvision.cloud/allegati/2026_2859_1_X?ente=00301390795";
const COMMISSION_VI_SEPTEMBER_ARCHIVED_DOCUMENT_URL =
  "/data/public/albo/documents/2026/a1dad36522921833ac71b994a73032d3454227d0a2c00f57156a8d7059d94baf.pdf";
const COMMISSION_IV_LATER_NOTICE_URL =
  "https://albo.tinnvision.cloud/allegati/2026_2860_1_X?ente=00301390795";
const COMMISSION_IV_LATER_ARCHIVED_DOCUMENT_URL =
  "/data/public/albo/documents/2026/dee314eb1f7e9133848be4b48c1c0b5e06ddd60371a92acc40ef9e290a62e411.pdf";
const COMMISSIONS_III_IV_JOINT_NOTICE_URL =
  "https://albo.tinnvision.cloud/allegati/2026_2861_1_X?ente=00301390795";
const COMMISSIONS_III_IV_JOINT_ARCHIVED_DOCUMENT_URL =
  "/data/public/albo/documents/2026/feb500c847880bf03ab1cd09190b961828f5b3873d60bea800e93367a3c74468.pdf";
const COMMISSION_III_GUARANTOR_NOTICE_URL =
  "https://albo.tinnvision.cloud/allegati/2026_2879_1_X?ente=00301390795";
const COMMISSION_III_GUARANTOR_ARCHIVED_DOCUMENT_URL =
  "/data/public/albo/documents/2026/b3f2d6a2b5884cd5e17b77b03289abeff7ab1f9994d7b70aa0d66ade22abdb09.pdf";
const COMMISSION_IV_MID_SEPTEMBER_NOTICE_URL =
  "https://albo.tinnvision.cloud/allegati/2026_2925_1_X?ente=00301390795";
const COMMISSION_IV_MID_SEPTEMBER_ARCHIVED_DOCUMENT_URL =
  "/data/public/albo/documents/2026/671bbd99e42677437d3c2b424d2ffd1794c8b1195efbf867591e3550480d31d1.pdf";
const COMMISSION_III_MID_SEPTEMBER_NOTICE_URL =
  "https://albo.tinnvision.cloud/allegati/2026_2926_1_X?ente=00301390795";
const COMMISSION_III_MID_SEPTEMBER_ARCHIVED_DOCUMENT_URL =
  "/data/public/albo/documents/2026/3de7a9e3185b36116474d8ecb3bed1c425b7395af5e85c9bb83bb16ca082e8d0.pdf";
const COUNCIL_SESSION_EVIDENCE_URL =
  "https://albo.tinnvision.cloud/allegati/2026_2755_6_ALLEG?ente=00301390795";
const COUNCIL_PROJECTS_OF_LIFE_URL =
  "https://www.comune.lamezia-terme.cz.it/it/news/115163/lamezia-amministrazione-comunale-su-disabilita-sottoscritti-142-progetti-di-vita-ora-rafforziamo-rete-territoriale";
const COUNCIL_CITY_ONE_RECORDING_URL =
  "https://www.cityonelamezia.it/episodio/video/consiglio-comunale-del-13-agosto-consiglio-comunale/?format=video";
const COUNCIL_VITALE_VIDEO_URL = "https://www.instagram.com/reel/DcGRDc8o1qI/";
const MUNICIPAL_NURSERIES_NOTICE_URL =
  "https://www.comune.lamezia-terme.cz.it/it/news/avvio-del-servizio-di-asilo-nido-comunale";
const MUNICIPAL_NURSERIES_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/scuola-e-universita/2026/09/11/asili-nido-comunali-aperti-dal-15-settembre/69226/";
const SCHOOL_TRANSPORT_CITY_ONE_URL =
  "https://www.cityonelamezia.it/lamezia-gianturco-assistenza-specialistica-si-parte-con-il-nuovo-anno-scolastico-piu-ore-per-gli-alunni-con-disabilita/";
const COMMISSION_IV_DECEMBER_SPORT_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/sport/2026/12/10/tra-domeniche-di-sport-allaperto-alternate-annunciate-nei-tre-centri-urbani-lametini/70759/";
const COMMISSION_IV_DECEMBER_SPORT_LAMEZIATERME_URL =
  "https://www.lameziaterme.it/natale-piazze-di-lamezia-diventano-palestre-cielo-aperto/";
const COMMISSION_IV_DECEMBER_SPORT_LAMETINO_URL =
  "https://www.lametino.it/eventi/natale-a-lamezia-tre-domeniche-di-sport-nelle-piazze-per-bambini-e-famiglie.html";
const COMMISSION_IV_DECEMBER_SPORT_CORRIERE_LAMEZIA_URL =
  "https://www.corrieredilamezia.it/attualita/2026_12_10/a-natale-le-piazze-di-lamezia-diventano-palestre-a-cielo-aperto-lorena-e-mastroianni-tre-domeniche-di-sport-per-bambini-e-famiglie_69048/";
const COMMISSION_IV_DECEMBER_SPORT_IL_DISPACCIO_URL =
  "https://ildispaccio.it/calabria/catanzaro/2026/12/10/a-natale-le-piazze-di-lamezia-diventano-palestre-a-cielo-aperto-lorena-e-mastroianni-tre-domeniche-di-sport-per-bambini-e-famiglie";
const COMMISSION_IV_DECEMBER_10_FUNDING_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/istituzione/2026/12/11/stanzati-5-000-euro-in-contributi-a-valere-sul-bilancio-comunale-per-le-tre-giornate-natalizie-di-sport/70790/";
const COMMISSION_VI_DECEMBER_17_LAMETINO_URL =
  "https://www.lametino.it/ultimora/lamezia-tra-le-citta-scelte-per-celebrare-i-25-anni-del-passaggio-dalla-lira-alleuro.html";
const COMMISSION_VI_DECEMBER_17_LAMEZIATERME_URL =
  "https://www.lameziaterme.it/lamezia-protagonista-delle-celebrazioni-per-25-anni-euro/";
const COMMISSION_VI_DECEMBER_17_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/politica/2026/12/17/lamezia-terme-tra-le-citta-scelte-per-celebrare-i-25-anni-del-passaggio-dalla-lira-alleuro/70916/";
const COMMISSION_VI_DECEMBER_17_CALABRIA_NEWS_24_URL =
  "https://www.calabrianews24.com/news/58960285190/lamezia-terme-celebra-i-25-anni-delleuro-nel-2027";
const COMMISSION_V_DECEMBER_17_CEMETERIES_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-domani-porta-in-consiglio-comunale-il-tema-dellampliamento-e-riqualificazione-dei-cimiteri-cittadini.html";
const COMMISSION_V_DECEMBER_17_CEMETERIES_LAMEZIATERME_URL =
  "https://www.lameziaterme.it/lamezia-emergenza-cimiteri-1600-richieste-inevase-per-nuovi-suoli/";
const COMMISSION_I_DECEMBER_21_PREFETTURA_SECURITY_URL =
  "https://prefettura.interno.gov.it/it/prefetture/catanzaro/notizie/sicurezza-urbana";
const COMMISSION_I_DECEMBER_21_CITY_ONE_SECURITY_URL =
  "https://cityonelamezia.it/2026/12/18/oltre-125-mila-euro-per-il-potenziamento-dei-corpi-di-polizia-locale-dei-comuni-di-lamezia-e-catanzaro/";
const COMMISSION_I_DECEMBER_21_LAMEZIATERME_SECURITY_URL =
  "https://www.lameziaterme.it/lamezia-sicurezza-urbana-in-arrivo-due-nuove-unita-di-polizia-locale/";
const COMMISSION_I_DECEMBER_21_GAZZETTA_SECURITY_URL =
  "https://catanzaro.gazzettadelsud.it/articoli/cronaca/2026/12/18/catanzaro-e-lamezia-terme-oltre-125mila-euro-per-la-polizia-locale-in-arrivo-nuove-assunzioni-710dc69e-8fab-4203-b8ab-961f3861d340/";
const COMMISSION_I_DECEMBER_21_LAMETINO_SECURITY_URL =
  "https://www.lametino.it/ultimora/lamezia-polizia-locale-e-sicurezza-urbana-in-arrivo-oltre-55mila-euro-e-due-nuovi-vigili.html";
const COMMISSION_I_DECEMBER_21_CALABRIA7_SECURITY_URL =
  "https://calabria7.news/catanzaro/polizia-locale-sette-assunzioni-tra-catanzaro-e-lamezia-fondi-del-viminale-per-125mila-euro-via-libera-in-prefettura/";
const COMMISSION_I_DECEMBER_21_CATANZAROOK_SECURITY_URL =
  "https://www.catanzarook.it/sicurezza-urbana-oltre-125mila-euro-per-catanzaro-e-lamezia-sette-nuove-assunzioni";
const COMMISSION_I_DECEMBER_21_CALABRIAUNO_SECURITY_URL =
  "https://calabriauno.news/sicurezza-in-arrivo-oltre-125mila-euro-per-le-polizie-locali-di-catanzaro-e-lamezia-previste-7-nuove-assunzioni";
const COMMISSION_I_DECEMBER_21_NTACALABRIA_SECURITY_URL =
  "https://www.ntacalabria.it/catanzaro/arrivano-le-risorse-per-la-polizia-locale-a-catanzaro.html";
const COMMISSION_I_DECEMBER_21_GAZZETTA_COISP_URL =
  "https://catanzaro.gazzettadelsud.it/articoli/cronaca/2026/12/19/sicurezza-nel-catanzarese-il-coisp-ora-servono-piu-agenti-per-la-polizia-e-presidi-sul-territorio-7ac0d2c4-668f-420b-b818-4eaf71f59e0b/";
const COMMISSION_I_DECEMBER_21_LAMETINO_COISP_URL =
  "https://www.lametino.it/ultimora/coisp-incontra-prefetto-di-nuzzo-bene-risorse-per-polizia-locale-ora-piu-agenti-anche-a-polizia-di-stato.html";
const COMMISSION_I_DECEMBER_21_LAMEZIATERME_SESSION_URL =
  "https://www.lameziaterme.it/polizia-locale-serratore-maggioranza-assente-minoranza-alloscuro/";
const COMMISSION_I_DECEMBER_21_LAMETINO_SESSION_URL =
  "https://www.lametino.it/ultime/lamezia-consigliera-serratore-minoranza-tenuta-alloscuro-sulla-situazione-della-polizia-locale.html";
const COMMISSION_II_DECEMBER_21_LAMEZIAINFORMA_BUDGET_URL =
  "https://www.lameziainforma.it/politica/2026/12/19/anche-per-il-2026-niente-nuovo-bilancio-di-previsione-entro-fine-anno-da-approvare-le-variazioni-anche-natalizie/70959/";
const SERRA_ANNUNZIATA_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-consigliera-serratore-presenta-mozione-su-rifiuti-e-sicurezza-in-localita-serra-e-annunziata.html";
const COMMISSION_I_MOTION_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-mozioni-di-sfiducia-contro-cristiano-e-villella-tensioni-nelle-commissioni-consiliari.html";
const COMMISSION_I_OCTOBER_22_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-consiglieri-di-opposizione-lavori-fermi-in-i-commissione-citta-non-puo-continuare-a-pagare-scontri-nel-centrodestra.html";
const COMMISSION_I_OCTOBER_22_CITY_ONE_URL =
  "https://cityonelamezia.it/2026/10/22/lamezia-terme-stallo-in-i-commissione-il-centrodestra-blocca-i-lavori-e-dimentica-la-citta/";
const COMMISSION_I_OCTOBER_22_LAMEZIA_OGGI_URL =
  "https://www.lameziaoggi.it/lamezia-terme/2026/10/22/lamezia-consiglieri-di-opposizione-lavori-fermi-in-i-commissione-citta-non-puo-essere-compromessa/";
const COMMISSION_I_OCTOBER_23_NTACALABRIA_URL =
  "https://www.ntacalabria.it/lamezia-terme/a-lamezia-terme-scontro-politico-sulla-sfiducia-a-cristiano.html";
const COMMISSION_I_OCTOBER_23_GAZZETTA_URL =
  "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/10/23/lamezia-scontro-sulla-sfiducia-a-cristiano-lopposizione-basta-teatrini-ba6ad80b-b52f-49e0-abb8-aead22676d13/";
const COMMISSION_I_OCTOBER_22_LAMEZIATERME_URL =
  "https://www.lameziaterme.it/lamezia-scontro-in-commissione-centrodestra-blocca-istituzioni/";
const COMMISSION_II_OCTOBER_26_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-settimana-cruciale-per-la-commissione-bilancio-prima-del-consiglio-su-piano-di-riequilibrio-e-consolidato.html";
const COMMISSION_II_OCTOBER_25_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/politica/2026/10/25/oltre-a-consolidato-2025-e-piano-di-riequilibrio-malumori-politici-e-question-time-ricorsivi-in-via-perugini/69907/amp/";
const COMMISSION_II_OCTOBER_27_NTACALABRIA_URL =
  "https://www.ntacalabria.it/lamezia-terme/a-lamezia-terme-bilancio-consolidato-e-riequilibrio.html";
const COMMISSION_II_OCTOBER_27_GAZZETTA_URL =
  "https://catanzaro.gazzettadelsud.it/articoli/cronaca/2026/10/27/lamezia-consolidato-e-piano-di-riequilibrio-infiammano-lautunno-politico-0d9cc6d7-3b68-449b-8f5a-e166a8faad22/";
const COMMISSION_II_OCTOBER_27_ITALY_TODAY_URL =
  "https://italytoday.net/lamezia-consolidato-e-piano-di-riequilibrio-infiammano-lautunno-politico/";
const COMMISSION_II_OCTOBER_27_TV6ONAIR_URL =
  "https://tv6onair.com/tv6onair-lamezia-solidificato-e-piano-in-riequilibrio-infiammano-lautunno-politico/";
const PROGETTO_CIVICO_OCTOBER_31_LAMEZIATERME_URL =
  "https://www.lameziaterme.it/lamezia-progetto-civico-attacca-sul-riequilibrio-dove-finita-politica/";
const PROGETTO_CIVICO_OCTOBER_31_LAMETINO_URL =
  "https://www.lametino.it/ultimora/piano-di-riequilibrio-progetto-civico-italia-lamezia-merita-trasparenza.html";
const PROGETTO_CIVICO_OCTOBER_31_CORRIERE_LAMEZIA_URL =
  "https://www.corrieredilamezia.it/politica/2026_10_31/progetto-civico-italia-lamezia-terme-piano-di-riequilibrio-le-decisioni-non-si-prendono-piu-nei-luoghi-della-politica-ma-dove-e-finita-la-politica_67991/";
const SCORDOVILLO_OPEN_COUNCIL_OCTOBER_28_GAZZETTA_URL =
  "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/10/28/lamezia-consiglio-comunale-aperto-sullo-sgombero-di-scordovillo-18a052db-3c86-4127-9b75-a085d97241e1/";
const SCORDOVILLO_OPEN_COUNCIL_OCTOBER_30_TV6ONAIR_URL =
  "https://tv6onair.com/tv6onair-lamezia-insegnamento-schiuso-sullo-che-scordovillo/";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_10_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-il-19-novembre-consiglio-comunale-aperto-sul-superamento-del-campo-rom-di-scordovillo.html";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_10_CITY_ONE_URL =
  "https://cityonelamezia.it/2026/11/10/scordovillo-convocato-il-consiglio-comunale-aperto-soddisfazione-di-pd-azione-e-per-vivere-bene/";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_10_LAMEZIATERME_URL =
  "https://www.lameziaterme.it/lamezia-il-19-novembre-consiglio-comunale-aperto-dedicato-scordovillo/";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_10_CORRIERE_LAMEZIA_URL =
  "https://www.corrieredilamezia.it/politica/2026_11_10/lamezia-il-19-novembre-consiglio-comunale-aperto-dedicato-a-scordovillo_68223/";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_11_NTACALABRIA_URL =
  "https://www.ntacalabria.it/lamezia-terme/lamezia-consiglio-comunale-sgombero-scordovillo.html";
const SCORDOVILLO_NOVEMBER_14_GIANTURCO_LAMETINO_URL =
  "https://www.lametino.it/ultimora/gianturco-dopo-aggressione-non-mi-faccio-intimidire-continuero-a-lavorare-per-lamezia-e-per-superamento-del-campo-rom.html";
const SCORDOVILLO_NOVEMBER_14_GIANTURCO_LAMEZIATERME_URL =
  "https://www.lameziaterme.it/gianturco-dopo-laggressione-avanti-sul-superamento-di-scordovillo/";
const SCORDOVILLO_NOVEMBER_14_GIANTURCO_CATANZARO_CHANNEL_URL =
  "https://www.catanzarochannel.it/cronaca/aggressione-in-comune-a-lamezia-gianturco-non-arretra-non-mi-fermeranno-avanti-sul-campo-rom-ig85f8d6";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_ANSA_URL =
  "https://www.ansa.it/calabria/notizie/2026/11/13/aggredito-nella-sede-del-comune-lassessore-al-welfare-di-lamezia-terme_a57528d9-35a9-426a-8bc6-30b27f38053b.html";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_ANSA_VIDEO_URL =
  "https://videoembed.ansa.it/sito/notizie/economia/pmi/2026/11/13/aggredito-nella-sede-del-comune-lassessore-al-welfare-di-lamezia-terme_30461b08-8ae3-4a42-a5a4-749f2bc619b6.html";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/politica/2026/11/13/assessore-gianturco-aggredito-in-comune-10-giorni-di-prognosi/70272/amp/";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_CORRIERE_CALABRIA_URL =
  "https://www.corrieredellacalabria.it/2026/11/13/lamezia-aggressione-assessore-gianturco-comune-scordovillo/";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_NOIDICALABRIA_URL =
  "https://noidicalabria.it/lamezia-aggredito-in-comune-lassessore-al-welfare-gianturco-prognosi-di-10-giorni/";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_14_CITYNOW_URL =
  "https://www.citynow.it/lamezia-terme-aggredito-assessore-gianturco-comune-scordovillo/";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_14_CITY_ONE_REACTIONS_URL =
  "https://cityonelamezia.it/2026/11/14/assessore-mimmo-gianturco-aggredito-nella-sede-del-comune/";
const SCORDOVILLO_NOVEMBER_16_CITY_ONE_VIDEO_URL =
  "https://www.youtube.com/watch?v=kHUfWP41N8c";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_18_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/politica/2026/11/18/sgombero-di-scordovillo-al-centro-dellennesimo-consiglio-comunale-aperto-simbolico-in-via-perugini/70248/";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_18_LAMETINO_URL =
  "https://www.lametino.it/ultimora/prosegue-sgombero-campo-rom-di-scordovillo-trasferite-altre-22-persone-e-abbattute-4-baracche-domani-consiglio-comunale-aperto.html";
const SCORDOVILLO_NOVEMBER_18_LAMEZIAINFORMA_PREFETTURA_URL =
  "https://www.lameziainforma.it/cronaca/2026/11/18/dal-campo-rom-di-scordovillo-altre-22-persone-in-uscita-demolite-4-baracche/70330/";
const SCORDOVILLO_NOVEMBER_18_CITY_ONE_PREFETTURA_URL =
  "https://cityonelamezia.it/2026/11/18/campo-rom-di-scordovillo-proseguono-le-operazioni-di-abbattimento-delle-baracche-e-di-delocalizzazione-dei-rom/";
const SCORDOVILLO_NOVEMBER_18_CORRIERE_CALABRIA_PREFETTURA_URL =
  "https://www.corrieredellacalabria.it/2026/11/18/campo-rom-di-scordovillo-la-prefettura-trasferiti-circa-due-terzi-dei-residenti/";
const SCORDOVILLO_NOVEMBER_18_VIDEO_CALABRIA_PREFETTURA_URL =
  "https://www.videocalabria.it/2026/11/18/lamezia-terme-proseguono-le-operazioni-nel-campo-di-scordovillo";
const SCORDOVILLO_NOVEMBER_19_NOIDICALABRIA_PREFETTURA_URL =
  "https://noidicalabria.it/il-campo-di-scordovillo-trasferiti-altri-22-residenti-e-abbattute-quattro-baracche/";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_11_GAZZETTA_URL =
  "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/11/11/lamezia-sgombero-del-campo-di-scordovillo-in-consiglio-comunale-si-fara-il-punto-5024f2a2-1888-4bf3-ac9d-df764ccc6713/";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_IL_DISPACCIO_URL =
  "https://ildispaccio.it/calabria/catanzaro/2026/11/13/aggredito-nella-sede-del-comune-lassessore-al-welfare-di-lamezia-terme-mimmo-gianturco";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-al-via-i-lavori-del-consiglio-comunale-aperto-sullo-sgombero-del-campo-rom.html";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/politica/2026/11/19/su-scordovillo-soddisfatta-la-voglia-di-conoscenza-del-consiglio-comunale-degli-atti-amministrativi-non-propri/70346/";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_LAC_URL =
  "https://www.lacnews24.it/politica/campo-rom-di-scordovillo-a-lamezia-un-consiglio-comunale-aperto-per-fare-il-punto-sullo-sgombero-nzz8u4u7";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_LAMEZIATERME_RECAP_URL =
  "https://www.lameziaterme.it/scordovillo-scintille-in-aula-manca-chiarezza-murone-respinge-accuse/";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_CITY_ONE_RECAP_URL =
  "https://cityonelamezia.it/2026/11/19/lamezia-smantellamento-scordovillo-opposizione-e-sindaci-chiedono-maggiore-coinvolgimento/";
const SCORDOVILLO_NOVEMBER_20_FUTURO_NAZIONALE_CITY_ONE_URL =
  "https://cityonelamezia.it/2026/11/20/presunta-aggressione-allassessore-gianturco-gravi-le-parole-del-sindaco-murone-chiarisca-a-chi-si-riferiva/";
const SCORDOVILLO_NOVEMBER_20_FUTURO_NAZIONALE_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-futuro-nazionale-su-presunta-aggressione-a-gianturco-sindaco-chiarisca-suo-riferimento-ad-allarmismi.html";
const SCORDOVILLO_NOVEMBER_20_FUTURO_NAZIONALE_LAMEZIATERME_URL =
  "https://www.lameziaterme.it/presunta-aggressione-assessore-gianturco-gravi-le-parole-del-sindaco-murone/";
const SCORDOVILLO_NOVEMBER_20_NTACALABRIA_RECAP_URL =
  "https://www.ntacalabria.it/lamezia-terme/dossier-scordovillo-a-lamezia-assenti-i-protagonisti-chiave.html";
const SCORDOVILLO_NOVEMBER_22_GAZZETTA_MURONE_URL =
  "https://catanzaro.gazzettadelsud.it/articoli/cronaca/2026/11/22/lamezia-il-sindaco-murone-su-scordovillo-chi-protestava-adesso-ha-capito-adc41347-6a1d-4f1c-a959-b07afd83d3f9/";
const SCORDOVILLO_NOVEMBER_22_NTACALABRIA_MURONE_URL =
  "https://www.ntacalabria.it/lamezia-terme/a-lamezia-il-sindaco-murone-chiarisce-su-scordovillo.html";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_LAMEZIATERME_FURGIUELE_URL =
  "https://www.lameziaterme.it/scordovillo-furgiuele-non-coinvolto-nelle-fasi-operative/";
const SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_ZOOM24_URL =
  "https://www.zoom24.it/news/177322495494/campo-rom-calabria-trasferiti";
const SCORDOVILLO_NOVEMBER_19_CITY_ONE_LIVE_URL =
  "https://www.youtube.com/watch?v=BZYuyK6nhbw";
const SCORDOVILLO_NOVEMBER_19_CORRIERE_CALABRIA_CLASH_URL =
  "https://www.corrieredellacalabria.it/2026/11/19/lamezia-scordovillo-scontro-consiglio-comunale-lo-moro-murone/";
const SCORDOVILLO_NOVEMBER_19_CORRIERE_CALABRIA_GIANTURCO_VIDEO_URL =
  "https://www.corrieredellacalabria.it/2026/11/19/lamezia-scordovillo-gianturco-futuro-inclusione-sociale/";
const SCORDOVILLO_NOVEMBER_19_CORRIERE_CALABRIA_TARANTINO_VIDEO_URL =
  "https://www.corrieredellacalabria.it/2026/11/19/lamezia-campo-rom-scordovillo-chiusura-definitiva-2027/";
const COMMISSION_NOVEMBER_17_PEDESTRIAN_AREA_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/istituzione/2026/11/16/a-lamezia-terme-its-beginning-to-look-a-lot-like-christmas-in-attesa-di-sapere-quanto-e-come/70303/";
const COMMISSION_I_NOVEMBER_18_CORRIERE_LAMEZIA_URL =
  "https://www.corrieredilamezia.it/politica/2026_11_18/lamezia-futuro-nazionale-due-commissioni-bloccate-facendo-mancare-il-numero-legale-a-pagare-sono-i-cittadini_68441/";
const COMMISSION_I_NOVEMBER_18_CITY_ONE_URL =
  "https://cityonelamezia.it/2026/11/18/lamezia-futuro-nazionale-attacca-la-maggioranza-commissioni-paralizzate-e-guerriglia-politica/";
const COMMISSION_I_NOVEMBER_18_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-futuro-nazionale-due-commissioni-consiliari-bloccate-per-mancanza-numero-legale-a-pagare-sono-i-cittadini.html";
const COMMISSION_I_NOVEMBER_18_LAMEZIATERME_URL =
  "https://www.lameziaterme.it/lamezia-commissioni-bloccate-futuro-nazionale-pagare-sono-cittadini/";
const COUNCIL_NOVEMBER_3_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-il-3-novembre-consiglio-comunale-fra-i-punti-approvazione-del-bilancio-consolidato-e-del-piano-di-riequilibrio.html";
const COUNCIL_NOVEMBER_3_AUDITORS_LAMETINO_URL =
  "https://www.lametino.it/ultimora/lamezia-parere-favorevole-dei-revisori-al-piano-di-riequilibrio-ma-condizionato-da-severo-monitoraggio-trimestrale.html";
const COUNCIL_NOVEMBER_3_MASCARO_LAMETINO_URL =
  "https://www.lametino.it/ultimora/lamezia-mascaro-dubbi-su-legittimita-piano-di-riequilibrio-invito-a-revocare-la-delibera.html";
const COUNCIL_NOVEMBER_3_MASCARO_CITY_ONE_URL =
  "https://cityonelamezia.it/2026/10/30/conti-del-comune-mascaro-attacca-nessuno-squilibrio-strutturale/";
const COUNCIL_NOVEMBER_3_GAZZETTA_URL =
  "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/10/31/comune-di-lamezia-terme-consolidato-e-piano-di-riequilibrio-appuntamento-decisivo-per-lente-d647362e-31d0-4e1e-a40d-39d6c1eee2cf/";
const COUNCIL_NOVEMBER_3_TV6ONAIR_URL =
  "https://tv6onair.com/tv6onair-comune-per-lamezia-terme-cementato-e-piano-per-riequilibrio-colloquio-attraverso-lente/";
const COUNCIL_NOVEMBER_3_ITALY_TODAY_URL =
  "https://italytoday.net/comune-di-lamezia-terme-consolidato-e-piano-di-riequilibrio-appuntamento-decisivo-per-lente/";
const COUNCIL_NOVEMBER_3_FINANCIAL_GAZZETTA_URL =
  "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/11/01/comune-di-lamezia-futuro-finanziario-incerto-tra-disavanzo-e-nodi-ancora-irrisolti-dc4fb2c5-ef12-40b5-aa5b-40e65ee573c8/";
const COUNCIL_NOVEMBER_3_FINANCIAL_NTACALABRIA_URL =
  "https://www.ntacalabria.it/lamezia-terme/futuro-finanziario-incerto-a-lamezia-terme-per-il-comune.html";
const COUNCIL_NOVEMBER_3_VOTE_GAZZETTA_URL =
  "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/11/03/lamezia-consiglio-comunale-sul-bilancio-oggi-il-voto-che-ipoteca-il-futuro-della-citta-5021e998-ea08-40ba-b4af-28e423312b32/";
const COUNCIL_NOVEMBER_3_VOTE_ITALY_TODAY_URL =
  "https://italytoday.net/lamezia-consiglio-comunale-sul-bilancio-oggi-il-voto-che-ipoteca-il-futuro-della-citta/";
const COUNCIL_NOVEMBER_3_FDI_LAMETINO_URL =
  "https://www.lametino.it/ultime/fratelli-ditalia-lamezia-presenta-una-mozione-a-sostegno-delle-forze-dellordine-contro-ogni-forma-di-violenza-e-intimidazione.html";
const COUNCIL_NOVEMBER_3_FDI_LAMEZIATERME_URL =
  "https://www.lameziaterme.it/fratelli-italia-lamezia-mozione-sostegno-delle-forze-ordine/";
const COUNCIL_NOVEMBER_3_FDI_CITY_ONE_URL =
  "https://cityonelamezia.it/2026/10/30/lamezia-terme-fratelli-ditalia-presenta-una-mozione-a-sostegno-delle-forze-dellordine/";
const COUNCIL_NOVEMBER_3_FDI_IL_DISPACCIO_URL =
  "https://ildispaccio.it/calabria/catanzaro/2026/10/30/fratelli-ditalia-lamezia-terme-presenta-una-mozione-a-sostegno-delle-forze-dellordine-e-contro-ogni-forma-di-violenza-e-intimidazione";
const COUNCIL_NOVEMBER_3_FDI_LA_NOVITA_URL =
  "https://lanovitaonline.it/lamezia-terme-fratelli-ditalia-porta-in-consiglio-una-mozione-a-sostegno-delle-forze-dellordine/";
const COUNCIL_NOVEMBER_3_FDI_CORRIERE_URL =
  "https://www.corrieredilamezia.it/politica/2026_10_30/fratelli-ditalia-lamezia-terme-presenta-una-mozione-a-sostegno-delle-forze-dellordine-e-contro-ogni-forma-di-violenza-e-intimidazione_67966/";
const COUNCIL_NOVEMBER_3_MASI_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-masi-pd-legalita-non-vuol-dire-propaganda-basta-criminalizzare-lavoratori-e-studenti.html";
const COUNCIL_NOVEMBER_3_MASI_CITY_ONE_URL =
  "https://cityonelamezia.it/2026/10/31/masi-a-fdi-legalita-non-vuol-dire-propaganda-basta-criminalizzare-lavoratori-e-studenti/";
const COUNCIL_NOVEMBER_3_MASI_LA_NOVITA_URL =
  "https://lanovitaonline.it/lamezia-il-pd-attacca-fratelli-ditalia-legalita-non-vuol-dire-propaganda-basta-criminalizzare-lavoratori-e-studenti/";
const COUNCIL_NOVEMBER_3_PROGETTO_CIVICO_CITY_ONE_URL =
  "https://cityonelamezia.it/2026/11/01/piano-di-riequilibrio-le-decisioni-non-si-prendono-piu-nei-luoghi-della-politica-ma-dove-e-finita-la-politica/";
const COUNCIL_NOVEMBER_3_REPORT_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-il-consiglio-comunale-approva-il-piano-di-riequilibrio-10-anni-per-risanare-lente.html";
const COUNCIL_NOVEMBER_3_REPORT_ANSA_URL =
  "https://www.ansa.it/calabria/notizie/2026/11/03/il-consiglio-comunale-di-lamezia-approva-il-piano-di-riequilibrio_9ec0c0d9-1469-428d-b394-557dc25388d6.html";
const COUNCIL_NOVEMBER_3_REPORT_LAMEZIATERME_URL =
  "https://www.lameziaterme.it/consiglio-comunale-lamezia-approva-piano-riequilibrio/";
const COUNCIL_NOVEMBER_3_REPORT_ESSETV_URL =
  "https://www.essetvnews.it/2026/11/03/il-consiglio-comunale-di-lamezia-approva-il-piano-di-riequilibrio/";
const COUNCIL_NOVEMBER_3_REPORT_CALABRIA7_URL =
  "https://calabria7.news/politica/il-comune-di-lamezia-prova-a-scongiurare-il-dissesto-piano-decennale-per-il-risanamento-decisivo-il-parere-della-corte-dei-conti/";
const COUNCIL_NOVEMBER_3_REPORT_REGGIOTV_URL =
  "https://origin.reggiotv.it/notizie/attualita/136987/lamezia-terme-il-consiglio-comunale-approva-il-piano-di-riequilibrio-finanziario";
const COUNCIL_NOVEMBER_3_REPORT_CALABRIA_TRIBUNE_URL =
  "https://www.calabriatribune.it/2026/11/03/lamezia-terme-approvato-il-piano-di-riequilibrio-dal-consiglio-comunale/";
const COUNCIL_NOVEMBER_3_VESCIO_FACEBOOK_VIDEO_URL =
  "https://www.facebook.com/100063686725609/videos/1134845932760709/";
const COUNCIL_NOVEMBER_3_LO_MORO_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-lo-moro-su-piano-di-riequilibrio-scelta-grave-che-meritava-maggiore-coraggio-e-trasparenza.html";
const MUNICIPAL_ALBO_DOCUMENTS_URL =
  "https://www.comune.lamezia-terme.cz.it/it/documenti_pubblici/atti-di-albo-pretorio";
const COMMISSION_V_NOVEMBER_27_ALBO_URL =
  "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/286932?p_p_state=exclusive&p_p_state=pop_up";
const COMMISSION_V_NOVEMBER_27_DOCUMENT_URL =
  "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap?p_p_id=jcitygovalbopubblicazioni_WAR_jcitygovalbiportlet&p_p_lifecycle=2&p_p_state=exclusive&p_p_mode=view&p_p_resource_id=downloadAllegato&p_p_cacheability=cacheLevelPage&_jcitygovalbopubblicazioni_WAR_jcitygovalbiportlet_downloadSigned=true&_jcitygovalbopubblicazioni_WAR_jcitygovalbiportlet_id=741264&_jcitygovalbopubblicazioni_WAR_jcitygovalbiportlet_action=mostraDettaglio&_jcitygovalbopubblicazioni_WAR_jcitygovalbiportlet_fromAction=recuperaDettaglio";
const COMMISSION_V_NOVEMBER_27_DELIBO_URL =
  "https://www.delibo.it/lamezia-terme-079160/altri-atti/convocazione-5-commissione-consiliare-permanente-CVcyB_Vn4ZmBWKWG";
const CURRENT_ALBO_RECORD_URL = (recordId: number) =>
  `https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/${recordId}?p_p_state=exclusive&p_p_state=pop_up`;
const CURRENT_ALBO_ATTACHMENT_URL = (attachmentId: number) =>
  `https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap?p_p_id=jcitygovalbopubblicazioni_WAR_jcitygovalbiportlet&p_p_lifecycle=2&p_p_state=exclusive&p_p_mode=view&p_p_resource_id=downloadAllegato&p_p_cacheability=cacheLevelPage&_jcitygovalbopubblicazioni_WAR_jcitygovalbiportlet_downloadSigned=true&_jcitygovalbopubblicazioni_WAR_jcitygovalbiportlet_id=${attachmentId}&_jcitygovalbopubblicazioni_WAR_jcitygovalbiportlet_action=mostraDettaglio&_jcitygovalbopubblicazioni_WAR_jcitygovalbiportlet_fromAction=recuperaDettaglio`;
const VIA_TRENTO_ROADWORKS_LAMETINO_URL =
  "https://www.lametino.it/ultimora/lamezia-lavori-di-bitumazione-in-via-trento-limitazione-della-circolazione-stradale-il-25-settembre.html";
const COMMISSION_V_REU_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-verifica-sul-regolamento-edilizio-e-urbanistico-la-v-commissione-chiede-adeguamento-alle-norme-vigenti.html";
const COMMISSION_V_REU_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/politica/2026/09/28/il-comune-chiede-a-se-stesso-di-aggiornare-il-regolamento-edilizio-ed-urbanistico/69454/";
const COMMISSION_V_MUNICIPAL_ASSET_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/istituzione/2026/09/28/nuovo-rinnovo-fino-a-fine-2028-per-lassegnazione-alla-progetto-sud-dellimmobile-di-via-dei-bizantini/69453/";
const COMMISSION_IV_STREET_ART_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/arte-e-cultura/2026/09/22/street-art-prosegue-il-percorso-per-un-regolamento-comunale/69348/";
const MULTI_YEAR_REBALANCING_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-comitato-progetto-civico-italia-contesta-affidamento-del-comune-oltre-13mila-euro-per-supporto-giuridico-al-piano-di-riequilibrio.html";
const MULTI_YEAR_REBALANCING_LAMETINO_REPORT_URL =
  "https://www.lametino.it/ultime/lamezia-per-la-redazione-del-piano-di-riequilibrio-il-comune-si-affida-anche-ad-uno-studio-di-reggio.html";
const MULTI_YEAR_REBALANCING_LA_NOVITA_URL =
  "https://lanovitaonline.it/lamezia-pre-dissesto-affidamento-da-14-mila-euro-per-il-piano-la-consulenza-si-poteva-evitare/";
const MULTI_YEAR_REBALANCING_CORRIERE_URL =
  "https://www.corrieredilamezia.it/politica/2026_10_01/lamezia-comitato-progetto-civico-italia-siamo-in-pre-dissesto-e-il-comune-continua-a-spendere-i-soldi-dei-cittadini_67083/";
const MULTI_YEAR_REBALANCING_NOTIZIE_URL =
  "https://catanzaro.notizie.it/scelta-contro-lifel-14000-euro-per-consulenza-esterna-a-lamezia/";
const MULTI_YEAR_REBALANCING_AUSTERITY_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-cristiano-e-villella-fn-su-piano-di-riequilibrio-arrivano-i-primi-tagli-e-solo-linizio-dellausterita.html";
const MULTI_YEAR_REBALANCING_AUSTERITY_LAMEZIATERME_URL =
  "https://www.lameziaterme.it/piano-di-riequilibrio-cristiano-villella-primi-tagli-per-14-milioni-di-euro/";
const MULTI_YEAR_REBALANCING_AUSTERITY_GAZZETTA_URL =
  "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/10/06/comune-di-lamezia-verso-il-predissesto-fn-basta-con-le-austerita-619d7fd4-575a-49e6-ba81-cb14a0148a3f/";
const MULTI_YEAR_REBALANCING_RASO_BRANCA_URL =
  "https://www.lameziaterme.it/piano-di-riequilibrio-raso-branca-perche-un-incarico-esterno/";
const MULTI_YEAR_REBALANCING_CRISIS_LAMETINO_URL =
  "https://www.lametino.it/economia/crisi-finanziaria-dei-comuni-calabria-al-primo-posto-il-caso-lamezia.html";
const MULTI_YEAR_REBALANCING_MASCARO_GAZZETTA_URL =
  "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/10/02/lamezia-piano-di-riequilibrio-sotto-accusa-mascaro-inutile-sperpero-di-denaro-1c1cb663-9810-4cfa-a2ea-86c2f5320db8/";
const MULTI_YEAR_REBALANCING_CRISIS_QUOTIDIANO_URL =
  "https://www.quotidianodelsud.it/calabria/catanzaro/cronache/pubblica-amministrazione/2026/10/04/comuni-in-crisi-lamezia-caso-emblematico-nella-relazione-della-corte-dei-conti";
const MULTI_YEAR_REBALANCING_RASO_BRANCA_CORRIERE_URL =
  "https://www.corrieredilamezia.it/politica/2026_10_06/piano-di-riequilibrio-raso-e-branca-una-scelta-sbagliata-che-oggi-solleva-nuovi-interrogativi_67203/";
const MULTI_YEAR_REBALANCING_RASO_BRANCA_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-raso-e-branca-serve-chiarezza-sullincarico-esterno-per-piano-di-riequilibrio.html";
const COUNCIL_OCTOBER_9_CITY_ONE_URL =
  "https://cityonelamezia.it/2026/10/06/convocato-il-consiglio-comunale-per-venerdi-09-ottobre-2026/";
const COUNCIL_OCTOBER_9_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-il-9-ottobre-seduta-del-consiglio-comunale-fra-i-punti-la-nomina-del-collegio-dei-revisori.html";
const COUNCIL_OCTOBER_9_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/politica/2026/10/06/venerdi-consiglio-comunale-interlocutorio-su-21-punti-nomina-dei-revisori-dei-conti-unico-pragmatico/69602/";
const COUNCIL_OCTOBER_9_LAMEZIATERME_URL =
  "https://www.lameziaterme.it/lamezia-consiglio-comunale-21-punti-tra-conti-sanita-emergenze-della-citta/";
const COUNCIL_OCTOBER_9_CITY_ONE_LIVE_URL =
  "https://www.youtube.com/watch?v=36nih-4G2GA";
const COUNCIL_OCTOBER_12_CITY_ONE_SHORT_LIVE_URL =
  "https://www.youtube.com/watch?v=cO_x2MgOatg";
const COUNCIL_OCTOBER_12_CITY_ONE_LIVE_URL =
  "https://www.youtube.com/watch?v=38oLusBfODw";
const COUNCIL_OCTOBER_12_CITY_ONE_FACEBOOK_LIVE_URL =
  "https://www.facebook.com/cityonetv/videos/consiglio-comunale/1639489530950538/";
const COUNCIL_OCTOBER_9_CITY_ONE_FACEBOOK_LIVE_URL =
  "https://www.facebook.com/cityonetv/videos/consiglio-comunale/935130015986793/";
const COUNCIL_OCTOBER_9_LAMEZIATERME_EXCERPT_URL =
  "https://www.facebook.com/lameziatermeit/videos/consiglio-comunale-9-ottobre-2026/979266201889411/";
const COUNCIL_OCTOBER_9_LAMEZIATERME_LIVE_URL =
  "https://www.facebook.com/lameziatermeit/videos/consiglio-comunale-9-ottobre-2026/1112463858409425/";
const COUNCIL_OCTOBER_9_LAMEZIATERME_PRESS_CONFERENCE_URL =
  "https://www.facebook.com/lameziatermeit/videos/conferenza-stampa-del-centrosinistra-post-consiglio-comunale-del-9-ottobre-2026/1423909363164071/";
const COUNCIL_OCTOBER_9_REVISORS_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-nominato-il-collegio-dei-revisori-dei-conti-rieletto-daffina-alla-presidenza.html";
const COUNCIL_OCTOBER_9_SUSPENDED_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-seduta-consiglio-sospesa-per-mancanza-numero-legale-niente-voto-su-debiti-fuori-bilancio-si-torna-in-aula-il-12-ottobre.html";
const COUNCIL_OCTOBER_9_REPORT_LAMEZIATERME_URL =
  "https://www.lameziaterme.it/consiglio-comunale-scordovillo-revisori-al-centro-dei-lavori/";
const COUNCIL_OCTOBER_9_REPORT_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/politica/2026/10/09/confermato-daffina-come-presidente-del-collegio-dei-revisori-dei-conti-consiglio-comunale-senza-altri-esiti/69647/";
const COUNCIL_OCTOBER_9_REPORT_CORRIERE_CALABRIA_URL =
  "https://www.corrieredellacalabria.it/2026/10/10/lamezia-murone-futuro-nazionale-scontro-consiglio-numero-legale-maggioranza/";
const COUNCIL_OCTOBER_9_REPORT_GAZZETTA_URL =
  "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/10/10/comune-di-lamezia-collegio-dei-revisori-dei-conti-daffina-confermato-presidente-fbf4810c-cacb-48ed-adbc-6bfc403487fe/";
const COUNCIL_OCTOBER_12_USB_LAMETINO_URL =
  "https://www.lametino.it/ultimora/lamezia-usb-taxi-proclama-stato-di-agitazione-lunedi-in-consiglio-comunale-per-chiedere-nuovo-regolamento.html";
const COUNCIL_OCTOBER_12_USB_CALABRIA_DIRETTA_URL =
  "https://www.calabriadirettanews.com/2026/10/10/lamezia-terme-stallo-sul-nuovo-regolamento-la-usb-taxi-dichiara-lo-stato-di-agitazione/";
const COUNCIL_OCTOBER_12_USB_LAMEZIATERME_URL =
  "https://www.lameziaterme.it/taxi-lamezia-usb-proclama-stato-agitazione-dopo-rinvii/";
const COUNCIL_OCTOBER_12_USB_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/politica/2026/10/10/lusb-taxi-lamenta-la-non-approvazione-degli-aggiornamenti-del-regolamento-richiesti/69666/";
const COUNCIL_OCTOBER_12_USB_LAMEZIA_OGGI_URL =
  "https://www.lameziaoggi.it/lamezia-terme/2026/10/10/usb-taxi-proclama-stato-di-agitazione-lunedi-in-consiglio-comunale-a-lamezia-per-chiedere-nuovo-regolamento/";
const COUNCIL_OCTOBER_12_USB_LA_NOVITA_URL =
  "https://lanovitaonline.it/lamezia-terme-taxi-nuovo-regolamento-fermo-usb-proclama-lo-stato-di-agitazione/";
const COUNCIL_OCTOBER_11_COUNT_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/politica/2026/10/11/la-conta-nei-banchi-in-consiglio-comunale-per-non-pensare-alle-scadenze-in-arrivo-contabili-istituzionali/69676/";
const COUNCIL_OCTOBER_11_MURONE_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-sindaco-murone-nessuna-crisi-sul-piano-di-riequilibrio-presto-confernza-per-fare-chiarezza.html";
const COUNCIL_OCTOBER_11_GAZZETTA_CONTEXT_URL =
  "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/10/11/lamezia-laffondo-del-centrosinistra-maggioranza-senza-numeri-593af877-017f-4027-bf99-67e88e418fb9/";
const COUNCIL_OCTOBER_12_REPORT_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-dal-consiglio-comunale-via-libera-a-quattro-debiti-di-bilancio.html";
const COUNCIL_OCTOBER_12_REPORT_LAMEZIAINFORMA_URL =
  "https://www.lameziainforma.it/istituzione/2026/10/12/question-time-con-ore-di-epifanie-politiche-amministrative-e-poca-concretezza/69695/";
const COUNCIL_OCTOBER_13_NTACALABRIA_REPORT_URL =
  "https://www.ntacalabria.it/politica/consiglio-comunale-a-lamezia-bocciate-mozioni-minoranza.html";
const COUNCIL_OCTOBER_13_TIMPONE_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-cristiano-e-villella-dopo-il-no-alla-mozione-su-timpone-andremo-avanti-per-i-cittadini.html";
const COUNCIL_OCTOBER_13_TIMPONE_CITY_ONE_URL =
  "https://cityonelamezia.it/2026/10/13/rione-timpone-il-nostro-impegno-continua-nonostante-il-voto-contrario-alla-mozione/";
const COMMISSION_V_OCTOBER_23_ASSETS_LAMETINO_URL =
  "https://www.lametino.it/ultime/lamezia-nuove-regole-per-il-patrimonio-immobiliare-comunale-approvato-regolamento-acquisizione-gestione-e-valorizzazione-dei-beni.html";
const COMMISSION_V_OCTOBER_23_ASSETS_CITY_ONE_URL =
  "https://cityonelamezia.it/2026/10/23/patrimonio-immobiliare-comunale-a-lamezia-la-quinta-commissione-approva-il-nuovo-regolamento/";
const COMMISSION_V_OCTOBER_23_ASSETS_LA_NOVITA_URL =
  "https://lanovitaonline.it/lamezia-terme-nuove-regole-per-gli-immobili-comunali-piu-trasparenza-e-valorizzazione-del-patrimonio/";
const SOURCE_REVIEWED_AT = "2026-08-22T12:10:49Z";
const CONTEXT_RESEARCHED_AT = "2026-08-23T10:48:08Z";
const COUNCIL_CONTEXT_RESEARCHED_AT = "2026-08-27T21:49:11Z";
const COMMISSION_VI_RESEARCHED_AT = "2026-08-31T22:02:47Z";
const SEPTEMBER_COMMISSION_RESEARCHED_AT = "2026-09-07T04:19:06Z";
const MID_SEPTEMBER_COMMISSION_RESEARCHED_AT = "2026-09-12T10:18:08Z";
const LATE_SEPTEMBER_COMMISSION_RESEARCHED_AT = "2026-09-19T09:34:42Z";
const SEPTEMBER_22_25_COMMISSION_RESEARCHED_AT = "2026-09-21T22:07:23Z";
const SEPTEMBER_24_COMMISSION_RESEARCHED_AT = "2026-09-23T10:14:27Z";
const SEPTEMBER_24_30_COMMISSION_RESEARCHED_AT = "2026-09-26T22:13:55Z";
const SEPTEMBER_29_OCTOBER_1_COMMISSION_RESEARCHED_AT = "2026-09-28T15:27:08Z";
const OCTOBER_1_6_COMMISSION_RESEARCHED_AT = "2026-10-02T22:19:30Z";
const SERRA_ANNUNZIATA_CONTEXT_RESEARCHED_AT = "2026-09-19T15:49:21Z";
const COMMISSION_I_MOTION_CONTEXT_RESEARCHED_AT = "2026-09-23T22:14:41Z";
const VIA_TRENTO_ROADWORKS_CONTEXT_RESEARCHED_AT = "2026-09-24T09:59:02Z";
const COMMISSION_V_REU_CONTEXT_RESEARCHED_AT = "2026-09-28T15:27:08Z";
const COMMISSION_IV_STREET_ART_CONTEXT_RESEARCHED_AT = "2026-09-29T04:07:44Z";
const OCTOBER_7_RESEARCHED_AT = "2026-10-07T10:16:27Z";
const COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT = "2026-10-14T15:44:57Z";
const OCTOBER_12_13_COMMISSION_SOURCE_REVIEWED_AT = "2026-10-13T09:58:28Z";
const OCTOBER_12_13_COMMISSION_CONTEXT_RESEARCHED_AT =
  "2026-10-29T05:34:00+01:00";
const MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT = "2026-10-07T15:48:24Z";
const MUNICIPAL_NURSERIES_CONTEXT_RESEARCHED_AT = "2026-09-12T21:51:17Z";
const SCHOOL_TRANSPORT_CONTEXT_RESEARCHED_AT = "2026-09-14T10:13:39Z";
const LATE_NOVEMBER_COMMISSION_RESEARCHED_AT = "2026-11-28T00:14:04+01:00";
const DECEMBER_3_COMMISSION_CONTEXT_RESEARCHED_AT = "2026-12-03T12:18:43+01:00";
const DECEMBER_3_EVENING_COMMISSION_RESEARCHED_AT = "2026-12-03T18:15:26+01:00";
const DECEMBER_4_COMMISSION_RESEARCHED_AT = "2026-12-04T18:17:00+01:00";
const DECEMBER_10_COMMISSION_CONTEXT_RESEARCHED_AT =
  "2026-12-10T17:31:41+01:00";
const DECEMBER_12_IV_COMMISSION_CONTEXT_RESEARCHED_AT =
  "2026-12-12T05:36:04+01:00";
const DECEMBER_12_LATE_IV_COMMISSION_CONTEXT_RESEARCHED_AT =
  "2026-12-12T11:31:42+01:00";
const COMMISSION_V_NOVEMBER_27_RESEARCHED_AT =
  LATE_NOVEMBER_COMMISSION_RESEARCHED_AT;

const commissionVNovember27ContextResearch: CouncilSessionV0ContextResearch = {
  status: "checked_no_match",
  checkedAt: COMMISSION_V_NOVEMBER_27_RESEARCHED_AT,
  searchNote:
    "Parallel Search è stato usato per discovery ed espansione, affiancato dal controllo diretto delle novità del Comune, del nuovo Albo, del monitor specialistico Delibo, delle testate locali indicate e delle pagine YouTube e Facebook indicizzate. Al nuovo controllo non sono emersi articoli, dirette, registrazioni, clip o interviste associabili con precisione alla V Commissione del 27 novembre 2026. La pubblicazione e l'allegato originali sono stati risolti sul portale istituzionale (scheda tecnica 286932 e allegato 741264), ma il portale ha bloccato l'accesso automatizzato con MDAWAF001; la copia immutabile del documento ufficiale è stata acquisita tramite Delibo, verificata visivamente e conservata con hash SHA-256. La finestra di ricerca resta aperta per i controlli successivi e per la chiusura dei sette giorni.",
  articles: [],
  media: [],
};

const lateNovemberCommissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "checked_no_match",
  checkedAt: DECEMBER_3_COMMISSION_CONTEXT_RESEARCHED_AT,
  searchNote:
    "Parallel Search è stato usato per discovery ed espansione e i risultati sono stati verificati direttamente su Comune, nuovo Albo, Delibo, City One, LameziaInforma, LameziaTermeNews, LameziaTerme.it, il Lametino, altre testate locali e pagine YouTube e Facebook indicizzate. Il controllo del 3 dicembre ha confermato due articoli associabili con precisione soltanto alla VI Commissione del 1° dicembre sull'isola pedonale natalizia di Corso Numistrano; i collegamenti sono registrati esclusivamente nella scheda di quella seduta e riprendono la stessa comunicazione del consigliere Oscar Branca, quindi non costituiscono conferme indipendenti. Per le altre otto sedute programmate dal 30 novembre al 3 dicembre non sono emersi articoli, dirette, registrazioni, clip o interviste associabili con sufficiente precisione. Le quattro pubblicazioni e i relativi allegati restano le fonti dei campi ufficiali; l'accesso automatizzato al nuovo Albo ha restituito un errore, mentre le copie immutabili già acquisite tramite Delibo restano conservate con hash SHA-256. Le finestre di ricerca restano aperte per i controlli in prossimità, durante, circa 24 ore dopo e alla chiusura dei sette giorni.",
  articles: [],
  media: [],
};

const december2And3CommissionContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "checked_no_match",
    checkedAt: DECEMBER_3_EVENING_COMMISSION_RESEARCHED_AT,
    searchNote:
      "Parallel Search è stato usato per discovery ed espansione, affiancato dalla verifica diretta delle pubblicazioni originali 2026/3932 e 2026/3933 e dei relativi allegati sul nuovo Albo istituzionale. Sono stati controllati direttamente Comune, City One, LameziaInforma, LameziaTerme.it, il Lametino, LameziaTermeNews (non raggiungibile al controllo), altre testate locali e pagine YouTube e Facebook indicizzate. Non sono emersi articoli, dirette, registrazioni, clip o interviste associabili con sufficiente precisione alle sedute della IV e V Commissione del 2 e 3 dicembre 2026; l'intervista politica di City One pubblicata il 3 dicembre tratta temi diversi e non è stata collegata. Le copie immutabili degli allegati ufficiali sono state acquisite nel repository e verificate con hash SHA-256. Le finestre di ricerca restano aperte fino alla chiusura dei sette giorni.",
    articles: [],
    media: [],
  };

const december9To11IVCommissionContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "reviewed_matches",
    checkedAt: DECEMBER_12_IV_COMMISSION_CONTEXT_RESEARCHED_AT,
    searchNote:
      "Parallel Search è stato usato per discovery ed espansione, seguito dalla verifica diretta delle pagine originali di LameziaInforma, LameziaTerme.it, il Lametino, Corriere di Lamezia e IlDispaccio e dal controllo di Comune e Albo. Le cinque pagine del 10 dicembre descrivono la stessa iniziativa di tre domeniche sportive nel cartellone natalizio e citano l'assessore allo Sport Salvatore Pirelli, elementi coincidenti con il secondo punto dell'ordine del giorno ufficiale della IV Commissione. Nessuna pagina menziona la Commissione o una data di seduta: i collegamenti sono quindi classificati soltanto `agenda_item` e non provano programmazione, svolgimento, trattazione, votazioni o esiti. Le cinque testate riprendono la stessa comunicazione dei consiglieri Antonio Lorena e Davide Mastroianni e non costituiscono conferme indipendenti. La convocazione programma sedute il 9, 10 e 11 dicembre con un'agenda comune senza associare i singoli punti a una data; i collegamenti sono pertanto mostrati nelle tre schede della IV Commissione, senza inferire in quale seduta il tema sia stato trattato. Non sono emersi contenuti audiovisivi associabili con sufficiente precisione. La finestra resta aperta fino alla chiusura dei sette giorni.",
    articles: [
      {
        title:
          "Tra domeniche di sport all’aperto alternate annunciate nei tre centri urbani lametini",
        url: COMMISSION_IV_DECEMBER_SPORT_LAMEZIAINFORMA_URL,
        publisher: "LameziaInforma",
        publishedAt: "2026-12-10T08:39:00+01:00",
        relationship: "agenda_item",
        relevanceNote:
          "Descrive tre iniziative sportive del cartellone natalizio e cita l'assessore allo Sport Salvatore Pirelli, coincidenti con il secondo punto dell'ordine del giorno ufficiale. Non menziona la Commissione o una seduta e non certifica trattazione o esiti.",
        reviewedAt: DECEMBER_12_IV_COMMISSION_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "A Natale le piazze di Lamezia diventano palestre a cielo aperto",
        url: COMMISSION_IV_DECEMBER_SPORT_LAMEZIATERME_URL,
        publisher: "LameziaTerme.it",
        publishedAt: "2026-12-10T08:42:00+01:00",
        relationship: "agenda_item",
        relevanceNote:
          "Riprende la stessa iniziativa sulle tre domeniche sportive del cartellone natalizio e cita l'assessore Salvatore Pirelli. La pagina non identifica la IV Commissione o una specifica seduta e resta una fonte editoriale tematica.",
        reviewedAt: DECEMBER_12_IV_COMMISSION_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "Natale a Lamezia, tre domeniche di sport nelle piazze per bambini e famiglie",
        url: COMMISSION_IV_DECEMBER_SPORT_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-12-10T09:08:00+01:00",
        relationship: "agenda_item",
        relevanceNote:
          "Ripubblica la comunicazione sulle iniziative sportive natalizie con il riferimento all'assessore Salvatore Pirelli. Non collega l'iniziativa ai lavori della Commissione e non prova programmazione, svolgimento o risultati della seduta.",
        reviewedAt: DECEMBER_12_IV_COMMISSION_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "A Natale le piazze di Lamezia diventano palestre a cielo aperto. Lorena e Mastroianni: “Tre domeniche di sport per bambini e famiglie”",
        url: COMMISSION_IV_DECEMBER_SPORT_CORRIERE_LAMEZIA_URL,
        publisher: "Corriere di Lamezia",
        publishedAt: "2026-12-10",
        relationship: "agenda_item",
        relevanceNote:
          "Ripubblica la stessa comunicazione sulle tre iniziative sportive del cartellone natalizio e cita l'assessore Salvatore Pirelli. Non menziona la IV Commissione o una specifica seduta e non certifica trattazione o esiti.",
        reviewedAt: DECEMBER_12_IV_COMMISSION_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "A Natale le piazze di Lamezia diventano palestre a cielo aperto. Lorena e Mastroianni: “Tre domeniche di sport per bambini e famiglie”",
        url: COMMISSION_IV_DECEMBER_SPORT_IL_DISPACCIO_URL,
        publisher: "IlDispaccio",
        publishedAt: "2026-12-10T08:54:00+01:00",
        relationship: "agenda_item",
        relevanceNote:
          "Ripubblica la comunicazione firmata dai consiglieri Antonio Lorena e Davide Mastroianni sulle tre iniziative sportive natalizie con il riferimento all'assessore Salvatore Pirelli. Non collega il contenuto alla IV Commissione o a una seduta e non prova programmazione, svolgimento o risultati.",
        reviewedAt: DECEMBER_12_IV_COMMISSION_CONTEXT_RESEARCHED_AT,
      },
    ],
    media: [],
  };

const december10IVCommissionContextResearch: CouncilSessionV0ContextResearch = {
  ...december9To11IVCommissionContextResearch,
  checkedAt: DECEMBER_12_LATE_IV_COMMISSION_CONTEXT_RESEARCHED_AT,
  searchNote:
    "Parallel Search è stato usato per discovery ed espansione, seguito dalla verifica diretta dell'articolo originale di LameziaInforma e dal nuovo controllo di Comune e Albo. L'articolo dell'11 dicembre alle 14:26 identifica la IV Commissione e riferisce che i tre eventi sportivi erano stati discussi il giorno precedente: la corrispondenza di organo, riferimento temporale e tema con la convocazione ufficiale consente di collegarlo soltanto alla scheda del 10 dicembre come `same_session`. Resta una fonte editoriale e non certifica costituzione o svolgimento ufficiale della seduta, partecipanti, decisioni, votazioni o risultati. Le date 14, 16 e 17 dicembre, indicate dalla stessa pagina per successivi lavori della IV Commissione, sono state usate soltanto per la ricerca: al controllo dell'Albo delle 11:31 non risultava una convocazione istituzionale associabile e non sono state create nuove schede. Le altre cinque pagine restano collegate alle tre sedute del 9, 10 e 11 dicembre soltanto come `agenda_item`; non sono emersi contenuti audiovisivi associabili con sufficiente precisione.",
  articles: [
    ...december9To11IVCommissionContextResearch.articles,
    {
      title:
        "Stanzati 5.000 euro in contributi a valere sul bilancio comunale per le tre giornate natalizie di sport",
      url: COMMISSION_IV_DECEMBER_10_FUNDING_LAMEZIAINFORMA_URL,
      publisher: "LameziaInforma",
      publishedAt: "2026-12-11T14:26:27+01:00",
      relationship: "same_session",
      relevanceNote:
        "L'articolo identifica la IV Commissione e, pubblicato l'11 dicembre, riferisce che i tre eventi sportivi erano stati discussi il giorno precedente. La corrispondenza con l'organo, il tema ufficiale e il calendario consente il collegamento alla sola scheda del 10 dicembre; la fonte editoriale non certifica svolgimento ufficiale, partecipanti, decisioni, votazioni o risultati.",
      reviewedAt: DECEMBER_12_LATE_IV_COMMISSION_CONTEXT_RESEARCHED_AT,
    },
  ],
};

const december9VCommissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "checked_no_match",
  checkedAt: DECEMBER_10_COMMISSION_CONTEXT_RESEARCHED_AT,
  searchNote:
    "Parallel Search è stato usato per discovery ed espansione, affiancato dalla verifica diretta della pubblicazione originale 2026/3996, del Comune, dell'Albo, delle testate locali indicate e delle pagine YouTube e Facebook indicizzate. Non sono emersi articoli o contenuti audiovisivi associabili con sufficiente precisione alla V Commissione del 9 dicembre 2026. Le pagine sulle iniziative sportive natalizie riguardano invece un punto dell'agenda della IV Commissione e non vengono collegate a questa scheda. La finestra resta aperta fino alla chiusura dei sette giorni.",
  articles: [],
  media: [],
};

const DECEMBER_8_VI_COMMISSION_CHECKED_AT = "2026-12-08T19:03:00Z";
const december10And11VICommissionContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "checked_no_match",
    checkedAt: DECEMBER_8_VI_COMMISSION_CHECKED_AT,
    searchNote:
      "Verificati la pubblicazione 2026/4002 del Comune e il relativo allegato originale. Due ricerche mirate con le date delle sedute e il tema delle infrastrutture di ricarica non hanno restituito corrispondenze editoriali sufficientemente precise. Il controllo è preliminare: non prova assenza di copertura o svolgimento delle sedute.",
    articles: [],
    media: [],
  };

const DECEMBER_12_IV_CALENDAR_CHECKED_AT = "2026-12-12T13:13:00+01:00";
const DECEMBER_12_EVENING_IV_CONTEXT_RESEARCHED_AT =
  "2026-12-12T17:31:46+01:00";
const DECEMBER_15_V_COMMISSION_CHECKED_AT = "2026-12-15T11:31:46+01:00";
const DECEMBER_15_LATE_COMMISSION_CHECKED_AT = "2026-12-15T23:31:46+01:00";
const DECEMBER_16_EVENING_COMMISSION_CHECKED_AT = "2026-12-16T17:31:42+01:00";
const DECEMBER_17_EVENING_COMMISSION_CHECKED_AT = "2026-12-17T17:31:41+01:00";
const DECEMBER_18_EVENING_COMMISSION_CHECKED_AT = "2026-12-18T17:31:42+01:00";
const DECEMBER_18_LATE_COMMISSION_CHECKED_AT = "2026-12-18T23:31:00+01:00";
const DECEMBER_19_LATE_MORNING_COMMISSION_CHECKED_AT =
  "2026-12-19T11:31:41+01:00";
const DECEMBER_19_EVENING_COMMISSION_CHECKED_AT = "2026-12-19T17:31:41+01:00";
const DECEMBER_19_LATE_EVENING_COMMISSION_CHECKED_AT =
  "2026-12-19T23:31:42+01:00";
const DECEMBER_20_EARLY_MORNING_COMMISSION_CHECKED_AT =
  "2026-12-20T05:31:42+01:00";
const DECEMBER_20_LATE_MORNING_COMMISSION_CHECKED_AT =
  "2026-12-20T11:31:42+01:00";
const DECEMBER_20_LATE_EVENING_COMMISSION_CHECKED_AT =
  "2026-12-20T23:31:41+01:00";
const DECEMBER_21_EVENING_COMMISSION_CHECKED_AT =
  "2026-12-21T17:31:42+01:00";
const DECEMBER_26_SESSION_CHECKED_AT = "2026-12-26T05:34:00+01:00";
const DECEMBER_30_COUNCIL_REVIEWED_AT = "2026-12-30T04:56:00+01:00";
const DECEMBER_30_GAZZETTA_PREVIEW = {
  title: "Lamezia Terme, Consiglio comunale “infuocato” su attività culturali e di fine anno",
  url: "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/12/30/lamezia-terme-consiglio-comunale-infuocato-su-attivita-culturali-e-di-fine-anno-12ff085f-5a90-49ac-9784-dfaf76a0b810/",
  publisher: "Gazzetta del Sud",
  publishedAt: "2026-12-30T03:30:00+01:00",
  relationship: "same_session" as const,
  reviewedAt: DECEMBER_30_COUNCIL_REVIEWED_AT,
};

const DECEMBER_30_EVIDENCE_CHECKED_AT = "2026-12-30T16:55:00+01:00";
const december28FollowupActs = [
  { publicationNumber: "2026/4356", recordId: 300178, attachmentId: 770761, determination: 2230, decision: 112, proposal: 2779, documentSha256: "44b95990d281e4c806cf110a1ddd982eedb6041650ab13b9723c0a9c19a6cd2e" },
  { publicationNumber: "2026/4355", recordId: 300148, attachmentId: 770714, determination: 2227, decision: 113, proposal: 2780, documentSha256: "847f4bd65b4a4137e924ba6d5468fbcd8e27dae01d6f5e0417c0fd6e2b1f5026" },
  { publicationNumber: "2026/4354", recordId: 300146, attachmentId: 770710, determination: 2226, decision: 114, proposal: 2781, documentSha256: "1f896b415e3b307ceb0b71ee3d353280095924eced252b79094a581b7ab27ba7" },
  { publicationNumber: "2026/4353", recordId: 300144, attachmentId: 770706, determination: 2225, decision: 115, proposal: 2783, documentSha256: "cafe42a7c98474163182b845b4c78884fb5e9d87cea53fa4adc1fddbfaf97888" },
].map(({ publicationNumber, recordId, attachmentId, determination, decision, proposal, documentSha256 }) => ({
  publicationNumber,
  sourceLabel: "Albo pretorio del Comune di Lamezia Terme",
  sourceUrl: CURRENT_ALBO_RECORD_URL(recordId),
  archivedDocumentUrl: null,
  documentSha256,
  retrievedAt: DECEMBER_30_EVIDENCE_CHECKED_AT,
  reviewedAt: DECEMBER_30_EVIDENCE_CHECKED_AT,
  verificationNote: `Determina n. ${determination} del 30 dicembre, allegato ${attachmentId}. Richiama la delibera n. ${decision} del 28 dicembre, sul debito della proposta n. ${proposal}. Non è il verbale né il testo della delibera; il PDF con omissis non è ripubblicato.`,
}));

const december28CouncilContext: CouncilSessionV0ContextResearch = {
  status: "reviewed_matches",
  checkedAt: DECEMBER_30_COUNCIL_REVIEWED_AT,
  searchNote: "Parallel Search e verifica diretta della parte pubblica di Gazzetta del Sud, dell’Albo e del canale City One. L’anteprima del 30 dicembre distingue il Consiglio del 28, con il trasporto scolastico e i debiti fuori bilancio, da quello previsto per il 30. Il replay City One è ancora disponibile allo stesso URL. Non sono stati acquisiti verbali o delibere consiliari: articoli e video non attestano svolgimento ufficiale, completezza, votazioni o esiti.",
  articles: [
    {
      title: "LameziaEuropa, atteso il Cda con la probabile nomina di Angelo Ferraro alla presidenza",
      url: "https://www.lametino.it/ultimora/lameziaeuropa-atteso-il-cda-con-la-probabile-nomina-di-angelo-ferraro-alla-presidenza.html",
      publisher: "il Lametino",
      publishedAt: "2026-12-21",
      relationship: "same_session",
      relevanceNote: "L’apertura anticipa esplicitamente il Consiglio del 28 dicembre e le variazioni di bilancio; non attesta svolgimento o risultati.",
      reviewedAt: "2026-12-26T05:34:00+01:00"
    },
    {
      title: "Lamezia, Consiglio comunale il 28 dicembre: in aula variazioni di bilancio e aliquote Irpef, Imu e Tari",
      url: "https://www.lametino.it/ultime/lamezia-consiglio-comunale-il-28-dicembre-in-aula-variazioni-di-bilancio-e-aliquote-irpef-imu-e-tari.html",
      publisher: "il Lametino",
      publishedAt: "2026-12-22",
      relationship: "same_session",
      relevanceNote: "Identifica l’organo, il 28 dicembre, l’eventuale seconda convocazione del 29 e i temi fiscali e di bilancio. È un annuncio e non attesta svolgimento o risultati.",
      reviewedAt: "2026-12-26T05:34:00+01:00"
    },
    {
      title: "Lamezia: doppio Consiglio di fine anno tra conti, debiti e nodo stadi",
      url: "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/12/24/lamezia-foppio-consiglio-di-fine-anno-tra-conti-debiti-e-nodo-stadi-0a95a12c-3d74-4462-8eb1-3fb44cad691a",
      publisher: "Gazzetta del Sud",
      publishedAt: "2026-12-24T03:30:00+01:00",
      relationship: "same_session",
      relevanceNote: "L’anteprima pubblica identifica il Consiglio del 28 dicembre, i due orari e i temi fiscali; è stata verificata solo la parte pubblicamente accessibile.",
      reviewedAt: "2026-12-26T05:34:00+01:00"
    },
    {
      title: "Doppio consiglio di fine anno a Lamezia su debiti e stadi",
      url: "https://www.ntacalabria.it/politica/doppio-consiglio-di-fine-anno-a-lamezia-su-debiti-e-stadi.html",
      publisher: "NtaCalabria",
      publishedAt: "2026-12-24T09:41:00+01:00",
      relationship: "same_session",
      relevanceNote: "Il testo identifica il Consiglio del 28 dicembre tramite data, seconda convocazione eventuale e variazioni di bilancio. Non documenta lo svolgimento.",
      reviewedAt: "2026-12-26T05:34:00+01:00"
    },
    {
      title: "Lamezia, ultima chiamata per il Consiglio: sullo sfondo il nodo delle nomine",
      url: "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/12/27/lamezia-ultima-chiamata-per-il-consiglio-sullo-sfondo-il-nodo-delle-nomine-6648f60e-f620-4e4e-b4ed-186ae56eebe1/",
      publisher: "Gazzetta del Sud",
      publishedAt: "2026-12-27T03:30:00+01:00",
      relationship: "same_session",
      relevanceNote: "L’anteprima, datata 27 dicembre, anticipa il Consiglio dell’indomani e richiama tributi, bilancio e debiti fuori bilancio. È stata verificata solo la parte pubblica; non attesta svolgimento o esiti.",
      reviewedAt: "2026-12-27T05:34:00+01:00"
    },
    {
      title: "Prima di capodanno torna a riunirsi il consiglio comunale lametino",
      url: "https://www.lameziainforma.it/istituzione/2026/12/22/prima-di-capodanno-torna-a-riunirsi-il-consiglio-comunale-lametino/71041/",
      publisher: "LameziaInforma",
      publishedAt: "2026-12-22T18:33:00+01:00",
      relationship: "same_session",
      relevanceNote: "Sala Luisi, orari e 28 punti coincidono con l’avviso del 28 dicembre. Non documenta lo svolgimento o gli esiti.",
      reviewedAt: "2026-12-27T11:34:00+01:00"
    },
    {
      title: "Consiglio comunale di Lamezia conferma aliquote Irpef, Imu e Tari. Approvate anche alcune variazioni di Bilancio",
      url: "https://www.lametino.it/ultime/consiglio-comunale-di-lamezia-conferma-aliquote-irpef-imu-e-tari-approvate-anche-alcune-variazioni-di-bilancio.html",
      publisher: "il Lametino",
      publishedAt: "2026-12-28T16:42:00+01:00",
      relationship: "same_session",
      relevanceNote: "Il resoconto del 28 dicembre identifica il Consiglio di Lamezia e più punti distintivi dell’avviso 2026/4260: Irpef, Imu, Tari, variazioni di bilancio e debiti fuori bilancio. Non è un verbale e non certifica svolgimento, votazioni o esiti.",
      reviewedAt: "2026-12-28T16:53:00+01:00",
    },
    {
      title: "Il consiglio comunale celebra le epifanie delle conferme 2026 sul bilancio 2027 che verrà",
      url: "https://www.lameziainforma.it/politica/2026/12/28/il-consiglio-comunale-celebra-le-epifanie-delle-conferme-2026-sul-bilancio-2027-che-verra/71127/",
      publisher: "LameziaInforma",
      publishedAt: "2026-12-28T17:10:41+01:00",
      relationship: "same_session",
      relevanceNote: "Il resoconto successivo alla seduta richiama i tributi, le variazioni di bilancio e altri punti dell’avviso 2026/4260. Corrobora il contesto editoriale, ma non costituisce un verbale o una delibera; non attesta tariffe TARI definitive o istruzioni di pagamento.",
      reviewedAt: "2026-12-28T18:23:00+01:00",
    },
    {
      title: "Lamezia: seduta monstre del Consiglio, nuove aliquote per i tributi locali",
      url: "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/12/29/lamezia-seduta-monstre-del-consiglio-nuove-aliquote-per-i-tributi-locali-dc882dc8-3260-412a-a68b-d81c3812bc9f/",
      publisher: "Gazzetta del Sud",
      publishedAt: "2026-12-29T03:30:00+01:00",
      relationship: "same_session",
      relevanceNote: "L’anteprima pubblicata il 29 identifica la seduta del giorno precedente, i 28 punti e i tributi dell’avviso 2026/4260. Il testo riservato non è stato consultato; il titolo non prova nuove aliquote, votazioni o esiti.",
      reviewedAt: "2026-12-29T04:53:00+01:00",
    },
    {
      ...DECEMBER_30_GAZZETTA_PREVIEW,
      relevanceNote: "La parte pubblica riferisce del Consiglio di lunedì 28 dicembre e richiama trasporto scolastico e debiti fuori bilancio, punti dell’avviso 2026/4260. Il testo integrale non è stato consultato; il resoconto non certifica votazioni o esiti.",
    },
  ],
  media: [
    {
      title: "Diretta consiglio comunale del 28 dicembre 2026",
      url: "https://www.youtube.com/watch?v=R51NsBJswlo",
      publisher: "City One",
      publishedAt: "2026-12-28",
      relationship: "possible_same_session",
      mediaType: "live_stream",
      availability: "replay_available",
      relevanceNote: "City One indica organo e data. YouTube mostra la replica di circa 6 ore e 30 minuti, senza certificare completezza, presenze, votazioni o esiti. Non è una registrazione istituzionale.",
      reviewedAt: "2026-12-29T04:53:00+01:00",
    },
  ]
};
const december30CouncilContext: CouncilSessionV0ContextResearch = {
  status: "reviewed_matches",
  checkedAt: "2026-12-31T05:41:00+01:00",
  searchNote: "Parallel Search e verifica di Albo, testate originali e City One. Tre resoconti e una replica editoriale; non certificano voti o esiti.",
  articles: [
    {
      title: "Lamezia, ultimo Consiglio comunale dell'anno il 30 dicembre su mozioni e interrogazioni",
      url: "https://www.lametino.it/ultime/lamezia-ultimo-consiglio-comunale-dellanno-il-30-dicembre-su-mozioni-e-interrogazioni.html",
      publisher: "il Lametino",
      publishedAt: "2026-12-23",
      relationship: "same_session",
      relevanceNote: "Identifica il Consiglio del 30 dicembre e i punti su via Raul Morelli, portualità turistica e impianti sportivi. È un annuncio, non un verbale.",
      reviewedAt: "2026-12-26T05:34:00+01:00"
    },
    {
      title: "Lamezia: doppio Consiglio di fine anno tra conti, debiti e nodo stadi",
      url: "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/12/24/lamezia-foppio-consiglio-di-fine-anno-tra-conti-debiti-e-nodo-stadi-0a95a12c-3d74-4462-8eb1-3fb44cad691a",
      publisher: "Gazzetta del Sud",
      publishedAt: "2026-12-24T03:30:00+01:00",
      relationship: "same_session",
      relevanceNote: "Il sommario pubblico identifica il Consiglio del 30 dicembre e richiama le interrogazioni su degrado e viabilità. Non è stato consultato il testo riservato e non è una prova di svolgimento.",
      reviewedAt: "2026-12-26T05:34:00+01:00"
    },
    {
      title: "C’è anche un po’ di lametino all’interno delle 800 misure dirette richieste dalla maggioranza in parlamento per finanziare progetti minori",
      url: "https://www.lameziainforma.it/politica/2026/12/25/ce-anche-un-po-di-lametino-allinterno-delle-800-misure-dirette-richieste-dalla-maggioranza-in-parlamento-per-finanziare-progetti-minori/71092/",
      publisher: "LameziaInforma",
      publishedAt: "2026-12-25T18:55:00+01:00",
      relationship: "agenda_item",
      relevanceNote: "L’articolo riguarda una proposta parlamentare di finanziamento che include il campo polivalente di via delle Nazioni, oggetto dell’interrogazione prot. n. 81741. Non riguarda la seduta e non conferma l’assegnazione o l’erogazione di fondi.",
      reviewedAt: "2026-12-26T11:36:00+01:00"
    },
    {
      title: "Lamezia, ultima chiamata per il Consiglio: sullo sfondo il nodo delle nomine",
      url: "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/12/27/lamezia-ultima-chiamata-per-il-consiglio-sullo-sfondo-il-nodo-delle-nomine-6648f60e-f620-4e4e-b4ed-186ae56eebe1/",
      publisher: "Gazzetta del Sud",
      publishedAt: "2026-12-27T03:30:00+01:00",
      relationship: "same_session",
      relevanceNote: "L’anteprima identifica il Consiglio del 30 dicembre e richiama mozioni e interrogazioni. È stata verificata solo la parte pubblica; non attesta svolgimento o esiti.",
      reviewedAt: "2026-12-27T05:34:00+01:00"
    },
    {
      ...DECEMBER_30_GAZZETTA_PREVIEW,
      relevanceNote: "Nel sommario pubblico, l’ultima seduta è annunciata per il 30 dicembre con riferimenti a quartieri, viabilità e portualità, coerenti con l’avviso 2026/4276. Il resoconto nel corpo pubblico riguarda invece il 28. L’annuncio non attesta lo svolgimento della seduta del 30.",
    },
    {
      title: "Domani alle 10 l’ultimo consiglio comunale dell’anno sarà un question time",
      url: "https://www.lameziainforma.it/politica/2026/12/29/domani-alle-10-lultimo-consiglio-comunale-dellanno-sara-un-question-time/71065/",
      publisher: "LameziaInforma",
      publishedAt: "2026-12-29T08:00:00+01:00",
      relationship: "same_session",
      relevanceNote: "Annuncia le 10 del 30 dicembre e riprende via Raul Morelli e la portualità. Non attesta svolgimento o esiti.",
      reviewedAt: "2026-12-30T10:54:00+01:00",
    },
    {
      title: "Lamezia, ultimo Consiglio comunale dell’anno tra polemiche, interrogazioni e mozioni",
      url: "https://www.lametino.it/ultime/lamezia-ultimo-consiglio-comunale-dellanno-tra-polemiche-interrogazioni-e-mozioni.html",
      publisher: "il Lametino",
      publishedAt: "2026-12-30T15:05:08+01:00",
      relationship: "same_session",
      relevanceNote: "Riconosce l’assise del 30 dicembre dalle mozioni su via Raul Morelli e portualità. Non è un verbale.",
      reviewedAt: DECEMBER_30_EVIDENCE_CHECKED_AT,
    },
    {
      title: "Lamezia, Consiglio comunale: mozioni e interrogazioni su viabilità, sicurezza e servizi",
      url: "https://www.lameziaterme.it/lamezia-consiglio-comunale-mozioni-interrogazioni-su-viabilita-sicurezza-servizi/",
      publisher: "LameziaTerme.it",
      publishedAt: "2026-12-30T15:38:12+01:00",
      relationship: "same_session",
      relevanceNote: "Riferisce della stessa assise e delle mozioni su via Raul Morelli e approdo turistico. Non certifica voti o esiti.",
      reviewedAt: DECEMBER_30_EVIDENCE_CHECKED_AT,
    },
    {
      title: "Lamezia: le criticità del territorio al centro dell’ultimo Consiglio targato 2026",
      url: "https://catanzaro.gazzettadelsud.it/articoli/cronaca/2026/12/31/lamezia-le-criticita-del-territorio-al-centro-dellultimo-consiglio-targato-2026-e12ac97c-55c6-4e17-8684-83f97c2d48b6/",
      publisher: "Gazzetta del Sud",
      publishedAt: "2026-12-31T03:30:01+01:00",
      relationship: "same_session",
      relevanceNote: "L’anteprima del 31 riferisce del Consiglio del giorno prima: mozioni, viabilità e illuminazione. Il testo integrale non è pubblico.",
      reviewedAt: "2026-12-31T05:41:00+01:00",
    },
  ],
  media: [
    {
      title: "Diretta consiglio comunale del 30 dicembre 2026",
      url: "https://www.youtube.com/watch?v=-FTKTgPAu9s",
      publisher: "City One",
      publishedAt: "2026-12-30",
      relationship: "possible_same_session",
      mediaType: "live_stream",
      availability: "replay_available",
      relevanceNote: "Titolo, organo e data coincidono. YouTube mostra una replica di 3 ore e 35 minuti; non ne certifica la completezza.",
      reviewedAt: DECEMBER_30_EVIDENCE_CHECKED_AT,
    },
  ],
};
const december22VCommissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "reviewed_matches",
  checkedAt: "2026-12-26T05:34:00+01:00",
  searchNote: "Parallel Search per discovery, poi verifica diretta di Albo, allegati e pagine originali. Ricerca sulle testate locali, Comune e pagine indicizzate YouTube/Facebook: nessun video preciso identificato in questo controllo. Le anticipazioni di stampa non attestano svolgimento o esiti. L’avviso consiliare 2026/4260 e il Lametino sono collegati soltanto per il tema delle sanzioni edilizie. Nessuna fonte specifica sulla seduta della V Commissione.",
  articles: [
    {
      title: "Avviso del Consiglio comunale del 28 dicembre — Albo 2026/4260",
      url: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/297027?p_p_state=pop_up",
      publisher: "Comune di Lamezia Terme",
      publishedAt: "2026-12-22",
      relationship: "agenda_item",
      relevanceNote: "Il Consiglio del 28 dicembre ha in agenda la stessa proposta n. 2807 sulle sanzioni edilizie e paesaggistiche. È un collegamento tematico, non un atto della V Commissione né una prova di trattazione o di esito.",
      reviewedAt: "2026-12-26T05:34:00+01:00"
    },
    {
      title: "Lamezia, Consiglio comunale il 28 dicembre: in aula variazioni di bilancio e aliquote Irpef, Imu e Tari",
      url: "https://www.lametino.it/ultime/lamezia-consiglio-comunale-il-28-dicembre-in-aula-variazioni-di-bilancio-e-aliquote-irpef-imu-e-tari.html",
      publisher: "il Lametino",
      publishedAt: "2026-12-22",
      relationship: "agenda_item",
      relevanceNote: "L’articolo anticipa il regolamento sulle sanzioni edilizie e paesaggistiche per il Consiglio del 28, non la V Commissione del 22.",
      reviewedAt: "2026-12-26T05:34:00+01:00"
    }
  ],
  media: []
};
const december14VCommissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "checked_no_match",
  checkedAt: DECEMBER_15_V_COMMISSION_CHECKED_AT,
  searchNote:
    "Parallel Search è stato usato per discovery ed espansione, affiancato dalla verifica diretta della pubblicazione Albo 2026/4110 e dell'allegato originale, del Comune, delle testate locali indicate e delle pagine YouTube e Facebook indicizzate. Non sono emersi articoli, dirette, registrazioni, clip o interviste riferibili con precisione alla seduta della V Commissione del 14 dicembre 2026. La convocazione istituzionale prova la programmazione ma non lo svolgimento; l'esito negativo non esclude pubblicazioni successive entro la finestra attiva.",
  articles: [],
  media: [],
};
const december16VCommissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "checked_no_match",
  checkedAt: DECEMBER_15_LATE_COMMISSION_CHECKED_AT,
  searchNote:
    "Parallel Search è stato usato per discovery ed espansione, affiancato dalla verifica diretta della pubblicazione Albo 2026/4134 e dell'allegato originale, del Comune, di City One, LameziaInforma, LameziaTermeNews, il Lametino, delle altre testate locali indicizzate e delle pagine YouTube e Facebook indicizzate. Non sono emersi articoli, dirette, registrazioni, clip o interviste riferibili con precisione alla seduta della V Commissione del 16 dicembre 2026. La convocazione istituzionale prova la programmazione ma non lo svolgimento; l'esito negativo non esclude pubblicazioni successive entro la finestra attiva.",
  articles: [],
  media: [],
};
const december17VCommissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "reviewed_matches",
  checkedAt: DECEMBER_20_EARLY_MORNING_COMMISSION_CHECKED_AT,
  searchNote:
    "Parallel Search è stato usato per discovery ed espansione, seguito dalla verifica diretta della pubblicazione Albo 2026/4141, dell'allegato originale, dell'Albo corrente e delle pagine originali del Lametino e di LameziaTerme.it. I due articoli del 19 dicembre identificano la V Commissione, presieduta da Salvatore Vescio, e il tema distintivo del riordino e ampliamento dei tre cimiteri cittadini, coincidente con l'ordine del giorno ufficiale del 17 dicembre; non indicano però la data della seduta o la pubblicazione ufficiale e sono quindi classificati `possible_same_session`. Entrambe le testate riprendono la stessa comunicazione di Francesco Caruso per Lamezia Domani e non costituiscono conferme indipendenti. Le fonti editoriali non provano programmazione, costituzione, completezza, presenze, trattazione, votazioni, decisioni o risultati e non modificano i campi istituzionali. Il controllo dell'Albo corrente non ha rilevato nuove convocazioni di Consiglio o Commissioni successive alla pubblicazione 2026/4203; non sono emersi contenuti audiovisivi associabili con sufficiente precisione.",
  articles: [
    {
      title:
        "Lamezia Domani porta in Consiglio comunale il tema dell'ampliamento e riqualificazione dei cimiteri cittadini",
      url: COMMISSION_V_DECEMBER_17_CEMETERIES_LAMETINO_URL,
      publisher: "il Lametino",
      publishedAt: "2026-12-19T10:11:00+01:00",
      relationship: "possible_same_session",
      relevanceNote:
        "La pagina identifica la V Commissione, presieduta da Salvatore Vescio, e l'ampliamento e riordino dei tre cimiteri cittadini, tema coincidente con l'ordine del giorno ufficiale. Non indica la data della seduta o la pubblicazione Albo: il collegamento resta possibile, non certo. Riprende la stessa comunicazione di Francesco Caruso pubblicata da LameziaTerme.it e non è una conferma indipendente; non certifica stato, completezza, presenze, votazioni o risultati.",
      reviewedAt: DECEMBER_20_EARLY_MORNING_COMMISSION_CHECKED_AT,
    },
    {
      title:
        "Lamezia, emergenza cimiteri: 1.600 richieste inevase per nuovi suoli",
      url: COMMISSION_V_DECEMBER_17_CEMETERIES_LAMEZIATERME_URL,
      publisher: "LameziaTerme.it",
      publishedAt: "2026-12-19T10:11:00+01:00",
      relationship: "possible_same_session",
      relevanceNote:
        "La pagina identifica i consiglieri della V Commissione, presieduta da Salvatore Vescio, e l'ampliamento e riordino dei tre cimiteri cittadini, tema coincidente con l'ordine del giorno ufficiale. Non indica la data della seduta o la pubblicazione Albo: il collegamento resta possibile, non certo. Riprende la stessa comunicazione di Francesco Caruso pubblicata dal Lametino e non è una conferma indipendente; non certifica stato, completezza, presenze, votazioni o risultati.",
      reviewedAt: DECEMBER_20_EARLY_MORNING_COMMISSION_CHECKED_AT,
    },
  ],
  media: [],
};
const december17VICommissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "reviewed_matches",
  checkedAt: DECEMBER_18_LATE_COMMISSION_CHECKED_AT,
  searchNote:
    'Parallel Search è stato usato per discovery ed espansione, seguito dalla verifica diretta delle pagine originali del Lametino, di LameziaTerme.it, di LameziaInforma e di Calabria News 24 e dal confronto con la pubblicazione Albo 2026/4135 e il calendario ufficiale. I quattro articoli identificano la VI Commissione, la mattina del 17 dicembre, Valentino Pileggi e il progetto "Gelateria Condivisa" di Coneria Italiana: organo, data relativa, audizione e tema coincidono con la seduta ufficialmente programmata alle 12:00, quindi i collegamenti sono classificati `same_session`. Le quattro pagine riprendono la stessa comunicazione della Commissione e non costituiscono conferme indipendenti. Restano fonti editoriali: non certificano programmazione ufficiale, costituzione, completezza, presenze, votazioni, decisioni o risultati e non modificano i campi istituzionali. Non sono emersi contenuti audiovisivi associabili con sufficiente precisione.',
  articles: [
    {
      title:
        "Lamezia tra le città scelte per celebrare i 25 anni del passaggio dalla lira all’euro",
      url: COMMISSION_VI_DECEMBER_17_LAMETINO_URL,
      publisher: "il Lametino",
      publishedAt: "2026-12-17",
      relationship: "same_session",
      relevanceNote:
        'La pagina identifica la VI Commissione, la mattina del 17 dicembre, Valentino Pileggi e il progetto "Gelateria Condivisa" di Coneria Italiana, elementi coincidenti con organo, data e audizione del calendario ufficiale. È una fonte editoriale e non certifica stato, completezza o esiti della seduta.',
      reviewedAt: DECEMBER_17_EVENING_COMMISSION_CHECKED_AT,
    },
    {
      title: "Lamezia protagonista delle celebrazioni per i 25 anni dell’euro",
      url: COMMISSION_VI_DECEMBER_17_LAMEZIATERME_URL,
      publisher: "LameziaTerme.it",
      publishedAt: "2026-12-17T15:24:00+01:00",
      relationship: "same_session",
      relevanceNote:
        'La pagina identifica la VI Commissione, la mattina del 17 dicembre, Valentino Pileggi e il progetto "Gelateria Condivisa" di Coneria Italiana, elementi coincidenti con organo, data e audizione del calendario ufficiale. Riprende la stessa comunicazione della Commissione pubblicata dal Lametino, quindi non è una conferma indipendente e non certifica stato o esiti della seduta.',
      reviewedAt: DECEMBER_17_EVENING_COMMISSION_CHECKED_AT,
    },
    {
      title:
        "Lamezia Terme tra le città scelte per celebrare i 25 anni del passaggio dalla lira all’euro",
      url: COMMISSION_VI_DECEMBER_17_LAMEZIAINFORMA_URL,
      publisher: "LameziaInforma",
      publishedAt: "2026-12-17T15:32:00+01:00",
      relationship: "same_session",
      relevanceNote:
        'La pagina identifica la VI Commissione, la mattina del 17 dicembre, Valentino Pileggi e il progetto "Gelateria Condivisa" di Coneria Italiana, elementi coincidenti con organo, data e audizione del calendario ufficiale. Riprende la stessa comunicazione della Commissione pubblicata dalle altre testate, quindi non è una conferma indipendente e non certifica stato o esiti della seduta.',
      reviewedAt: DECEMBER_18_LATE_COMMISSION_CHECKED_AT,
    },
    {
      title: "Lamezia Terme tra le città scelte per i 25 anni dall’euro",
      url: COMMISSION_VI_DECEMBER_17_CALABRIA_NEWS_24_URL,
      publisher: "Calabria News 24",
      publishedAt: "2026-12-18T08:01:00+01:00",
      relationship: "same_session",
      relevanceNote:
        'La pagina identifica la VI Commissione permanente, l’audizione di Valentino Pileggi e il progetto "Gelateria Condivisa" di Coneria Italiana, elementi coincidenti con organo e tema del calendario ufficiale del 17 dicembre. Riprende la stessa comunicazione già pubblicata dalle altre testate, quindi non è una conferma indipendente e non certifica stato o esiti della seduta.',
      reviewedAt: DECEMBER_18_EVENING_COMMISSION_CHECKED_AT,
    },
  ],
  media: [],
};
const december18VICommissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "checked_no_match",
  checkedAt: DECEMBER_18_EVENING_COMMISSION_CHECKED_AT,
  searchNote:
    "Parallel Search è stato usato per discovery ed espansione, affiancato dalla verifica diretta della pubblicazione Albo 2026/4135 e del calendario originale, del Comune, di City One, LameziaInforma, LameziaTermeNews, il Lametino, delle altre testate locali indicizzate e delle pagine YouTube e Facebook indicizzate. Al primo controllo successivo all'orario programmato non sono emersi articoli, dirette, registrazioni, clip o interviste riferibili con precisione alla VI Commissione del 18 dicembre 2026. La convocazione istituzionale prova la programmazione ma non lo svolgimento; l'esito negativo non esclude pubblicazioni successive entro la finestra attiva.",
  articles: [],
  media: [],
};
const december18VCommissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "checked_no_match",
  checkedAt: DECEMBER_18_EVENING_COMMISSION_CHECKED_AT,
  searchNote:
    "Parallel Search è stato usato per discovery ed espansione, affiancato dalla verifica diretta della pubblicazione Albo 2026/4186 e del PDF originale, del Comune, di City One, LameziaInforma, LameziaTermeNews, il Lametino, delle altre testate locali indicizzate e delle pagine YouTube e Facebook indicizzate. Al primo controllo successivo all'orario programmato non sono emersi articoli, dirette, registrazioni, clip o interviste riferibili con precisione alla V Commissione del 18 dicembre 2026. La convocazione istituzionale prova la programmazione ma non lo svolgimento; l'esito negativo non esclude pubblicazioni successive entro la finestra attiva.",
  articles: [],
  media: [],
};
const december21ICommissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "reviewed_matches",
  checkedAt: DECEMBER_26_SESSION_CHECKED_AT,
  searchNote:
    "Parallel Search è stato usato per discovery ed espansione, affiancato dalla verifica diretta della pubblicazione Albo 2026/4187 e del PDF originale, della pagina istituzionale della Prefettura di Catanzaro e delle pagine originali di City One, LameziaTerme.it, Gazzetta del Sud, il Lametino, Calabria7, CatanzaroOk, CalabriaUno e NtaCalabria, oltre ai controlli su Comune, LameziaInforma, LameziaTermeNews e pagine YouTube e Facebook indicizzate. Due nuovi articoli del 21 dicembre identificano direttamente la I Commissione e il punto sulla Polizia Locale, riferendo che l'assenza dei consiglieri di maggioranza ha impedito la trattazione: sono classificati `same_session`. I due articoli riprendono la stessa dichiarazione di Bernadette Serratore e non costituiscono conferme indipendenti. Gli undici collegamenti precedenti restano `agenda_item`: riguardano il finanziamento, le due assunzioni o la carenza di organico, ma non identificano la seduta; le pagine sul finanziamento dipendono dalla stessa comunicazione della Prefettura e quelle sul COISP dalla medesima nota sindacale. Le fonti editoriali non certificano programmazione ufficiale, costituzione, completezza delle presenze, trattazione, votazioni, decisioni o risultati e non modificano i campi istituzionali. Non sono emersi contenuti audiovisivi associabili con sufficiente precisione. Nella verifica successiva, le due riprese della stessa nota Diccap-Sulpm sono state aggiunte come `agenda_item`, senza attribuire al sindacato informazioni sulla seduta.",
  articles: [
    {
      title:
        "Sicurezza urbana: oltre 125.000 euro per il potenziamento dei Corpi di Polizia locale di Catanzaro e Lamezia",
      url: COMMISSION_I_DECEMBER_21_PREFETTURA_SECURITY_URL,
      publisher: "Prefettura di Catanzaro",
      publishedAt: "2026-12-18T13:13:00+01:00",
      relationship: "agenda_item",
      relevanceNote:
        "La fonte istituzionale documenta 55.411,91 euro per Lamezia e due assunzioni a tempo determinato, elementi pertinenti al punto ufficiale sulla carenza di organico della Polizia Locale. Non menziona la I Commissione o la seduta del 21 dicembre e non prova iscrizione, trattazione, svolgimento o risultati: il collegamento resta soltanto `agenda_item`.",
      reviewedAt: DECEMBER_19_LATE_MORNING_COMMISSION_CHECKED_AT,
    },
    {
      title:
        "Oltre 125 mila euro per il potenziamento dei Corpi di Polizia locale dei Comuni di Lamezia e Catanzaro",
      url: COMMISSION_I_DECEMBER_21_CITY_ONE_SECURITY_URL,
      publisher: "City One",
      publishedAt: "2026-12-18",
      relationship: "agenda_item",
      relevanceNote:
        "L'articolo riguarda il rafforzamento dell'organico della Polizia Locale di Lamezia con due assunzioni a tempo determinato ed è quindi pertinente al punto ufficiale della seduta. Riprende la comunicazione della Prefettura, non identifica la I Commissione o il 21 dicembre e non costituisce una conferma indipendente dello svolgimento o degli esiti.",
      reviewedAt: DECEMBER_19_LATE_MORNING_COMMISSION_CHECKED_AT,
    },
    {
      title:
        "Lamezia, sicurezza urbana: in arrivo due nuove unità di Polizia locale",
      url: COMMISSION_I_DECEMBER_21_LAMEZIATERME_SECURITY_URL,
      publisher: "LameziaTerme.it",
      publishedAt: "2026-12-19T12:27:00+01:00",
      relationship: "agenda_item",
      relevanceNote:
        "L'articolo riguarda il rafforzamento dell'organico della Polizia Locale di Lamezia con due assunzioni a tempo determinato ed è quindi pertinente al punto ufficiale della seduta. Riprende la comunicazione della Prefettura, non identifica la I Commissione o il 21 dicembre e non costituisce una conferma indipendente della programmazione, dello svolgimento o degli esiti.",
      reviewedAt: DECEMBER_19_EVENING_COMMISSION_CHECKED_AT,
    },
    {
      title:
        "Catanzaro e Lamezia Terme, oltre 125mila euro per la Polizia locale: in arrivo nuove assunzioni",
      url: COMMISSION_I_DECEMBER_21_GAZZETTA_SECURITY_URL,
      publisher: "Gazzetta del Sud",
      publishedAt: "2026-12-18T12:53:00+01:00",
      relationship: "agenda_item",
      relevanceNote:
        "L'articolo riprende la comunicazione della Prefettura sul finanziamento e sulle due assunzioni temporanee per la Polizia Locale di Lamezia. È pertinente al tema ufficiale della carenza di organico, ma non identifica la I Commissione o il 21 dicembre, non è una conferma indipendente e non prova programmazione, svolgimento, trattazione o risultati.",
      reviewedAt: DECEMBER_19_LATE_EVENING_COMMISSION_CHECKED_AT,
    },
    {
      title:
        "Lamezia, Polizia locale e sicurezza urbana: in arrivo oltre 55mila euro e due nuovi vigili",
      url: COMMISSION_I_DECEMBER_21_LAMETINO_SECURITY_URL,
      publisher: "il Lametino",
      publishedAt: "2026-12-18",
      relationship: "agenda_item",
      relevanceNote:
        "L'articolo riprende la comunicazione della Prefettura sul finanziamento e sulle due assunzioni temporanee per la Polizia Locale di Lamezia. È pertinente al tema ufficiale della carenza di organico, ma non identifica la I Commissione o il 21 dicembre, non è una conferma indipendente e non prova programmazione, svolgimento, trattazione o risultati.",
      reviewedAt: DECEMBER_19_LATE_EVENING_COMMISSION_CHECKED_AT,
    },
    {
      title:
        "Polizia locale, sette assunzioni tra Catanzaro e Lamezia. Fondi del Viminale per 125mila euro, via libera in prefettura",
      url: COMMISSION_I_DECEMBER_21_CALABRIA7_SECURITY_URL,
      publisher: "Calabria7",
      publishedAt: "2026-12-18T12:49:00+01:00",
      relationship: "agenda_item",
      relevanceNote:
        "L'articolo riprende la comunicazione della Prefettura sul finanziamento e sulle due assunzioni temporanee per la Polizia Locale di Lamezia. È pertinente al tema ufficiale della carenza di organico, ma non identifica la I Commissione o il 21 dicembre, non è una conferma indipendente e non prova programmazione, svolgimento, trattazione o risultati.",
      reviewedAt: DECEMBER_19_LATE_EVENING_COMMISSION_CHECKED_AT,
    },
    {
      title:
        "Sicurezza urbana, oltre 125mila euro per Catanzaro e Lamezia: sette nuove assunzioni",
      url: COMMISSION_I_DECEMBER_21_CATANZAROOK_SECURITY_URL,
      publisher: "CatanzaroOk",
      publishedAt: "2026-12-18T13:45:00+01:00",
      relationship: "agenda_item",
      relevanceNote:
        "L'articolo riprende la comunicazione della Prefettura sul finanziamento e sulle due assunzioni temporanee per la Polizia Locale di Lamezia. È pertinente al tema ufficiale della carenza di organico, ma non identifica la I Commissione o il 21 dicembre, non è una conferma indipendente e non prova programmazione, svolgimento, trattazione o risultati.",
      reviewedAt: DECEMBER_19_LATE_EVENING_COMMISSION_CHECKED_AT,
    },
    {
      title:
        "Sicurezza, in arrivo oltre 125mila euro per le Polizie locali di Catanzaro e Lamezia: previste 7 nuove assunzioni",
      url: COMMISSION_I_DECEMBER_21_CALABRIAUNO_SECURITY_URL,
      publisher: "CalabriaUno",
      publishedAt: "2026-12-18",
      relationship: "agenda_item",
      relevanceNote:
        "L'articolo riprende la comunicazione della Prefettura sul finanziamento e sulle due assunzioni temporanee per la Polizia Locale di Lamezia. È pertinente al tema ufficiale della carenza di organico, ma non identifica la I Commissione o il 21 dicembre, non è una conferma indipendente e non prova programmazione, svolgimento, trattazione o risultati.",
      reviewedAt: DECEMBER_19_LATE_EVENING_COMMISSION_CHECKED_AT,
    },
    {
      title: "Arrivano le risorse per la polizia locale a Catanzaro",
      url: COMMISSION_I_DECEMBER_21_NTACALABRIA_SECURITY_URL,
      publisher: "NtaCalabria",
      publishedAt: "2026-12-18T13:42:00+01:00",
      relationship: "agenda_item",
      relevanceNote:
        "L'articolo riprende la comunicazione della Prefettura sul finanziamento e sulle due assunzioni temporanee per la Polizia Locale di Lamezia. È pertinente al punto ufficiale sulla carenza di organico, ma non identifica la I Commissione o il 21 dicembre, non è una conferma indipendente e non prova programmazione, svolgimento, trattazione o risultati.",
      reviewedAt: DECEMBER_20_LATE_EVENING_COMMISSION_CHECKED_AT,
    },
    {
      title:
        'Sicurezza nel Catanzarese, il Coisp: "Ora servono più agenti per la polizia e presidi sul territorio"',
      url: COMMISSION_I_DECEMBER_21_GAZZETTA_COISP_URL,
      publisher: "Gazzetta del Sud",
      publishedAt: "2026-12-19T09:34:00+01:00",
      relationship: "agenda_item",
      relevanceNote:
        "L'articolo riporta una nota del COISP che richiama l'insufficienza dell'organico della Polizia Locale di Lamezia e il finanziamento ai Comuni. È pertinente al punto ufficiale, ma non identifica la I Commissione o il 21 dicembre, non certifica la seduta e non costituisce una conferma indipendente rispetto all'altra ripresa della stessa nota.",
      reviewedAt: DECEMBER_19_LATE_EVENING_COMMISSION_CHECKED_AT,
    },
    {
      title:
        'Coisp incontra Prefetto Di Nuzzo: "Bene risorse a Polizia Locale, ora più agenti anche per Polizia di Stato"',
      url: COMMISSION_I_DECEMBER_21_LAMETINO_COISP_URL,
      publisher: "il Lametino",
      publishedAt: "2026-12-19",
      relationship: "agenda_item",
      relevanceNote:
        "L'articolo riporta la stessa nota del COISP sulla carenza di personale della Polizia Locale di Lamezia e sul finanziamento ai Comuni. È pertinente al punto ufficiale, ma non identifica la I Commissione o il 21 dicembre, non certifica la seduta e non costituisce una conferma indipendente rispetto alla ripresa di Gazzetta del Sud.",
      reviewedAt: DECEMBER_19_LATE_EVENING_COMMISSION_CHECKED_AT,
    },
    {
      title:
        "Polizia Locale, Serratore: «Maggioranza assente, minoranza all’oscuro»",
      url: COMMISSION_I_DECEMBER_21_LAMEZIATERME_SESSION_URL,
      publisher: "LameziaTerme.it",
      publishedAt: "2026-12-21T11:53:00+01:00",
      relationship: "same_session",
      relevanceNote:
        "La pagina identifica direttamente la I Commissione e il punto sulla Polizia Locale, riferendo che l'assenza dei consiglieri di maggioranza ha impedito la trattazione. È una fonte editoriale, riprende la stessa dichiarazione di Bernadette Serratore pubblicata dal Lametino e non costituisce una conferma indipendente; non certifica programmazione ufficiale, costituzione, completezza delle presenze, votazioni, decisioni o risultati.",
      reviewedAt: DECEMBER_21_EVENING_COMMISSION_CHECKED_AT,
    },
    {
      title:
        "Lamezia, consigliera Serratore: \"Minoranza tenuta all’oscuro sulla situazione della Polizia Locale\"",
      url: COMMISSION_I_DECEMBER_21_LAMETINO_SESSION_URL,
      publisher: "il Lametino",
      publishedAt: "2026-12-21T16:46:00+01:00",
      relationship: "same_session",
      relevanceNote:
        "La pagina identifica direttamente la I Commissione e il punto sulla Polizia Locale, riferendo che l'assenza dei consiglieri di maggioranza ha impedito la trattazione. È una fonte editoriale, riprende la stessa dichiarazione di Bernadette Serratore pubblicata da LameziaTerme.it e non costituisce una conferma indipendente; non certifica programmazione ufficiale, costituzione, completezza delle presenze, votazioni, decisioni o risultati.",
      reviewedAt: DECEMBER_21_EVENING_COMMISSION_CHECKED_AT,
    },

    {
      title: "Lamezia, il Diccap-Sulpm boccia piano rinforzi Polizia locale: «Insufficiente, non tiene conto dell’emergenza»",
      url: "https://www.lametino.it/ultimora/lamezia-il-diccap-sulpm-boccia-piano-rinforzi-polizia-locale-insufficiente-non-tiene-conto-dellemergenza.html",
      publisher: "il Lametino",
      publishedAt: "2026-12-22",
      relationship: "agenda_item",
      relevanceNote: "Riporta la stessa nota del Diccap-Sulpm sulla carenza di organico e sui rinforzi temporanei. Non identifica la seduta della I Commissione, non conferma la trattazione e non è una fonte indipendente dall’altra ripresa della nota.",
      reviewedAt: "2026-12-26T05:34:00+01:00"
    },    {
      title: "Lamezia, polizia locale sotto organico: il Diccap-Sulpm boccia il piano rinforzi",
      url: "https://www.calabrianews24.com/news/340280643078/lamezia-il-diccap-sulpm-boccia-il-piano-rinforzi-della-polizia-locale",
      publisher: "Calabria News 24",
      publishedAt: "2026-12-22T09:30:00+01:00",
      relationship: "agenda_item",
      relevanceNote: "Riporta la stessa nota del Diccap-Sulpm sulla carenza di organico e sui rinforzi temporanei. Non identifica la seduta della I Commissione, non conferma la trattazione e non è una fonte indipendente dall’altra ripresa della nota.",
      reviewedAt: "2026-12-26T05:34:00+01:00"
    },
  ],
  media: [],
};
const december21IICommissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "reviewed_matches",
  checkedAt: DECEMBER_26_SESSION_CHECKED_AT,
  searchNote:
    "Parallel Search è stato usato per discovery ed espansione, seguito dalla verifica diretta della pubblicazione Albo 2026/4203, del PDF originale e dell'articolo originale di LameziaInforma. L'articolo del 19 dicembre identifica la II Commissione, la discussione di lunedì e le variazioni di bilancio, compresi gli stanziamenti per le manifestazioni natalizie: organo, giorno e tema coincidono con la seduta ufficialmente programmata il 21 dicembre e il collegamento è classificato `same_session`. La fonte editoriale non certifica programmazione ufficiale, costituzione o svolgimento della seduta, partecipanti, completezza, decisioni, votazioni o risultati. Il controllo ha incluso Comune, City One, LameziaTermeNews, il Lametino, le altre testate locali e le pagine YouTube e Facebook indicizzate; non sono emersi contenuti audiovisivi associabili con sufficiente precisione e la finestra resta aperta. Nella verifica successiva, la convocazione del Consiglio 2026/4260 e il corrispondente articolo del Lametino documentano temi in comune e sono `agenda_item`, non prove di una seduta della II Commissione.",
  articles: [
    {
      title:
        "Anche per il 2026 niente nuovo bilancio di previsione entro fine anno, da approvare le variazioni anche natalizie",
      url: COMMISSION_II_DECEMBER_21_LAMEZIAINFORMA_BUDGET_URL,
      publisher: "LameziaInforma",
      publishedAt: "2026-12-19T10:03:00+01:00",
      relationship: "same_session",
      relevanceNote:
        "L'articolo identifica la II Commissione, la discussione di lunedì e le variazioni di bilancio, comprese quelle relative agli stanziamenti per le manifestazioni natalizie; questi elementi coincidono con l'organo, il giorno e i punti ufficiali della seduta del 21 dicembre. La pagina è una fonte editoriale e non prova programmazione ufficiale, costituzione, svolgimento, completezza, presenze, decisioni, votazioni o risultati.",
      reviewedAt: DECEMBER_20_LATE_MORNING_COMMISSION_CHECKED_AT,
    },

    {
      title: "Avviso del Consiglio comunale del 28 dicembre — Albo 2026/4260",
      url: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/297027?p_p_state=pop_up",
      publisher: "Comune di Lamezia Terme",
      publishedAt: "2026-12-22",
      relationship: "agenda_item",
      relevanceNote: "I punti 6–9 dell’avviso consiliare richiamano le proposte n. 2795, 2802, 2808 e 2803 presenti anche nell’avviso della II Commissione. Il documento non dice se la Commissione si sia svolta o quali esiti abbia avuto.",
      reviewedAt: "2026-12-26T05:34:00+01:00"
    },    {
      title: "Lamezia, Consiglio comunale il 28 dicembre: in aula variazioni di bilancio e aliquote Irpef, Imu e Tari",
      url: "https://www.lametino.it/ultime/lamezia-consiglio-comunale-il-28-dicembre-in-aula-variazioni-di-bilancio-e-aliquote-irpef-imu-e-tari.html",
      publisher: "il Lametino",
      publishedAt: "2026-12-22",
      relationship: "agenda_item",
      relevanceNote: "Richiama le variazioni di bilancio e la revisione delle partecipazioni all’ordine del giorno del Consiglio del 28, non la II Commissione del 21.",
      reviewedAt: "2026-12-26T05:34:00+01:00"
    },
  ],
  media: [],
};
const december14To18IVCommissionContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "checked_no_match",
    checkedAt: DECEMBER_18_EVENING_COMMISSION_CHECKED_AT,
    searchNote:
      "Parallel Search è stato usato per discovery ed espansione, affiancato dalla verifica diretta della pubblicazione Albo 2026/4054, del calendario allegato, del Comune, delle testate locali indicate e delle pagine YouTube e Facebook indicizzate. Per le sedute del 15 e 18 dicembre sul regolamento delle arti di strada non sono emersi articoli, dirette, registrazioni, clip o interviste riferibili con precisione; il controllo del 18 dicembre è stato ripetuto dopo l'orario programmato. La convocazione istituzionale prova la programmazione ma non lo svolgimento, mentre l’esito negativo della ricerca non esclude pubblicazioni successive entro la finestra attiva.",
    articles: [],
    media: [],
  };

const december14_16_17IVCommissionContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "reviewed_matches",
    checkedAt: DECEMBER_12_EVENING_IV_CONTEXT_RESEARCHED_AT,
    searchNote:
      "Parallel Search è stato usato per discovery ed espansione, seguito dalla verifica diretta dell'articolo originale di LameziaInforma, della scheda Albo 2026/4054 e del calendario allegato. L'articolo dell'11 dicembre identifica esplicitamente la IV Commissione e i lavori del 14, 16 e 17 dicembre sulla mappatura degli eventi storicizzati e sulla predisposizione del calendario annuale cittadino; organo, date e tema coincidono con il calendario istituzionale, quindi il collegamento è classificato `same_session` per queste tre sole schede. La pagina resta una fonte editoriale e non certifica programmazione ufficiale, costituzione o svolgimento delle sedute, partecipanti, completezza, decisioni, votazioni o risultati. Non sono emersi contenuti audiovisivi associabili con sufficiente precisione.",
    articles: [
      {
        title:
          "Stanzati 5.000 euro in contributi a valere sul bilancio comunale per le tre giornate natalizie di sport",
        url: COMMISSION_IV_DECEMBER_10_FUNDING_LAMEZIAINFORMA_URL,
        publisher: "LameziaInforma",
        publishedAt: "2026-12-11T14:26:27+01:00",
        relationship: "same_session",
        relevanceNote:
          "La pagina identifica espressamente la IV Commissione e i lavori del 14, 16 e 17 dicembre sulla mappatura degli eventi storicizzati e sul calendario annuale cittadino, elementi coincidenti con il calendario ufficiale. La fonte editoriale non certifica programmazione ufficiale, svolgimento, partecipanti, decisioni, votazioni o risultati.",
        reviewedAt: DECEMBER_12_EVENING_IV_CONTEXT_RESEARCHED_AT,
      },
    ],
    media: [],
  };

const DECEMBER_10_II_COMMISSION_CHECKED_AT = "2026-12-10T23:31:00+01:00";
const decemberIICommissionAgendaIntegrationContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "checked_no_match",
    checkedAt: DECEMBER_10_II_COMMISSION_CHECKED_AT,
    searchNote:
      "Parallel Search è stato usato per discovery ed espansione, affiancato dalla verifica diretta della pubblicazione 2026/4017 e dell'allegato originale sul nuovo Albo, dalla ricerca del calendario base prot. 95329/2026 e dal controllo di Comune, Delibo, City One, LameziaInforma, LameziaTermeNews, LameziaTerme.it, il Lametino e pagine YouTube e Facebook indicizzate. Non sono emersi il calendario base né articoli, dirette, registrazioni, clip o interviste associabili con sufficiente precisione. L'allegato del 10 dicembre prova soltanto l'integrazione dell'ordine del giorno della II Commissione con l'elezione del vicepresidente: non indica data, ora o sede della seduta e la finestra di pubblicazione dell'Albo non viene usata come data della seduta.",
    articles: [],
    media: [],
  };

const commissionViDecember1ContextResearch: CouncilSessionV0ContextResearch = {
  status: "reviewed_matches",
  checkedAt: DECEMBER_3_COMMISSION_CONTEXT_RESEARCHED_AT,
  searchNote:
    "Parallel Search è stato usato per discovery ed espansione, seguito dalla verifica diretta del calendario ufficiale della VI Commissione e degli articoli originali di LameziaTerme.it e City One. Entrambe le pagine, pubblicate il 2 dicembre, identificano la Sesta Commissione, la proposta di isola pedonale natalizia su Corso Numistrano, la presidenza di Antonio Lorena e la partecipazione dell'assessore Paradiso e degli operatori commerciali, gli stessi elementi distintivi della seduta ufficialmente programmata il 1° dicembre alle 15:30; i due collegamenti sono quindi classificati `same_session`. City One attribuisce le informazioni al post del consigliere Oscar Branca e riprende la stessa comunicazione riportata da LameziaTerme.it: le due fonti non costituiscono conferme indipendenti. La copertura editoriale descrive il confronto ma non certifica costituzione, svolgimento, completezza, presenze, votazioni, decisioni o risultati ufficiali e non modifica i campi istituzionali. Non sono emersi contenuti audiovisivi collegabili con sufficiente precisione. La finestra di ricerca resta aperta fino alla chiusura dei sette giorni.",
  articles: [
    {
      title:
        "Lamezia, Natale in centro: proposta l’isola pedonale su Corso Numistrano",
      url: "https://www.lameziaterme.it/lamezia-natale-centro-proposta-isola-pedonale-su-corso-numistrano/",
      publisher: "LameziaTerme.it",
      publishedAt: "2026-12-02T10:37:00+01:00",
      relationship: "same_session",
      relevanceNote:
        "Identifica la Sesta Commissione, la proposta di isola pedonale natalizia su Corso Numistrano e la partecipazione dell'assessore Paradiso, coincidenti con organo, punto distintivo e audizione riportati nel calendario ufficiale del 1° dicembre. Resta una fonte editoriale e non certifica lo stato o gli esiti della seduta.",
      reviewedAt: DECEMBER_3_COMMISSION_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Natale a Lamezia, Gruppo consiliare Bevilacqua presenta proposta per isola pedonale su Corso Numistrano",
      url: "https://cityonelamezia.it/2026/12/02/natale-a-lamezia-gruppo-consiliare-bevilacqua-presenta-proposta-per-isola-pedonale-su-corso-numistrano/",
      publisher: "City One",
      publishedAt: "2026-12-02",
      relationship: "same_session",
      relevanceNote:
        "L'articolo riferisce che la Sesta Commissione si è riunita il pomeriggio precedente sotto la presidenza di Antonio Lorena, con l'assessore Paradiso e gli operatori commerciali, per la proposta di isola pedonale natalizia su Corso Numistrano: organo, data relativa, punto distintivo e audizione coincidono con il calendario ufficiale del 1° dicembre. City One attribuisce il contenuto al post di Oscar Branca e riprende la stessa comunicazione riportata da LameziaTerme.it, quindi non è una conferma indipendente e non certifica stato o esiti della seduta.",
      reviewedAt: DECEMBER_3_COMMISSION_CONTEXT_RESEARCHED_AT,
    },
  ],
  media: [],
};

const councilContextResearch: CouncilSessionV0ContextResearch = {
  status: "reviewed_matches",
  checkedAt: COUNCIL_CONTEXT_RESEARCHED_AT,
  searchNote:
    "La pubblicazione istituzionale 2026/2755 conferma una seduta del Consiglio comunale il 13 agosto 2026. Sette articoli e comunicati coincidono con organo, data e temi distintivi; il comunicato ufficiale del Comune del 14 agosto conferma che l'informativa sui Progetti di Vita è stata resa durante quella seduta, senza documentarne l'ordine del giorno completo. La stampa non completa l'orario o l'ordine del giorno ufficiale. Sono disponibili la pagina editoriale stabile della registrazione integrale pubblicata da City One il 17 agosto e due estratti attribuiti a Salvatore Vescio e Annita Vitale; il video City One già individuato su Facebook non è contato una seconda volta. Tutti restano distinti da eventuali registrazioni istituzionali. I temi sono ricostruiti separatamente dalla copertura editoriale.",
  articles: [
    {
      title:
        "Convocato Consiglio Comunale di Lamezia Terme in prossimità del ferragosto",
      url: "https://www.cityonelamezia.it/convocato-consiglio-comunale-di-lamezia-terme-in-prossimita-del-ferragosto/",
      publisher: "City One",
      publishedAt: "2026-08-10",
      relationship: "same_session",
      relevanceNote:
        "Indica il Consiglio del 13 agosto e include tra i 33 punti i debiti fuori bilancio; la successiva pubblicazione istituzionale 2026/2755 conferma organo, data e l'approvazione di uno di questi debiti.",
      reviewedAt: COUNCIL_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Consiglio comunale prima di Ferragosto con soliti stilemi politici e qualche fuoriprogramma estivo",
      url: "https://www.lameziainforma.it/istituzione/2026/08/13/consiglio-comunale-prima-di-ferragosto-con-soliti-stilemi-politici-e-qualche-fuoriprogramma-estivo/68880/",
      publisher: "LameziaInforma",
      publishedAt: "2026-08-13",
      relationship: "same_session",
      relevanceNote:
        "Descrive il Consiglio del 13 agosto e temi distintivi, inclusi bilancio e debiti fuori bilancio; la data della seduta è ora confermata dalla fonte istituzionale 2026/2755.",
      reviewedAt: COUNCIL_CONTEXT_RESEARCHED_AT,
    },
    {
      title: "Question time politico evaso in consiglio comunale",
      url: "https://www.lameziainforma.it/politica/2026/08/13/question-time-politico-evaso-in-consiglio-comunale/68885/",
      publisher: "LameziaInforma",
      publishedAt: "2026-08-13",
      relationship: "same_session",
      relevanceNote:
        "Il resoconto del 13 agosto tratta question time e debiti fuori bilancio; organo, data e tema del debito coincidono con la successiva fonte istituzionale.",
      reviewedAt: COUNCIL_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Lamezia, 33 punti in Consiglio comunale il 13 agosto: al centro assestamento e salvaguardia equilibri di Bilancio",
      url: "https://www.lametino.it/ultime/lamezia-33-punti-in-consiglio-comunale-il-13-agosto-al-centro-assestamento-e-salvaguardia-equilibri-di-bilancio.html",
      publisher: "il Lametino",
      publishedAt: "2026-08-10",
      relationship: "same_session",
      relevanceNote:
        "Annuncia il Consiglio del 13 agosto e riporta assestamento, salvaguardia degli equilibri e debiti fuori bilancio; uno di questi ultimi è richiamato dalla fonte istituzionale 2026/2755.",
      reviewedAt: COUNCIL_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Lamezia, il Consiglio comunale approva l'assestamento e la salvaguardia degli equilibri di Bilancio",
      url: "https://www.lametino.it/ultime/lamezia-il-consiglio-comunale-approva-lassestamento-e-la-salvaguardia-degli-equilibri-di-bilancio.html",
      publisher: "il Lametino",
      publishedAt: "2026-08-13",
      relationship: "same_session",
      relevanceNote:
        "Resoconta il Consiglio del 13 agosto e più temi distintivi già presenti negli avvisi editoriali; la data è confermata dalla pubblicazione istituzionale successiva.",
      reviewedAt: COUNCIL_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        'Lamezia, Amministrazione Comunale su disabilità: "Sottoscritti 142 Progetti di Vita. Ora rafforziamo rete territoriale"',
      url: "https://www.lametino.it/ultimora/lamezia-amministrazione-comunale-su-disabilita-sottoscritti-142-progetti-di-vita-ora-rafforziamo-rete-territoriale.html",
      publisher: "il Lametino",
      publishedAt: "2026-08-14",
      relationship: "same_session",
      relevanceNote:
        "Riprende l'informativa sui Progetti di Vita resa nel Consiglio del 13 agosto, ora collegata anche al comunicato ufficiale del Comune; non documenta l'ordine del giorno completo.",
      reviewedAt: COUNCIL_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        'Lamezia, Amministrazione Comunale su disabilità: "Sottoscritti 142 Progetti di Vita. Ora rafforziamo la rete territoriale"',
      url: COUNCIL_PROJECTS_OF_LIFE_URL,
      publisher: "Comune di Lamezia Terme",
      publishedAt: "2026-08-14",
      relationship: "same_session",
      relevanceNote:
        "Il comunicato istituzionale indica espressamente che i dati sui Progetti di Vita sono stati comunicati durante il Consiglio comunale del 13 agosto 2026. Verifica questo singolo tema trattato, non l'ordine del giorno completo, votazioni o altri esiti.",
      reviewedAt: COUNCIL_CONTEXT_RESEARCHED_AT,
    },
  ],
  media: [
    {
      title: "Consiglio comunale del 13 Agosto",
      url: COUNCIL_CITY_ONE_RECORDING_URL,
      publisher: "City One",
      publishedAt: "2026-08-17",
      relationship: "same_session",
      mediaType: "full_recording",
      availability: "replay_available",
      relevanceNote:
        "La pagina editoriale di City One, pubblicata il 17 agosto, identifica e ospita il video del Consiglio comunale del 13 agosto 2026. Sostituisce come collegamento stabile la stessa registrazione già individuata su Facebook, senza duplicarla. Non prova da sola completezza, svolgimento o risultati della seduta.",
      reviewedAt: COUNCIL_CONTEXT_RESEARCHED_AT,
    },
    {
      title: "Salvatore Vescio — Consiglio comunale del 13 agosto 2026",
      url: "https://www.instagram.com/reel/DcB8mBgtILm/",
      publisher: "Liberali Calabria",
      publishedAt: "2026-08-14",
      relationship: "same_session",
      mediaType: "excerpt",
      availability: "replay_available",
      relevanceNote:
        "Il titolo identifica espressamente il consigliere, l'organo e la data del 13 agosto 2026. È un estratto editoriale esterno: non prova completezza, programmazione, esiti o deliberazioni della seduta.",
      reviewedAt: COUNCIL_CONTEXT_RESEARCHED_AT,
    },
    {
      title: "Annita Vitale — intervento sul Piano di riequilibrio finanziario",
      url: COUNCIL_VITALE_VIDEO_URL,
      publisher: "Annita Vitale",
      publishedAt: "2026-08-16",
      relationship: "same_session",
      mediaType: "excerpt",
      availability: "replay_available",
      relevanceNote:
        "Il fotogramma del reel identifica espressamente il Consiglio comunale del 13 agosto 2026 e un intervento sul Piano di riequilibrio finanziario; la descrizione espone una posizione politica. È un estratto editoriale esterno e non certifica ordine del giorno, votazioni, risultati o completezza della seduta.",
      reviewedAt: COUNCIL_CONTEXT_RESEARCHED_AT,
    },
  ],
  editorialAgenda: [
    {
      title:
        "Variazione al bilancio 2026–2028, assestamento e salvaguardia degli equilibri",
      sourceUrls: [
        "https://www.cityonelamezia.it/convocato-consiglio-comunale-di-lamezia-terme-in-prossimita-del-ferragosto/",
        "https://www.lametino.it/ultime/lamezia-33-punti-in-consiglio-comunale-il-13-agosto-al-centro-assestamento-e-salvaguardia-equilibri-di-bilancio.html",
      ],
      confidence: "high",
      reason:
        "Entrambe le testate associano questi temi alla seduta del 13 agosto; il resoconto successivo del Lametino ne riferisce anche la trattazione. Non è un ordine del giorno ufficiale acquisito.",
    },
    {
      title: "Piano di riequilibrio finanziario pluriennale",
      sourceUrls: [COUNCIL_VITALE_VIDEO_URL],
      confidence: "medium",
      reason:
        "Il reel di Annita Vitale identifica il proprio contenuto come intervento sul Piano di riequilibrio finanziario nel Consiglio del 13 agosto. La singola fonte documenta un tema emerso dalla copertura, non un punto dell'ordine del giorno ufficiale né l'esito di una votazione.",
    },
    {
      title:
        "Ripiano parziale delle perdite di Sacal e fondo per le società partecipate",
      sourceUrls: [
        "https://www.cityonelamezia.it/convocato-consiglio-comunale-di-lamezia-terme-in-prossimita-del-ferragosto/",
        "https://www.lametino.it/ultime/lamezia-33-punti-in-consiglio-comunale-il-13-agosto-al-centro-assestamento-e-salvaguardia-equilibri-di-bilancio.html",
      ],
      confidence: "high",
      reason:
        "Il tema è riportato da entrambe le anticipazioni editoriali e ripreso dal resoconto post-seduta; resta una ricostruzione da stampa.",
    },
    {
      title:
        "Riconoscimento di debiti fuori bilancio e posizioni debitorie del Comune",
      sourceUrls: [
        "https://www.cityonelamezia.it/convocato-consiglio-comunale-di-lamezia-terme-in-prossimita-del-ferragosto/",
        "https://www.lametino.it/ultime/lamezia-33-punti-in-consiglio-comunale-il-13-agosto-al-centro-assestamento-e-salvaguardia-equilibri-di-bilancio.html",
      ],
      confidence: "high",
      reason:
        "Le due testate riportano numerosi punti sui debiti fuori bilancio; la fonte istituzionale 2026/2755 conferma soltanto uno specifico debito approvato.",
    },
    {
      title:
        "Disabilità, Progetti di Vita, continuità assistenziale e inclusione scolastica",
      sourceUrls: [
        "https://www.cityonelamezia.it/convocato-consiglio-comunale-di-lamezia-terme-in-prossimita-del-ferragosto/",
        "https://www.lametino.it/ultime/lamezia-33-punti-in-consiglio-comunale-il-13-agosto-al-centro-assestamento-e-salvaguardia-equilibri-di-bilancio.html",
        COUNCIL_PROJECTS_OF_LIFE_URL,
      ],
      confidence: "high",
      reason:
        "Mozioni e interrogazioni su questi temi compaiono nelle due ricostruzioni editoriali; il comunicato del Comune conferma inoltre che l'informativa sui Progetti di Vita è stata resa durante la seduta. Non se ne inferiscono l'ordine del giorno completo, votazioni o risultati ulteriori.",
    },
    {
      title:
        "Riqualificazione urbana, parchi, fascia costiera ed ex Cinema Grandinetti",
      sourceUrls: [
        "https://www.cityonelamezia.it/convocato-consiglio-comunale-di-lamezia-terme-in-prossimita-del-ferragosto/",
        "https://www.lametino.it/ultime/lamezia-33-punti-in-consiglio-comunale-il-13-agosto-al-centro-assestamento-e-salvaguardia-equilibri-di-bilancio.html",
      ],
      confidence: "high",
      reason:
        "Le due testate elencano interrogazioni e mozioni su spazi pubblici, parchi, pineta, lungomare e area dell'ex Cinema Grandinetti.",
    },
    {
      title:
        "Castello Normanno-Svevo e gestione del Teatro comunale Grandinetti",
      sourceUrls: [
        "https://www.cityonelamezia.it/convocato-consiglio-comunale-di-lamezia-terme-in-prossimita-del-ferragosto/",
        "https://www.lametino.it/ultime/lamezia-33-punti-in-consiglio-comunale-il-13-agosto-al-centro-assestamento-e-salvaguardia-equilibri-di-bilancio.html",
      ],
      confidence: "high",
      reason:
        "Entrambe le anticipazioni includono quesiti sul recupero del Castello e sul futuro affidamento del Teatro; non documentano gli esiti.",
    },
    {
      title:
        "Digitalizzazione dell'ente e riconciliazione dei pagamenti tributari",
      sourceUrls: [
        "https://www.cityonelamezia.it/convocato-consiglio-comunale-di-lamezia-terme-in-prossimita-del-ferragosto/",
        "https://www.lametino.it/ultime/lamezia-33-punti-in-consiglio-comunale-il-13-agosto-al-centro-assestamento-e-salvaguardia-equilibri-di-bilancio.html",
      ],
      confidence: "high",
      reason:
        "Il tema è riportato con formulazione coerente dalle due testate come interrogazione; non è trasferito nel campo ufficiale agenda.",
    },
    {
      title:
        "Sicurezza e servizi: cinghiali, SUEM 118, degrado urbano e incendio presso un'azienda di pneumatici",
      sourceUrls: [
        "https://www.cityonelamezia.it/convocato-consiglio-comunale-di-lamezia-terme-in-prossimita-del-ferragosto/",
        "https://www.lametino.it/ultime/lamezia-33-punti-in-consiglio-comunale-il-13-agosto-al-centro-assestamento-e-salvaguardia-equilibri-di-bilancio.html",
      ],
      confidence: "high",
      reason:
        "I temi ricorrono nelle due ricostruzioni editoriali; la loro presenza non certifica discussione completa, decisioni o seguito amministrativo.",
    },
  ],
};

const commissionViContextResearch: CouncilSessionV0ContextResearch = {
  status: "checked_no_match",
  checkedAt: COMMISSION_VI_RESEARCHED_AT,
  searchNote:
    "Ricerca eseguita dopo la revisione dell'allegato ufficiale 2026/2788, usando VI Commissione, le date del 1° e 4 settembre 2026, l'orario delle 12:00 e i due punti distintivi dell'ordine del giorno. Non sono emersi articoli, dirette, registrazioni, clip o interviste collegabili con sufficiente precisione. La ricerca sarà ripetuta in prossimità e dopo le sedute; non sono ricostruiti temi editoriali perché l'ordine del giorno ufficiale è disponibile.",
  articles: [],
  media: [],
};

const commissionIvStreetArtContextResearch: CouncilSessionV0ContextResearch = {
  status: "checked_no_match",
  checkedAt: SEPTEMBER_COMMISSION_RESEARCHED_AT,
  searchNote:
    "Ricerca eseguita con Parallel Search e verifica diretta delle fonti originali per IV Commissione, date dal 3 all'11 settembre 2026, orari e regolamento comunale per la promozione della Street Art. Non sono emersi articoli, dirette, registrazioni, clip o interviste collegabili con sufficiente precisione alle singole sedute. L'ordine del giorno ufficiale è disponibile e non viene ricostruita un'agenda editoriale.",
  articles: [],
  media: [],
};

const commissionViSeptemberContextResearch: CouncilSessionV0ContextResearch = {
  status: "checked_no_match",
  checkedAt: SEPTEMBER_COMMISSION_RESEARCHED_AT,
  searchNote:
    "Ricerca eseguita con Parallel Search e verifica diretta delle fonti originali per la VI Commissione dell'8 settembre 2026 alle 11:00 e il punto sulla Denominazione comunale d'origine (De.Co.). Non sono emersi articoli, dirette, registrazioni, clip o interviste collegabili con sufficiente precisione. L'ordine del giorno ufficiale è disponibile e non viene ricostruita un'agenda editoriale.",
  articles: [],
  media: [],
};

const commissionsIiiIvJointContextResearch: CouncilSessionV0ContextResearch = {
  status: "checked_no_match",
  checkedAt: SEPTEMBER_COMMISSION_RESEARCHED_AT,
  searchNote:
    "Ricerca eseguita con Parallel Search e verifica diretta delle fonti originali per la seduta congiunta di III e IV Commissione del 7 settembre 2026 alle 12:00, usando il progetto Sport e Disabilità e l'audizione dell'assessore Gennaro Gianturco. Non sono emersi articoli o audiovisivi collegabili con sufficiente precisione alla seduta nella finestra attiva. I contenuti generici o fuori finestra non sono stati associati.",
  articles: [],
  media: [],
};

const commissionIiiGuarantorContextResearch: CouncilSessionV0ContextResearch = {
  status: "checked_no_match",
  checkedAt: MID_SEPTEMBER_COMMISSION_RESEARCHED_AT,
  searchNote:
    "Ricerca eseguita con Parallel Search e verifica diretta delle fonti originali per la III Commissione dell'11, 14 e 15 settembre 2026, usando date, orari e il regolamento per l'istituzione del Garante delle persone con disabilità. Non sono emersi articoli, dirette, registrazioni, clip o interviste collegabili con sufficiente precisione alle singole sedute. L'ordine del giorno ufficiale è disponibile e non viene ricostruita un'agenda editoriale.",
  articles: [],
  media: [],
};

const commissionIvMidSeptemberContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "checked_no_match",
    checkedAt: MID_SEPTEMBER_COMMISSION_RESEARCHED_AT,
    searchNote:
      "Ricerca eseguita con Parallel Search e verifica diretta delle fonti originali per la IV Commissione del 14, 15 e 16 settembre 2026, usando date, orari, Trasporto Pubblico Scolastico Locale, Asili Nido Comunali e regolamento Street Art con le audizioni indicate. Non sono emersi articoli, dirette, registrazioni, clip o interviste collegabili con sufficiente precisione alle singole sedute. L'ordine del giorno ufficiale è disponibile e non viene ricostruita un'agenda editoriale.",
    articles: [],
    media: [],
  };

const commissionIvSchoolTransportContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "reviewed_matches",
    checkedAt: SCHOOL_TRANSPORT_CONTEXT_RESEARCHED_AT,
    searchNote:
      "Ricerca eseguita con Parallel Search per discovery e verifica diretta delle fonti originali per la IV Commissione del 14 settembre 2026. L'articolo di City One dell'11 settembre tratta il trasporto scolastico degli alunni con disabilità e la presenza di Lamezia Multiservizi, elementi pertinenti al punto ufficiale, e viene collegato come contesto tematico. La fonte non nomina la Commissione né documenta la seduta o l'audizione dell'ing. Alessandro Vescio. Non sono emerse dirette, registrazioni, clip o interviste collegabili con sufficiente precisione.",
    articles: [
      {
        title:
          "Lamezia, Gianturco: «Assistenza specialistica, si parte con il nuovo anno scolastico. Più ore per gli alunni con disabilità»",
        url: SCHOOL_TRANSPORT_CITY_ONE_URL,
        publisher: "City One",
        publishedAt: "2026-09-11",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo tratta il trasporto scolastico degli alunni con disabilità e indica la presenza di Lamezia Multiservizi in un incontro comunale. Questi elementi sono pertinenti al punto ufficiale del 14 settembre, ma il testo non nomina la Commissione né attesta svolgimento, audizione o risultati della seduta.",
        reviewedAt: SCHOOL_TRANSPORT_CONTEXT_RESEARCHED_AT,
      },
    ],
    media: [],
  };

const commissionIvMunicipalNurseriesContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "reviewed_matches",
    checkedAt: MUNICIPAL_NURSERIES_CONTEXT_RESEARCHED_AT,
    searchNote:
      "Ricerca eseguita con Parallel Search per discovery e verifica diretta delle fonti originali per la IV Commissione del 15 settembre 2026. L'avviso del Comune e l'articolo di LameziaInforma dell'11 settembre riguardano l'avvio, nella stessa data, del servizio presso i tre asili nido comunali e vengono collegati come contesto del punto ufficiale. Nessuna delle due fonti nomina la Commissione o ne prova svolgimento, audizione o esiti. L'avviso comunale del 25 agosto sul precedente rinvio è fuori dalla finestra di sette giorni e non viene aggiunto. Non sono emerse dirette, registrazioni, clip o interviste collegabili con sufficiente precisione.",
    articles: [
      {
        title: "Avvio del servizio di Asilo Nido comunale",
        url: MUNICIPAL_NURSERIES_NOTICE_URL,
        publisher: "Comune di Lamezia Terme",
        publishedAt: "2026-09-11",
        relationship: "agenda_item",
        relevanceNote:
          "L'avviso istituzionale comunica l'avvio del servizio il 15 settembre 2026 nei tre asili nido comunali, data e tema coincidenti con il punto della convocazione. Non menziona la Commissione e non attesta svolgimento, audizione o risultati della seduta.",
        reviewedAt: MUNICIPAL_NURSERIES_CONTEXT_RESEARCHED_AT,
      },
      {
        title: "Asili nido comunali aperti dal 15 settembre",
        url: MUNICIPAL_NURSERIES_LAMEZIAINFORMA_URL,
        publisher: "LameziaInforma",
        publishedAt: "2026-09-11",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo riporta l'avvio del servizio il 15 settembre 2026 nei tre asili nido comunali e l'incontro dell'assessore con i genitori. Data, strutture e tema coincidono con il punto della convocazione, ma il testo non menziona la Commissione e non ne attesta svolgimento, audizione o risultati.",
        reviewedAt: MUNICIPAL_NURSERIES_CONTEXT_RESEARCHED_AT,
      },
    ],
    media: [],
  };

const lateSeptemberCommissionContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "checked_no_match",
    checkedAt: LATE_SEPTEMBER_COMMISSION_RESEARCHED_AT,
    searchNote:
      "Ricerca eseguita con Parallel Search per discovery e verifica diretta di Albo, Comune, ConsigliCloud, City One, LameziaInforma, LameziaTermeNews, il Lametino e risultati indicizzati per le sedute di I, II, III, IV e V Commissione dal 16 al 21 settembre 2026. Non sono emersi articoli, dirette, registrazioni, clip o interviste collegabili con sufficiente precisione alle singole sedute. Gli ordini del giorno ufficiali sono disponibili e non viene ricostruita un'agenda editoriale.",
    articles: [],
    media: [],
  };

const commissionISeptember17ContextResearch: CouncilSessionV0ContextResearch = {
  status: "reviewed_matches",
  checkedAt: COMMISSION_I_MOTION_CONTEXT_RESEARCHED_AT,
  searchNote:
    "Ricerca eseguita con Parallel Search per discovery e verifica diretta dell'articolo originale de il Lametino e del calendario ufficiale Albo 2026/2971. L'articolo del 23 settembre identifica la I Commissione e riferisce fatti al 17 settembre 2026, ma indica la discussione del Regolamento Taxi, che il calendario ufficiale assegna alla seduta del 16 settembre; per questa discrepanza il collegamento resta `possible_same_session`. Le contestazioni riportate non verificano costituzione, svolgimento, validità, votazioni o esiti della seduta e non modificano i campi ufficiali. Non sono emersi contenuti audiovisivi collegabili con sufficiente precisione.",
  articles: [
    {
      title:
        "Lamezia, mozioni di sfiducia contro Cristiano e Villella: tensioni nelle Commissioni consiliari",
      url: COMMISSION_I_MOTION_LAMETINO_URL,
      publisher: "il Lametino",
      publishedAt: "2026-09-23",
      relationship: "possible_same_session",
      relevanceNote:
        "L'articolo nomina la I Commissione e attribuisce al 17 settembre una contestazione sulla regolare costituzione della seduta. Il riferimento al Regolamento Taxi non coincide però con il calendario ufficiale, che associa quel tema al 16 settembre e indica le vertenze per il 17: il collegamento resta possibile e non prova svolgimento, validità o risultati.",
      reviewedAt: COMMISSION_I_MOTION_CONTEXT_RESEARCHED_AT,
    },
  ],
  media: [],
};

const september22To25CommissionContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "checked_no_match",
    checkedAt: SEPTEMBER_22_25_COMMISSION_RESEARCHED_AT,
    searchNote:
      "Ricerca eseguita con Parallel Search per discovery e verifica diretta di Albo, Comune, ConsigliCloud, City One, LameziaInforma, LameziaTermeNews, il Lametino e risultati indicizzati per le sedute della V Commissione del 22, 23 e 24 settembre 2026 e della IV Commissione del 23 settembre 2026. Non sono emersi articoli, dirette, registrazioni, clip o interviste collegabili con sufficiente precisione a queste quattro sedute. Gli ordini del giorno ufficiali sono disponibili e non viene ricostruita un'agenda editoriale.",
    articles: [],
    media: [],
  };

const commissionIvSeptember22StreetArtContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "reviewed_matches",
    checkedAt: COMMISSION_IV_STREET_ART_CONTEXT_RESEARCHED_AT,
    searchNote:
      "Ricerca eseguita con Parallel Search per discovery e verifica diretta dell'articolo originale LameziaInforma e del calendario ufficiale Albo 2026/3012. Organo, data, Regolamento Street Art e audizione di Giacomo Marinaro coincidono senza contraddizioni, quindi il collegamento è `same_session`. La fonte editoriale descrive la riunione ma non certifica costituzione, validità, votazioni o risultati e non modifica i campi ufficiali. Non sono emersi contenuti audiovisivi collegabili con sufficiente precisione.",
    articles: [
      {
        title: "Street art, prosegue il percorso per un regolamento comunale",
        url: COMMISSION_IV_STREET_ART_LAMEZIAINFORMA_URL,
        publisher: "LameziaInforma",
        publishedAt: "2026-09-22",
        relationship: "same_session",
        relevanceNote:
          "L'articolo nomina la Commissione Cultura e, nella data ufficiale del 22 settembre, descrive il Regolamento Street Art e l'audizione di Giacomo Marinaro: organo, data e punti distintivi coincidono con l'Albo 2026/3012. Resta una fonte editoriale e non certifica costituzione, validità, votazioni o risultati.",
        reviewedAt: COMMISSION_IV_STREET_ART_CONTEXT_RESEARCHED_AT,
      },
    ],
    media: [],
  };

const commissionVSeptember25RoadWorksContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "reviewed_matches",
    checkedAt: VIA_TRENTO_ROADWORKS_CONTEXT_RESEARCHED_AT,
    searchNote:
      "Ricerca eseguita con Parallel Search per discovery e verifica diretta dell'articolo originale de il Lametino e del calendario ufficiale Albo 2026/3011. L'articolo del 23 settembre descrive un intervento di bitumazione in via Trento programmato per il 25 settembre e viene collegato come `agenda_item` al punto ufficiale «Disciplinare per interventi sulla rete stradale». La fonte non nomina la Commissione e non attesta programmazione, costituzione, svolgimento, trattazione, approvazione, votazioni o risultati della seduta. Campi e ordine del giorno ufficiali restano invariati. Non sono emersi contenuti audiovisivi collegabili con sufficiente precisione.",
    articles: [
      {
        title:
          "Lamezia, lavori di bitumazione in via Trento: limitazione della circolazione stradale il 25 settembre",
        url: VIA_TRENTO_ROADWORKS_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-09-23",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo descrive lavori di bitumazione in via Trento previsti per il 25 settembre, tema e data pertinenti al punto ufficiale sul disciplinare per gli interventi sulla rete stradale. Non nomina la Commissione e non prova svolgimento, trattazione, approvazione o risultati della seduta.",
        reviewedAt: VIA_TRENTO_ROADWORKS_CONTEXT_RESEARCHED_AT,
      },
    ],
    media: [],
  };

const september24CommissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "checked_no_match",
  checkedAt: SEPTEMBER_24_COMMISSION_RESEARCHED_AT,
  searchNote:
    "Ricerca eseguita con Parallel Search per discovery e verifica diretta di Albo, Comune, City One, LameziaInforma, LameziaTermeNews, il Lametino e risultati indicizzati, inclusi canali social e video, per la seduta della III Commissione del 24 settembre 2026 alle 11:00. Le query hanno combinato organo, data, orario, raccolta dei rifiuti nelle zone collinari e montane e i nomi degli auditi Alessandro Vescio e Francesco Esposito. Non sono emersi articoli, dirette, registrazioni, clip o interviste collegabili con sufficiente precisione alla seduta. L'ordine del giorno ufficiale è disponibile e non viene ricostruita un'agenda editoriale.",
  articles: [],
  media: [],
};

const september24To30CommissionContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "checked_no_match",
    checkedAt: SEPTEMBER_24_30_COMMISSION_RESEARCHED_AT,
    searchNote:
      "Ricerca eseguita con Parallel Search per discovery e verifica diretta di Albo, Comune, ConsigliCloud, City One, LameziaInforma, LameziaTermeNews, il Lametino e risultati indicizzati, inclusi canali YouTube e Facebook, per le sedute di III, IV e V Commissione dal 24 al 30 settembre 2026. Le query hanno combinato organo, date, orari e temi distintivi: Garante delle persone con disabilità, tutela della salute e del benessere della comunità scolastica, adeguamento climatico degli edifici scolastici, Street Art, beni comunali e interventi sulla rete stradale. Non sono emersi articoli, dirette, registrazioni, clip o interviste collegabili con sufficiente precisione alle singole sedute. Gli ordini del giorno ufficiali sono disponibili e non viene ricostruita un'agenda editoriale.",
    articles: [],
    media: [],
  };

const commissionVSeptember28ReuContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "reviewed_matches",
    checkedAt: COMMISSION_V_REU_CONTEXT_RESEARCHED_AT,
    searchNote:
      "Ricerca eseguita con Parallel Search per discovery e verifica diretta degli articoli originali de il Lametino e LameziaInforma, della convocazione Albo 2026/3090 e della deliberazione di Giunta 2026/3123 richiamata dalla copertura sull'immobile comunale. I due articoli sul Regolamento edilizio e urbanistico nominano la V Commissione ma non datano una seduta e trattano un tema diverso dall'ordine del giorno ufficiale del 28 settembre: restano `possible_same_session`. L'articolo sul rinnovo della concessione di un immobile comunale è collegato come `agenda_item` perché pertinente alla gestione dei beni comunali, ma non nomina la Commissione. Nessuna fonte editoriale modifica i campi ufficiali o prova costituzione, svolgimento, trattazione, approvazione, votazioni o risultati. Non sono emersi contenuti audiovisivi collegabili con sufficiente precisione.",
    articles: [
      {
        title:
          "Lamezia, verifica sul Regolamento edilizio e urbanistico: la V Commissione chiede adeguamento alle norme vigenti",
        url: COMMISSION_V_REU_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-09-28",
        relationship: "possible_same_session",
        relevanceNote:
          "L'articolo nomina la V Commissione ed è pubblicato nella data della seduta, ma non data una riunione e tratta il Regolamento edilizio e urbanistico, tema diverso dall'ordine del giorno ufficiale sui beni comunali. Non prova svolgimento, trattazione, votazioni o risultati della seduta del 28 settembre.",
        reviewedAt: COMMISSION_V_REU_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "Il Comune chiede a sè stesso di aggiornare il Regolamento Edilizio ed Urbanistico",
        url: COMMISSION_V_REU_LAMEZIAINFORMA_URL,
        publisher: "LameziaInforma",
        publishedAt: "2026-09-28",
        relationship: "possible_same_session",
        relevanceNote:
          "L'articolo attribuisce ai componenti della V Commissione un ordine del giorno sul Regolamento edilizio e urbanistico, ma non data una riunione e il tema è diverso dall'ordine del giorno ufficiale del 28 settembre sui beni comunali. Non prova svolgimento, trattazione, votazioni o risultati della seduta.",
        reviewedAt: COMMISSION_V_REU_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "Nuovo rinnovo fino a fine 2028 per l’assegnazione alla Progetto Sud dell’immobile di via dei Bizantini",
        url: COMMISSION_V_MUNICIPAL_ASSET_LAMEZIAINFORMA_URL,
        publisher: "LameziaInforma",
        publishedAt: "2026-09-28",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo riguarda la concessione di un immobile comunale ed è quindi pertinente al punto ufficiale sulla gestione e valorizzazione dei beni comunali. Non nomina la Commissione e non prova svolgimento, trattazione, votazioni o risultati della seduta.",
        reviewedAt: COMMISSION_V_REU_CONTEXT_RESEARCHED_AT,
      },
    ],
    media: [],
  };

const september29ToOctober1CommissionContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "checked_no_match",
    checkedAt: SEPTEMBER_29_OCTOBER_1_COMMISSION_RESEARCHED_AT,
    searchNote:
      "Ricerca eseguita con Parallel Search per discovery e verifica diretta di Albo, Comune, ConsigliCloud, City One, LameziaInforma, LameziaTermeNews, il Lametino e risultati indicizzati, inclusi canali YouTube e Facebook, per le sedute della III Commissione del 29 settembre e 1° ottobre 2026 e della IV Commissione del 29 e 30 settembre 2026. Le query hanno combinato organo, date, orari e temi distintivi: contrasto all'abbandono dei rifiuti e audizione del Vicecomandante Ten. Col. Aldo Rubino, Garante delle persone con disabilità e regolamento Street Art. Non sono emersi articoli, dirette, registrazioni, clip o interviste collegabili con sufficiente precisione alle singole sedute. Gli ordini del giorno ufficiali sono disponibili e non viene ricostruita un'agenda editoriale.",
    articles: [],
    media: [],
  };

const october1To6CommissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "checked_no_match",
  checkedAt: OCTOBER_1_6_COMMISSION_RESEARCHED_AT,
  searchNote:
    "Ricerca eseguita con Parallel Search per discovery e verifica diretta di Albo, Comune, City One, LameziaInforma, LameziaTermeNews, il Lametino e risultati indicizzati, inclusi canali YouTube e Facebook, per le sedute di II, III, IV, V e VI Commissione dal 1° al 6 ottobre 2026. Le query hanno combinato organo, date, orari e temi distintivi: beni comunali, rete stradale, tariffe di asili nido e refezione scolastica, Street Art, mercato di prossimità a Sant'Eufemia Vetere, Garante delle persone con disabilità, debiti fuori bilancio e piano di riequilibrio. Non sono emersi articoli, dirette, registrazioni, clip o interviste collegabili con sufficiente precisione alle singole sedute. Gli ordini del giorno ufficiali sono disponibili e non viene ricostruita un'agenda editoriale.",
  articles: [],
  media: [],
};

const october12CommissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "reviewed_matches",
  checkedAt: OCTOBER_12_13_COMMISSION_CONTEXT_RESEARCHED_AT,
  searchNote:
    "Ricerca ripetuta con Parallel Search per discovery e verifica diretta di Albo, Comune, ConsigliCloud, City One, La Novità Online, LameziaInforma, LameziaTermeNews, il Lametino e risultati indicizzati, inclusi canali YouTube e Facebook, per la V Commissione del 12 ottobre 2026. Sono emersi tre articoli pubblicati il 23 ottobre, oltre la finestra ordinaria di sette giorni, che nominano la V Commissione e trattano precisamente il regolamento sull'acquisizione, gestione e valorizzazione dei beni immobili comunali. City One e La Novità Online riprendono contenuti sostanzialmente coincidenti con il Lametino e riconducibili alla stessa comunicazione: i tre collegamenti non sono conferme indipendenti. Nessuna pagina indica la data della riunione; tutti e tre restano quindi `agenda_item`, non `same_session`, e non provano svolgimento, trattazione, voto, approvazione o risultato istituzionale della seduta. Il nuovo Albo dinamico ha restituito un blocco applicativo durante il controllo diretto e non è emersa una nuova fonte istituzionale; data, ora, ordine del giorno e altri campi ufficiali restano invariati.",
  articles: [
    {
      title:
        "Lamezia, nuove regole per il patrimonio immobiliare comunale: approvato regolamento acquisizione, gestione e valorizzazione dei beni",
      url: COMMISSION_V_OCTOBER_23_ASSETS_LAMETINO_URL,
      publisher: "il Lametino",
      publishedAt: "2026-10-23",
      relationship: "agenda_item",
      relevanceNote:
        "L'articolo nomina la V Commissione e riguarda precisamente il regolamento sull'acquisizione, gestione e valorizzazione dei beni immobili comunali, coincidente con il punto ufficiale del 12 ottobre. È stato pubblicato undici giorni dopo e non indica la data della riunione: non prova che si riferisca alla stessa seduta né certifica svolgimento, trattazione, voto, approvazione o risultato istituzionale.",
      reviewedAt: OCTOBER_12_13_COMMISSION_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Patrimonio immobiliare comunale, a Lamezia la quinta Commissione approva il nuovo regolamento",
      url: COMMISSION_V_OCTOBER_23_ASSETS_CITY_ONE_URL,
      publisher: "City One",
      publishedAt: "2026-10-23",
      relationship: "agenda_item",
      relevanceNote:
        "L'articolo nomina la V Commissione e riguarda precisamente il regolamento sull'acquisizione, gestione e valorizzazione dei beni immobili comunali, coincidente con il punto ufficiale del 12 ottobre. È pubblicato undici giorni dopo, non indica la data della riunione e attribuisce la fonte a Mimmo Gianturco; riprende contenuti sostanzialmente coincidenti con il Lametino e non costituisce una conferma indipendente né certifica svolgimento, trattazione, voto, approvazione o risultato istituzionale.",
      reviewedAt: OCTOBER_12_13_COMMISSION_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Lamezia Terme | Nuove regole per gli immobili comunali, più trasparenza e valorizzazione del patrimonio",
      url: COMMISSION_V_OCTOBER_23_ASSETS_LA_NOVITA_URL,
      publisher: "La Novità Online",
      publishedAt: "2026-10-23",
      relationship: "agenda_item",
      relevanceNote:
        "L'articolo nomina la V Commissione e tratta precisamente il regolamento sull'acquisizione, gestione e valorizzazione dei beni immobili comunali, coincidente con il punto ufficiale del 12 ottobre. Non indica la data della riunione e riprende contenuti sostanzialmente coincidenti con il Lametino e City One: non costituisce una conferma indipendente né certifica svolgimento, trattazione, voto, approvazione o risultato istituzionale.",
      reviewedAt: OCTOBER_12_13_COMMISSION_CONTEXT_RESEARCHED_AT,
    },
  ],
  media: [],
};

const october13CommissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "checked_no_match",
  checkedAt: OCTOBER_12_13_COMMISSION_CONTEXT_RESEARCHED_AT,
  searchNote:
    "Ricerca ripetuta con Parallel Search per discovery e verifica diretta di Albo, Comune, ConsigliCloud, City One, LameziaInforma, LameziaTermeNews, il Lametino e risultati indicizzati, inclusi canali YouTube e Facebook, per la V Commissione del 13 ottobre 2026 e il disciplinare per interventi sulla rete stradale. Non sono emersi articoli, dirette, registrazioni, clip o interviste collegabili con sufficiente precisione. I tre articoli del 23 ottobre riguardano invece il distinto regolamento sui beni comunali in agenda il 12 ottobre e non vengono trasferiti a questa scheda. Il nuovo Albo dinamico ha restituito un blocco applicativo durante il controllo diretto; i campi ufficiali restano invariati.",
  articles: [],
  media: [],
};

const councilOctober9ContextResearch: CouncilSessionV0ContextResearch = {
  status: "reviewed_matches",
  checkedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
  searchNote:
    "Ricerca eseguita con Parallel Search per discovery e verifica diretta di Albo, Comune, ConsigliCloud, City One, LameziaInforma, LameziaTermeNews, LameziaTerme.it, Lamezia Oggi, La Novità Online, il Lametino, Corriere della Calabria, Gazzetta del Sud, Calabria Diretta News, NtaCalabria e risultati indicizzati, inclusi canali YouTube e Facebook, per il Consiglio comunale convocato il 9 ottobre 2026 alle 09:30 e proseguito in seconda convocazione il 12 ottobre alle 10:30. Ventiquattro articoli originali sono collegati: ventidue come `same_session` — quattro annunci del 6 ottobre, quattro resoconti del 9 ottobre, due resoconti del 10 ottobre, sei articoli del 10 ottobre sulla nota USB Taxi che annuncia la presenza al Consiglio del 12 ottobre, tre approfondimenti dell'11 ottobre che collegano espressamente la prima convocazione alla prosecuzione del 12 ottobre, due resoconti del 12 ottobre e il resoconto NtaCalabria del 13 ottobre riferiti alla seconda convocazione — e due articoli del 13 ottobre come `agenda_item`, perché riguardano precisamente la mozione sul rione Timpone presente nell'ordine del giorno e discussa nella seconda convocazione. Gli articoli di City One e de il Lametino sul rione Timpone riprendono la stessa nota dei proponenti e non sono conferme indipendenti, come non lo sono i sei articoli USB che riprendono la medesima iniziativa. Tutti restano fonti editoriali e non valorizzano campi ufficiali, presenze, votazioni o risultati. La pubblicazione istituzionale 2026/3263 attesta invece la mancanza del numero legale e il rinvio dei 18 punti non discussi e votati alla seconda convocazione del 12 ottobre alle 10:30. Otto collegamenti audiovisivi editoriali sono stati verificati. Per il 9 ottobre, le dirette YouTube e Facebook di City One, rispettivamente di 4:17:09 e 4:13:05, e la diretta Facebook di LameziaTerme.it di 3:52:52 restano `possible_same_session` e `live_stream`; l'estratto Facebook di LameziaTerme.it di 1:00 resta `possible_same_session` e `excerpt`; la conferenza stampa del centrosinistra di 12:27 è `same_session` e `interview`. Per il 12 ottobre, City One ha pubblicato due URL YouTube con lo stesso titolo esplicito: il primo tentativo di 48 secondi risulta rimosso dall'autore ed è `unavailable`; la diretta principale, iniziata alle 11:10 locali, è terminata ed è disponibile come replay di 5:24:50. La pagina Facebook originale dello stesso editore conserva inoltre un replay distinto con titolo che identifica organo e data. I tre URL del 12 ottobre restano `possible_same_session` e `live_stream` perché non espongono un punto distintivo o il numero Albo. Nessun contenuto editoriale prova completezza, presenze, votazioni o risultati. Il portale istituzionale ConsigliCloud mostrava «No meetings found», quindi non è stato valorizzato alcuno streaming o registrazione istituzionale. L'ordine del giorno ufficiale resta quello dell'allegato istituzionale e non viene ricostruita un'agenda editoriale; la ricerca resta aperta fino al termine della finestra prevista.",
  articles: [
    {
      title: "Convocato il Consiglio Comunale per venerdì 9 ottobre 2026",
      url: COUNCIL_OCTOBER_9_CITY_ONE_URL,
      publisher: "City One",
      publishedAt: "2026-10-06",
      relationship: "same_session",
      relevanceNote:
        "L'articolo identifica il Consiglio del 9 ottobre alle 09:30, la seconda convocazione del 12 ottobre alle 10:30, la sede e i punti ufficiali. È un annuncio precedente alla seduta e non prova costituzione, svolgimento, presenze, trattazione, votazioni o risultati.",
      reviewedAt: OCTOBER_7_RESEARCHED_AT,
    },
    {
      title:
        "Lamezia, il 9 ottobre seduta del Consiglio comunale: fra i punti la nomina del Collegio dei revisori",
      url: COUNCIL_OCTOBER_9_LAMETINO_URL,
      publisher: "il Lametino",
      publishedAt: "2026-10-06",
      relationship: "same_session",
      relevanceNote:
        "L'articolo identifica il Consiglio del 9 ottobre alle 09:30, la seconda convocazione del 12 ottobre alle 10:30 e temi distintivi dei 21 punti ufficiali. È un annuncio precedente alla seduta e non prova costituzione, svolgimento, presenze, trattazione, votazioni o risultati.",
      reviewedAt: OCTOBER_7_RESEARCHED_AT,
    },
    {
      title:
        "Venerdì consiglio comunale interlocutorio, su 21 punti nomina dei revisori dei conti unico pragmatico",
      url: COUNCIL_OCTOBER_9_LAMEZIAINFORMA_URL,
      publisher: "LameziaInforma",
      publishedAt: "2026-10-06",
      relationship: "same_session",
      relevanceNote:
        "L'articolo identifica il Consiglio di venerdì 9 ottobre e richiama la nomina del Collegio dei revisori e altri punti distintivi dei 21 punti ufficiali. È un annuncio precedente alla seduta e non prova costituzione, svolgimento, presenze, trattazione, votazioni o risultati.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Lamezia, Consiglio comunale: 21 punti tra conti, sanità e le emergenze della città",
      url: COUNCIL_OCTOBER_9_LAMEZIATERME_URL,
      publisher: "LameziaTerme.it",
      publishedAt: "2026-10-06",
      relationship: "same_session",
      relevanceNote:
        "L'articolo identifica il Consiglio del 9 ottobre alle 09:30, la sede e numerosi punti distintivi dei 21 punti ufficiali, inclusi revisori, controlli interni, debiti fuori bilancio, mozioni e interrogazioni. È un annuncio precedente alla seduta e non prova costituzione, svolgimento, presenze, trattazione, votazioni o risultati.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Lamezia, nominato il Collegio dei revisori dei conti: rieletto Daffinà alla presidenza",
      url: COUNCIL_OCTOBER_9_REVISORS_LAMETINO_URL,
      publisher: "il Lametino",
      publishedAt: "2026-10-09",
      relationship: "same_session",
      relevanceNote:
        "Il resoconto identifica il Consiglio del 9 ottobre e il punto distintivo sulla nomina del Collegio dei revisori. Resta una fonte editoriale: non completa i campi ufficiali e non certifica presenze, votazioni o risultati.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Lamezia, seduta Consiglio sospesa per mancanza numero legale: niente voto su debiti fuori bilancio, si torna in aula il 12 ottobre",
      url: COUNCIL_OCTOBER_9_SUSPENDED_LAMETINO_URL,
      publisher: "il Lametino",
      publishedAt: "2026-10-09",
      relationship: "same_session",
      relevanceNote:
        "Il resoconto identifica organo, data, mancanza del numero legale e seconda convocazione. È conservato come contesto editoriale; lo stato ufficiale è valorizzato soltanto dalla successiva pubblicazione Albo 2026/3263.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title: "Consiglio comunale, Scordovillo e revisori al centro dei lavori",
      url: COUNCIL_OCTOBER_9_REPORT_LAMEZIATERME_URL,
      publisher: "LameziaTerme.it",
      publishedAt: "2026-10-09",
      relationship: "same_session",
      relevanceNote:
        "Il resoconto identifica la seduta, lo smantellamento del campo di Scordovillo, la nomina del Collegio dei revisori, l'aggiornamento del regolamento sui controlli interni, la perdita del numero legale e la ripresa del 12 ottobre. Resta una fonte editoriale: non completa i campi ufficiali e non certifica presenze, votazioni o risultati.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Confermato Daffinà come presidente del collegio dei revisori dei conti, consiglio comunale senza altri esiti",
      url: COUNCIL_OCTOBER_9_REPORT_LAMEZIAINFORMA_URL,
      publisher: "LameziaInforma",
      publishedAt: "2026-10-09",
      relationship: "same_session",
      relevanceNote:
        "Il resoconto identifica il Consiglio del 9 ottobre e temi distintivi quali Scordovillo, nomina dei revisori e regolamento sui controlli interni. Resta una fonte editoriale: non completa i campi ufficiali e non certifica presenze, votazioni o risultati.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Lamezia, scontro tra Murone e Futuro Nazionale. Poi la maggioranza sparisce dall'Aula",
      url: COUNCIL_OCTOBER_9_REPORT_CORRIERE_CALABRIA_URL,
      publisher: "Corriere della Calabria",
      publishedAt: "2026-10-10",
      relationship: "same_session",
      relevanceNote:
        "Il resoconto identifica la seduta del 9 ottobre, la perdita del numero legale sui debiti fuori bilancio e la seconda convocazione del 12 ottobre. È contesto editoriale e non certifica presenze, votazioni, deliberazioni o risultati ufficiali.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Comune di Lamezia, Collegio dei revisori dei conti. Daffinà confermato presidente",
      url: COUNCIL_OCTOBER_9_REPORT_GAZZETTA_URL,
      publisher: "Gazzetta del Sud",
      publishedAt: "2026-10-10",
      relationship: "same_session",
      relevanceNote:
        "Il resoconto identifica il Consiglio del 9 ottobre, la nomina del Collegio dei revisori, Scordovillo e la sospensione per mancanza del numero legale. Resta una fonte editoriale e non completa campi, presenze, votazioni o risultati ufficiali.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Lamezia, USB Taxi proclama stato di agitazione: lunedì in Consiglio comunale per chiedere nuovo regolamento",
      url: COUNCIL_OCTOBER_12_USB_LAMETINO_URL,
      publisher: "il Lametino",
      publishedAt: "2026-10-10",
      relationship: "same_session",
      relevanceNote:
        "L'articolo collega espressamente il rinvio del Consiglio del 9 ottobre alla seconda convocazione del 12 ottobre e riporta la presenza annunciata della delegazione USB Taxi. Non prova che il regolamento taxi sia trattato, né svolgimento, presenze, votazioni o risultati della seduta.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Lamezia Terme, stallo sul nuovo regolamento: la USB Taxi dichiara lo stato di agitazione",
      url: COUNCIL_OCTOBER_12_USB_CALABRIA_DIRETTA_URL,
      publisher: "Calabria Diretta News",
      publishedAt: "2026-10-10",
      relationship: "same_session",
      relevanceNote:
        "L'articolo riprende la stessa nota USB Taxi e identifica la seduta del 12 ottobre; non costituisce una conferma indipendente. Non prova che il regolamento taxi sia trattato, né svolgimento, presenze, votazioni o risultati della seduta.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Taxi a Lamezia, USB proclama lo stato di agitazione dopo i rinvii",
      url: COUNCIL_OCTOBER_12_USB_LAMEZIATERME_URL,
      publisher: "LameziaTerme.it",
      publishedAt: "2026-10-10",
      relationship: "same_session",
      relevanceNote:
        "L'articolo riprende la stessa nota USB Taxi già pubblicata da il Lametino e Calabria Diretta News e identifica espressamente il Consiglio del 12 ottobre; non costituisce una conferma indipendente. Non prova che il regolamento taxi sia trattato, né svolgimento, presenze, votazioni o risultati della seduta.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },

    {
      title:
        "L’Usb Taxi lamenta la non approvazione degli aggiornamenti del regolamento richiesti",
      url: COUNCIL_OCTOBER_12_USB_LAMEZIAINFORMA_URL,
      publisher: "LameziaInforma",
      publishedAt: "2026-10-10",
      relationship: "same_session",
      relevanceNote:
        "L'articolo identifica espressamente il Consiglio del 12 ottobre e precisa editorialmente che il tema Taxi non è previsto nell'ordine del giorno. Riprende la stessa iniziativa USB già pubblicata da altre testate e non è una conferma indipendente; non modifica l'agenda ufficiale e non prova svolgimento, presenze, votazioni o risultati.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "USB Taxi proclama stato di agitazione: lunedì in Consiglio comunale a Lamezia per chiedere nuovo regolamento",
      url: COUNCIL_OCTOBER_12_USB_LAMEZIA_OGGI_URL,
      publisher: "Lamezia Oggi",
      publishedAt: "2026-10-10",
      relationship: "same_session",
      relevanceNote:
        "L'articolo riprende la stessa iniziativa USB Taxi e identifica espressamente il Consiglio del 12 ottobre; non costituisce una conferma indipendente. Non prova che il regolamento Taxi sia iscritto o trattato, né svolgimento, presenze, votazioni o risultati della seduta.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Lamezia Terme | Taxi, nuovo regolamento fermo: USB proclama lo stato di agitazione",
      url: COUNCIL_OCTOBER_12_USB_LA_NOVITA_URL,
      publisher: "La Novità Online",
      publishedAt: "2026-10-10",
      relationship: "same_session",
      relevanceNote:
        "L'articolo riprende la stessa iniziativa USB Taxi e identifica espressamente il Consiglio del 12 ottobre; non costituisce una conferma indipendente. Non prova che il regolamento Taxi sia iscritto o trattato, né svolgimento, presenze, votazioni o risultati della seduta.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "La conta nei banchi in consiglio comunale per non pensare alle scadenze in arrivo contabili istituzionali",
      url: COUNCIL_OCTOBER_11_COUNT_LAMEZIAINFORMA_URL,
      publisher: "LameziaInforma",
      publishedAt: "2026-10-11",
      relationship: "same_session",
      relevanceNote:
        "L'analisi identifica il Consiglio del 9 ottobre, la mancanza del numero legale e la prosecuzione in seconda convocazione il 12 ottobre. Resta una fonte editoriale e non certifica presenze, votazioni, deliberazioni, risultati o completezza della seduta.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        'Lamezia, sindaco Murone: "Nessuna crisi, sul Piano di riequilibrio presto conferenza per fare chiarezza"',
      url: COUNCIL_OCTOBER_11_MURONE_LAMETINO_URL,
      publisher: "il Lametino",
      publishedAt: "2026-10-11",
      relationship: "same_session",
      relevanceNote:
        "L'intervista colloca espressamente le dichiarazioni alla vigilia della seduta del 12 ottobre e collega la mancanza del numero legale del 9 ottobre all'aggiornamento a lunedì. È contesto editoriale e non certifica presenze, votazioni, deliberazioni, risultati o completezza.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Lamezia, l'affondo del centrosinistra: «Maggioranza senza numeri»",
      url: COUNCIL_OCTOBER_11_GAZZETTA_CONTEXT_URL,
      publisher: "Gazzetta del Sud",
      publishedAt: "2026-10-11",
      relationship: "same_session",
      relevanceNote:
        "L'articolo identifica la seduta del 9 ottobre sospesa per mancanza del numero legale e la seconda convocazione del 12 ottobre per mozioni e interrogazioni. Resta una fonte editoriale e non certifica presenze, votazioni, deliberazioni, risultati o completezza.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Lamezia, dal Consiglio comunale via libera a quattro debiti di bilancio",
      url: COUNCIL_OCTOBER_12_REPORT_LAMETINO_URL,
      publisher: "il Lametino",
      publishedAt: "2026-10-12",
      relationship: "same_session",
      relevanceNote:
        "Il resoconto identifica la seconda convocazione del Consiglio del 12 ottobre e richiama punti distintivi dell'ordine del giorno ufficiale, inclusi debiti fuori bilancio, mozioni e interrogazioni. Resta una fonte editoriale: non valorizza i campi ufficiali e non certifica presenze, votazioni, deliberazioni, risultati o completezza della seduta.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Question time con ore di epifanie politiche amministrative e poca concretezza",
      url: COUNCIL_OCTOBER_12_REPORT_LAMEZIAINFORMA_URL,
      publisher: "LameziaInforma",
      publishedAt: "2026-10-12",
      relationship: "same_session",
      relevanceNote:
        "Il resoconto identifica la seconda convocazione del Consiglio del 12 ottobre e ne percorre i punti: debiti fuori bilancio, tre mozioni e interrogazioni. Resta una fonte editoriale: non valorizza i campi ufficiali e non certifica presenze, votazioni, deliberazioni, risultati o completezza della seduta.",
      reviewedAt: "2026-12-30",
    },
    {
      title: "Consiglio comunale a Lamezia, bocciate mozioni minoranza",
      url: COUNCIL_OCTOBER_13_NTACALABRIA_REPORT_URL,
      publisher: "NtaCalabria",
      publishedAt: "2026-10-13",
      relationship: "same_session",
      relevanceNote:
        "Il resoconto identifica la ripresa dei lavori interrotti nella prima convocazione e richiama punti distintivi della seconda convocazione del 12 ottobre: quattro debiti fuori bilancio, tre mozioni e undici interrogazioni. Resta una fonte editoriale: non valorizza i campi ufficiali e non certifica presenze, votazioni, deliberazioni, risultati o completezza della seduta.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        'Lamezia, Cristiano e Villella dopo il no alla mozione su Timpone: "Andremo avanti per i cittadini"',
      url: COUNCIL_OCTOBER_13_TIMPONE_LAMETINO_URL,
      publisher: "il Lametino",
      publishedAt: "2026-10-13",
      relationship: "agenda_item",
      relevanceNote:
        "L'articolo pubblica una nota dei proponenti sulla mozione relativa al rione Timpone e richiama espressamente il confronto avvenuto in Consiglio, collegandosi con precisione a un punto dell'ordine del giorno ufficiale della seconda convocazione. È contesto editoriale post-seduta: non valorizza campi ufficiali e non certifica presenze, votazioni, deliberazioni, risultati o completezza della seduta.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Rione Timpone: il nostro impegno continua, nonostante il voto contrario alla mozione",
      url: COUNCIL_OCTOBER_13_TIMPONE_CITY_ONE_URL,
      publisher: "City One",
      publishedAt: "2026-10-13",
      relationship: "agenda_item",
      relevanceNote:
        "L'articolo pubblica la stessa nota dei proponenti già ripresa da il Lametino sulla mozione relativa al rione Timpone e richiama espressamente il confronto avvenuto in Consiglio. È un collegamento editoriale distinto, non una conferma indipendente, e non valorizza campi ufficiali né certifica presenze, votazioni, deliberazioni, risultati o completezza della seduta.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
  ],
  media: [
    {
      title: "Diretta consiglio comunale del 9 ottobre 2026",
      url: COUNCIL_OCTOBER_9_CITY_ONE_LIVE_URL,
      publisher: "City One",
      publishedAt: "2026-10-09",
      relationship: "possible_same_session",
      mediaType: "live_stream",
      availability: "replay_available",
      relevanceNote:
        "Titolo, organo e data rendono plausibile il collegamento alla seduta del 9 ottobre 2026, ma il video non espone un punto distintivo dell'ordine del giorno o il numero della pubblicazione ufficiale; la pagina originale del canale City One rende ora disponibile il replay di 4:17:09. È copertura editoriale esterna e non certifica programmazione istituzionale, completezza, presenze, votazioni o risultati.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title: "Consiglio comunale del 9 ottobre 2026",
      url: COUNCIL_OCTOBER_9_CITY_ONE_FACEBOOK_LIVE_URL,
      publisher: "City One",
      publishedAt: "2026-10-09",
      relationship: "possible_same_session",
      mediaType: "live_stream",
      availability: "replay_available",
      relevanceNote:
        "La pagina Facebook originale identifica nel titolo il Consiglio comunale e la data del 9 ottobre 2026 e rende disponibile il replay di 4:13:05. È un collegamento distinto dalla diretta YouTube dello stesso editore, ma non espone un punto distintivo dell'ordine del giorno o il numero della pubblicazione ufficiale; resta copertura editoriale esterna e non certifica programmazione istituzionale, completezza, presenze, votazioni o risultati.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title: "Consiglio Comunale 9 ottobre 2026",
      url: COUNCIL_OCTOBER_9_LAMEZIATERME_EXCERPT_URL,
      publisher: "LameziaTerme.it",
      publishedAt: "2026-10-09",
      relationship: "possible_same_session",
      mediaType: "excerpt",
      availability: "replay_available",
      relevanceNote:
        "La pagina Facebook originale identifica nel titolo il Consiglio comunale e la data del 9 ottobre 2026 e rende disponibile un estratto di 1:00. Il titolo non espone un punto distintivo dell'ordine del giorno o il numero della pubblicazione ufficiale; resta copertura editoriale esterna e non certifica programmazione istituzionale, completezza, presenze, votazioni o risultati.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title: "Consiglio Comunale 9 ottobre 2026",
      url: COUNCIL_OCTOBER_9_LAMEZIATERME_LIVE_URL,
      publisher: "LameziaTerme.it",
      publishedAt: "2026-10-09",
      relationship: "possible_same_session",
      mediaType: "live_stream",
      availability: "replay_available",
      relevanceNote:
        "La pagina Facebook originale identifica nel titolo il Consiglio comunale e la data del 9 ottobre 2026 e rende disponibile il replay di 3:52:52. Non espone un punto distintivo dell'ordine del giorno o il numero della pubblicazione ufficiale; resta copertura editoriale esterna e non certifica programmazione istituzionale, completezza, presenze, votazioni o risultati.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "Conferenza stampa del centrosinistra post consiglio comunale del 9 ottobre 2026",
      url: COUNCIL_OCTOBER_9_LAMEZIATERME_PRESS_CONFERENCE_URL,
      publisher: "LameziaTerme.it",
      publishedAt: "2026-10-09",
      relationship: "same_session",
      mediaType: "interview",
      availability: "replay_available",
      relevanceNote:
        "Il titolo identifica espressamente una conferenza stampa del centrosinistra successiva al Consiglio comunale del 9 ottobre 2026; la pagina Facebook originale rende disponibile il replay di 12:27. È una reazione politica editoriale, non una registrazione della seduta, e non certifica presenze, votazioni, deliberazioni o risultati ufficiali.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title: "Diretta consiglio comunale del 12 Ottobre 2026",
      url: COUNCIL_OCTOBER_12_CITY_ONE_SHORT_LIVE_URL,
      publisher: "City One",
      publishedAt: "2026-10-12",
      relationship: "possible_same_session",
      mediaType: "live_stream",
      availability: "unavailable",
      relevanceNote:
        "La pagina YouTube originale identificava nel titolo il Consiglio comunale e la data del 12 ottobre 2026. Il primo tentativo di diretta era terminato dopo 48 secondi e al controllo successivo risulta rimosso dall'autore; non esponeva un punto distintivo dell'ordine del giorno o il numero della pubblicazione ufficiale. È copertura editoriale esterna e non certifica programmazione istituzionale, completezza, presenze, votazioni o risultati.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title: "Diretta consiglio comunale del 12 Ottobre 2026",
      url: COUNCIL_OCTOBER_12_CITY_ONE_LIVE_URL,
      publisher: "City One",
      publishedAt: "2026-10-12",
      relationship: "possible_same_session",
      mediaType: "live_stream",
      availability: "replay_available",
      relevanceNote:
        "La pagina YouTube originale identifica nel titolo il Consiglio comunale e la data del 12 ottobre 2026; la diretta, iniziata alle 11:10 locali, è terminata ed è disponibile come replay di 5:24:50. Il titolo non espone un punto distintivo dell'ordine del giorno o il numero della pubblicazione ufficiale. È copertura editoriale esterna e non certifica programmazione istituzionale, completezza, presenze, votazioni o risultati.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
    {
      title: "Consiglio comunale del 12 ottobre 2026",
      url: COUNCIL_OCTOBER_12_CITY_ONE_FACEBOOK_LIVE_URL,
      publisher: "City One",
      publishedAt: "2026-10-12",
      relationship: "possible_same_session",
      mediaType: "live_stream",
      availability: "replay_available",
      relevanceNote:
        "La pagina Facebook originale di City One identifica nel titolo il Consiglio comunale e la data del 12 ottobre 2026 e pubblica un video disponibile come replay. È un collegamento distinto dalle due dirette YouTube dello stesso editore, ma non espone un punto distintivo dell'ordine del giorno o il numero della pubblicazione ufficiale. Resta copertura editoriale esterna e non certifica programmazione istituzionale, completezza, presenze, votazioni o risultati.",
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    },
  ],
};

const commissionIiOctober6RebalancingContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "reviewed_matches",
    checkedAt: MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT,
    searchNote:
      "Ricerca eseguita con Parallel Search per discovery e verifica diretta dei quattordici articoli originali de il Lametino, LameziaTerme.it, Gazzetta del Sud, La Novità Online, Corriere di Lamezia, Notizie.it Catanzaro e Il Quotidiano del Sud e del calendario ufficiale Albo 2026/3197. Gli articoli dal 30 settembre al 6 ottobre trattano il Piano di Riequilibrio Finanziario Pluriennale, il quadro di crisi finanziaria, gli effetti finanziari attribuiti o il relativo supporto giuridico-contabile e vengono collegati come `agenda_item` al punto ufficiale della II Commissione del 6 ottobre. Tre pagine del 6 ottobre riprendono la stessa nota di Raso e Branca e sono conservate come distinti collegamenti editoriali, non come conferme indipendenti. Le fonti non identificano la seduta del 6 ottobre: un articolo LameziaTerme.it richiama precedenti lavori della I Commissione, mentre la nota di Raso e Branca menziona genericamente un mancato passaggio nella Commissione Bilancio senza indicare data o riunione. Nessuna fonte attesta programmazione, costituzione, svolgimento, trattazione, audizione, approvazione, votazioni o risultati della seduta del 6 ottobre. Campi e ordine del giorno ufficiali restano invariati. Non sono emersi contenuti audiovisivi collegabili con sufficiente precisione.",
    articles: [
      {
        title:
          "Lamezia, per la redazione del Piano di riequilibrio il Comune si affida anche ad uno studio di Reggio",
        url: MULTI_YEAR_REBALANCING_LAMETINO_REPORT_URL,
        publisher: "il Lametino",
        publishedAt: "2026-09-30",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo riferisce l'affidamento del Comune a uno studio esterno per il supporto giuridico-contabile alla redazione del Piano di Riequilibrio Finanziario Pluriennale, tema coincidente con il punto ufficiale della II Commissione del 6 ottobre. Non nomina la Commissione e documenta il contesto amministrativo, non la seduta, la sua trattazione, l'audizione o eventuali esiti.",
        reviewedAt: MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          'Lamezia, Comitato Progetto Civico Italia contesta affidamento del Comune: "Oltre 13mila euro per supporto giuridico al piano di riequilibrio"',
        url: MULTI_YEAR_REBALANCING_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-10-01",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo descrive l'affidamento di un supporto giuridico-contabile per la redazione del Piano di Riequilibrio Finanziario Pluriennale, tema coincidente con il punto ufficiale della II Commissione del 6 ottobre. Non nomina la Commissione e documenta il contesto finanziario, non la seduta, la sua trattazione, l'audizione o eventuali esiti.",
        reviewedAt: MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "Lamezia | Pre-dissesto, affidamento da 14 mila euro per il Piano: «La consulenza si poteva evitare»",
        url: MULTI_YEAR_REBALANCING_LA_NOVITA_URL,
        publisher: "La Novità Online",
        publishedAt: "2026-10-01",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo descrive lo stesso affidamento di supporto alla redazione del Piano di Riequilibrio Finanziario Pluriennale, tema coincidente con il punto ufficiale della II Commissione del 6 ottobre. Non nomina la Commissione e documenta il contesto finanziario, non la seduta, la sua trattazione, l'audizione o eventuali esiti.",
        reviewedAt: MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "Lamezia, Comitato Progetto Civico Italia: “Siamo in pre-dissesto e il Comune continua a spendere i soldi dei cittadini”",
        url: MULTI_YEAR_REBALANCING_CORRIERE_URL,
        publisher: "Corriere di Lamezia",
        publishedAt: "2026-10-01",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo riporta la posizione critica di Progetto Civico Italia sull'affidamento esterno di supporto al Piano di Riequilibrio Finanziario Pluriennale, tema coincidente con il punto ufficiale della II Commissione del 6 ottobre. Non nomina la Commissione e documenta il contesto politico-finanziario, non la seduta, la sua trattazione, l'audizione o eventuali esiti.",
        reviewedAt: MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "Scelta contro l’IFEL: 14.000 euro per consulenza esterna a Lamezia",
        url: MULTI_YEAR_REBALANCING_NOTIZIE_URL,
        publisher: "Notizie.it Catanzaro",
        publishedAt: "2026-10-01",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo descrive la contestazione dell'affidamento esterno per il supporto al Piano di Riequilibrio Finanziario Pluriennale, tema coincidente con il punto ufficiale della II Commissione del 6 ottobre. Non nomina la Commissione e documenta il contesto politico-finanziario, non la seduta, la sua trattazione, l'audizione o eventuali esiti.",
        reviewedAt: MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "Crisi finanziaria dei Comuni, Calabria al primo posto: il caso Lamezia",
        url: MULTI_YEAR_REBALANCING_CRISIS_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-10-02",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo ricostruisce, a partire dalla relazione della Corte dei conti, il precedente piano di riequilibrio, il disavanzo e l'annunciato nuovo Piano di Riequilibrio Finanziario Pluriennale, tema del punto ufficiale della II Commissione del 6 ottobre. Non identifica la Commissione o la seduta e documenta il contesto finanziario, non svolgimento, trattazione, audizione o risultati.",
        reviewedAt: MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "Lamezia, piano di riequilibrio sotto accusa. Mascaro: «Inutile sperpero di denaro»",
        url: MULTI_YEAR_REBALANCING_MASCARO_GAZZETTA_URL,
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-10-02",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo riporta una posizione critica sul nuovo piano e sull'incarico esterno di supporto alla sua predisposizione, temi pertinenti al punto ufficiale della II Commissione del 6 ottobre. Non identifica la Commissione o la seduta e documenta il contesto politico-finanziario, non svolgimento, trattazione, audizione o risultati.",
        reviewedAt: MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "Comuni in crisi, Lamezia caso emblematico nella relazione della Corte dei Conti",
        url: MULTI_YEAR_REBALANCING_CRISIS_QUOTIDIANO_URL,
        publisher: "Il Quotidiano del Sud",
        publishedAt: "2026-10-04",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo ricostruisce le precedenti procedure di riequilibrio, le criticità richiamate dalla Corte dei conti e il termine indicato per il nuovo piano, offrendo contesto al punto ufficiale della II Commissione del 6 ottobre. Non identifica la Commissione o la seduta e non ne prova svolgimento, trattazione, audizione o risultati.",
        reviewedAt: MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          'Lamezia, Cristiano e Villella (FN) su piano di riequilibrio: "Arrivano i primi tagli, è solo l’inizio dell’austerità"',
        url: MULTI_YEAR_REBALANCING_AUSTERITY_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-10-05",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo riporta la posizione di due consiglieri sugli effetti finanziari attribuiti al percorso verso il piano di riequilibrio e sui relativi accantonamenti, tema coincidente con il punto ufficiale della II Commissione del 6 ottobre. Non nomina la Commissione e documenta il contesto politico-finanziario, non la seduta, la sua trattazione, l'audizione o eventuali esiti.",
        reviewedAt: MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "Piano di Riequilibrio, Cristiano e Villella: primi tagli per 1,4 milioni di euro",
        url: MULTI_YEAR_REBALANCING_AUSTERITY_LAMEZIATERME_URL,
        publisher: "LameziaTerme.it",
        publishedAt: "2026-10-05",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo riporta la posizione di due consiglieri sulle variazioni al PEG e sugli effetti finanziari attribuiti al percorso verso il piano di riequilibrio, tema coincidente con il punto ufficiale della II Commissione del 6 ottobre. Richiama precedenti lavori della I Commissione, ma non identifica la II Commissione o la seduta del 6 ottobre e documenta il contesto politico-finanziario, non la seduta, la sua trattazione, l'audizione o eventuali esiti.",
        reviewedAt: MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "Comune di Lamezia, verso il predissesto. FN: «Basta con le austerità»",
        url: MULTI_YEAR_REBALANCING_AUSTERITY_GAZZETTA_URL,
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-10-06",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo descrive i primi effetti finanziari attribuiti al percorso verso il predissesto e i dubbi espressi sul contenzioso comunale, temi pertinenti al Piano di Riequilibrio Finanziario Pluriennale indicato nell'ordine del giorno ufficiale della II Commissione del 6 ottobre. Non identifica la Commissione o la seduta e documenta il contesto politico-finanziario, non lo svolgimento, la trattazione, l'audizione o eventuali esiti.",
        reviewedAt: MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "Piano di riequilibrio, Raso e Branca: «Perché un incarico esterno?»",
        url: MULTI_YEAR_REBALANCING_RASO_BRANCA_URL,
        publisher: "LameziaTerme.it",
        publishedAt: "2026-10-06",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo riporta le richieste di chiarimento di due consiglieri sull'incarico esterno collegato al Piano di Riequilibrio Finanziario Pluriennale, tema del punto ufficiale della II Commissione del 6 ottobre. Menziona genericamente un mancato passaggio nella Commissione Bilancio, ma non identifica una data o la seduta del 6 ottobre e non ne documenta svolgimento, trattazione, audizione o risultati.",
        reviewedAt: MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "Piano di Riequilibrio, Raso e Branca: «Una scelta sbagliata che oggi solleva nuovi interrogativi»",
        url: MULTI_YEAR_REBALANCING_RASO_BRANCA_CORRIERE_URL,
        publisher: "Corriere di Lamezia",
        publishedAt: "2026-10-06",
        relationship: "agenda_item",
        relevanceNote:
          "La pagina riprende la stessa nota di Raso e Branca sull'incarico esterno collegato al Piano di Riequilibrio Finanziario Pluriennale. Menziona genericamente un mancato passaggio nella Commissione Bilancio, ma non identifica una data o la seduta del 6 ottobre e non ne documenta svolgimento, trattazione, audizione o risultati.",
        reviewedAt: MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT,
      },
      {
        title:
          "Lamezia, Raso e Branca: «Serve chiarezza sull’incarico esterno per Piano di riequilibrio»",
        url: MULTI_YEAR_REBALANCING_RASO_BRANCA_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-10-06",
        relationship: "agenda_item",
        relevanceNote:
          "La pagina riprende la stessa nota di Raso e Branca sull'incarico esterno collegato al Piano di Riequilibrio Finanziario Pluriennale. Menziona genericamente un mancato passaggio nella Commissione Bilancio, ma non identifica una data o la seduta del 6 ottobre e non ne documenta svolgimento, trattazione, audizione o risultati.",
        reviewedAt: MULTI_YEAR_REBALANCING_CONTEXT_RESEARCHED_AT,
      },
    ],
    media: [],
  };

const commissionIiiWasteMotionContextResearch: CouncilSessionV0ContextResearch =
  {
    status: "reviewed_matches",
    checkedAt: SERRA_ANNUNZIATA_CONTEXT_RESEARCHED_AT,
    searchNote:
      "Ricerca eseguita con Parallel Search per discovery e verifica diretta dell'articolo originale de il Lametino e della convocazione Albo 2026/3001 per la III Commissione del 21 settembre 2026. L'articolo del 14 settembre descrive la stessa mozione della consigliera Bernadette Serratore su bonifica, sicurezza, controllo e contrasto all'abbandono dei rifiuti nelle località Serra e Annunziata. Il collegamento è registrato come contesto del punto in agenda: la fonte non attesta convocazione, svolgimento, votazioni o risultati della seduta. Non sono emerse dirette, registrazioni, clip o interviste collegabili con sufficiente precisione.",
    articles: [
      {
        title:
          "Lamezia, consigliera Serratore presenta mozione su rifiuti e sicurezza in località Serra e Annunziata",
        url: SERRA_ANNUNZIATA_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-09-14",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo attribuisce a Bernadette Serratore una mozione su rifiuti, bonifica, sicurezza e controlli nelle località Serra e Annunziata, elementi coincidenti con il punto ufficiale della III Commissione del 21 settembre. Pubblicato prima della convocazione, documenta il tema della mozione ma non la seduta, la sua trattazione o eventuali esiti.",
        reviewedAt: SERRA_ANNUNZIATA_CONTEXT_RESEARCHED_AT,
      },
    ],
    media: [],
  };

const commissionContextResearch: CouncilSessionV0ContextResearch = {
  status: "reviewed_matches",
  checkedAt: CONTEXT_RESEARCHED_AT,
  searchNote:
    "La ricerca di articoli, dirette e video per organo, date e temi non ha restituito contenuti che nominino con sufficiente precisione le sedute della II Commissione del 10 o 11 agosto; i collegamenti riportati riguardano soltanto i temi in agenda.",
  articles: [
    {
      title:
        "Approvato in giunta l'assestamento generale di bilancio e salvaguardia degli equilibri per l'esercizio 2026",
      url: "https://www.lameziainforma.it/istituzione/2026/08/06/approvato-in-giunta-lassestamento-generale-di-bilancio-e-salvaguardia-degli-equilibri-per-lesercizio-2026/68773/",
      publisher: "LameziaInforma",
      publishedAt: "2026-08-06",
      relationship: "agenda_item",
      relevanceNote:
        "Approfondisce la proposta di assestamento approvata dalla Giunta il 6 agosto, poi indicata nel primo punto della convocazione; non documenta le riunioni della Commissione.",
      reviewedAt: CONTEXT_RESEARCHED_AT,
    },
    {
      title:
        "LAMEZIA | Bilancio, la maggioranza si sfalda in Giunta: tre assessori assenti. Muraca: «È sfiducia al sindaco»",
      url: "https://lanovitaonline.it/lamezia-bilancio-la-maggioranza-si-sfalda-in-giunta-tre-assessori-assenti-muraca-e-sfiducia-al-sindaco/",
      publisher: "La Novità Online",
      publishedAt: "2026-08-08",
      relationship: "agenda_item",
      relevanceNote:
        "Riporta una posizione politica sulla deliberazione di Giunta relativa all'assestamento; riguarda il tema in agenda e non verifica attività o esiti della Commissione.",
      reviewedAt: CONTEXT_RESEARCHED_AT,
    },
  ],
  media: [],
};

function requireCandidate(
  input: InstitutionalSessionCandidateInput,
): InstitutionalSessionCandidate {
  const candidate = identifyInstitutionalSessionCandidate(input);
  if (!candidate) {
    throw new Error(`Invalid institutional session source record: ${input.id}`);
  }
  return candidate;
}

interface LateSeptemberNoticeInput {
  publicationNumber: string;
  publicationStart: string;
  publicationEnd: string;
  subject: string;
  sourceContentHash: string;
  documentSha256: string;
  reviewedAt?: string;
}

function lateSeptemberNotice({
  publicationNumber,
  publicationStart,
  publicationEnd,
  subject,
  sourceContentHash,
  documentSha256,
  reviewedAt = LATE_SEPTEMBER_COMMISSION_RESEARCHED_AT,
}: LateSeptemberNoticeInput): {
  candidate: InstitutionalSessionCandidate;
  provenance: CouncilSessionV0Provenance;
} {
  const publicationId = publicationNumber.replace("/", "-");
  const documentUrl = `https://albo.tinnvision.cloud/allegati/${publicationId.replace("-", "_")}_1_X?ente=00301390795`;
  const candidate = requireCandidate({
    id: `albo-${publicationId}`,
    source: "Albo Pretorio Comune di Lamezia Terme",
    source_url: OFFICIAL_ALBO_URL,
    retrieved_at: reviewedAt,
    publication_number: publicationNumber,
    publication_start: publicationStart,
    publication_end: publicationEnd,
    act_type: "CONVOCAZIONI COMMISSIONI CONSILIARI",
    subject,
    document_url: documentUrl,
    content_hash: sourceContentHash,
    verification_status: "official_source_acquired",
    privacy_risk: "low",
    public_visibility: "publishable",
  });

  return {
    candidate,
    provenance: {
      noticeId: candidate.id,
      publicationNumber: candidate.publicationNumber,
      sourceLabel: candidate.source.label,
      sourceUrl: candidate.source.url,
      documentUrl: candidate.source.documentUrl,
      archivedDocumentUrl: `/data/public/albo/documents/2026/${documentSha256}.pdf`,
      sourceContentHash: candidate.source.contentHash,
      documentSha256,
      embeddedDocumentSha256: null,
      retrievedAt: candidate.source.retrievedAt,
      reviewedAt,
      sourceReviewStatus: "reviewed_against_official_attachment",
    },
  };
}

const commissionVNovember27Candidate = requireCandidate({
  id: "albo-2026-286932",
  source: "Albo Pretorio Comune di Lamezia Terme",
  source_url: COMMISSION_V_NOVEMBER_27_ALBO_URL,
  retrieved_at: COMMISSION_V_NOVEMBER_27_RESEARCHED_AT,
  publication_number: "2026/albo-286932",
  publication_start: "2026-11-26",
  publication_end: "2026-11-29",
  act_type: "CONVOCAZIONI COMMISSIONI CONSILIARI",
  subject: "Convocazione 5° commissione consiliare permanente.",
  document_url: COMMISSION_V_NOVEMBER_27_DOCUMENT_URL,
  content_hash:
    "b21871581d094561963df23bc8e02d33b00d5a62791dcd4a413f65533390a642",
  verification_status: "official_source_acquired",
  privacy_risk: "low",
  public_visibility: "publishable",
});

const commissionVNovember27Provenance: CouncilSessionV0Provenance = {
  noticeId: commissionVNovember27Candidate.id,
  publicationNumber: commissionVNovember27Candidate.publicationNumber,
  sourceLabel: commissionVNovember27Candidate.source.label,
  sourceUrl: commissionVNovember27Candidate.source.url,
  documentUrl: commissionVNovember27Candidate.source.documentUrl,
  archivedDocumentUrl:
    "/data/public/albo/documents/2026/f6aae644fb9b074a56ba3fba422469d91de4bfc2b17cc170c3b35e6d4e689f34.pdf",
  sourceContentHash: commissionVNovember27Candidate.source.contentHash,
  documentSha256:
    "f6aae644fb9b074a56ba3fba422469d91de4bfc2b17cc170c3b35e6d4e689f34",
  embeddedDocumentSha256: null,
  retrievedAt: commissionVNovember27Candidate.source.retrievedAt,
  reviewedAt: COMMISSION_V_NOVEMBER_27_RESEARCHED_AT,
  sourceReviewStatus: "reviewed_against_official_attachment",
  supplementalEvidence: [
    {
      publicationNumber: "Delibo CVcyB_Vn4ZmBWKWG",
      sourceLabel: "Delibo — copia immutabile dell'atto di Albo",
      sourceUrl: COMMISSION_V_NOVEMBER_27_DELIBO_URL,
      archivedDocumentUrl:
        "/data/public/albo/documents/2026/f6aae644fb9b074a56ba3fba422469d91de4bfc2b17cc170c3b35e6d4e689f34.pdf",
      documentSha256:
        "f6aae644fb9b074a56ba3fba422469d91de4bfc2b17cc170c3b35e6d4e689f34",
      retrievedAt: COMMISSION_V_NOVEMBER_27_RESEARCHED_AT,
      reviewedAt: COMMISSION_V_NOVEMBER_27_RESEARCHED_AT,
      verificationNote:
        "Copia immutabile della convocazione ufficiale acquisita dal mirror specialistico dopo aver risolto la scheda e l'allegato sul nuovo Albo; l'accesso automatizzato diretto al portale istituzionale era bloccato da MDAWAF001.",
    },
  ],
};

interface CurrentAlboNoticeInput {
  recordId: number;
  attachmentId: number;
  subject: string;
  sourceContentHash: string;
  documentSha256: string;
  deliboDocumentUrl: string;
}

function currentAlboNotice({
  recordId,
  attachmentId,
  subject,
  sourceContentHash,
  documentSha256,
  deliboDocumentUrl,
}: CurrentAlboNoticeInput): {
  candidate: InstitutionalSessionCandidate;
  provenance: CouncilSessionV0Provenance;
} {
  const candidate = requireCandidate({
    id: `albo-2026-${recordId}`,
    source: "Albo Pretorio Comune di Lamezia Terme",
    source_url: CURRENT_ALBO_RECORD_URL(recordId),
    retrieved_at: LATE_NOVEMBER_COMMISSION_RESEARCHED_AT,
    publication_number: `2026/albo-${recordId}`,
    publication_start: "2026-11-27",
    publication_end: "2026-11-30",
    act_type: "CONVOCAZIONI COMMISSIONI CONSILIARI",
    subject,
    document_url: CURRENT_ALBO_ATTACHMENT_URL(attachmentId),
    content_hash: sourceContentHash,
    verification_status: "official_source_acquired",
    privacy_risk: "low",
    public_visibility: "publishable",
  });

  return {
    candidate,
    provenance: {
      noticeId: candidate.id,
      publicationNumber: candidate.publicationNumber,
      sourceLabel: candidate.source.label,
      sourceUrl: candidate.source.url,
      documentUrl: candidate.source.documentUrl,
      archivedDocumentUrl: `/data/public/albo/documents/2026/${documentSha256}.pdf`,
      sourceContentHash: candidate.source.contentHash,
      documentSha256,
      embeddedDocumentSha256: null,
      retrievedAt: candidate.source.retrievedAt,
      reviewedAt: LATE_NOVEMBER_COMMISSION_RESEARCHED_AT,
      sourceReviewStatus: "reviewed_against_official_attachment",
      supplementalEvidence: [
        {
          publicationNumber: `Delibo documento ${deliboDocumentUrl.split("/").at(-1)}`,
          sourceLabel: "Delibo — copia immutabile dell'atto di Albo",
          sourceUrl: deliboDocumentUrl,
          archivedDocumentUrl: `/data/public/albo/documents/2026/${documentSha256}.pdf`,
          documentSha256,
          retrievedAt: LATE_NOVEMBER_COMMISSION_RESEARCHED_AT,
          reviewedAt: LATE_NOVEMBER_COMMISSION_RESEARCHED_AT,
          verificationNote:
            "Copia immutabile della convocazione ufficiale acquisita dal mirror specialistico dopo aver risolto la scheda e l'allegato sul nuovo Albo; l'accesso automatizzato diretto al portale istituzionale era bloccato da MDAWAF001.",
        },
      ],
    },
  };
}

interface DirectAlboNoticeInput {
  council?: boolean;
  officialLinkOnly?: boolean;
  recordId: number;
  attachmentId: number;
  publicationNumber: string;
  publicationStart: string;
  publicationEnd: string;
  reviewedAt: string;
  subject: string;
  documentSha256: string;
}

function directAlboNotice({
  officialLinkOnly = false,
  council = false,
  recordId,
  attachmentId,
  publicationNumber,
  publicationStart,
  publicationEnd,
  reviewedAt,
  subject,
  documentSha256,
}: DirectAlboNoticeInput): {
  candidate: InstitutionalSessionCandidate;
  provenance: CouncilSessionV0Provenance;
} {
  const candidate = requireCandidate({
    id: `albo-2026-${recordId}`,
    source: "Albo Pretorio Comune di Lamezia Terme",
    source_url: council
      ? CURRENT_ALBO_RECORD_URL(recordId).replace("p_p_state=exclusive&", "")
      : CURRENT_ALBO_RECORD_URL(recordId),
    retrieved_at: reviewedAt,
    publication_number: publicationNumber,
    publication_start: publicationStart,
    publication_end: publicationEnd,
    act_type: council
      ? "CONVOCAZIONE CONSIGLIO COMUNALE"
      : "CONVOCAZIONI COMMISSIONI CONSILIARI",
    subject,
    document_url: council
      ? CURRENT_ALBO_ATTACHMENT_URL(attachmentId).replace("p_p_state=exclusive", "p_p_state=pop_up")
      : CURRENT_ALBO_ATTACHMENT_URL(attachmentId),
    content_hash: documentSha256,
    verification_status: "official_source_acquired",
    privacy_risk: "low",
    public_visibility: "publishable",
  });

  return {
    candidate,
    provenance: {
      noticeId: candidate.id,
      publicationNumber: candidate.publicationNumber,
      sourceLabel: candidate.source.label,
      sourceUrl: candidate.source.url,
      documentUrl: candidate.source.documentUrl,
      archivedDocumentUrl: officialLinkOnly
        ? null
        : `/data/public/albo/documents/2026/${documentSha256}.pdf`,
      sourceContentHash: candidate.source.contentHash,
      documentSha256,
      embeddedDocumentSha256: null,
      retrievedAt: candidate.source.retrievedAt,
      reviewedAt,
      sourceReviewStatus: "reviewed_against_official_attachment",
    },
  };
}

const commissionIIINovember30Notice = currentAlboNotice({
  recordId: 287714,
  attachmentId: 742827,
  subject: "Convocazione III Commissione Consiliare Permanente.",
  sourceContentHash:
    "45fe4b9addd773ce5fbe2499b1a4304f062027ae8b9439294b11e4e84c3cf8aa",
  documentSha256:
    "9a47eedca0f3b0934c0b168efb2b9192630fd79fd08bd87a85542494062480e2",
  deliboDocumentUrl: "https://www.delibo.it/api/documento/bX1wuJPUcbOQ0VSE",
});

const commissionIVNovemberDecemberNotice = currentAlboNotice({
  recordId: 287718,
  attachmentId: 742833,
  subject:
    "Convocazione IV Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "090f26dcabec2d9a3a9954ff59146a2ef6d878c67a24ea2a603eec69b454254e",
  documentSha256:
    "1a1fdb9c1123143c6135dae3ed19d2f927306d525b44ceaf0777cefcf8c23a1a",
  deliboDocumentUrl: "https://www.delibo.it/api/documento/eWFy8J1ZF3qtjZKB",
});

const commissionVNovemberDecemberNotice = currentAlboNotice({
  recordId: 287733,
  attachmentId: 742860,
  subject:
    "Convocazione V Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "0507a18fb910cc5a1cb8067111479a49db416db4dd1d2197c10c917e0e7f465a",
  documentSha256:
    "3a6b9f9e9d6e90a48901d000d0c9b31bf61ac8fac9af822d0f6021b0847246fc",
  deliboDocumentUrl: "https://www.delibo.it/api/documento/KJ6VAzTCakRxGZSD",
});

const commissionVINovemberDecemberNotice = currentAlboNotice({
  recordId: 287720,
  attachmentId: 742837,
  subject:
    "Convocazione VI Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "5ac1bcebe1f67816a6a79d596385299c48efcd268b157e5e7826174df50d65af",
  documentSha256:
    "b6fbb9ec3ac755ebd6f1ac97e7770feae0ca735bbbbc9f7527f50b37be07f3d7",
  deliboDocumentUrl: "https://www.delibo.it/api/documento/sfPD_BJ5Pmm1bsOA",
});

const commissionIVDecember2And3Notice = directAlboNotice({
  recordId: 288718,
  attachmentId: 745225,
  publicationNumber: "2026/3933",
  publicationStart: "2026-12-01",
  publicationEnd: "2026-12-04",
  reviewedAt: DECEMBER_3_EVENING_COMMISSION_RESEARCHED_AT,
  subject:
    "Convocazione 4° Commissione Consiliare Permanente. Calendario lavori.",
  documentSha256:
    "ef9c0da8898eeae4d17debaff693d01a3323005b6820979bacce9314f7e3580f",
});

const commissionVDecember2And3Notice = directAlboNotice({
  recordId: 288717,
  attachmentId: 745224,
  publicationNumber: "2026/3932",
  publicationStart: "2026-12-01",
  publicationEnd: "2026-12-04",
  reviewedAt: DECEMBER_3_EVENING_COMMISSION_RESEARCHED_AT,
  subject:
    "Convocazione 5° Commissione Consiliare Permanente. Calendario lavori.",
  documentSha256:
    "0ecc0494c20f5efbe0c72f524b6f98b3d57b9bae29262957fc7ebcbea9110f65",
});

const commissionIVDecember9To11Notice = directAlboNotice({
  recordId: 289929,
  attachmentId: 748053,
  publicationNumber: "2026/3995",
  publicationStart: "2026-12-04",
  publicationEnd: "2026-12-07",
  reviewedAt: DECEMBER_4_COMMISSION_RESEARCHED_AT,
  subject:
    "Convocazione 4° Commissione Consiliare Permanente. Calendario lavori.",
  documentSha256:
    "0ecdef15481e6417284c33a135ca9f4a3b421502ac25651b11d548779613726e",
});

const commissionIVDecember14To18Notice = directAlboNotice({
  officialLinkOnly: true,
  recordId: 292267,
  attachmentId: 753152,
  publicationNumber: "2026/4054",
  publicationStart: "2026-12-11",
  publicationEnd: "2026-12-14",
  reviewedAt: DECEMBER_12_IV_CALENDAR_CHECKED_AT,
  subject:
    "Convocazione 4° Commissione Consiliare Permanente. Calendario lavori.",
  documentSha256:
    "ded7f35386e59dadac50449105fe1a25ea2dd544639c0db8370913625c3e32ef",
});

const commissionVDecember14Notice = directAlboNotice({
  recordId: 292767,
  attachmentId: 754272,
  publicationNumber: "2026/4110",
  publicationStart: "2026-12-14",
  publicationEnd: "2026-12-17",
  reviewedAt: DECEMBER_15_V_COMMISSION_CHECKED_AT,
  subject: "Convocazione seduta 5° Commissione Consiliare Permanente.",
  documentSha256:
    "c0571b9c690f6efcba9f3658c9d48ac71a35007d0dc88485a10dc0ceed504a3d",
});

const commissionVDecember16Notice = directAlboNotice({
  recordId: 293623,
  attachmentId: 756267,
  publicationNumber: "2026/4134",
  publicationStart: "2026-12-15",
  publicationEnd: "2026-12-18",
  reviewedAt: DECEMBER_15_LATE_COMMISSION_CHECKED_AT,
  subject: "Convocazione 5° Commissione Consiliare Permanente.",
  documentSha256:
    "0fc5be0fb29f42700681d6541d3d55ff0668b4173d044a415b5c00a83a545986",
});

const commissionVDecember17Notice = directAlboNotice({
  recordId: 294084,
  attachmentId: 757398,
  publicationNumber: "2026/4141",
  publicationStart: "2026-12-16",
  publicationEnd: "2026-12-19",
  reviewedAt: DECEMBER_16_EVENING_COMMISSION_CHECKED_AT,
  subject: "Convocazione 5° Commissione Consiliare Permanente.",
  documentSha256:
    "9f0e30f09dcb86dd0576f6480a8f3efb5237163474fbe294c77f24e943eb559b",
});

const commissionVDecember18Notice = directAlboNotice({
  recordId: 294863,
  attachmentId: 759203,
  publicationNumber: "2026/4186",
  publicationStart: "2026-12-17",
  publicationEnd: "2026-12-18",
  reviewedAt: DECEMBER_17_EVENING_COMMISSION_CHECKED_AT,
  subject: "Convocazione 5° Commissione Consiliare Permanente.",
  documentSha256:
    "deae9fb202328f7bc77037f4c5f8190ed97c39a20e111be29a6c03f97dae9e52",
});

const commissionIDecember21Notice = directAlboNotice({
  recordId: 294864,
  attachmentId: 759204,
  publicationNumber: "2026/4187",
  publicationStart: "2026-12-17",
  publicationEnd: "2026-12-20",
  reviewedAt: DECEMBER_17_EVENING_COMMISSION_CHECKED_AT,
  subject: "Convocazione 1° Commissione Consiliare Permanente.",
  documentSha256:
    "ac9dbb5764536c81832ad1332003681e0bb92432a00ac889fc79d9792ab9afea",
});

const commissionIIDecember21Notice = directAlboNotice({
  recordId: 295333,
  attachmentId: 760213,
  publicationNumber: "2026/4203",
  publicationStart: "2026-12-18",
  publicationEnd: "2026-12-21",
  reviewedAt: DECEMBER_18_EVENING_COMMISSION_CHECKED_AT,
  subject: "Convocazione 2° Commissione Consiliare Permanente.",
  documentSha256:
    "ca9be95d1d1b33bfc06742e2a35614a279dbdcce1f9a455e08c78a6641025b5b",
});

const councilDecember28Notice = directAlboNotice({
  council: true,
  recordId: 297027,
  attachmentId: 764150,
  publicationNumber: "2026/4260",
  publicationStart: "2026-12-22",
  publicationEnd: "2026-12-28",
  reviewedAt: DECEMBER_26_SESSION_CHECKED_AT,
  subject: "Avviso seduta del Consiglio comunale.",
  documentSha256: "92e2514539afaa4ff2cd50e8c42f1a46286f8cd9ebde85ca8742228d11429bd1"
});

const councilDecember30Notice = directAlboNotice({
  council: true,
  recordId: 297640,
  attachmentId: 765231,
  publicationNumber: "2026/4276",
  publicationStart: "2026-12-23",
  publicationEnd: "2026-12-30",
  reviewedAt: DECEMBER_26_SESSION_CHECKED_AT,
  subject: "Avviso seduta di Consiglio comunale.",
  documentSha256: "7009d226e0f6bb93193bedafed2cb9f3def611a1176e56ac8e2c4f70103c88c2"
});

const commissionVDecember22Notice = directAlboNotice({
  recordId: 296164,
  attachmentId: 762223,
  publicationNumber: "2026/4223",
  publicationStart: "2026-12-21",
  publicationEnd: "2026-12-24",
  reviewedAt: DECEMBER_21_EVENING_COMMISSION_CHECKED_AT,
  subject: "Convocazione 5° Commissione Consiliare Permanente.",
  documentSha256:
    "79d89e53489db84e003d0d48b744ee36f0a577c5eae6c4996ae68543a59e1b22",
});

const commissionVIDecember17And18Notice = directAlboNotice({
  recordId: 293624,
  attachmentId: 756268,
  publicationNumber: "2026/4135",
  publicationStart: "2026-12-15",
  publicationEnd: "2026-12-18",
  reviewedAt: DECEMBER_15_LATE_COMMISSION_CHECKED_AT,
  subject:
    "Convocazione 6° Commissione Consiliare Permanente. Calendario lavori.",
  documentSha256:
    "a34bfe2e13668be3fe13cd2c347788fcdde981139315eb9ee146381f234d1140",
});

const commissionVDecember9Notice = directAlboNotice({
  recordId: 289930,
  attachmentId: 748054,
  publicationNumber: "2026/3996",
  publicationStart: "2026-12-04",
  publicationEnd: "2026-12-07",
  reviewedAt: DECEMBER_4_COMMISSION_RESEARCHED_AT,
  subject: "Convocazione 5° Commissione Consiliare Permanente.",
  documentSha256:
    "db4752f72727de9ed845cb27c0ca2d098e5fedf95aa475b9430caa99f36d8037",
});

const commissionVIDecember10And11Notice = directAlboNotice({
  recordId: 290179,
  attachmentId: 748650,
  publicationNumber: "2026/4002",
  publicationStart: "2026-12-07",
  publicationEnd: "2026-12-10",
  reviewedAt: DECEMBER_8_VI_COMMISSION_CHECKED_AT,
  subject: "Convocazione 6° Commissione Consiliare Permanente.",
  documentSha256:
    "f4f5a8764cf319f5e2a636f5c8b9f79cac25ed8c9335165ccd49547a50672aa9",
  officialLinkOnly: true,
});

const commissionIIDecemberAgendaIntegrationNotice = directAlboNotice({
  officialLinkOnly: true,
  recordId: 291297,
  attachmentId: 750655,
  publicationNumber: "2026/4017",
  publicationStart: "2026-12-10",
  publicationEnd: "2026-12-13",
  reviewedAt: DECEMBER_10_II_COMMISSION_CHECKED_AT,
  subject:
    "Convocazione seduta II^ Commissione Consiliare Permanente. Calendario lavori prot. n. 95329 del 04/12/2026 - integrazione o.d.g.",
  documentSha256:
    "eadea3c6e2879286ded4a6144fd65da4ce0f01922165f1b030e26dbd2cc42b4f",
});

const commissionCandidate = requireCandidate({
  id: "albo-2026-2648",
  source: "Albo Pretorio Comune di Lamezia Terme",
  source_url: OFFICIAL_ALBO_URL,
  retrieved_at: "2026-08-11T07:32:34.743Z",
  publication_number: "2026/2648",
  publication_start: "2026-08-07",
  publication_end: "2026-08-14",
  act_type: "CONVOCAZIONI COMMISSIONI CONSILIARI",
  subject:
    "Convocazione 2° Commissione Consiliare Permanente. Calendario lavori.",
  document_url: COMMISSION_NOTICE_URL,
  content_hash:
    "f4301f15e2bfd99aecb79f25ceb4d1346a486ff1fe20e748f9bac89a818eee09",
  verification_status: "official_source_acquired",
  privacy_risk: "low",
  public_visibility: "publishable",
});

const commissionViCandidate = requireCandidate({
  id: "albo-2026-2788",
  source: "Albo Pretorio Comune di Lamezia Terme",
  source_url: OFFICIAL_ALBO_URL,
  retrieved_at: "2026-08-31T13:37:46.902Z",
  publication_number: "2026/2788",
  publication_start: "2026-08-31",
  publication_end: "2026-09-07",
  act_type: "CONVOCAZIONI COMMISSIONI CONSILIARI",
  subject:
    "Convocazione 6° Commissione Consiliare Permanente. Calendario lavori.",
  document_url: COMMISSION_VI_NOTICE_URL,
  content_hash:
    "32af1fef2fdc84892259f836c0cc6c1aa70d1e404d664a91f7cad339e3c24629",
  verification_status: "official_source_acquired",
  privacy_risk: "low",
  public_visibility: "publishable",
});

const commissionIvEarlyCandidate = requireCandidate({
  id: "albo-2026-2840",
  source: "Albo Pretorio Comune di Lamezia Terme",
  source_url: OFFICIAL_ALBO_URL,
  retrieved_at: "2026-09-03T18:34:57.880Z",
  publication_number: "2026/2840",
  publication_start: "2026-09-02",
  publication_end: "2026-09-09",
  act_type: "CONVOCAZIONI COMMISSIONI CONSILIARI",
  subject:
    "Convocazione 4° Commissione Consiliare Permanente. Calendario lavori.",
  document_url: COMMISSION_IV_EARLY_NOTICE_URL,
  content_hash:
    "29b8c30dc8fcfe6e73229bf4b46917876ef46dd3dcc7be4b3a6d277a4e220efc",
  verification_status: "official_source_acquired",
  privacy_risk: "low",
  public_visibility: "publishable",
});

const commissionViSeptemberCandidate = requireCandidate({
  id: "albo-2026-2859",
  source: "Albo Pretorio Comune di Lamezia Terme",
  source_url: OFFICIAL_ALBO_URL,
  retrieved_at: SEPTEMBER_COMMISSION_RESEARCHED_AT,
  publication_number: "2026/2859",
  publication_start: "2026-09-04",
  publication_end: "2026-09-11",
  act_type: "CONVOCAZIONI COMMISSIONI CONSILIARI",
  subject: "Convocazione 6° Commissione Consiliare Permanente.",
  document_url: COMMISSION_VI_SEPTEMBER_NOTICE_URL,
  content_hash:
    "935417af6dfd7f23abf125c15655a0e031e5e85ec4331dab4131ccca493d9eec",
  verification_status: "official_source_acquired",
  privacy_risk: "low",
  public_visibility: "publishable",
});

const commissionIvLaterCandidate = requireCandidate({
  id: "albo-2026-2860",
  source: "Albo Pretorio Comune di Lamezia Terme",
  source_url: OFFICIAL_ALBO_URL,
  retrieved_at: SEPTEMBER_COMMISSION_RESEARCHED_AT,
  publication_number: "2026/2860",
  publication_start: "2026-09-04",
  publication_end: "2026-09-11",
  act_type: "CONVOCAZIONI COMMISSIONI CONSILIARI",
  subject:
    "Convocazione 4° Commissione Consiliare Permanente. Calendario lavori.",
  document_url: COMMISSION_IV_LATER_NOTICE_URL,
  content_hash:
    "422e104e5b17eb72bcb036b6c4816cbc1ee7c1ac77a6b9f080c1a9c66b4c3f20",
  verification_status: "official_source_acquired",
  privacy_risk: "low",
  public_visibility: "publishable",
});

const commissionsIiiIvJointCandidate = requireCandidate({
  id: "albo-2026-2861",
  source: "Albo Pretorio Comune di Lamezia Terme",
  source_url: OFFICIAL_ALBO_URL,
  retrieved_at: SEPTEMBER_COMMISSION_RESEARCHED_AT,
  publication_number: "2026/2861",
  publication_start: "2026-09-04",
  publication_end: "2026-09-11",
  act_type: "CONVOCAZIONI COMMISSIONI CONSILIARI",
  subject: "Convocazione congiunta 3° e 4° Commissione Consiliare Permanente.",
  document_url: COMMISSIONS_III_IV_JOINT_NOTICE_URL,
  content_hash:
    "1035de7c0cd5355d2d68dfeef8833c838d9e2a8a3ae5e4338f8abd3b5c7f90f7",
  verification_status: "official_source_acquired",
  privacy_risk: "low",
  public_visibility: "publishable",
});

const commissionIiiGuarantorCandidate = requireCandidate({
  id: "albo-2026-2879",
  source: "Albo Pretorio Comune di Lamezia Terme",
  source_url: OFFICIAL_ALBO_URL,
  retrieved_at: MID_SEPTEMBER_COMMISSION_RESEARCHED_AT,
  publication_number: "2026/2879",
  publication_start: "2026-09-09",
  publication_end: "2026-09-16",
  act_type: "CONVOCAZIONI COMMISSIONI CONSILIARI",
  subject: "Convocazione 3° Commissione Consiliare Permanente.",
  document_url: COMMISSION_III_GUARANTOR_NOTICE_URL,
  content_hash:
    "04f12caf167315030334618ea41d7e5091cf271b75baf33da58cccb1e35326c9",
  verification_status: "official_source_acquired",
  privacy_risk: "low",
  public_visibility: "publishable",
});

const commissionIvMidSeptemberCandidate = requireCandidate({
  id: "albo-2026-2925",
  source: "Albo Pretorio Comune di Lamezia Terme",
  source_url: OFFICIAL_ALBO_URL,
  retrieved_at: MID_SEPTEMBER_COMMISSION_RESEARCHED_AT,
  publication_number: "2026/2925",
  publication_start: "2026-09-11",
  publication_end: "2026-09-18",
  act_type: "CONVOCAZIONI COMMISSIONI CONSILIARI",
  subject:
    "Convocazione 4° Commissione Consiliare Permanente. Calendario lavori.",
  document_url: COMMISSION_IV_MID_SEPTEMBER_NOTICE_URL,
  content_hash:
    "5a9d168246b9a4ed62e13c53e6a1106415f2c5d7c8825ea8d439ce165deaa500",
  verification_status: "official_source_acquired",
  privacy_risk: "low",
  public_visibility: "publishable",
});

const commissionIiiMidSeptemberCandidate = requireCandidate({
  id: "albo-2026-2926",
  source: "Albo Pretorio Comune di Lamezia Terme",
  source_url: OFFICIAL_ALBO_URL,
  retrieved_at: MID_SEPTEMBER_COMMISSION_RESEARCHED_AT,
  publication_number: "2026/2926",
  publication_start: "2026-09-11",
  publication_end: "2026-09-18",
  act_type: "CONVOCAZIONI COMMISSIONI CONSILIARI",
  subject:
    "Convocazione 3° Commissione Consiliare Permanente. Calendario lavori.",
  document_url: COMMISSION_III_MID_SEPTEMBER_NOTICE_URL,
  content_hash:
    "fc6d1aaf789ee6902f85d537cd5b8dde937ea9e62573eacf8c75fd84d0c14117",
  verification_status: "official_source_acquired",
  privacy_risk: "low",
  public_visibility: "publishable",
});

const commissionVSeptember17Notice = lateSeptemberNotice({
  publicationNumber: "2026/2953",
  publicationStart: "2026-09-15",
  publicationEnd: "2026-09-22",
  subject: "Convocazione 5° Commissione Consiliare Permante.",
  sourceContentHash:
    "a0847f430a5d647392679397388a437ab59552a0c8703b1b53c7b1d7ad43e451",
  documentSha256:
    "57731fbea7c4cdd31d8ff82175a0f84fc4fb053c0d71cb073d00ce38b33c74b5",
});

const commissionIiSeptemberCalendarNotice = lateSeptemberNotice({
  publicationNumber: "2026/2959",
  publicationStart: "2026-09-15",
  publicationEnd: "2026-09-22",
  subject:
    "Convocazione 2° Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "91111c510f5fd5aa973bd579d24a595d3cf54e0ebb4a66fee237c167b599c237",
  documentSha256:
    "674f8c685f04e85674e4530e180cc45bca76b0256d06397040c2a024afb8f440",
});

const commissionIiiSeptember18Notice = lateSeptemberNotice({
  publicationNumber: "2026/2960",
  publicationStart: "2026-09-15",
  publicationEnd: "2026-09-22",
  subject: "Convocazione 3° Commissione Consiliare Permanente.",
  sourceContentHash:
    "30980bcc9f5acb9173fe1bab42601c7999edfa30e72e0341ac8143c11fb59317",
  documentSha256:
    "f311abbc9e4c6e3d0b9cfe4d4d0225548be713cef74686ec2556148e8c1901e5",
});

const commissionISeptemberCalendarNotice = lateSeptemberNotice({
  publicationNumber: "2026/2971",
  publicationStart: "2026-09-16",
  publicationEnd: "2026-09-23",
  subject:
    "Convocazione 1° Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "6db758ff5ddab2f37c7db4442641b0e75481ddfd9b201d9738a7579cd414c1f5",
  documentSha256:
    "08f1075950b3e90994c2c5353cb0b1dc0992a4c6f4d55b27ba2e5ddcb99f5c40",
});

const commissionIvSeptemberCalendarNotice = lateSeptemberNotice({
  publicationNumber: "2026/2981",
  publicationStart: "2026-09-17",
  publicationEnd: "2026-09-24",
  subject:
    "Convocazione 4° Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "a6a45d08d063c993b69995557a4a82417c4fba918de3315260a189bb2a78c38f",
  documentSha256:
    "588fe94ce804d0f1699cb42f41eee4390e4ecb3f3fab21379b100b5c84e3e4eb",
});

const commissionVSeptember21Notice = lateSeptemberNotice({
  publicationNumber: "2026/2986",
  publicationStart: "2026-09-17",
  publicationEnd: "2026-09-24",
  subject: "Convocazione 5° Commissione Consiliare Permanente.",
  sourceContentHash:
    "6b5898f02ec82e8f3a587c49491033d0945396b9589c5d1584da4d2002205ca6",
  documentSha256:
    "b23e5a278fa5550657c3804e2a60a37ad09a1bdad2efcff6a7ece4f68a6b15e1",
});

const commissionIiiSeptember21Notice = lateSeptemberNotice({
  publicationNumber: "2026/3001",
  publicationStart: "2026-09-18",
  publicationEnd: "2026-09-25",
  subject: "Convocazione 3° Commissione Consiliare Permanente.",
  sourceContentHash:
    "7d6e5cc50baeb9e9d79c2b668de35004a3134587fd714964170828c2228adee3",
  documentSha256:
    "8eebc4e71f5def4118e620b94ea9855319f39f9c548aedb7d4860d19a42b6f7f",
});

const commissionVSeptember22To25Notice = lateSeptemberNotice({
  publicationNumber: "2026/3011",
  publicationStart: "2026-09-21",
  publicationEnd: "2026-09-28",
  subject:
    "Convocazione 5° Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "8baf6844580bd1b54d2ee18a669183432df8c6512eb5cd5972e70d69fcdbeae9",
  documentSha256:
    "faa773ca9b02a88e8e7de334843e86dc20daa153f835f2acf50a2ca88a1754f5",
  reviewedAt: SEPTEMBER_22_25_COMMISSION_RESEARCHED_AT,
});

const commissionIvSeptember22And23Notice = lateSeptemberNotice({
  publicationNumber: "2026/3012",
  publicationStart: "2026-09-21",
  publicationEnd: "2026-09-28",
  subject:
    "Convocazione 4° Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "db8e6b45c1fc183b22c3d7aa421187efe779bd05c67b550038eb7712ac38fa3d",
  documentSha256:
    "85c4218e626ff552d3663519672675fd42d05a212a392f66683c3d1fba011492",
  reviewedAt: SEPTEMBER_22_25_COMMISSION_RESEARCHED_AT,
});

const commissionIiiSeptember24Notice = lateSeptemberNotice({
  publicationNumber: "2026/3043",
  publicationStart: "2026-09-22",
  publicationEnd: "2026-09-29",
  subject: "Convocazione 3° Commissione Consiliare Permanente.",
  sourceContentHash:
    "82e6f6fd989cf7e37ae8b4dd8e24a3d4e056a5b486d6fa68e6dd0d8c7f11f222",
  documentSha256:
    "bebe656039da9f7a4dd7b93f3baf530902ac0a1da3319e1bf3e063001845bbb8",
  reviewedAt: SEPTEMBER_24_COMMISSION_RESEARCHED_AT,
});

const commissionIiiSeptember25Notice = lateSeptemberNotice({
  publicationNumber: "2026/3089",
  publicationStart: "2026-09-25",
  publicationEnd: "2026-10-02",
  subject: "Convocazione 3° Commissione Consiliare Permanente.",
  sourceContentHash:
    "b621f17980514460f3620dfcae1fc8ad976072c73a2da36e1ced4164c8cbb179",
  documentSha256:
    "a4d38091b4b34ac513d25e6a7a200dcb0538f086ae29d2f4aa42e8f04b13cd62",
  reviewedAt: SEPTEMBER_24_30_COMMISSION_RESEARCHED_AT,
});

const commissionVSeptember28To30Notice = lateSeptemberNotice({
  publicationNumber: "2026/3090",
  publicationStart: "2026-09-25",
  publicationEnd: "2026-10-02",
  subject:
    "Convocazione 5° Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "1ccc848648feb3895b8d94ee2f546862f919b6e46b1592da9d3f0575f100e3e2",
  documentSha256:
    "095b6802f339bc9bbf7279fc905e021ffd9a6867d2dcc1a465e28439d1ade6a2",
  reviewedAt: SEPTEMBER_24_30_COMMISSION_RESEARCHED_AT,
});

const commissionIvSeptember28Notice = lateSeptemberNotice({
  publicationNumber: "2026/3091",
  publicationStart: "2026-09-25",
  publicationEnd: "2026-10-02",
  subject: "Convocazione 4° Commissione Consiliare Permanente.",
  sourceContentHash:
    "5664f02ecd0edb544711b691fbbb080732cb6e2e9c6cdea4f88f4052d9b225ba",
  documentSha256:
    "a8381207edd8c5ca1b7cacd2b3c006ebe4073ee3b22dd199fac616705031f23c",
  reviewedAt: SEPTEMBER_24_30_COMMISSION_RESEARCHED_AT,
});

const commissionIvSeptember24And25Notice = lateSeptemberNotice({
  publicationNumber: "2026/3097",
  publicationStart: "2026-09-25",
  publicationEnd: "2026-10-02",
  subject:
    "Convocazione 4° Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "4a6199e13ea5f62aff37318343b396776b6208511c9cdc12cc03d1b9eadaa708",
  documentSha256:
    "4f2d4c158f13f9239d1b5391f92315a7a7ef29a2e8769c8b04697f0a92f30b1d",
  reviewedAt: SEPTEMBER_24_30_COMMISSION_RESEARCHED_AT,
});

const commissionIiiSeptember29AndOctober1Notice = lateSeptemberNotice({
  publicationNumber: "2026/3129",
  publicationStart: "2026-09-28",
  publicationEnd: "2026-10-05",
  subject:
    "Convocazione 3° Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "62415093f67010fd438f1c50356797e45627e166ad510bb0dd4c3ff60b230539",
  documentSha256:
    "3bad1431481f91442b163c8476275d492807e42bf2bd80807961dd80d2e7a972",
  reviewedAt: SEPTEMBER_29_OCTOBER_1_COMMISSION_RESEARCHED_AT,
});

const commissionIvSeptember29And30Notice = lateSeptemberNotice({
  publicationNumber: "2026/3127",
  publicationStart: "2026-09-28",
  publicationEnd: "2026-10-05",
  subject:
    "Convocazione 4° Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "597162d76e5aa5f1c63f56847e6d96e6418f07263b3c32bb6738b7946d0e9b52",
  documentSha256:
    "a0138aeebec3e21db1a1b922f91886dd186bad25ffc56542076ecbbb147ae5ae",
  reviewedAt: SEPTEMBER_29_OCTOBER_1_COMMISSION_RESEARCHED_AT,
});

const commissionVOctober1And2Notice = lateSeptemberNotice({
  publicationNumber: "2026/3151",
  publicationStart: "2026-09-30",
  publicationEnd: "2026-10-07",
  subject:
    "Convocazione 5° Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "2f133ea15d7c0972572dff147299e6cdf337044a1cadfdaa0eaa872bc942a6e3",
  documentSha256:
    "22fda4e484df93fbc9983803b62e066a46201d094f601ee38cdcd2a730004000",
  reviewedAt: OCTOBER_1_6_COMMISSION_RESEARCHED_AT,
});

const commissionViOctober2Notice = lateSeptemberNotice({
  publicationNumber: "2026/3152",
  publicationStart: "2026-09-30",
  publicationEnd: "2026-10-07",
  subject: "Convocazione 6° Commissione Consiliare Permanente.",
  sourceContentHash:
    "057df91b8abf8c7a3fcf0752c049b2035310fca58087dbe11603e6b7d66c4643",
  documentSha256:
    "5e9df217a9c8310fc25597070b99e01776e5a2b3b0993ef937e5b06fa95a6d93",
  reviewedAt: OCTOBER_1_6_COMMISSION_RESEARCHED_AT,
});

const commissionIvOctober1And2Notice = lateSeptemberNotice({
  publicationNumber: "2026/3157",
  publicationStart: "2026-09-30",
  publicationEnd: "2026-10-07",
  subject:
    "Convocazione 4° Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "cd8e31c6f50d175d5a071f9c51c34c82589b1237b6675cf6c6b6f8c510a9c205",
  documentSha256:
    "6bbec3fb6360a5d8cfd40362d775e398bd0f4a80d41c49d5c375d8216bbc77d8",
  reviewedAt: OCTOBER_1_6_COMMISSION_RESEARCHED_AT,
});

const commissionIiiOctober5And6Notice = lateSeptemberNotice({
  publicationNumber: "2026/3190",
  publicationStart: "2026-10-01",
  publicationEnd: "2026-10-08",
  subject:
    "Convocazione 3° Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "e4746942f27d592cf2b3ce71705382bcd5935fe9203c5e28fe5d4bab0ba45b73",
  documentSha256:
    "5d607076e9146eaadb5bc23b83928c865e1007c010abbf77c6dacbdf4a17770d",
  reviewedAt: OCTOBER_1_6_COMMISSION_RESEARCHED_AT,
});

const commissionIiOctober5And6Notice = lateSeptemberNotice({
  publicationNumber: "2026/3197",
  publicationStart: "2026-10-02",
  publicationEnd: "2026-10-09",
  subject:
    "Convocazione 2° Commissione Consiliare Permanente. Calendario lavori.",
  sourceContentHash:
    "35477946eac942930eb5fc7be71afdc63505e07b4442416e703f6799f7d8e82e",
  documentSha256:
    "50dc729a39338b607925d93f7cf927a38ed75f88ec8ca8ebc7163a5166ae7cc1",
  reviewedAt: OCTOBER_1_6_COMMISSION_RESEARCHED_AT,
});

const commissionIvOctober5Notice = lateSeptemberNotice({
  publicationNumber: "2026/3198",
  publicationStart: "2026-10-02",
  publicationEnd: "2026-10-09",
  subject: "Convocazione 4° Commissione Consiliare Permanente.",
  sourceContentHash:
    "57af86ffd8640a7acf140edf2742e9b761022da32f8be076332c4e6145d2c090",
  documentSha256:
    "83fe0c8c9149f7fb01dd5ca0180d0c8d4decf59be9ef5c44a36baad7b1e6fbec",
  reviewedAt: OCTOBER_1_6_COMMISSION_RESEARCHED_AT,
});

const commissionVOctober12And13Notice = lateSeptemberNotice({
  publicationNumber: "2026/3262",
  publicationStart: "2026-10-09",
  publicationEnd: "2026-10-16",
  subject: "Convocazione seduta 5° Commissione Consiliare permanente.",
  sourceContentHash:
    "77c48da9bd24ef016efb6d91aee2111faaadfaaad94195f3ef7f8c01ac799928",
  documentSha256:
    "162b92486574751b01024336f282ec58496ae951bbec08c455d42480f2cf2cce",
  reviewedAt: OCTOBER_12_13_COMMISSION_SOURCE_REVIEWED_AT,
});

const councilOctober9DocumentUrl =
  "https://albo.tinnvision.cloud/allegati/2026_3221_1_X?ente=00301390795";
const councilOctober9DocumentSha256 =
  "83aea5a29ea10b1e32c08649c8f9fc9d3e8c45e1d015c6ea902ca6e2214a7c97";
const councilOctober9Candidate = requireCandidate({
  id: "albo-2026-3221",
  source: "Albo Pretorio Comune di Lamezia Terme",
  source_url: OFFICIAL_ALBO_URL,
  retrieved_at: OCTOBER_7_RESEARCHED_AT,
  publication_number: "2026/3221",
  publication_start: "2026-10-06",
  publication_end: "2026-10-08",
  act_type: "CONVOCAZIONE CONSIGLIO COMUNALE",
  subject: "Avviso seduta di Consiglio Comunale",
  document_url: councilOctober9DocumentUrl,
  content_hash:
    "0b6cb9a1d7d74d086dca4c7cc4c17ce3000bf2b5e2c1efd53f4c8f20a5c279f1",
  verification_status: "official_source_acquired",
  privacy_risk: "low",
  public_visibility: "publishable",
});
const councilOctober9Provenance: CouncilSessionV0Provenance = {
  noticeId: councilOctober9Candidate.id,
  publicationNumber: councilOctober9Candidate.publicationNumber,
  sourceLabel: councilOctober9Candidate.source.label,
  sourceUrl: councilOctober9Candidate.source.url,
  documentUrl: councilOctober9Candidate.source.documentUrl,
  archivedDocumentUrl: `/data/public/albo/documents/2026/${councilOctober9DocumentSha256}.pdf`,
  sourceContentHash: councilOctober9Candidate.source.contentHash,
  documentSha256: councilOctober9DocumentSha256,
  embeddedDocumentSha256: null,
  retrievedAt: councilOctober9Candidate.source.retrievedAt,
  reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
  sourceReviewStatus: "reviewed_against_later_official_source",
  supplementalEvidence: [
    {
      publicationNumber: "2026/3263",
      sourceLabel: "Albo Pretorio Comune di Lamezia Terme",
      sourceUrl:
        "https://albo.tinnvision.cloud/allegati/2026_3263_1_X?ente=00301390795",
      archivedDocumentUrl:
        "/data/public/albo/documents/2026/cfcb9e41a26ac25a2e48f034365cfee2cfe4b5ba1ac5b1fcff09e483caacc4a0.pdf",
      documentSha256:
        "cfcb9e41a26ac25a2e48f034365cfee2cfe4b5ba1ac5b1fcff09e483caacc4a0",
      retrievedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
      reviewedAt: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
      verificationNote:
        "Avviso ufficiale di seconda convocazione: attesta la mancanza del numero legale nella prima convocazione del 9 ottobre e ripropone per il 12 ottobre alle 10:30 i 18 punti non discussi e votati.",
    },
  ],
};

const councilCandidate = requireCandidate({
  id: "albo-2026-2673",
  source: "Albo Pretorio Comune di Lamezia Terme",
  source_url: OFFICIAL_ALBO_URL,
  retrieved_at: "2026-08-11T07:32:34.743Z",
  publication_number: "2026/2673",
  publication_start: "2026-08-10",
  publication_end: "2026-08-14",
  act_type: "CONVOCAZIONE CONSIGLIO COMUNALE",
  subject: "Avviso seduta di Consiglio Comunale.",
  document_url: null,
  content_hash:
    "31789ffe968c4991b8b066817d50b757920a36b0bc6f83bff5628f9012a4d108",
  verification_status: "official_source_acquired",
  privacy_risk: "low",
  public_visibility: "publishable",
});

const commissionProvenance: CouncilSessionV0Provenance = {
  noticeId: commissionCandidate.id,
  publicationNumber: commissionCandidate.publicationNumber,
  sourceLabel: commissionCandidate.source.label,
  sourceUrl: commissionCandidate.source.url,
  documentUrl: commissionCandidate.source.documentUrl,
  archivedDocumentUrl: COMMISSION_ARCHIVED_DOCUMENT_URL,
  sourceContentHash: commissionCandidate.source.contentHash,
  documentSha256:
    "842702b2044b4b6f9a7b21a65eac2ab59866ee3f321872e6b28fd481598be304",
  embeddedDocumentSha256:
    "3069388db15c43fdbf3cc980195f9c88ded602a6e9f8f89f358a006ce789096c",
  retrievedAt: commissionCandidate.source.retrievedAt,
  reviewedAt: SOURCE_REVIEWED_AT,
  sourceReviewStatus: "reviewed_against_official_attachment",
};

const commissionViProvenance: CouncilSessionV0Provenance = {
  noticeId: commissionViCandidate.id,
  publicationNumber: commissionViCandidate.publicationNumber,
  sourceLabel: commissionViCandidate.source.label,
  sourceUrl: commissionViCandidate.source.url,
  documentUrl: commissionViCandidate.source.documentUrl,
  archivedDocumentUrl: COMMISSION_VI_ARCHIVED_DOCUMENT_URL,
  sourceContentHash: commissionViCandidate.source.contentHash,
  documentSha256:
    "165152190ac39451d35caf5815bfb4d7d6d7ee66c20abe630c98b47d62858c72",
  embeddedDocumentSha256:
    "c09e7aacd7d22f77f8e72db5b5198203748b5f032dfd604b236f46fe8a28197d",
  retrievedAt: commissionViCandidate.source.retrievedAt,
  reviewedAt: COMMISSION_VI_RESEARCHED_AT,
  sourceReviewStatus: "reviewed_against_official_attachment",
};

const commissionIvEarlyProvenance: CouncilSessionV0Provenance = {
  noticeId: commissionIvEarlyCandidate.id,
  publicationNumber: commissionIvEarlyCandidate.publicationNumber,
  sourceLabel: commissionIvEarlyCandidate.source.label,
  sourceUrl: commissionIvEarlyCandidate.source.url,
  documentUrl: commissionIvEarlyCandidate.source.documentUrl,
  archivedDocumentUrl: COMMISSION_IV_EARLY_ARCHIVED_DOCUMENT_URL,
  sourceContentHash: commissionIvEarlyCandidate.source.contentHash,
  documentSha256:
    "365976826d174821dfcd69c4c02710fcc8eb324c24ccefe2549d3fce932abd0b",
  embeddedDocumentSha256:
    "d642b7171bc1494ffcdb500eb3e30fd88883fbb166f3ebcd80da83a03d32d768",
  retrievedAt: commissionIvEarlyCandidate.source.retrievedAt,
  reviewedAt: SEPTEMBER_COMMISSION_RESEARCHED_AT,
  sourceReviewStatus: "reviewed_against_official_attachment",
};

const commissionViSeptemberProvenance: CouncilSessionV0Provenance = {
  noticeId: commissionViSeptemberCandidate.id,
  publicationNumber: commissionViSeptemberCandidate.publicationNumber,
  sourceLabel: commissionViSeptemberCandidate.source.label,
  sourceUrl: commissionViSeptemberCandidate.source.url,
  documentUrl: commissionViSeptemberCandidate.source.documentUrl,
  archivedDocumentUrl: COMMISSION_VI_SEPTEMBER_ARCHIVED_DOCUMENT_URL,
  sourceContentHash: commissionViSeptemberCandidate.source.contentHash,
  documentSha256:
    "a1dad36522921833ac71b994a73032d3454227d0a2c00f57156a8d7059d94baf",
  embeddedDocumentSha256: null,
  retrievedAt: commissionViSeptemberCandidate.source.retrievedAt,
  reviewedAt: SEPTEMBER_COMMISSION_RESEARCHED_AT,
  sourceReviewStatus: "reviewed_against_official_attachment",
};

const commissionIvLaterProvenance: CouncilSessionV0Provenance = {
  noticeId: commissionIvLaterCandidate.id,
  publicationNumber: commissionIvLaterCandidate.publicationNumber,
  sourceLabel: commissionIvLaterCandidate.source.label,
  sourceUrl: commissionIvLaterCandidate.source.url,
  documentUrl: commissionIvLaterCandidate.source.documentUrl,
  archivedDocumentUrl: COMMISSION_IV_LATER_ARCHIVED_DOCUMENT_URL,
  sourceContentHash: commissionIvLaterCandidate.source.contentHash,
  documentSha256:
    "dee314eb1f7e9133848be4b48c1c0b5e06ddd60371a92acc40ef9e290a62e411",
  embeddedDocumentSha256: null,
  retrievedAt: commissionIvLaterCandidate.source.retrievedAt,
  reviewedAt: SEPTEMBER_COMMISSION_RESEARCHED_AT,
  sourceReviewStatus: "reviewed_against_official_attachment",
};

const commissionsIiiIvJointProvenance: CouncilSessionV0Provenance = {
  noticeId: commissionsIiiIvJointCandidate.id,
  publicationNumber: commissionsIiiIvJointCandidate.publicationNumber,
  sourceLabel: commissionsIiiIvJointCandidate.source.label,
  sourceUrl: commissionsIiiIvJointCandidate.source.url,
  documentUrl: commissionsIiiIvJointCandidate.source.documentUrl,
  archivedDocumentUrl: COMMISSIONS_III_IV_JOINT_ARCHIVED_DOCUMENT_URL,
  sourceContentHash: commissionsIiiIvJointCandidate.source.contentHash,
  documentSha256:
    "feb500c847880bf03ab1cd09190b961828f5b3873d60bea800e93367a3c74468",
  embeddedDocumentSha256: null,
  retrievedAt: commissionsIiiIvJointCandidate.source.retrievedAt,
  reviewedAt: SEPTEMBER_COMMISSION_RESEARCHED_AT,
  sourceReviewStatus: "reviewed_against_official_attachment",
};

const commissionIiiGuarantorProvenance: CouncilSessionV0Provenance = {
  noticeId: commissionIiiGuarantorCandidate.id,
  publicationNumber: commissionIiiGuarantorCandidate.publicationNumber,
  sourceLabel: commissionIiiGuarantorCandidate.source.label,
  sourceUrl: commissionIiiGuarantorCandidate.source.url,
  documentUrl: commissionIiiGuarantorCandidate.source.documentUrl,
  archivedDocumentUrl: COMMISSION_III_GUARANTOR_ARCHIVED_DOCUMENT_URL,
  sourceContentHash: commissionIiiGuarantorCandidate.source.contentHash,
  documentSha256:
    "b3f2d6a2b5884cd5e17b77b03289abeff7ab1f9994d7b70aa0d66ade22abdb09",
  embeddedDocumentSha256: null,
  retrievedAt: commissionIiiGuarantorCandidate.source.retrievedAt,
  reviewedAt: MID_SEPTEMBER_COMMISSION_RESEARCHED_AT,
  sourceReviewStatus: "reviewed_against_official_attachment",
};

const commissionIvMidSeptemberProvenance: CouncilSessionV0Provenance = {
  noticeId: commissionIvMidSeptemberCandidate.id,
  publicationNumber: commissionIvMidSeptemberCandidate.publicationNumber,
  sourceLabel: commissionIvMidSeptemberCandidate.source.label,
  sourceUrl: commissionIvMidSeptemberCandidate.source.url,
  documentUrl: commissionIvMidSeptemberCandidate.source.documentUrl,
  archivedDocumentUrl: COMMISSION_IV_MID_SEPTEMBER_ARCHIVED_DOCUMENT_URL,
  sourceContentHash: commissionIvMidSeptemberCandidate.source.contentHash,
  documentSha256:
    "671bbd99e42677437d3c2b424d2ffd1794c8b1195efbf867591e3550480d31d1",
  embeddedDocumentSha256: null,
  retrievedAt: commissionIvMidSeptemberCandidate.source.retrievedAt,
  reviewedAt: MID_SEPTEMBER_COMMISSION_RESEARCHED_AT,
  sourceReviewStatus: "reviewed_against_official_attachment",
};

const commissionIiiMidSeptemberProvenance: CouncilSessionV0Provenance = {
  noticeId: commissionIiiMidSeptemberCandidate.id,
  publicationNumber: commissionIiiMidSeptemberCandidate.publicationNumber,
  sourceLabel: commissionIiiMidSeptemberCandidate.source.label,
  sourceUrl: commissionIiiMidSeptemberCandidate.source.url,
  documentUrl: commissionIiiMidSeptemberCandidate.source.documentUrl,
  archivedDocumentUrl: COMMISSION_III_MID_SEPTEMBER_ARCHIVED_DOCUMENT_URL,
  sourceContentHash: commissionIiiMidSeptemberCandidate.source.contentHash,
  documentSha256:
    "3de7a9e3185b36116474d8ecb3bed1c425b7395af5e85c9bb83bb16ca082e8d0",
  embeddedDocumentSha256: null,
  retrievedAt: commissionIiiMidSeptemberCandidate.source.retrievedAt,
  reviewedAt: MID_SEPTEMBER_COMMISSION_RESEARCHED_AT,
  sourceReviewStatus: "reviewed_against_official_attachment",
};

const councilProvenance: CouncilSessionV0Provenance = {
  noticeId: councilCandidate.id,
  publicationNumber: councilCandidate.publicationNumber,
  sourceLabel: councilCandidate.source.label,
  sourceUrl: councilCandidate.source.url,
  documentUrl: null,
  archivedDocumentUrl: null,
  sourceContentHash: councilCandidate.source.contentHash,
  documentSha256: null,
  embeddedDocumentSha256: null,
  retrievedAt: councilCandidate.source.retrievedAt,
  reviewedAt: COUNCIL_CONTEXT_RESEARCHED_AT,
  sourceReviewStatus: "reviewed_against_later_official_source",
  supplementalEvidence: [
    {
      publicationNumber: "2026/2755",
      sourceLabel: "Albo Pretorio Comune di Lamezia Terme",
      sourceUrl: COUNCIL_SESSION_EVIDENCE_URL,
      // Preserve the digest of the evidence originally checked. The file at
      // the same official URL changed on 31 August (5f71014e).
      archivedDocumentUrl: null,
      documentSha256:
        "e008e83a4d7ae0a4672146b73ebc62e64d565a26eeb043cafaf9e45d92ecf2c5",
      retrievedAt: COUNCIL_CONTEXT_RESEARCHED_AT,
      reviewedAt: COUNCIL_CONTEXT_RESEARCHED_AT,
      verificationNote:
        "La determinazione conferma la seduta del 13 agosto 2026 e l’approvazione di uno specifico debito fuori bilancio. Non documenta orario, ordine del giorno completo, presenze o tutte le votazioni. La copia verificata all’epoca non è più disponibile nell’archivio del portale.",
    },
    {
      publicationNumber: "2026/2829",
      sourceLabel: "Albo Pretorio Comune di Lamezia Terme",
      sourceUrl:
        "https://albo.tinnvision.cloud/allegati/2026_2829_19_ALLEG?ente=00301390795",
      archivedDocumentUrl:
        "/data/public/albo/documents/2026/c520a61b989b9d54bffd4f84a8dc12b43723e553b83dda97f2dda91786e17d02.pdf",
      documentSha256:
        "c520a61b989b9d54bffd4f84a8dc12b43723e553b83dda97f2dda91786e17d02",
      retrievedAt: "2026-09-03T18:34:57.880Z",
      reviewedAt: "2026-12-04T09:23:15Z",
      verificationNote:
        "Delibera del Consiglio n. 66 del 13 agosto 2026: approva il ripiano parziale delle perdite di SA.CAL. e l’utilizzo del fondo per le società partecipate. La delibera non attesta un pagamento.",
    },
    {
      publicationNumber: "2026/2830",
      sourceLabel: "Albo Pretorio Comune di Lamezia Terme",
      sourceUrl:
        "https://albo.tinnvision.cloud/allegati/2026_2830_13_ALLEG?ente=00301390795",
      archivedDocumentUrl:
        "/data/public/albo/documents/2026/4a68a39c72ad72032f60d956a05b70a8b6eadeef2a9972800f281dbe0edb214c.pdf",
      documentSha256:
        "4a68a39c72ad72032f60d956a05b70a8b6eadeef2a9972800f281dbe0edb214c",
      retrievedAt: "2026-09-03T18:34:57.880Z",
      reviewedAt: "2026-12-04T09:23:15Z",
      verificationNote:
        "Delibera del Consiglio n. 67 del 13 agosto 2026: approva l’assestamento generale di bilancio 2026 e la salvaguardia degli equilibri. Non sostituisce il verbale della seduta.",
    },
  ],
};

const commissionAgenda = [
  "Esame della proposta di deliberazione del Consiglio comunale n. 2259 del 6 agosto 2026: assestamento generale di bilancio e salvaguardia degli equilibri per l'esercizio 2026.",
  "Esame delle proposte di deliberazione del Consiglio comunale relative a debiti fuori bilancio derivanti da sentenze esecutive.",
] as const;

function commissionSession(
  date: "2026-08-10" | "2026-08-11",
): CouncilSessionV0 {
  const italianDate =
    date === "2026-08-10" ? "10 agosto 2026" : "11 agosto 2026";
  const documentUrl = commissionCandidate.source.documentUrl ?? undefined;

  return {
    id: `albo-2026-2648-commissione-ii-${date}`,
    kind: "commission",
    isDemoFixture: false,
    provenance: commissionProvenance,
    contextResearch: commissionContextResearch,
    title: {
      key: "title",
      label: "Titolo",
      value: `II Commissione consiliare permanente — seduta del ${italianDate}`,
      sourceStatus: "verificato",
      sourceUrl: documentUrl,
      limit:
        "Titolo normalizzato dalla convocazione ufficiale; la fonte identifica la II Commissione come Servizi economici e finanziari.",
    },
    scheduledAt: {
      key: "scheduledAt",
      label: "Data e ora",
      value: `${date}T09:30:00+02:00`,
      sourceStatus: "verificato",
      sourceUrl: documentUrl,
      limit:
        "Data e ora trascritte dall'allegato ufficiale; indicano la programmazione, non provano lo svolgimento.",
    },
    sessionStatus: {
      key: "sessionStatus",
      label: "Stato seduta",
      value: "non_verificata",
      sourceStatus: "parziale",
      sourceUrl: documentUrl,
      limit:
        "La convocazione documenta la seduta programmata; non è stata collegata una fonte che ne confermi lo svolgimento o l'eventuale rinvio.",
    },
    agenda: {
      key: "agenda",
      label: "Ordine del giorno",
      value: commissionAgenda,
      sourceStatus: "verificato",
      sourceUrl: documentUrl,
      limit:
        "Sintesi fedele dei due punti riportati nell'allegato; per formulazione completa e riferimenti normativi consultare il documento originale.",
    },
    sourceLink: {
      key: "sourceLink",
      label: "Fonte",
      value: "Apri la convocazione nell'Albo ufficiale",
      sourceStatus: "verificato",
      sourceUrl: documentUrl,
      limit: `Pubblicazione ${commissionCandidate.publicationNumber}; copia acquisita e verificata tramite hash nel repository.`,
    },
    liveStreaming: {
      key: "liveStreaming",
      label: "Streaming live",
      value: null,
      sourceStatus: "assente",
      sourceUrl: documentUrl,
      limit:
        "Non rilevato nella convocazione consultata; ciò non esclude che possa essere stato comunicato su un altro canale.",
    },
    recording: {
      key: "recording",
      label: "Registrazione",
      value: null,
      sourceStatus: "assente",
      sourceUrl: documentUrl,
      limit:
        "Non rilevata nella fonte monitorata; nessuna conclusione viene tratta sulla disponibilità complessiva di registrazioni.",
    },
    minutesOrReport: {
      key: "minutesOrReport",
      label: "Verbale o resoconto",
      value: null,
      sourceStatus: "assente",
      sourceUrl: documentUrl,
      limit:
        "Non rilevato nella convocazione; verbali o resoconti successivi richiedono una ricerca separata nelle fonti istituzionali.",
    },
    lastCheckedAt: {
      key: "lastCheckedAt",
      label: "Ultimo controllo",
      value: SOURCE_REVIEWED_AT,
      sourceStatus: "verificato",
      sourceUrl: documentUrl,
      limit:
        "Controllo della copia ufficiale archiviata; future modifiche o nuove pubblicazioni non sono incluse automaticamente in questa scheda revisionata.",
    },
    dataLimits: {
      key: "dataLimits",
      label: "Limiti del dato",
      value: [
        "La stessa convocazione programma due sedute, il 10 e l'11 agosto 2026 alle 09:30.",
        "La scheda non certifica svolgimento, presenze, esiti o completezza storica.",
        "Streaming, registrazione e verbale sono indicati come non rilevati nella fonte consultata, non come inesistenti.",
      ],
      sourceStatus: "parziale",
      sourceUrl: documentUrl,
      limit:
        "Prima tranche editoriale basata su un solo avviso ufficiale; la copertura delle Commissioni non è completa.",
    },
  };
}

const commissionViAgenda = [
  "Denominazione comunale d'origine (De.Co.).",
  "Regolamento chioschi.",
] as const;

function commissionViSession(
  date: "2026-09-01" | "2026-09-04",
): CouncilSessionV0 {
  const italianDate =
    date === "2026-09-01" ? "1 settembre 2026" : "4 settembre 2026";
  const documentUrl = commissionViCandidate.source.documentUrl ?? undefined;

  return {
    id: `albo-2026-2788-commissione-vi-${date}`,
    kind: "commission",
    isDemoFixture: false,
    provenance: commissionViProvenance,
    contextResearch: commissionViContextResearch,
    title: {
      key: "title",
      label: "Titolo",
      value: `VI Commissione consiliare permanente — seduta del ${italianDate}`,
      sourceStatus: "verificato",
      sourceUrl: documentUrl,
      limit:
        "Titolo normalizzato dalla convocazione ufficiale; la fonte identifica la VI Commissione come Sviluppo economico ed attività produttive.",
    },
    scheduledAt: {
      key: "scheduledAt",
      label: "Data e ora",
      value: `${date}T12:00:00+02:00`,
      sourceStatus: "verificato",
      sourceUrl: documentUrl,
      limit:
        "Data e ora trascritte dall'allegato ufficiale; indicano la programmazione, non provano lo svolgimento.",
    },
    sessionStatus: {
      key: "sessionStatus",
      label: "Stato seduta",
      value: "non_verificata",
      sourceStatus: "parziale",
      sourceUrl: documentUrl,
      limit:
        "La convocazione documenta la seduta programmata; non è stata collegata una fonte che ne confermi lo svolgimento o l'eventuale rinvio.",
    },
    agenda: {
      key: "agenda",
      label: "Ordine del giorno",
      value: commissionViAgenda,
      sourceStatus: "verificato",
      sourceUrl: documentUrl,
      limit:
        "Trascrizione fedele dei due punti riportati nell'allegato ufficiale; non documenta discussione, votazioni o esiti.",
    },
    sourceLink: {
      key: "sourceLink",
      label: "Fonte",
      value: "Apri il calendario ufficiale della VI Commissione",
      sourceStatus: "verificato",
      sourceUrl: documentUrl,
      limit: `Pubblicazione ${commissionViCandidate.publicationNumber}; copia acquisita e verificata tramite hash nel repository.`,
    },
    liveStreaming: {
      key: "liveStreaming",
      label: "Streaming live",
      value: null,
      sourceStatus: "assente",
      sourceUrl: documentUrl,
      limit:
        "Non rilevato nella convocazione consultata; ciò non esclude che possa essere comunicato su un altro canale.",
    },
    recording: {
      key: "recording",
      label: "Registrazione",
      value: null,
      sourceStatus: "assente",
      sourceUrl: documentUrl,
      limit:
        "Non rilevata nella fonte monitorata; nessuna conclusione viene tratta sulla disponibilità complessiva di registrazioni.",
    },
    minutesOrReport: {
      key: "minutesOrReport",
      label: "Verbale o resoconto",
      value: null,
      sourceStatus: "assente",
      sourceUrl: documentUrl,
      limit:
        "Non rilevato nella convocazione; verbali o resoconti successivi richiedono una ricerca separata nelle fonti istituzionali.",
    },
    lastCheckedAt: {
      key: "lastCheckedAt",
      label: "Ultimo controllo",
      value: COMMISSION_VI_RESEARCHED_AT,
      sourceStatus: "verificato",
      sourceUrl: documentUrl,
      limit:
        "Controllo della copia ufficiale archiviata e ricerca contestuale iniziale; nuovi collegamenti saranno verificati in prossimità e dopo la seduta.",
    },
    dataLimits: {
      key: "dataLimits",
      label: "Limiti del dato",
      value: [
        "La stessa convocazione programma due sedute, il 1° e il 4 settembre 2026 alle 12:00.",
        "La sede non è indicata nell'allegato ufficiale e non viene inferita.",
        "La scheda non certifica svolgimento, presenze, esiti o completezza storica.",
        "Streaming, registrazione e verbale sono indicati come non rilevati nella fonte consultata, non come inesistenti.",
        "Non sono emersi collegamenti editoriali sufficientemente precisi al primo controllo.",
      ],
      sourceStatus: "parziale",
      sourceUrl: documentUrl,
      limit:
        "Prima verifica basata sul calendario ufficiale; la ricerca di copertura sarà ripetuta durante la finestra attiva.",
    },
  };
}

interface SeptemberCommissionSessionInput {
  id: string;
  title: string;
  scheduledAt: string;
  agenda: readonly string[];
  candidate: InstitutionalSessionCandidate;
  provenance: CouncilSessionV0Provenance;
  contextResearch: CouncilSessionV0ContextResearch;
  sourceLinkLabel: string;
  calendarSummary: string;
  venue?: string;
  secondConvocationAt?: string;
}

function septemberCommissionSession({
  id,
  title,
  scheduledAt,
  agenda,
  candidate,
  provenance,
  contextResearch,
  sourceLinkLabel,
  calendarSummary,
  venue,
  secondConvocationAt,
}: SeptemberCommissionSessionInput): CouncilSessionV0 {
  const documentUrl = candidate.source.documentUrl ?? undefined;
  const hasContextMatches =
    contextResearch.articles.length > 0 || contextResearch.media.length > 0;

  return {
    id,
    kind: candidate.kind,
    ...(venue ? { venue } : {}),
    ...(secondConvocationAt ? { secondConvocationAt } : {}),
    isDemoFixture: false,
    provenance,
    contextResearch,
    title: {
      key: "title",
      label: "Titolo",
      value: title,
      sourceStatus: "verificato",
      sourceUrl: documentUrl,
      limit:
        "Titolo normalizzato dalla denominazione dell'organo e dalla data riportate nella convocazione ufficiale.",
    },
    scheduledAt: {
      key: "scheduledAt",
      label: "Data e ora",
      value: scheduledAt,
      sourceStatus: "verificato",
      sourceUrl: documentUrl,
      limit:
        "Data e ora trascritte dall'allegato ufficiale; indicano la programmazione, non provano lo svolgimento.",
    },
    sessionStatus: {
      key: "sessionStatus",
      label: "Stato seduta",
      value: "non_verificata",
      sourceStatus: "parziale",
      sourceUrl: documentUrl,
      limit:
        "La convocazione documenta la seduta programmata; non è stata collegata una fonte istituzionale che ne confermi lo svolgimento o l'eventuale rinvio.",
    },
    agenda: {
      key: "agenda",
      label: "Ordine del giorno",
      value: agenda,
      sourceStatus: "verificato",
      sourceUrl: documentUrl,
      limit:
        candidate.kind === "council"
          ? "Sintesi per punto dell’ordine del giorno ufficiale; il PDF conserva la formulazione integrale. I punti non documentano discussione, votazioni o esiti."
          : "Trascrizione fedele dei punti riportati nell'allegato ufficiale; non documenta discussione, votazioni o esiti.",
    },
    sourceLink: {
      key: "sourceLink",
      label: "Fonte",
      value: sourceLinkLabel,
      sourceStatus: "verificato",
      sourceUrl: documentUrl,
      limit: provenance.archivedDocumentUrl
        ? `Pubblicazione ${candidate.publicationNumber}; copia acquisita e verificata tramite hash nel repository.`
        : `Pubblicazione ${candidate.publicationNumber}; allegato ufficiale controllato, non ripubblicato. La disponibilità dipende dall’Albo comunale.`,
    },
    liveStreaming: {
      key: "liveStreaming",
      label: "Streaming live",
      value: null,
      sourceStatus: "assente",
      sourceUrl: documentUrl,
      limit:
        "Non rilevato nella convocazione né nei canali controllati; ciò non equivale a dichiararne l'inesistenza.",
    },
    recording: {
      key: "recording",
      label: "Registrazione",
      value: null,
      sourceStatus: "assente",
      sourceUrl: documentUrl,
      limit:
        "Non rilevata nella fonte istituzionale o nella ricerca editoriale; richiede ulteriori controlli nella finestra attiva.",
    },
    minutesOrReport: {
      key: "minutesOrReport",
      label: "Verbale o resoconto",
      value: null,
      sourceStatus: "assente",
      sourceUrl: documentUrl,
      limit:
        "Non rilevato nella convocazione; verbali o resoconti successivi richiedono una ricerca separata nelle fonti istituzionali.",
    },
    lastCheckedAt: {
      key: "lastCheckedAt",
      label: "Ultimo controllo",
      value: contextResearch.checkedAt,
      sourceStatus: "verificato",
      sourceUrl: documentUrl,
      limit: provenance.archivedDocumentUrl
        ? "Controllo dell'allegato ufficiale, della copia archiviata e delle fonti di contesto; la ricerca prosegue durante la finestra attiva."
        : "Controllo dell'allegato ufficiale e delle fonti di contesto; la ricerca prosegue durante la finestra attiva.",
    },
    dataLimits: {
      key: "dataLimits",
      label: "Limiti del dato",
      value: [
        calendarSummary,
        venue
          ? `Sede indicata nella convocazione ufficiale: ${venue}.`
          : "La sede non è indicata nell'allegato ufficiale e non viene inferita.",
        "La scheda non certifica svolgimento, presenze, esiti o completezza storica.",
        "Streaming, registrazione e verbale sono indicati come non rilevati, non come inesistenti.",
        hasContextMatches
          ? "I collegamenti di contesto non certificano svolgimento, audizioni, votazioni o esiti della seduta."
          : "Non sono emersi collegamenti editoriali sufficientemente precisi al controllo corrente.",
      ],
      sourceStatus: "parziale",
      sourceUrl: documentUrl,
      limit:
        "Verifica basata sulla convocazione ufficiale e su una ricerca contestuale ancora aperta.",
    },
  };
}

const streetArtAgenda = [
  "Regolamento comunale per la promozione della Street Art.",
] as const;

const commissionVNovember27Agenda = [
  "Regolamenti in itinere. Programmazione lavori.",
] as const;

const commissionIIINovember30Agenda = [
  "Mozione prot. n. 76026/26 avente ad oggetto: avvio della prima microforesta urbana e sviluppo del progetto ‘Lamezia Respira’. Audizione del funzionario arch. Gioacchino Miriello.",
] as const;

const commissionIVNovember30Agenda = [
  "Regolamento per la disciplina delle arti di strada.",
] as const;

const commissionIVDecember1Agenda = [
  "Proposta di Deliberazione di C.C. n. 2209 del 30/07/2026 ad oggetto: ‘Affidamenti in house alla Lamezia Multiservizi dei servizi di trasporto scolastico e complementari’.",
] as const;

const commissionIVDecember2Agenda = [
  "Proposta di deliberazione di C.C. n. 2209 del 30/07/2026 ad oggetto: affidamenti in house alla Lamezia Multiservizi dei servizi di trasporto scolastico e complementari. Audizione della dott.ssa Lucia Molinaro.",
] as const;

const commissionIVDecember3Agenda = [
  "Regolamento per la disciplina delle arti di strada.",
] as const;

const commissionIVDecember9To11Agenda = [
  "Regolamento per la disciplina delle arti di strada.",
  "Eventi sportivi del cartellone natalizio. Audizione dell'assessore allo Sport dott. Salvatore Pirelli.",
  "Avviso pubblico per l'assegnazione d'uso delle palestre scolastiche comunali: stato dell'arte. Audizione del dirigente di Settore ing. Pasqualino Nicotera.",
] as const;

const commissionVNovember30Agenda = [
  "Lavori di riqualificazione dell’ex Cinema Teatro Grandinetti di Sambiase. Audizione del Dirigente di settore Ing. Pasqualino Nicotera.",
] as const;

const commissionVDecember1Agenda = [
  "Regolamento per la monetizzazione sostitutiva della cessione di aree destinate a standard urbanistici. Audizione del Pian. Ter. Arch. Antonio Ruberto.",
] as const;

const commissionVDecember2Agenda = [
  "Regolamento per la monetizzazione sostitutiva della cessione di aree destinate a standard urbanistici.",
] as const;

const commissionVDecember3Agenda = [
  "Regolamento per l'applicazione delle sanzioni pecuniarie amministrative in materia edilizia previste dal D.P.R. 380/2001 e ss.mm. e ii.",
] as const;

const electricChargingInfrastructureAgenda = [
  "Regolamento per l’installazione e la gestione di infrastrutture di ricarica per veicoli elettrici ad accesso pubblico.",
] as const;

const commissionVIDecember1Agenda = [
  "Proposta prot. n. 88625/2026: nuova istituzione dell’isola pedonale su Corso Numistrano nel periodo delle festività natalizie, dal 1° dicembre 2026 al 6 gennaio 2027. Audizione dell’assessore Tranquillo Paradiso.",
] as const;

const decoAgenda = ["Denominazione comunale d'origine (De.Co.)."] as const;

const sportDisabilityAgenda = [
  "Progetto Sport e Disabilità. Audizione dell'assessore al ramo Gennaro Gianturco.",
] as const;

const disabilityGuarantorAgenda = [
  'Regolamento per l\'istituzione della figura del "Garante delle persone con disabilità".',
] as const;

const schoolTransportAgenda = [
  "Trasporto Pubblico Scolastico Locale. Audizione del dirigente della Lamezia Multiservizi, ing. Alessandro Vescio.",
] as const;

const municipalNurseriesAgenda = [
  "Asili Nido Comunali. Audizione dell'assessore al ramo Gennaro Gianturco.",
] as const;

const streetArtIcicaAgenda = [
  "Regolamento comunale per la promozione della Street Art. Audizione dell'Associazione Icica.",
] as const;

const commissionPresidentElectionAgenda = ["Elezione del Presidente."] as const;

const courtJudgmentDebtsAgenda = [
  "Esame delle proposte di debiti fuori bilancio derivanti da sentenze esecutive.",
] as const;

const internalControlsAgenda = [
  "Regolamento Controlli Interni. Audizione del Segretario Generale avv. Simona Provenzano e del dirigente del Settore Economico-Finanziario dott.ssa Nadia Aiello.",
] as const;

const taxiRegulationAgenda = [
  "Informativa sulla proposta del nuovo Regolamento Taxi comunale.",
] as const;

const legalDisputesAgenda = [
  "Trattazione della richiesta relativa allo studio e all'esame delle vertenze. Audizione del dirigente del Settore Avvocatura dott.ssa Alessandra Belvedere.",
] as const;

const workPlanningAgenda = ["Programmazione lavori."] as const;

const wasteAbandonmentMotionAgenda = [
  'Mozione prot. n. 71796/2026: "Interventi urgenti di bonifica, sicurezza, controllo e contrasto all\'abbandono dei rifiuti in località Serra e località Annunziata".',
] as const;

const municipalAssetsRegulationAgenda = [
  "Regolamento sulla gestione e valorizzazione dei beni comunali.",
] as const;

const roadNetworkWorksRulesAgenda = [
  "Disciplinare per interventi sulla rete stradale.",
] as const;

const streetArtGiuliaUrbanaAgenda = [
  "Regolamento comunale per la promozione della Street Art. Audizione del sig. Giacomo Marinaro, curatore e direttore artistico del progetto Giulia Urbana.",
] as const;

const hillsideWasteCollectionAgenda = [
  "Servizio raccolta rifiuti nelle zone collinari e montane. Audizione del dirigente della Lamezia Multiservizi ing. Alessandro Vescio e del dirigente di Settore ing. Francesco Esposito.",
] as const;

const wasteAbandonmentMeasuresAgenda = [
  "Misure di contrasto all'abbandono di rifiuti. Audizione del Vicecomandante Ten. Col. Aldo Rubino.",
] as const;

const schoolClimateMotionAgenda = [
  "Mozione prot. n. 68544/2026: tutela della salute e del benessere della comunità scolastica e piano di adeguamento climatico degli edifici scolastici comunali.",
] as const;

const municipalNurseriesAndSchoolMealsTariffsAgenda = [
  "Determinazione delle tariffe per i servizi asili nido comunali e refezione scolastica. Audizione dell'assessore Gennaro Gianturco.",
] as const;

const proximityMarketSantEufemiaAgenda = [
  "Proposta prot. n. 74657/2026: avvio sperimentale di un mercato di prossimità nella zona di Sant'Eufemia Vetere.",
] as const;

const multiYearFinancialRebalancingAgenda = [
  "Aggiornamento sul piano di riequilibrio finanziario pluriennale dell'Ente. Audizione dell'assessore al ramo dott.ssa Maria Nardo.",
] as const;

const councilOctober9Agenda = [
  "Comunicazioni del Presidente sull'intervenuta approvazione dei verbali delle sedute del 10, 17, 21 e 30 luglio 2026 e del 13 agosto 2026.",
  "Nomina del Collegio dei Revisori per il triennio 2026–2029.",
  "Regolamento sui Controlli Interni.",
  "Riconoscimento del debito fuori bilancio derivante dalla sentenza n. 616/26 del Tribunale di Lamezia Terme.",
  "Riconoscimento del debito fuori bilancio derivante dalla sentenza n. 917/25 del Tribunale di Lamezia Terme.",
  "Riconoscimento del debito fuori bilancio derivante dalla sentenza n. 826/24 della Commissione di Giustizia Tributaria di primo grado, II sezione di Catanzaro.",
  "Riconoscimento del debito fuori bilancio derivante dalla sentenza n. 889/26 del Tribunale di Lamezia Terme.",
  "Mozione sulla tutela della salute e del benessere della comunità scolastica, la valutazione del posticipo delle attività didattiche e il piano di adeguamento climatico degli edifici scolastici comunali.",
  "Mozione su manutenzione, igiene urbana, riqualificazione e messa in sicurezza del Rione Timpone.",
  "Mozione sulla procedura di mobilità per agenti di Polizia Locale e sul rafforzamento dell'organico.",
  'Interrogazione sul ruolo strategico di Lamezia Terme nel progetto regionale "Città-Territorio dei Due Mari Catanzaro-Lamezia".',
  'Interrogazione sulla delocalizzazione della base operativa dei Canadair da Lamezia Terme a Crotone nell\'ambito del CIS "Volare".',
  "Interrogazione sul progetto della passerella ciclopedonale tra Marinella e Gizzeria Lido, sul ripristino di via Antonio Cappelli e sulla messa in sicurezza della SS18.",
  'Interrogazione sulla crisi organizzativa e assistenziale del presidio ospedaliero "Giovanni Paolo II".',
  "Interrogazione sull'area di accesso al Cimitero di Sant'Eufemia Lamezia e sul servizio di custodia.",
  "Interrogazione sui Tirocinanti di inclusione sociale (TIS), sulle misure regionali e sul completamento del percorso occupazionale degli idonei.",
  "Interrogazione sull'area giochi presso la scuola Nicholas Green.",
  "Interrogazione sullo stato del Cimitero di Sambiase e sugli interventi di manutenzione e messa in sicurezza.",
  "Interrogazione sulla frazione Caronte, il PTE, l'area camper, il progetto della piazza e la pulizia del torrente Bagni.",
  "Interrogazione sullo stato manutentivo del Cimitero di Nicastro.",
  "Interrogazione su San Teodoro-Piedichiusa, il nuovo parco, il torrente Niola/Piedichiusa, via SS. Salvatore e via dei Normanni.",
] as const;

const councilOctober9Session: CouncilSessionV0 = {
  id: "albo-2026-3221-consiglio-comunale-2026-10-09",
  kind: "council",
  isDemoFixture: false,
  provenance: councilOctober9Provenance,
  contextResearch: councilOctober9ContextResearch,
  title: {
    key: "title",
    label: "Titolo",
    value: "Consiglio comunale — seduta del 9 ottobre 2026",
    sourceStatus: "verificato",
    sourceUrl: councilOctober9DocumentUrl,
    limit:
      "Titolo normalizzato dall'organo e dalla prima convocazione riportati nell'allegato ufficiale.",
  },
  scheduledAt: {
    key: "scheduledAt",
    label: "Data e ora",
    value: "2026-10-09T09:30:00+02:00",
    sourceStatus: "verificato",
    sourceUrl: councilOctober9DocumentUrl,
    limit:
      "Prima convocazione trascritta dall'allegato ufficiale; la seconda convocazione è fissata al 12 ottobre 2026 alle 10:30.",
  },
  sessionStatus: {
    key: "sessionStatus",
    label: "Stato seduta",
    value: "sospesa",
    sourceStatus: "verificato",
    sourceUrl:
      "https://albo.tinnvision.cloud/allegati/2026_3263_1_X?ente=00301390795",
    limit:
      "L'avviso ufficiale 2026/3263 attesta che la prima convocazione si è tenuta ma è stata sospesa per mancanza del numero legale e che i 18 punti non discussi e votati sono passati alla seconda convocazione del 12 ottobre; non è un verbale completo della seduta.",
  },
  agenda: {
    key: "agenda",
    label: "Ordine del giorno",
    value: councilOctober9Agenda,
    sourceStatus: "verificato",
    sourceUrl: councilOctober9DocumentUrl,
    limit:
      "Sintesi fedele dei 21 punti dell'allegato ufficiale; per protocolli, riferimenti e formulazione integrale consultare il documento.",
  },
  sourceLink: {
    key: "sourceLink",
    label: "Fonte",
    value: "Apri la convocazione ufficiale del Consiglio comunale",
    sourceStatus: "verificato",
    sourceUrl: councilOctober9DocumentUrl,
    limit:
      "Pubblicazione 2026/3221; copia acquisita e verificata tramite SHA-256 nel repository.",
  },
  liveStreaming: {
    key: "liveStreaming",
    label: "Streaming live",
    value: null,
    sourceStatus: "assente",
    sourceUrl: councilOctober9DocumentUrl,
    limit:
      "Non rilevato nella fonte istituzionale; il replay editoriale di City One resta nella sezione contestuale e non valorizza questo campo.",
  },
  recording: {
    key: "recording",
    label: "Registrazione",
    value: null,
    sourceStatus: "assente",
    sourceUrl: councilOctober9DocumentUrl,
    limit:
      "Non rilevata nella fonte istituzionale; il replay editoriale di City One non viene trattato come registrazione ufficiale.",
  },
  minutesOrReport: {
    key: "minutesOrReport",
    label: "Verbale o resoconto",
    value: null,
    sourceStatus: "assente",
    sourceUrl: councilOctober9DocumentUrl,
    limit:
      "Non rilevato nella convocazione; eventuali pubblicazioni successive richiedono un controllo separato.",
  },
  lastCheckedAt: {
    key: "lastCheckedAt",
    label: "Ultimo controllo",
    value: COUNCIL_OCTOBER_9_CONTEXT_RESEARCHED_AT,
    sourceStatus: "verificato",
    sourceUrl: councilOctober9DocumentUrl,
    limit:
      "Controllo dell'allegato ufficiale, della copia archiviata e delle fonti contestuali; la finestra di ricerca resta aperta.",
  },
  dataLimits: {
    key: "dataLimits",
    label: "Limiti del dato",
    value: [
      "La prima convocazione è fissata al 9 ottobre 2026 alle 09:30; la seconda al 12 ottobre alle 10:30.",
      'La sede indicata è la Sala Consiliare "Renato Luisi", in via Sen. Arturo Perugini.',
      "L'avviso ufficiale 2026/3263 attesta lo svolgimento parziale e la sospensione per mancanza del numero legale, con passaggio alla seconda convocazione dei 18 punti non discussi e votati; non costituisce un verbale completo.",
      "Streaming istituzionale, registrazione istituzionale e verbale sono indicati come non rilevati, non come inesistenti.",
      "I ventiquattro articoli collegati, inclusi sei resoconti tra il 9 e il 10 ottobre, sei articoli sulla nota USB Taxi relativa al 12 ottobre, tre approfondimenti dell'11 ottobre, due resoconti del 12 ottobre e il resoconto NtaCalabria del 13 ottobre sulla seconda convocazione, oltre a due articoli del 13 ottobre classificati `agenda_item` sulla stessa nota relativa alla mozione per il rione Timpone, restano fonti editoriali e non valorizzano campi, presenze, votazioni o risultati ufficiali.",
      "Gli otto collegamenti audiovisivi di City One e LameziaTerme.it, inclusi sei live stream, un estratto e un'intervista, sono fonti editoriali esterne: non certificano programmazione istituzionale, completezza, presenze, votazioni o risultati.",
    ],
    sourceStatus: "parziale",
    sourceUrl: councilOctober9DocumentUrl,
    limit:
      "Verifica basata sulla convocazione ufficiale, sull'avviso ufficiale di seconda convocazione e su una ricerca contestuale ancora aperta.",
  },
};

const councilVerifiedSession: CouncilSessionV0 = {
  id: "albo-2026-2673-consiglio-comunale",
  kind: "council",
  isDemoFixture: false,
  provenance: councilProvenance,
  contextResearch: councilContextResearch,
  title: {
    key: "title",
    label: "Titolo",
    value: "Consiglio comunale — seduta del 13 agosto 2026",
    sourceStatus: "verificato",
    sourceUrl: councilCandidate.source.url,
    limit: `Titolo normalizzato dall'oggetto della pubblicazione ${councilCandidate.publicationNumber} e dalla data confermata dalla pubblicazione istituzionale 2026/2755.`,
  },
  scheduledAt: {
    key: "scheduledAt",
    label: "Data e ora",
    value: "2026-08-13",
    sourceStatus: "verificato",
    sourceUrl: COUNCIL_SESSION_EVIDENCE_URL,
    limit:
      "La data è indicata nella pubblicazione istituzionale 2026/2755; l'orario non è presente nella fonte e non viene ricavato dalla stampa.",
  },
  sessionStatus: {
    key: "sessionStatus",
    label: "Stato seduta",
    value: "svolta",
    sourceStatus: "verificato",
    sourceUrl: COUNCIL_SESSION_EVIDENCE_URL,
    limit:
      "La determinazione successiva richiama un debito approvato nella seduta del 13 agosto; non documenta presenze, durata o trattazione completa.",
  },
  agenda: {
    key: "agenda",
    label: "Ordine del giorno",
    value: null,
    sourceStatus: "assente",
    sourceUrl: councilCandidate.source.url,
    limit:
      "Non rilevato nei metadati ufficiali acquisiti; la fonte successiva conferma un solo punto e non viene usata per ricostruire l'elenco completo.",
  },
  sourceLink: {
    key: "sourceLink",
    label: "Fonte",
    value: "Apri l'evidenza istituzionale sulla seduta",
    sourceStatus: "verificato",
    sourceUrl: COUNCIL_SESSION_EVIDENCE_URL,
    limit:
      "La pubblicazione 2026/2755 conferma organo, data e approvazione di un debito; l'avviso originario 2026/2673 resta privo di allegato nell'export acquisito.",
  },
  liveStreaming: {
    key: "liveStreaming",
    label: "Streaming live",
    value: null,
    sourceStatus: "assente",
    sourceUrl: councilCandidate.source.url,
    limit:
      "Non rilevato nei metadati dell'avviso; il controllo dei canali video istituzionali resta separato.",
  },
  recording: {
    key: "recording",
    label: "Registrazione",
    value: null,
    sourceStatus: "assente",
    sourceUrl: councilCandidate.source.url,
    limit:
      "Non rilevata nei metadati dell'avviso; non equivale a dichiararne l'inesistenza.",
  },
  minutesOrReport: {
    key: "minutesOrReport",
    label: "Verbale o resoconto",
    value: null,
    sourceStatus: "assente",
    sourceUrl: councilCandidate.source.url,
    limit:
      "Non rilevato nei metadati acquisiti; una pubblicazione successiva richiede un controllo dedicato.",
  },
  lastCheckedAt: {
    key: "lastCheckedAt",
    label: "Ultimo controllo",
    value: COUNCIL_CONTEXT_RESEARCHED_AT,
    sourceStatus: "verificato",
    sourceUrl: COUNCIL_SESSION_EVIDENCE_URL,
    limit:
      "Controllo della nuova pubblicazione istituzionale e nuova ricerca di articoli e video nella finestra dal 6 al 20 agosto 2026.",
  },
  dataLimits: {
    key: "dataLimits",
    label: "Limiti del dato",
    value: [
      "Data e svolgimento sono confermati dalla pubblicazione istituzionale 2026/2755; l'orario resta da verificare.",
      "La fonte successiva documenta l'approvazione di un debito fuori bilancio, non l'ordine del giorno completo, le presenze o tutte le votazioni.",
      "Le delibere n. 66 e 67 documentano due decisioni specifiche; non sono l’ordine del giorno completo e non sostituiscono il verbale.",
      "L'avviso originario 2026/2673 non espone un allegato nell'export acquisito.",
      "La registrazione City One è copertura editoriale esterna e non una registrazione istituzionale.",
    ],
    sourceStatus: "parziale",
    sourceUrl: COUNCIL_SESSION_EVIDENCE_URL,
    limit:
      "Arricchimento prudenziale basato su una fonte istituzionale successiva; nessuna informazione editoriale completa i campi ufficiali mancanti.",
  },
};

const commissionIOctober22EditorialSession: CouncilSessionV0 = {
  id: "editorial-commissione-i-sfiducia-presidente-2026-10",
  kind: "commission",
  isDemoFixture: false,
  contextResearch: {
    status: "reviewed_matches",
    checkedAt: "2026-10-30T06:19:00+01:00",
    searchNote:
      "Parallel Search e la verifica diretta di Comune, Albo, testate locali, canali audiovisivi indicizzati e metadati WordPress della fonte originale hanno individuato sei articoli sufficientemente precisi. Tutti identificano la I Commissione e la mozione di sfiducia al presidente e dipendono dalle dichiarazioni degli stessi consiglieri: City One, Lamezia Oggi e LameziaTerme.it riproducono la nota già pubblicata da il Lametino, NtaCalabria la parafrasa e Gazzetta del Sud offre una copertura originale basata sulle medesime dichiarazioni. Non costituiscono conferme istituzionali indipendenti. LameziaTerme.it etichetta esplicitamente il contenuto come “Comunicato Stampa”; NtaCalabria e Gazzetta del Sud descrivono editorialmente una mancata sfiducia. Queste affermazioni non vengono usate per valorizzare svolgimento, votazione o esito. Le date di pubblicazione sono usate soltanto per la ricerca e non vengono presentate come data ufficiale della seduta. Non è stato acquisito un atto istituzionale; data, ora, sede, ordine del giorno, svolgimento ed esiti restano non verificati.",
    articles: [
      {
        title:
          "Lamezia, consiglieri di opposizione: ‘Lavori fermi in I Commissione, città non può continuare a pagare scontri nel centrodestra’",
        url: COMMISSION_I_OCTOBER_22_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-10-22",
        relationship: "same_session",
        relevanceNote:
          "L'articolo descrive esplicitamente una seduta a porte chiuse della I Commissione e la collega alla mozione di sfiducia nei confronti del presidente. È una fonte editoriale: non certifica convocazione, data e ora ufficiali, svolgimento, votazioni, esiti o completezza.",
        reviewedAt: "2026-10-29T12:16:00+01:00",
      },
      {
        title:
          "Lamezia Terme, stallo in I Commissione: “Il centrodestra blocca i lavori e dimentica la città”",
        url: COMMISSION_I_OCTOBER_22_CITY_ONE_URL,
        publisher: "City One",
        publishedAt: "2026-10-22",
        relationship: "same_session",
        relevanceNote:
          "L'articolo identifica la stessa seduta a porte chiuse della I Commissione e la mozione di sfiducia nei confronti del presidente. Riproduce la medesima nota dei consiglieri già pubblicata da il Lametino e non costituisce una conferma indipendente; non certifica convocazione, data e ora ufficiali, svolgimento, votazioni, esiti o completezza.",
        reviewedAt: "2026-10-29T12:16:00+01:00",
      },
      {
        title:
          "Lamezia, consiglieri di opposizione: “Lavori fermi in I Commissione, città non può essere compromessa”",
        url: COMMISSION_I_OCTOBER_22_LAMEZIA_OGGI_URL,
        publisher: "Lamezia Oggi",
        publishedAt: "2026-10-22",
        relationship: "same_session",
        relevanceNote:
          "L'articolo identifica una seduta a porte chiuse della I Commissione e la mozione di sfiducia nei confronti del presidente. Riproduce la stessa nota dei consiglieri già pubblicata da il Lametino e non costituisce una conferma indipendente; non certifica convocazione, data e ora ufficiali, svolgimento, votazioni, esiti o completezza.",
        reviewedAt: "2026-10-29T12:16:00+01:00",
      },
      {
        title: "A Lamezia Terme scontro politico sulla sfiducia a Cristiano",
        url: COMMISSION_I_OCTOBER_23_NTACALABRIA_URL,
        publisher: "NtaCalabria",
        publishedAt: "2026-10-23",
        relationship: "same_session",
        relevanceNote:
          "L'articolo identifica la seduta del giorno precedente della I Commissione, il presidente Massimo Cristiano, la mozione di sfiducia e gli stessi quattro consiglieri citati dalle fonti del 22 ottobre. Parafrasa la medesima nota e non costituisce una conferma indipendente. La sua affermazione sulla mancata sfiducia resta editoriale e non certifica convocazione, svolgimento, votazione, esito o completezza.",
        reviewedAt: "2026-10-29T12:16:00+01:00",
      },
      {
        title:
          "Lamezia, scontro sulla sfiducia a Cristiano. L’opposizione: «Basta teatrini»",
        url: COMMISSION_I_OCTOBER_23_GAZZETTA_URL,
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-10-23",
        relationship: "same_session",
        relevanceNote:
          "La pagina originale identifica la I Commissione, la seduta del giorno precedente, il presidente Massimo Cristiano e gli stessi quattro consiglieri; è quindi collegata alla medesima seduta segnalata. La copertura è editoriale e basata sulle stesse dichiarazioni: non certifica convocazione, data e ora ufficiali, svolgimento, votazione, esito o completezza.",
        reviewedAt: "2026-10-29T23:51:00+01:00",
      },
      {
        title:
          "Lamezia, scontro in I Commissione: «Il centrodestra blocca le istituzioni»",
        url: COMMISSION_I_OCTOBER_22_LAMEZIATERME_URL,
        publisher: "LameziaTerme.it",
        publishedAt: "2026-10-22",
        relationship: "same_session",
        relevanceNote:
          "La pagina originale identifica la seduta a porte chiuse della I Commissione, la mozione di sfiducia al presidente Cristiano e gli stessi quattro consiglieri; i metadati WordPress verificano la pubblicazione del 22 ottobre. Il contenuto è etichettato “Comunicato Stampa” e riproduce la medesima nota: non costituisce una conferma indipendente né certifica convocazione, data e ora ufficiali, svolgimento, votazione, esito o completezza.",
        reviewedAt: "2026-10-30T06:19:00+01:00",
      },
    ],
    media: [],
    editorialAgenda: [
      {
        title:
          "Mozione di sfiducia nei confronti del presidente della I Commissione",
        sourceUrls: [
          COMMISSION_I_OCTOBER_22_LAMETINO_URL,
          COMMISSION_I_OCTOBER_22_CITY_ONE_URL,
          COMMISSION_I_OCTOBER_22_LAMEZIA_OGGI_URL,
          COMMISSION_I_OCTOBER_23_NTACALABRIA_URL,
          COMMISSION_I_OCTOBER_23_GAZZETTA_URL,
          COMMISSION_I_OCTOBER_22_LAMEZIATERME_URL,
        ],
        confidence: "medium",
        reason:
          "Il tema è indicato espressamente da sei articoli basati sulle dichiarazioni degli stessi consiglieri e non costituisce una conferma istituzionale indipendente; non è disponibile un ordine del giorno istituzionale. La voce descrive soltanto un tema emerso dalla copertura e non implica trattazione, voto o esito.",
      },
    ],
  },
  title: {
    key: "title",
    label: "Titolo",
    value:
      "I Commissione consiliare permanente — seduta segnalata dalla copertura",
    sourceStatus: "da_verificare",
    limit:
      "L'organo è indicato da una fonte editoriale; manca una pubblicazione istituzionale che consenta di verificare la denominazione e la seduta.",
  },
  scheduledAt: {
    key: "scheduledAt",
    label: "Data e ora",
    value: null,
    sourceStatus: "da_verificare",
    limit:
      "Data e ora non sono disponibili da una fonte istituzionale. La data dell'articolo non viene usata come data della seduta.",
  },
  sessionStatus: {
    key: "sessionStatus",
    label: "Stato seduta",
    value: "non_verificata",
    sourceStatus: "da_verificare",
    limit:
      "La copertura editoriale non certifica convocazione, svolgimento, chiusura, rinvio o altro esito ufficiale.",
  },
  agenda: {
    key: "agenda",
    label: "Ordine del giorno",
    value: null,
    sourceStatus: "assente",
    limit:
      "Ordine del giorno istituzionale non acquisito. Il tema riportato dalla stampa è esposto soltanto nella sezione separata “Temi emersi dalla copertura”.",
  },
  sourceLink: {
    key: "sourceLink",
    label: "Fonte",
    value: null,
    sourceStatus: "assente",
    limit:
      "Non è stata individuata una pubblicazione istituzionale associabile con precisione alla seduta.",
  },
  liveStreaming: {
    key: "liveStreaming",
    label: "Streaming live",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessuna diretta istituzionale associabile con precisione è stata individuata.",
  },
  recording: {
    key: "recording",
    label: "Registrazione",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessuna registrazione istituzionale associabile con precisione è stata individuata.",
  },
  minutesOrReport: {
    key: "minutesOrReport",
    label: "Verbale o resoconto",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessun verbale o resoconto istituzionale associabile con precisione è stato individuato.",
  },
  lastCheckedAt: {
    key: "lastCheckedAt",
    label: "Ultimo controllo",
    value: "2026-10-30T06:19:00+01:00",
    sourceStatus: "verificato",
    sourceUrl: MUNICIPAL_ALBO_DOCUMENTS_URL,
    limit:
      "Indica quando sono state ricontrollate le fonti, non una conferma istituzionale della seduta.",
  },
  dataLimits: {
    key: "dataLimits",
    label: "Limiti del dato",
    value: [
      "La data di pubblicazione dell'articolo non viene presentata come data ufficiale della seduta.",
      "Non è stata acquisita una pubblicazione istituzionale con convocazione o allegato riferibile con precisione alla seduta; il nuovo Albo dinamico ha restituito un timeout durante il controllo diretto e l'Albo storico non contiene atti successivi al passaggio di piattaforma.",
      "Data, ora, sede, ordine del giorno, stato, streaming, registrazione e verbale restano non verificati o non rilevati secondo il campo.",
      "Gli articoli collegati sono fonti editoriali e non certificano programmazione, svolgimento, completezza, presenze, votazioni o risultati.",
      "I sei articoli dipendono dalle dichiarazioni degli stessi consiglieri e non vengono trattati come conferme istituzionali indipendenti della seduta o del suo esito.",
      "Le affermazioni editoriali di NtaCalabria e Gazzetta del Sud sulla mancata sfiducia non vengono usate per inferire una votazione o un risultato ufficiale.",
      "Il tema riportato dalla copertura resta nell'agenda editoriale separata e dovrà essere riconciliato se emergerà un atto istituzionale.",
    ],
    sourceStatus: "parziale",
    sourceUrl: MUNICIPAL_ALBO_DOCUMENTS_URL,
    limit:
      "Scheda prudenziale basata su una corrispondenza editoriale esplicita; tutti i campi ufficiali restano separati e non confermati.",
  },
};

const scordovilloOpenCouncilEditorialSignal: CouncilSessionV0 = {
  id: "editorial-consiglio-aperto-scordovillo-2026-11",
  kind: "council",
  isDemoFixture: false,
  contextResearch: {
    status: "reviewed_matches",
    checkedAt: "2026-11-25T17:49:00+01:00",
    searchNote: [
      "Parallel Search e la verifica diretta di Comune, pagina istituzionale dell'Albo, fonti editoriali originali e canali audiovisivi indicizzati hanno individuato trentatré articoli e cinque contenuti audiovisivi. Gazzetta del Sud del 28 ottobre segnala un possibile Consiglio comunale aperto su Scordovillo e riferisce il 16 novembre sulla base di dichiarazioni social di un consigliere; TV6onAir ne ripubblica la copertura. Il 10 novembre il Lametino, City One, LameziaTerme.it e Corriere di Lamezia riproducono la stessa nota dei gruppi consiliari PD, Azione e Per Vivere Bene e riferiscono invece il 19 novembre. NtaCalabria dell'11 novembre riferisce a sua volta il 19 novembre, ma dichiara espressamente che la pubblicazione sull'Albo pretorio manca ancora: resta una copertura editoriale, non una conferma istituzionale indipendente. ANSA Calabria e Corriere della Calabria del 13 novembre, insieme alle riprese di NoiDiCalabria e CityNow, identificano esplicitamente il Consiglio comunale aperto, Scordovillo e il 19 novembre: sono collegati come `possible_same_session`, ma restano fonti editoriali; NoiDiCalabria e CityNow attribuiscono il contenuto ad ANSA e non sono conferme indipendenti. LameziaInforma del 13 novembre identifica il Consiglio comunale aperto di giovedì prossimo e il tema Scordovillo: è collegato come `possible_same_session`, ma l'espressione relativa non viene trasformata in una data ufficiale. City One del 14 novembre raccoglie più reazioni all'aggressione all'assessore Gianturco e riporta la dichiarazione della presidente del Consiglio sul Consiglio comunale a porte aperte di giovedì prossimo dedicato a Scordovillo: è collegato come `possible_same_session`, senza trasformare il riferimento temporale in una data ufficiale. Il 15 novembre è stato verificato anche l'URL audiovisivo separato di ANSA, classificato `possible_same_session`, `excerpt` e `replay_available`: richiama organo, formato aperto, tema e 19 novembre, ma non certifica campi o fatti ufficiali della seduta. Il video City One del 16 novembre mostra problematiche relative a un alloggio assegnato a una famiglia proveniente dal campo Rom di Scordovillo ed è classificato `agenda_item`, `interview` e `replay_available`: approfondisce il tema del ricollocamento, ma non identifica o conferma la seduta e non valorizza streaming o registrazione ufficiali. Il 18 novembre LameziaInforma identifica il Consiglio aperto del giorno successivo, l'orario delle 10:30, la Sala Luisi e il tema distintivo; il Lametino identifica organo, 19 novembre, Sala Luisi e tema, oltre a contestualizzare le operazioni di sgombero. Entrambi sono collegati come `possible_same_session`, ma restano fonti editoriali e non valorizzano data, ora, sede o ordine del giorno ufficiali. Due ulteriori pagine del 18 novembre, LameziaInforma e City One, riproducono la stessa comunicazione della Prefettura su trasferimenti e demolizioni: sono `agenda_item`, non identificano la seduta e non costituiscono conferme indipendenti tra loro o rispetto alla stessa comunicazione già ripresa dal Lametino. Il 14 novembre il Lametino, LameziaTerme.it e Catanzaro Channel pubblicano contenuti sulla posizione dell'assessore Mimmo Gianturco e sul progetto di superamento di Scordovillo: non identificano né confermano la seduta e sono collegati soltanto come `agenda_item`. La discrepanza fra 16 e 19 novembre resta editoriale. Al controllo delle 23:32 del 18 novembre la pagina delle novità del Comune non pubblicava una convocazione associabile e la pagina istituzionale dell'Albo rinviava al nuovo portale; il portale dinamico ha bloccato il client automatizzato con il codice `MDAWAF001` e non ha fornito l'elenco degli atti, quindi non è stato acquisito un atto istituzionale nuovo. Il controllo durante la seduta segnalata del 19 novembre ha verificato un'ulteriore ripresa di NoiDiCalabria della stessa comunicazione della Prefettura, classificata `agenda_item`, e la diretta editoriale di City One intitolata “Diretta consiglio comunale del 19 Novembre 2026”, classificata `possible_same_session`, `live_stream` e `live`: il titolo, il canale e la data coincidono con la segnalazione, ma il video non espone un identificativo istituzionale o il tema Scordovillo e non valorizza `liveStreaming` o `recording` ufficiali. Il controllo pomeridiano del 19 novembre ha aggiunto otto pagine originali: quattro resoconti collegati come `same_session` (il Lametino, LameziaInforma, LaC News24 e LameziaTerme.it), la nota Furgiuele di LameziaTerme.it collegata come `same_session`, e tre anticipazioni o contesti collegati come `possible_same_session` (Gazzetta del Sud, IlDispaccio e Zoom24). Restano fonti editoriali: non valorizzano campi ufficiali e non certificano convocazione, ordine del giorno, svolgimento, partecipanti, votazioni o esiti. La pagina delle novità del Comune e la pagina istituzionale dell'Albo sono state ricontrollate senza acquisire un atto associabile; il portale dinamico non ha restituito un elenco verificabile. Il controllo delle 00:07 del 20 novembre ha verificato un ulteriore resoconto di Corriere della Calabria come `same_session`, due interviste video della stessa testata come `same_session`, `interview` e `replay_available`, e la disponibilità in replica della diretta City One, ora `replay_available`; sono fonti editoriali e non valorizzano campi ufficiali. La pagina delle novità del Comune, la pagina istituzionale del Consiglio e l'accesso pubblico all'Albo non hanno fornito un nuovo atto associabile. Data, ora, sede, ordine del giorno e stato restano non verificati e nessuna data viene pubblicata come ufficiale.",
      "Nel controllo delle 17:25 del 20 novembre la pagina originale di il Lametino già collegata ha esposto un titolo aggiornato e un resoconto conclusivo dei lavori; i metadati indicano una modifica il 19 novembre alle 15:21. Parallel Search non ha individuato altri collegamenti precisi e la verifica diretta di Comune e Albo non ha acquisito una nuova convocazione o un altro atto associabile. La pagina resta una fonte editoriale e non valorizza stato, ordine del giorno, partecipanti, votazioni o esiti ufficiali.",
      "Nel controllo delle 23:21 del 20 novembre è stato verificato direttamente un ulteriore resoconto originale di City One, pubblicato il 19 novembre e collegato come `same_session` perché identifica Consiglio comunale, formato aperto e tema Scordovillo nella stessa giornata. Parallel Search è stato usato per discovery ed espansione; il controllo diretto delle fonti istituzionali non ha acquisito un nuovo atto associabile e il portale dinamico dell'Albo ha restituito un errore di protocollo HTTP/2. Il resoconto resta editoriale e non valorizza stato, ordine del giorno, partecipanti, votazioni o esiti ufficiali.",
      "Nel controllo delle 05:49 del 21 novembre sono state verificate direttamente due pagine originali del 20 novembre, City One e il Lametino, che riproducono la stessa nota di Futuro Nazionale sulle parole pronunciate dal sindaco durante l'ultimo Consiglio comunale dedicato allo smantellamento di Scordovillo. Entrambe sono collegate come `same_session`, ma derivano dalla stessa dichiarazione politica e non costituiscono conferme indipendenti né certificano campi, dichiarazioni o fatti ufficiali. Parallel Search è stato usato per discovery ed espansione; la pagina delle novità del Comune non mostrava contenuti consiliari nuovi e l'accesso al portale dinamico dell'Albo è terminato in timeout senza restituire un elenco verificabile.",
      "Nel controllo delle 11:39 del 21 novembre è stata verificata direttamente una terza riproduzione della stessa nota di Futuro Nazionale, pubblicata da LameziaTerme.it il 20 novembre alle 19:07. La pagina identifica l'ultimo Consiglio comunale dedicato allo smantellamento di Scordovillo ed è collegata come `same_session`, portando il totale a trentaquattro articoli e cinque contenuti audiovisivi. Non costituisce una conferma indipendente né certifica campi, dichiarazioni o fatti ufficiali. Parallel Search è stato usato per discovery ed espansione; la pagina delle novità del Comune non mostrava contenuti consiliari nuovi e l'accesso diretto al portale dinamico dell'Albo è terminato in timeout senza restituire un elenco verificabile.",
      "Nel controllo delle 18:09 del 21 novembre è stato verificato direttamente un ulteriore resoconto originale di NtaCalabria, pubblicato il 20 novembre alle 09:09. La pagina identifica il Consiglio comunale straordinario dedicato a Scordovillo e descrive la presenza o l'assenza di alcuni soggetti nel dibattito: è collegata come `same_session`, portando il totale a trentacinque articoli e cinque contenuti audiovisivi. Resta una fonte editoriale e non certifica convocazione, ordine del giorno, svolgimento, partecipanti, votazioni o esiti ufficiali. Parallel Search è stato usato per discovery ed espansione; il controllo diretto della pagina delle novità del Comune non ha mostrato contenuti consiliari nuovi e l'Albo corrente ha esposto soltanto quattro avvisi patrimoniali non pertinenti.",
      "Nel controllo delle 11:54 del 22 novembre sono state verificate direttamente due ulteriori pagine originali del 18 novembre, Corriere della Calabria e Video Calabria, che riproducono la stessa comunicazione della Prefettura su trasferimenti e demolizioni nel campo di Scordovillo già collegata da altre testate. Entrambe sono classificate `agenda_item`, portando il totale a trentasette articoli e cinque contenuti audiovisivi: non identificano o confermano la seduta e non costituiscono conferme indipendenti. Parallel Search è stato usato per discovery ed espansione; il controllo diretto della pagina delle novità del Comune non ha mostrato contenuti consiliari nuovi e l'Albo corrente ha esposto soltanto quattro avvisi patrimoniali non pertinenti. Nessun campo ufficiale è stato modificato.",
      "Nel controllo di chiusura delle 17:49 del 25 novembre sono state verificate direttamente due ulteriori pagine originali pubblicate il 22 novembre: Gazzetta del Sud collega esplicitamente le dichiarazioni del sindaco agli strascichi del Consiglio aperto su Scordovillo; NtaCalabria ne riprende i passaggi essenziali senza esporre il collegamento alla fonte originale. Entrambe sono classificate `same_session`, portando il totale a trentanove articoli e cinque contenuti audiovisivi, ma restano fonti editoriali e non costituiscono due conferme indipendenti. Parallel Search è stato usato per discovery ed espansione; la verifica diretta della pagina delle novità del Comune e dell'Albo corrente non ha individuato una convocazione o un altro atto associabile. La Commissione Pari Opportunità segnalata dalla stampa per il 25 novembre è stata esclusa perché la documentazione istituzionale distingue le commissioni consiliari permanenti da tale organismo. Nessun campo ufficiale è stato modificato.",
    ].join(" "),
    articles: [
      {
        title:
          "Lamezia, consiglio comunale aperto sullo sgombero di Scordovillo",
        url: SCORDOVILLO_OPEN_COUNCIL_OCTOBER_28_GAZZETTA_URL,
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-10-28",
        relationship: "possible_same_session",
        relevanceNote:
          "L'articolo identifica l'organo, il formato aperto e il tema distintivo, ma attribuisce la data del 16 novembre a dichiarazioni social di un consigliere. In assenza dell'atto istituzionale il collegamento resta possibile e non certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-10-28T23:31:00+01:00",
      },
      {
        title: "TV6onAIR – Lamezia, insegnamento schiuso sullo che Scordovillo",
        url: SCORDOVILLO_OPEN_COUNCIL_OCTOBER_30_TV6ONAIR_URL,
        publisher: "TV6onAir",
        publishedAt: "2026-10-30",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina ripubblica la copertura di Gazzetta del Sud ed espone il collegamento alla fonte originale. È conservata per tracciabilità, ma non è una conferma indipendente e non certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-10-30T23:27:00+01:00",
      },
      {
        title:
          "Lamezia, il 19 novembre consiglio comunale aperto sul superamento del campo rom di Scordovillo",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_10_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-11-10",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina identifica organo, formato aperto, tema distintivo e riferisce il 19 novembre, ma riproduce una nota dei gruppi consiliari PD, Azione e Per Vivere Bene. In assenza dell'atto istituzionale resta una possibile corrispondenza e non certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-10T17:52:00+01:00",
      },
      {
        title:
          "Scordovillo, convocato il Consiglio comunale aperto: soddisfazione di PD, Azione e Per Vivere Bene",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_10_CITY_ONE_URL,
        publisher: "City One",
        publishedAt: "2026-11-10",
        relationship: "possible_same_session",
        relevanceNote:
          "City One attribuisce esplicitamente il testo agli stessi gruppi consiliari ripresi dal Lametino e riferisce il 19 novembre. È conservato come collegamento distinto, ma non costituisce una conferma indipendente né certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-10T17:52:00+01:00",
      },
      {
        title:
          "Lamezia. Il 19 novembre Consiglio comunale aperto dedicato a Scordovillo",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_10_LAMEZIATERME_URL,
        publisher: "LameziaTerme.it",
        publishedAt: "2026-11-10",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina espone il contenuto come comunicato stampa e riproduce la stessa nota dei gruppi consiliari PD, Azione e Per Vivere Bene già pubblicata da il Lametino e City One. È conservata come collegamento distinto, ma non costituisce una conferma indipendente né certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-11T00:10:00+01:00",
      },
      {
        title:
          "Lamezia, il 19 novembre consiglio comunale aperto dedicato a Scordovillo",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_10_CORRIERE_LAMEZIA_URL,
        publisher: "Corriere di Lamezia",
        publishedAt: "2026-11-10",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina identifica organo, formato aperto, tema distintivo e riferisce il 19 novembre, ma riproduce la stessa nota dei gruppi consiliari PD, Azione e Per Vivere Bene già pubblicata dalle altre testate. È conservata come collegamento distinto, ma non costituisce una conferma indipendente né certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-16T12:29:00+01:00",
      },
      {
        title: "Lamezia, consiglio comunale, sgombero Scordovillo",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_11_NTACALABRIA_URL,
        publisher: "NtaCalabria",
        publishedAt: "2026-11-11",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina identifica organo, formato aperto, tema distintivo e riferisce il 19 novembre, ma precisa che manca ancora la pubblicazione sull'Albo pretorio. È una copertura editoriale collegabile alla stessa segnalazione, non una conferma istituzionale indipendente, e non certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-12T23:45:00+01:00",
      },
      {
        title:
          'Gianturco dopo aggressione: "Non mi faccio intimidire, continuerò a lavorare per Lamezia e per superamento del campo rom"',
        url: SCORDOVILLO_NOVEMBER_14_GIANTURCO_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-11-14",
        relationship: "agenda_item",
        relevanceNote:
          "La nota dell'assessore descrive il progetto di superamento di Scordovillo, tema distintivo della copertura sul possibile Consiglio aperto, ma non identifica né conferma la seduta. È collegata soltanto come contesto del tema e non certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-14T18:16:00+01:00",
      },
      {
        title:
          "Gianturco dopo l’aggressione: «Avanti sul superamento di Scordovillo»",
        url: SCORDOVILLO_NOVEMBER_14_GIANTURCO_LAMEZIATERME_URL,
        publisher: "LameziaTerme.it",
        publishedAt: "2026-11-14",
        relationship: "agenda_item",
        relevanceNote:
          "La pagina riproduce la stessa nota dell'assessore pubblicata da il Lametino e non costituisce una conferma indipendente. Descrive il progetto di superamento di Scordovillo, ma non identifica né conferma la seduta e non certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-14T18:16:00+01:00",
      },
      {
        title:
          "Aggressione in Comune a Lamezia, Gianturco non arretra: «Non mi fermeranno, avanti sul campo rom»",
        url: SCORDOVILLO_NOVEMBER_14_GIANTURCO_CATANZARO_CHANNEL_URL,
        publisher: "Catanzaro Channel",
        publishedAt: "2026-11-14",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo approfondisce la posizione dell'assessore e il progetto di superamento di Scordovillo, ma non menziona né conferma il Consiglio aperto o il 19 novembre. È collegato soltanto come contesto del tema e non certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-16T05:54:00+01:00",
      },
      {
        title:
          "Aggredito nella sede del Comune l'assessore al Welfare di Lamezia Terme",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_ANSA_URL,
        publisher: "ANSA Calabria",
        publishedAt: "2026-11-13",
        relationship: "possible_same_session",
        relevanceNote:
          "L'articolo identifica il Consiglio comunale aperto, il tema distintivo di Scordovillo e riferisce il 19 novembre. Resta una fonte editoriale: non certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-14T23:54:00+01:00",
      },
      {
        title:
          "Lamezia, aggredito in Comune l’assessore Gianturco. In ospedale con 10 giorni di prognosi",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_CORRIERE_CALABRIA_URL,
        publisher: "Corriere della Calabria",
        publishedAt: "2026-11-13",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina identifica il Consiglio comunale aperto, il tema distintivo di Scordovillo e riferisce il 19 novembre. È una copertura editoriale distinta, ma non una fonte istituzionale e non certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-14T23:54:00+01:00",
      },
      {
        title: "Assessore Gianturco aggredito in Comune: 10 giorni di prognosi",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_LAMEZIAINFORMA_URL,
        publisher: "LameziaInforma",
        publishedAt: "2026-11-13",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina identifica il Consiglio comunale aperto di giovedì prossimo e il tema distintivo di Scordovillo. L'indicazione temporale relativa è conservata soltanto come contesto editoriale: non è una fonte istituzionale e non certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-16T00:15:00+01:00",
      },
      {
        title:
          "Lamezia, aggredito in Comune l'assessore al Welfare Gianturco: prognosi di 10 giorni",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_NOIDICALABRIA_URL,
        publisher: "NoiDiCalabria",
        publishedAt: "2026-11-13",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina identifica il Consiglio comunale aperto, Scordovillo e il 19 novembre, ma attribuisce il contenuto ad ANSA. È conservata per tracciabilità come ripresa editoriale, non costituisce una conferma indipendente e non certifica campi o fatti ufficiali della seduta.",
        reviewedAt: "2026-11-14T23:54:00+01:00",
      },
      {
        title:
          "Assessore aggredito nella sede del Comune di Lamezia, finisce al pronto soccorso",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_14_CITYNOW_URL,
        publisher: "CityNow",
        publishedAt: "2026-11-14",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina identifica il Consiglio comunale aperto, Scordovillo e il 19 novembre, ma indica come fonte ANSA Calabria. È conservata per tracciabilità come ripresa editoriale, non costituisce una conferma indipendente e non certifica campi o fatti ufficiali della seduta.",
        reviewedAt: "2026-11-14T23:54:00+01:00",
      },
      {
        title:
          "Assessore Mimmo Gianturco aggredito nella sede del comune – Reazioni",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_14_CITY_ONE_REACTIONS_URL,
        publisher: "City One",
        publishedAt: "2026-11-14",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina raccoglie più reazioni e riporta una dichiarazione della presidente del Consiglio che identifica un Consiglio comunale a porte aperte di giovedì prossimo dedicato a Scordovillo. L'indicazione relativa resta contesto editoriale: la pagina non è una fonte istituzionale e non certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-17T00:18:00+01:00",
      },
      {
        title:
          "Sgombero di Scordovillo al centro dell’ennesimo consiglio comunale aperto simbolico in via Perugini",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_18_LAMEZIAINFORMA_URL,
        publisher: "LameziaInforma",
        publishedAt: "2026-11-18",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina identifica il Consiglio comunale aperto del giorno successivo, le 10:30, la Sala Luisi e il tema distintivo di Scordovillo. L'indicazione temporale relativa, l'orario, la sede e il tema restano contesto editoriale: la pagina non è una fonte istituzionale e non certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-18T17:41:00+01:00",
      },
      {
        title:
          "Prosegue sgombero Scordovillo, trasferite altre 22 persone e abbattute 4 baracche: domani consiglio comunale aperto",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_18_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-11-18",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina identifica il Consiglio comunale aperto, il 19 novembre, la Sala Luisi e il tema distintivo di Scordovillo, ma resta una fonte editoriale. Non certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti; la nota della Prefettura sulle operazioni di sgombero è conservata soltanto come contesto del tema.",
        reviewedAt: "2026-11-18T17:41:00+01:00",
      },
      {
        title:
          "Dal campo rom di Scordovillo altre 22 persone in uscita, demolite 4 baracche",
        url: SCORDOVILLO_NOVEMBER_18_LAMEZIAINFORMA_PREFETTURA_URL,
        publisher: "LameziaInforma",
        publishedAt: "2026-11-18",
        relationship: "agenda_item",
        relevanceNote:
          "La pagina riproduce la comunicazione della Prefettura su trasferimenti e demolizioni nel campo Rom di Scordovillo, ma non identifica né conferma la seduta. È collegata soltanto come contesto del tema e non costituisce una conferma indipendente rispetto alle altre riprese della stessa comunicazione; non certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-18T23:32:00+01:00",
      },
      {
        title:
          "Campo Rom di Scordovillo: proseguono le operazioni di abbattimento delle baracche e di delocalizzazione dei Rom",
        url: SCORDOVILLO_NOVEMBER_18_CITY_ONE_PREFETTURA_URL,
        publisher: "City One",
        publishedAt: "2026-11-18",
        relationship: "agenda_item",
        relevanceNote:
          "La pagina riproduce la stessa comunicazione della Prefettura su trasferimenti e demolizioni nel campo Rom di Scordovillo, ma non identifica né conferma la seduta. È collegata soltanto come contesto del tema e non costituisce una conferma indipendente rispetto alle altre riprese della comunicazione; non certifica convocazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-18T23:32:00+01:00",
      },
      {
        title:
          "Campo rom di Scordovillo, la Prefettura: «Trasferiti circa due terzi dei residenti»",
        url: SCORDOVILLO_NOVEMBER_18_CORRIERE_CALABRIA_PREFETTURA_URL,
        publisher: "Corriere della Calabria",
        publishedAt: "2026-11-18",
        relationship: "agenda_item",
        relevanceNote:
          "La pagina riproduce la stessa comunicazione della Prefettura su trasferimenti e demolizioni nel campo Rom di Scordovillo già pubblicata da altre testate, ma non identifica né conferma la seduta. È collegata soltanto come contesto del tema, non costituisce una conferma indipendente e non certifica convocazione, data, ora, sede, ordine del giorno, programmazione, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-22T11:54:00+01:00",
      },
      {
        title:
          "Lamezia Terme, proseguono le operazioni nel campo di Scordovillo",
        url: SCORDOVILLO_NOVEMBER_18_VIDEO_CALABRIA_PREFETTURA_URL,
        publisher: "Video Calabria",
        publishedAt: "2026-11-18",
        relationship: "agenda_item",
        relevanceNote:
          "La pagina riproduce la stessa comunicazione della Prefettura su trasferimenti e demolizioni nel campo Rom di Scordovillo già pubblicata da altre testate, ma non identifica né conferma la seduta. È collegata soltanto come contesto del tema, non costituisce una conferma indipendente e non certifica convocazione, data, ora, sede, ordine del giorno, programmazione, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-22T11:54:00+01:00",
      },
      {
        title:
          "Il campo di Scordovillo, trasferiti altri 22 residenti e abbattute quattro baracche",
        url: SCORDOVILLO_NOVEMBER_19_NOIDICALABRIA_PREFETTURA_URL,
        publisher: "NoiDiCalabria",
        publishedAt: "2026-11-19",
        relationship: "agenda_item",
        relevanceNote:
          "La pagina riproduce la stessa comunicazione della Prefettura su trasferimenti e demolizioni già pubblicata da altre testate e non identifica né conferma la seduta. È collegata soltanto come contesto del tema, non costituisce una conferma indipendente e non certifica convocazione, data, ora, sede, ordine del giorno, programmazione, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-19T11:26:00+01:00",
      },
      {
        title:
          "Lamezia, sgombero del campo di Scordovillo: in Consiglio comunale si farà il punto",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_11_GAZZETTA_URL,
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-11-11",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina identifica il Consiglio comunale aperto, Scordovillo e il 19 novembre, ma dichiara che la pubblicazione sull'Albo pretorio manca ancora. È una fonte editoriale e non certifica convocazione, data, ora, sede, ordine del giorno, programmazione, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-19T17:52:00+01:00",
      },
      {
        title:
          "Aggredito nella sede del Comune l’assessore al Welfare di Lamezia Terme, Mimmo Gianturco",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_IL_DISPACCIO_URL,
        publisher: "IlDispaccio",
        publishedAt: "2026-11-13",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina identifica Scordovillo e riferisce il Consiglio comunale aperto del 19 novembre nel contesto dell'aggressione all'assessore Gianturco. Resta una fonte editoriale e non certifica convocazione, data, ora, sede, ordine del giorno, programmazione, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-19T17:52:00+01:00",
      },
      {
        title:
          "Lamezia, Consiglio comunale aperto su superamento campo Rom: Amministrazione conferma iter del progetto",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        relevanceNote:
          "La pagina originale, aggiornata come resoconto conclusivo, identifica esplicitamente organo, formato aperto, Scordovillo e la giornata del 19 novembre. Il titolo e i metadati ora espongono l'aggiornamento del resoconto, ma la pagina resta una fonte editoriale: non valorizza lo stato ufficiale e non certifica convocazione, ordine del giorno ufficiale, completezza, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-20T17:25:00+01:00",
      },
      {
        title:
          "Su Scordovillo soddisfatta la voglia di conoscenza del consiglio comunale degli atti amministrativi non propri",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_LAMEZIAINFORMA_URL,
        publisher: "LameziaInforma",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        relevanceNote:
          "La pagina identifica esplicitamente il Consiglio comunale su Scordovillo in Sala Luisi e la giornata del 19 novembre. Resta una fonte editoriale: non valorizza lo stato ufficiale e non certifica convocazione, ordine del giorno ufficiale, completezza, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-19T17:52:00+01:00",
      },
      {
        title:
          "Campo rom di Scordovillo, a Lamezia un Consiglio comunale aperto per fare il punto sullo sgombero",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_LAC_URL,
        publisher: "LaC News24",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        relevanceNote:
          "Il resoconto identifica esplicitamente il Consiglio comunale aperto, Scordovillo e la seduta del 19 novembre. È una fonte editoriale: non valorizza campi ufficiali e non certifica convocazione, ordine del giorno ufficiale, completezza, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-19T17:52:00+01:00",
      },
      {
        title:
          "Scordovillo, scintille in aula: «Manca chiarezza», Murone respinge le accuse",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_LAMEZIATERME_RECAP_URL,
        publisher: "LameziaTerme.it",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        relevanceNote:
          "Il resoconto identifica esplicitamente il Consiglio comunale aperto dedicato al superamento del campo Rom di Scordovillo e il dibattito in aula. È una fonte editoriale: non valorizza campi ufficiali e non certifica convocazione, ordine del giorno ufficiale, completezza, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-19T17:52:00+01:00",
      },
      {
        title:
          "Lamezia: smantellamento Scordovillo, opposizione e sindaci chiedono maggiore coinvolgimento",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_CITY_ONE_RECAP_URL,
        publisher: "City One",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        relevanceNote:
          "Il resoconto originale identifica il Consiglio comunale, il formato aperto, Scordovillo e la giornata del 19 novembre. Resta una fonte editoriale: non valorizza campi ufficiali e non certifica convocazione, ordine del giorno ufficiale, completezza, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-20T23:21:00+01:00",
      },
      {
        title:
          "Presunta aggressione all’assessore Gianturco: «gravi le parole del sindaco Murone. Chiarisca a chi si riferiva»",
        url: SCORDOVILLO_NOVEMBER_20_FUTURO_NAZIONALE_CITY_ONE_URL,
        publisher: "City One",
        publishedAt: "2026-11-20",
        relationship: "same_session",
        relevanceNote:
          "La pagina riproduce una nota di Futuro Nazionale che identifica l'ultimo Consiglio comunale dedicato allo smantellamento di Scordovillo. È una fonte editoriale e politica, non una conferma indipendente: non valorizza campi ufficiali né certifica dichiarazioni, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-21T05:49:00+01:00",
      },
      {
        title:
          "Lamezia, Futuro Nazionale: “Su presunta aggressione a Gianturco, sindaco chiarisca suo riferimento ad allarmismi”",
        url: SCORDOVILLO_NOVEMBER_20_FUTURO_NAZIONALE_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-11-20",
        relationship: "same_session",
        relevanceNote:
          "La pagina riproduce la stessa nota di Futuro Nazionale pubblicata da City One e identifica l'ultimo Consiglio comunale dedicato allo smantellamento di Scordovillo. È una fonte editoriale e politica, non una conferma indipendente: non valorizza campi ufficiali né certifica dichiarazioni, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-21T05:49:00+01:00",
      },
      {
        title:
          "Presunta aggressione all’Assessore Gianturco: gravi le parole del sindaco Murone",
        url: SCORDOVILLO_NOVEMBER_20_FUTURO_NAZIONALE_LAMEZIATERME_URL,
        publisher: "LameziaTerme.it",
        publishedAt: "2026-11-20",
        relationship: "same_session",
        relevanceNote:
          "La pagina, pubblicata come comunicato stampa, riproduce la stessa nota di Futuro Nazionale già pubblicata da City One e il Lametino e identifica l'ultimo Consiglio comunale dedicato allo smantellamento di Scordovillo. Non è una conferma indipendente: non valorizza campi ufficiali né certifica dichiarazioni, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-21T11:39:00+01:00",
      },
      {
        title: "Dossier Scordovillo a Lamezia, assenti i protagonisti chiave",
        url: SCORDOVILLO_NOVEMBER_20_NTACALABRIA_RECAP_URL,
        publisher: "NtaCalabria",
        publishedAt: "2026-11-20",
        relationship: "same_session",
        relevanceNote:
          "Il resoconto identifica il Consiglio comunale straordinario dedicato a Scordovillo e descrive il dibattito e la presenza o l'assenza di alcuni soggetti. Resta una fonte editoriale: non valorizza campi ufficiali e non certifica convocazione, ordine del giorno, svolgimento, completezza, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-21T18:09:00+01:00",
      },
      {
        title:
          "Lamezia, il sindaco Murone su Scordovillo: «Chi protestava, adesso ha capito»",
        url: SCORDOVILLO_NOVEMBER_22_GAZZETTA_MURONE_URL,
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-11-22",
        relationship: "same_session",
        relevanceNote:
          "La pagina collega esplicitamente le dichiarazioni del sindaco agli strascichi del Consiglio aperto su Scordovillo. Resta una fonte editoriale e non certifica convocazione, ordine del giorno, svolgimento, completezza, dichiarazioni, partecipanti, votazioni o esiti ufficiali.",
        reviewedAt: "2026-11-25T17:49:00+01:00",
      },
      {
        title: "A Lamezia il sindaco Murone chiarisce su Scordovillo",
        url: SCORDOVILLO_NOVEMBER_22_NTACALABRIA_MURONE_URL,
        publisher: "NtaCalabria",
        publishedAt: "2026-11-22",
        relationship: "same_session",
        relevanceNote:
          "La pagina riprende i passaggi essenziali delle dichiarazioni già pubblicate da Gazzetta del Sud e identifica il recente Consiglio comunale aperto su Scordovillo. È conservata per tracciabilità, ma non costituisce una conferma indipendente e non certifica convocazione, ordine del giorno, svolgimento, completezza, dichiarazioni, partecipanti, votazioni o esiti ufficiali.",
        reviewedAt: "2026-11-25T17:49:00+01:00",
      },
      {
        title: "Scordovillo, Furgiuele: «Non coinvolto nelle fasi operative»",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_LAMEZIATERME_FURGIUELE_URL,
        publisher: "LameziaTerme.it",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        relevanceNote:
          "La pagina collega esplicitamente la comunicazione dell'onorevole Furgiuele al Consiglio comunale aperto in corso su Scordovillo. È una fonte editoriale e non certifica convocazione, ordine del giorno ufficiale, svolgimento, completezza, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-19T17:52:00+01:00",
      },
      {
        title:
          "Campo rom in Calabria: trasferiti altri 22 residenti e abbattute quattro baracche",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_ZOOM24_URL,
        publisher: "Zoom24",
        publishedAt: "2026-11-19",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina riprende la comunicazione della Prefettura e riferisce il Consiglio comunale aperto del 19 novembre in Sala Luisi. Il collegamento resta possibile e non indipendente dalla stessa comunicazione già ripresa da altre testate; non certifica convocazione, ordine del giorno, programmazione, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-19T17:52:00+01:00",
      },
      {
        title:
          "Lamezia, scontro in Consiglio sul campo rom di Scordovillo. L’affondo di Lo Moro contro Murone: «Tutto in pessime mani»",
        url: SCORDOVILLO_NOVEMBER_19_CORRIERE_CALABRIA_CLASH_URL,
        publisher: "Corriere della Calabria",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        relevanceNote:
          "Il resoconto identifica esplicitamente il Consiglio comunale aperto, Scordovillo e la giornata del 19 novembre. È una fonte editoriale: non valorizza campi ufficiali e non certifica convocazione, ordine del giorno, completezza, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-20T00:07:00+01:00",
      },
    ],
    media: [
      {
        title:
          "Aggredito nella sede del Comune l'assessore al Welfare di Lamezia Terme",
        url: SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_ANSA_VIDEO_URL,
        publisher: "ANSA",
        publishedAt: "2026-11-13",
        relationship: "possible_same_session",
        mediaType: "excerpt",
        availability: "replay_available",
        relevanceNote:
          "Il contenuto audiovisivo ANSA identifica il Consiglio comunale aperto, Scordovillo e riferisce il 19 novembre. È una fonte editoriale separata dall'articolo testuale, ma non certifica convocazione, data, ora, sede, ordine del giorno, completezza, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-15T18:26:00+01:00",
      },
      {
        title: "Problematica su assegnazione case per sgombero Scordovillo",
        url: SCORDOVILLO_NOVEMBER_16_CITY_ONE_VIDEO_URL,
        publisher: "City One",
        publishedAt: "2026-11-16",
        relationship: "agenda_item",
        mediaType: "interview",
        availability: "replay_available",
        relevanceNote:
          "Il servizio editoriale mostra sul posto problematiche relative a un alloggio assegnato a una famiglia proveniente dal campo Rom di Scordovillo. Approfondisce il tema del ricollocamento, ma non identifica o conferma la seduta e non certifica convocazione, data, ora, sede, ordine del giorno, programmazione, svolgimento, completezza, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-18T11:45:00+01:00",
      },
      {
        title: "Diretta consiglio comunale del 19 Novembre 2026",
        url: SCORDOVILLO_NOVEMBER_19_CITY_ONE_LIVE_URL,
        publisher: "City One",
        publishedAt: "2026-11-19",
        relationship: "possible_same_session",
        mediaType: "live_stream",
        availability: "replay_available",
        relevanceNote:
          "La pagina originale mostra ora una durata di 3:09:48, l'indicazione “Streamed 13h ago” e la chat in replica. Il titolo, il canale City One e la data coincidono con il Consiglio comunale aperto segnalato per il 19 novembre, ma il titolo non espone Scordovillo né un identificativo della pubblicazione istituzionale: il collegamento resta possibile e la fonte editoriale non certifica convocazione, programmazione, svolgimento, completezza, partecipanti, votazioni o esiti; non valorizza `liveStreaming` o `recording` ufficiali.",
        reviewedAt: "2026-11-20T00:07:00+01:00",
      },
      {
        title:
          "Il futuro dopo Scordovillo, Gianturco: «Superare la vergogna del ghetto e dare dignità alla città» - VIDEO",
        url: SCORDOVILLO_NOVEMBER_19_CORRIERE_CALABRIA_GIANTURCO_VIDEO_URL,
        publisher: "Corriere della Calabria",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        mediaType: "interview",
        availability: "replay_available",
        relevanceNote:
          "La pagina originale presenta l'intervista a Mimmo Gianturco e la colloca esplicitamente nel Consiglio comunale aperto della mattina su Scordovillo. Resta un contenuto editoriale: non valorizza streaming o registrazione ufficiali e non certifica convocazione, ordine del giorno, completezza, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-20T00:07:00+01:00",
      },
      {
        title:
          "Lamezia, il campo rom di Scordovillo verso la chiusura definitiva. «Nel 2027 il problema sarà risolto» - VIDEO",
        url: SCORDOVILLO_NOVEMBER_19_CORRIERE_CALABRIA_TARANTINO_VIDEO_URL,
        publisher: "Corriere della Calabria",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        mediaType: "interview",
        availability: "replay_available",
        relevanceNote:
          "La pagina originale presenta l'intervista a Nino Tarantino e la colloca esplicitamente nel Consiglio comunale aperto su Scordovillo. Resta un contenuto editoriale: non valorizza streaming o registrazione ufficiali e non certifica convocazione, ordine del giorno, completezza, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-20T00:07:00+01:00",
      },
    ],
    editorialAgenda: [
      {
        title:
          "Superamento dell'insediamento di Scordovillo e ricollocazione dei residenti",
        sourceUrls: [
          SCORDOVILLO_OPEN_COUNCIL_OCTOBER_28_GAZZETTA_URL,
          SCORDOVILLO_OPEN_COUNCIL_OCTOBER_30_TV6ONAIR_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_10_LAMETINO_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_10_CITY_ONE_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_10_LAMEZIATERME_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_10_CORRIERE_LAMEZIA_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_11_NTACALABRIA_URL,
          SCORDOVILLO_NOVEMBER_14_GIANTURCO_LAMETINO_URL,
          SCORDOVILLO_NOVEMBER_14_GIANTURCO_LAMEZIATERME_URL,
          SCORDOVILLO_NOVEMBER_14_GIANTURCO_CATANZARO_CHANNEL_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_ANSA_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_ANSA_VIDEO_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_CORRIERE_CALABRIA_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_LAMEZIAINFORMA_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_NOIDICALABRIA_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_14_CITYNOW_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_14_CITY_ONE_REACTIONS_URL,
          SCORDOVILLO_NOVEMBER_16_CITY_ONE_VIDEO_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_18_LAMEZIAINFORMA_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_18_LAMETINO_URL,
          SCORDOVILLO_NOVEMBER_18_LAMEZIAINFORMA_PREFETTURA_URL,
          SCORDOVILLO_NOVEMBER_18_CITY_ONE_PREFETTURA_URL,
          SCORDOVILLO_NOVEMBER_18_CORRIERE_CALABRIA_PREFETTURA_URL,
          SCORDOVILLO_NOVEMBER_18_VIDEO_CALABRIA_PREFETTURA_URL,
          SCORDOVILLO_NOVEMBER_19_NOIDICALABRIA_PREFETTURA_URL,
          SCORDOVILLO_NOVEMBER_19_CITY_ONE_LIVE_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_11_GAZZETTA_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_13_IL_DISPACCIO_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_LAMETINO_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_LAMEZIAINFORMA_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_LAC_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_LAMEZIATERME_RECAP_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_CITY_ONE_RECAP_URL,
          SCORDOVILLO_NOVEMBER_20_FUTURO_NAZIONALE_CITY_ONE_URL,
          SCORDOVILLO_NOVEMBER_20_FUTURO_NAZIONALE_LAMETINO_URL,
          SCORDOVILLO_NOVEMBER_20_FUTURO_NAZIONALE_LAMEZIATERME_URL,
          SCORDOVILLO_NOVEMBER_20_NTACALABRIA_RECAP_URL,
          SCORDOVILLO_NOVEMBER_22_GAZZETTA_MURONE_URL,
          SCORDOVILLO_NOVEMBER_22_NTACALABRIA_MURONE_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_LAMEZIATERME_FURGIUELE_URL,
          SCORDOVILLO_OPEN_COUNCIL_NOVEMBER_19_ZOOM24_URL,
          SCORDOVILLO_NOVEMBER_19_CORRIERE_CALABRIA_CLASH_URL,
          SCORDOVILLO_NOVEMBER_19_CORRIERE_CALABRIA_GIANTURCO_VIDEO_URL,
          SCORDOVILLO_NOVEMBER_19_CORRIERE_CALABRIA_TARANTINO_VIDEO_URL,
        ],
        confidence: "medium",
        reason:
          "Il tema è il centro esplicito della copertura editoriale, è approfondito dai contenuti sulla posizione dell'assessore del 14 novembre e dal servizio City One del 16 novembre ed è ripreso dalle altre pubblicazioni e dal contenuto audiovisivo ANSA, ma non è stato acquisito un ordine del giorno istituzionale. Resta quindi un tema emerso dalla copertura e non prova iscrizione, trattazione, partecipazione o esito.",
      },
    ],
  },
  title: {
    key: "title",
    label: "Titolo",
    value: "Consiglio comunale aperto su Scordovillo — segnalazione editoriale",
    sourceStatus: "da_verificare",
    limit:
      "Organo, formato e tema sono indicati da una fonte editoriale; manca una pubblicazione istituzionale acquisita che consenta di verificare la convocazione.",
  },
  scheduledAt: {
    key: "scheduledAt",
    label: "Data e ora",
    value: null,
    sourceStatus: "da_verificare",
    limit:
      "Le fonti editoriali riferiscono date discordanti: il 16 novembre nella copertura del 28 ottobre e il 19 novembre nelle pubblicazioni del 10 novembre. Sono usate soltanto per la ricerca; nessuna data è disponibile da una fonte istituzionale acquisita o viene presentata come ufficiale.",
  },
  sessionStatus: {
    key: "sessionStatus",
    label: "Stato seduta",
    value: "non_verificata",
    sourceStatus: "da_verificare",
    limit:
      "La copertura editoriale non certifica convocazione, programmazione, svolgimento, chiusura, rinvio o altro esito ufficiale.",
  },
  agenda: {
    key: "agenda",
    label: "Ordine del giorno",
    value: null,
    sourceStatus: "assente",
    limit:
      "Ordine del giorno istituzionale non acquisito. Il tema riportato dalla stampa è esposto soltanto nella sezione separata “Temi emersi dalla copertura”.",
  },
  sourceLink: {
    key: "sourceLink",
    label: "Fonte",
    value: null,
    sourceStatus: "assente",
    limit:
      "Non è stata acquisita una pubblicazione istituzionale associabile con precisione al Consiglio aperto segnalato.",
  },
  liveStreaming: {
    key: "liveStreaming",
    label: "Streaming live",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessuna diretta istituzionale associabile con precisione è stata individuata.",
  },
  recording: {
    key: "recording",
    label: "Registrazione",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessuna registrazione istituzionale associabile con precisione è stata individuata.",
  },
  minutesOrReport: {
    key: "minutesOrReport",
    label: "Verbale o resoconto",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessun verbale o resoconto istituzionale associabile con precisione è stato individuato.",
  },
  lastCheckedAt: {
    key: "lastCheckedAt",
    label: "Ultimo controllo",
    value: "2026-11-25T17:49:00+01:00",
    sourceStatus: "verificato",
    sourceUrl: MUNICIPAL_ALBO_DOCUMENTS_URL,
    limit:
      "Indica quando sono state ricontrollate le fonti, non una conferma istituzionale della seduta segnalata.",
  },
  dataLimits: {
    key: "dataLimits",
    label: "Limiti del dato",
    value: [
      "Le date editoriali del 16 e del 19 novembre sono discordanti, non sono state verificate su una fonte istituzionale e non vengono presentate come data ufficiale della seduta.",
      "Non è stata acquisita una pubblicazione istituzionale con convocazione o allegato riferibile con precisione al Consiglio aperto segnalato; al controllo del 19 novembre la pagina delle novità del Comune non pubblicava una convocazione associabile e il nuovo Albo dinamico non ha restituito un elenco verificabile degli atti.",
      "Data, ora, sede, ordine del giorno, stato, streaming, registrazione e verbale restano non verificati o non rilevati secondo il campo.",
      "Gli articoli collegati sono fonti editoriali e non certificano programmazione, svolgimento, completezza, partecipanti, votazioni o risultati; TV6onAir ripubblica Gazzetta del Sud, il Lametino, City One, LameziaTerme.it e Corriere di Lamezia riproducono la stessa nota dei gruppi consiliari, mentre NtaCalabria dichiara ancora assente la pubblicazione sull'Albo. Nessuna di queste pagine costituisce una conferma istituzionale indipendente.",
      "Le tre pubblicazioni del 14 novembre riproducono o approfondiscono la stessa nota dell'assessore Gianturco e sono collegate soltanto come `agenda_item`: approfondiscono il tema Scordovillo, ma non identificano o confermano la seduta e non costituiscono conferme indipendenti tra loro.",
      "ANSA Calabria e Corriere della Calabria del 13 novembre, NoiDiCalabria del 13 novembre e CityNow del 14 novembre sono collegati come `possible_same_session` perché identificano organo, formato aperto, tema Scordovillo e riferiscono il 19 novembre. Restano fonti editoriali; NoiDiCalabria e CityNow attribuiscono il contenuto ad ANSA e non costituiscono conferme indipendenti.",
      "LameziaInforma del 13 novembre è collegato come `possible_same_session` perché identifica il Consiglio comunale aperto di giovedì prossimo e il tema Scordovillo; la data relativa resta contesto editoriale e non viene presentata come data ufficiale.",
      "City One del 14 novembre è collegato come `possible_same_session` perché riporta una dichiarazione della presidente del Consiglio sul Consiglio comunale a porte aperte di giovedì prossimo dedicato a Scordovillo; la pagina aggrega più reazioni, non è una fonte istituzionale e il riferimento temporale non viene trasformato in una data ufficiale.",
      "Il contenuto audiovisivo ANSA verificato il 15 novembre è collegato come `possible_same_session`, con `mediaType: excerpt` e `mediaStatus: replay_available`: resta editoriale e non valorizza lo streaming o la registrazione ufficiali.",
      "Il video City One del 16 novembre è collegato come `agenda_item`, con `mediaType: interview` e `mediaStatus: replay_available`: approfondisce il tema del ricollocamento da Scordovillo, ma non identifica o conferma la seduta e non valorizza lo streaming o la registrazione ufficiali.",
      "LameziaInforma e il Lametino del 18 novembre sono collegati come `possible_same_session` perché identificano organo, formato aperto e tema Scordovillo e riferiscono il giorno successivo o il 19 novembre. Restano fonti editoriali: i riferimenti a data, ora, sede e tema non valorizzano campi ufficiali e non certificano convocazione, programmazione, svolgimento, partecipanti, votazioni o esiti.",
      "Le ulteriori pagine LameziaInforma e City One del 18 novembre sono collegate come `agenda_item`: riproducono la stessa comunicazione della Prefettura su trasferimenti e demolizioni, non identificano o confermano la seduta e non costituiscono conferme indipendenti tra loro o rispetto alle altre riprese della comunicazione.",
      "Le pagine Corriere della Calabria e Video Calabria del 18 novembre sono collegate come `agenda_item`: riproducono la stessa comunicazione della Prefettura già pubblicata da altre testate, non identificano o confermano la seduta, non costituiscono conferme indipendenti e non valorizzano campi ufficiali.",
      "NoiDiCalabria del 19 novembre è collegato come `agenda_item`: riproduce la stessa comunicazione della Prefettura già pubblicata da altre testate, non identifica o conferma la seduta e non costituisce una conferma indipendente.",
      "Gazzetta del Sud dell'11 novembre, IlDispaccio del 13 novembre e Zoom24 del 19 novembre sono collegati come `possible_same_session`: identificano la seduta o la richiamano con organo, data e tema, ma restano fonti editoriali e Zoom24 dipende dalla stessa comunicazione della Prefettura già ripresa da altre testate.",
      "I resoconti del 19 novembre di il Lametino, LameziaInforma, LaC News24 e LameziaTerme.it, insieme alla nota Furgiuele pubblicata da LameziaTerme.it, sono collegati come `same_session` per la corrispondenza esplicita di organo, tema e giornata. Restano fonti editoriali e non valorizzano stato, ordine del giorno, partecipanti, votazioni o esiti ufficiali.",
      "Nel controllo del 20 novembre la pagina originale di il Lametino già collegata ha esposto un titolo aggiornato e un resoconto conclusivo dei lavori; i metadati della pagina indicano una modifica il 19 novembre alle 15:21. L'aggiornamento resta editoriale e non valorizza stato, ordine del giorno, partecipanti, votazioni o esiti ufficiali.",
      "Il resoconto City One del 19 novembre è collegato come `same_session` per la corrispondenza esplicita di organo, formato aperto, tema Scordovillo e giornata; resta una fonte editoriale e non valorizza campi ufficiali né certifica convocazione, ordine del giorno, completezza, partecipanti, votazioni o esiti.",
      "Le pagine City One e il Lametino del 20 novembre sono collegate come `same_session` perché la nota di Futuro Nazionale identifica l'ultimo Consiglio comunale dedicato allo smantellamento di Scordovillo. Riproducono la stessa dichiarazione politica, non costituiscono conferme indipendenti e non valorizzano campi ufficiali né certificano dichiarazioni, svolgimento, partecipanti, votazioni o esiti.",
      "La pagina LameziaTerme.it del 20 novembre riproduce la stessa nota di Futuro Nazionale già pubblicata da City One e il Lametino ed è collegata come `same_session`; è conservata per tracciabilità, non costituisce una conferma indipendente e non valorizza campi ufficiali né certifica dichiarazioni, svolgimento, partecipanti, votazioni o esiti.",
      "Il resoconto NtaCalabria del 20 novembre è collegato come `same_session` perché identifica il Consiglio comunale straordinario dedicato a Scordovillo e il relativo dibattito; resta una fonte editoriale e non valorizza campi ufficiali né certifica convocazione, ordine del giorno, svolgimento, completezza, partecipanti, votazioni o esiti.",
      "Gazzetta del Sud e NtaCalabria del 22 novembre sono collegati come `same_session` perché richiamano esplicitamente il recente Consiglio comunale aperto su Scordovillo. NtaCalabria riprende i passaggi essenziali dell'articolo di Gazzetta del Sud senza esporre il collegamento alla fonte originale: i due link sono conservati per tracciabilità, ma non costituiscono conferme indipendenti e non valorizzano campi ufficiali né certificano dichiarazioni, svolgimento, partecipanti, votazioni o esiti.",
      "La diretta editoriale City One del 19 novembre è collegata come `possible_same_session`, con `mediaType: live_stream` e `mediaStatus: replay_available`: la pagina originale mostra una durata di 3:09:48, l'indicazione “Streamed 13h ago” e la chat in replica, ma il titolo non espone Scordovillo o un identificativo istituzionale e la fonte non valorizza `liveStreaming` o `recording` ufficiali né certifica programmazione, svolgimento, completezza, partecipanti, votazioni o esiti.",
      "Il resoconto del 19 novembre di Corriere della Calabria è collegato come `same_session` per la corrispondenza esplicita di organo, tema e giornata; resta una fonte editoriale e non valorizza campi ufficiali né certifica convocazione, ordine del giorno, completezza, partecipanti, votazioni o esiti.",
      "Le due interviste video del 19 novembre di Corriere della Calabria sono collegate come `same_session`, con `mediaType: interview` e `mediaStatus: replay_available`: le pagine originali le collocano esplicitamente nel Consiglio aperto su Scordovillo, ma non valorizzano streaming o registrazione ufficiali e non certificano convocazione, ordine del giorno, completezza, partecipanti, votazioni o esiti.",
      "Nel controllo del 19 novembre la pagina istituzionale dell'Albo rinviava al nuovo portale dinamico, ma il portale ha bloccato il client automatizzato con il codice `MDAWAF001` e non ha restituito l'elenco degli atti; non è quindi stato possibile verificare o acquisire eventuali nuovi atti dal portale corrente.",
      "Il tema riportato dalla copertura resta nell'agenda editoriale separata e dovrà essere riconciliato se emergerà un atto istituzionale.",
    ],
    sourceStatus: "parziale",
    sourceUrl: MUNICIPAL_ALBO_DOCUMENTS_URL,
    limit:
      "Scheda prudenziale basata su una corrispondenza editoriale esplicita; tutti i campi ufficiali restano separati e non confermati.",
  },
};

const councilNovember3EditorialSignal: CouncilSessionV0 = {
  id: "editorial-consiglio-bilancio-riequilibrio-2026-11",
  kind: "council",
  isDemoFixture: false,
  contextResearch: {
    status: "reviewed_matches",
    checkedAt: "2026-11-07T11:38:00+01:00",
    searchNote:
      "Parallel Search e la verifica diretta delle pagine originali hanno individuato trentadue articoli e un estratto video. Il controllo del 7 novembre ha aggiunto l'articolo de il Lametino del 6 novembre con la posizione politica della consigliera Doris Lo Moro: la pagina identifica esplicitamente il Consiglio comunale del 3 novembre e il Piano di riequilibrio, quindi il collegamento è `same_session`. È una fonte editoriale e non certifica convocazione, ordine del giorno ufficiale, completezza, svolgimento, votazioni o risultati. Il controllo diretto delle novità del Comune e dell'Albo non ha individuato una convocazione, una designazione, un avviso, il parere originale dei Revisori o un allegato istituzionale; il Comune non mostrava nuove pubblicazioni consiliari e l'Albo restituiva ancora soltanto i quattro avvisi patrimoniali già rilevati. Restano acquisiti anche l'estratto video di Lidia Vescio e il resoconto di EsseTV News, entrambi editoriali e senza effetti sui campi ufficiali. Date, orari, numero dei punti, contenuto degli atti, svolgimento e posizioni riportate non vengono pubblicati come dati ufficiali della seduta.",
    articles: [
      {
        title:
          "Lamezia, il 3 novembre Consiglio comunale. Fra i punti approvazione del Bilancio consolidato e del Piano di riequilibrio",
        url: COUNCIL_NOVEMBER_3_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-10-30",
        relationship: "possible_same_session",
        relevanceNote:
          "L'articolo identifica l'organo e riferisce date, orari e temi distintivi, ma non è un atto istituzionale. In assenza della convocazione originale il collegamento resta possibile e non certifica programmazione, data, ora, sede, ordine del giorno, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-10-30T23:27:00+01:00",
      },
      {
        title:
          "Lamezia, parere favorevole dei Revisori al Piano di riequilibrio ma condizionato da severo monitoraggio trimestrale",
        url: COUNCIL_NOVEMBER_3_AUDITORS_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo collega esplicitamente al possibile Consiglio del 3 novembre il parere attribuito al Collegio dei Revisori e il monitoraggio trimestrale del Piano di riequilibrio. È una fonte editoriale: senza il parere originale o l'ordine del giorno istituzionale non certifica contenuto dell'atto, iscrizione, trattazione, voto, esito o programmazione della seduta.",
        reviewedAt: "2026-10-31T05:46:00+01:00",
      },
      {
        title:
          'Lamezia, Mascaro: "Dubbi su legittimità Piano di riequilibrio. Invito a revocare la delibera"',
        url: COUNCIL_NOVEMBER_3_MASCARO_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo riferisce un documento critico attribuito all'ex sindaco Paolo Mascaro e lo collega esplicitamente al Piano di riequilibrio che la testata indica in Aula il 3 novembre. È una fonte editoriale: non certifica il documento originale, l'iscrizione del tema, la programmazione della seduta, la trattazione, il voto o l'esito.",
        reviewedAt: "2026-10-31T05:46:00+01:00",
      },
      {
        title:
          "Conti del Comune, Mascaro attacca: «Nessuno squilibrio strutturale»",
        url: COUNCIL_NOVEMBER_3_MASCARO_CITY_ONE_URL,
        publisher: "City One",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        relevanceNote:
          "City One riproduce integralmente la stessa nota critica attribuita all'ex sindaco Paolo Mascaro sul Piano di riequilibrio già coperta da il Lametino. Non associa autonomamente il documento al possibile Consiglio del 3 novembre e non è una conferma indipendente; il collegamento resta tematico e non certifica il documento originale, l'iscrizione, la programmazione, la trattazione, il voto o l'esito.",
        reviewedAt: "2026-10-31T11:28:00+01:00",
      },
      {
        title:
          "Comune di Lamezia Terme, consolidato e Piano di riequilibrio: appuntamento decisivo per l’Ente",
        url: COUNCIL_NOVEMBER_3_GAZZETTA_URL,
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-10-31",
        relationship: "possible_same_session",
        relevanceNote:
          "L'articolo identifica il Consiglio comunale, il 3 novembre alle 10:30, l'eventuale seconda convocazione del 4 novembre alle 11:30 e temi finanziari distintivi. È una fonte editoriale: senza la convocazione o l'ordine del giorno istituzionale non certifica programmazione, data, ora, sede, completezza, trattazione, voto o esito.",
        reviewedAt: "2026-10-31T17:21:00+01:00",
      },
      {
        title:
          "TV6onAIR – Comune per Lamezia Terme, cementato e Piano per riequilibrio: colloquio attraverso l’Ente",
        url: COUNCIL_NOVEMBER_3_TV6ONAIR_URL,
        publisher: "TV6onAir",
        publishedAt: "2026-10-31",
        relationship: "possible_same_session",
        relevanceNote:
          "TV6onAir ripubblica la copertura del Consiglio indicato per il 3 novembre ed espone Gazzetta del Sud come fonte originale. Il collegamento è conservato per tracciabilità ma non costituisce una conferma indipendente né prova istituzionale di convocazione, data, ora, ordine del giorno, svolgimento, voto o esito.",
        reviewedAt: "2026-10-31T17:21:00+01:00",
      },
      {
        title:
          "Comune di Lamezia Terme, consolidato e Piano di riequilibrio: appuntamento decisivo per l’Ente",
        url: COUNCIL_NOVEMBER_3_ITALY_TODAY_URL,
        publisher: "Italy Today",
        publishedAt: "2026-10-31",
        relationship: "possible_same_session",
        relevanceNote:
          "Italy Today ripubblica titolo e passaggi della copertura sul Consiglio indicato per il 3 novembre ed espone Gazzetta del Sud come fonte originale. La data è conservata prudenzialmente dal riferimento relativo “23 ore fa” mostrato il 1° novembre. Il collegamento è distinto per tracciabilità, ma non costituisce una conferma indipendente né prova istituzionale di convocazione, data, ora, ordine del giorno, svolgimento, voto o esito.",
        reviewedAt: "2026-11-01T06:09:00+01:00",
      },
      {
        title:
          "Lamezia, Progetto Civico attacca sul riequilibrio: «Dove è finita la politica?»",
        url: PROGETTO_CIVICO_OCTOBER_31_LAMEZIATERME_URL,
        publisher: "LameziaTerme.it",
        publishedAt: "2026-10-31",
        relationship: "agenda_item",
        relevanceNote:
          "La pagina, etichettata “Comunicato Stampa”, riproduce una nota di Progetto Civico Italia secondo cui il Piano di riequilibrio sarà portato direttamente in Consiglio. Non indica il 3 novembre e non certifica convocazione, programmazione, iscrizione, trattazione, voto o esito; il collegamento riguarda soltanto il tema emerso dalla copertura.",
        reviewedAt: "2026-10-31T23:43:00+01:00",
      },
      {
        title:
          'Piano di riequilibrio, Progetto Civico Italia: "Lamezia merita trasparenza"',
        url: PROGETTO_CIVICO_OCTOBER_31_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-10-31",
        relationship: "agenda_item",
        relevanceNote:
          "Il Lametino riproduce la stessa nota di Progetto Civico Italia pubblicata da LameziaTerme.it. La nota preannuncia un passaggio del Piano in Consiglio ma non indica il 3 novembre: è un collegamento tematico, non una conferma indipendente né prova di convocazione, programmazione, iscrizione, trattazione, voto o esito.",
        reviewedAt: "2026-10-31T23:43:00+01:00",
      },
      {
        title:
          "Progetto Civico Italia Lamezia Terme, Piano di riequilibrio: “Le decisioni non si prendono più nei luoghi della politica. Ma dove è finita la Politica?”",
        url: PROGETTO_CIVICO_OCTOBER_31_CORRIERE_LAMEZIA_URL,
        publisher: "Corriere di Lamezia",
        publishedAt: "2026-10-31",
        relationship: "agenda_item",
        relevanceNote:
          "Corriere di Lamezia riproduce la stessa nota di Progetto Civico Italia. La nota preannuncia un passaggio del Piano in Consiglio ma non indica il 3 novembre: è un collegamento tematico, non una conferma indipendente né prova di convocazione, programmazione, iscrizione, trattazione, voto o esito.",
        reviewedAt: "2026-10-31T23:43:00+01:00",
      },
      {
        title:
          "Fratelli d’Italia Lamezia presenta mozione a sostegno delle Forze dell’Ordine e contro ogni forma di violenza e intimidazione",
        url: COUNCIL_NOVEMBER_3_FDI_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        relevanceNote:
          "La pagina riproduce una nota di Fratelli d'Italia sulla mozione che l'articolo generale de il Lametino riepiloga fra i temi del possibile Consiglio del 3 novembre. Non identifica autonomamente quella seduta e non certifica protocollo, iscrizione, programmazione, trattazione, voto o esito.",
        reviewedAt: "2026-11-02T00:13:00+01:00",
      },
      {
        title:
          "Fratelli d’Italia Lamezia: mozione a sostegno delle Forze dell’Ordine",
        url: COUNCIL_NOVEMBER_3_FDI_LAMEZIATERME_URL,
        publisher: "LameziaTerme.it",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        relevanceNote:
          "La pagina, etichettata “Comunicato Stampa”, riproduce la stessa nota di Fratelli d'Italia già pubblicata da il Lametino. È conservata per tracciabilità ma non costituisce una conferma indipendente né prova di protocollo, iscrizione, programmazione, trattazione, voto o esito.",
        reviewedAt: "2026-11-02T00:13:00+01:00",
      },
      {
        title:
          "Lamezia Terme, Fratelli d’Italia presenta una mozione a sostegno delle Forze dell’Ordine",
        url: COUNCIL_NOVEMBER_3_FDI_CITY_ONE_URL,
        publisher: "City One",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        relevanceNote:
          "City One riproduce la stessa nota di Fratelli d'Italia. Il collegamento è conservato per tracciabilità ma non costituisce una conferma indipendente né prova di protocollo, iscrizione, programmazione, trattazione, voto o esito.",
        reviewedAt: "2026-11-02T00:13:00+01:00",
      },
      {
        title:
          "Fratelli d’Italia Lamezia Terme presenta una mozione a sostegno delle Forze dell’Ordine e contro ogni forma di violenza e intimidazione",
        url: COUNCIL_NOVEMBER_3_FDI_IL_DISPACCIO_URL,
        publisher: "IlDispaccio",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        relevanceNote:
          "IlDispaccio riproduce la stessa nota di Fratelli d'Italia. Il collegamento è conservato per tracciabilità ma non costituisce una conferma indipendente né prova di protocollo, iscrizione, programmazione, trattazione, voto o esito.",
        reviewedAt: "2026-11-02T00:13:00+01:00",
      },
      {
        title:
          "Lamezia Terme | Fratelli d’Italia porta in Consiglio una mozione a sostegno delle Forze dell’Ordine",
        url: COUNCIL_NOVEMBER_3_FDI_LA_NOVITA_URL,
        publisher: "La Novità Online",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        relevanceNote:
          "La Novità Online riproduce la stessa nota di Fratelli d'Italia. Il collegamento è conservato per tracciabilità ma non costituisce una conferma indipendente né prova di protocollo, iscrizione, programmazione, trattazione, voto o esito.",
        reviewedAt: "2026-11-02T00:13:00+01:00",
      },
      {
        title:
          "Fratelli d’Italia Lamezia Terme presenta una mozione a sostegno delle Forze dell’Ordine e contro ogni forma di violenza e intimidazione",
        url: COUNCIL_NOVEMBER_3_FDI_CORRIERE_URL,
        publisher: "Corriere di Lamezia",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        relevanceNote:
          "Corriere di Lamezia riproduce la stessa nota di Fratelli d'Italia. Il collegamento è conservato per tracciabilità ma non costituisce una conferma indipendente né prova di protocollo, iscrizione, programmazione, trattazione, voto o esito.",
        reviewedAt: "2026-11-02T00:13:00+01:00",
      },
      {
        title:
          'Lamezia, Masi (Pd): "Legalità non vuol dire propaganda: basta criminalizzare lavoratori e studenti"',
        url: COUNCIL_NOVEMBER_3_MASI_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-10-31",
        relationship: "agenda_item",
        relevanceNote:
          "La pagina riproduce la replica attribuita al consigliere PD Gennarino Masi alla nota di Fratelli d'Italia. Non identifica il 3 novembre e il collegamento resta tematico: non prova iscrizione, programmazione, trattazione, voto o esito.",
        reviewedAt: "2026-11-02T00:13:00+01:00",
      },
      {
        title:
          "Masi a FDI: Legalità non vuol dire propaganda, basta criminalizzare lavoratori e studenti",
        url: COUNCIL_NOVEMBER_3_MASI_CITY_ONE_URL,
        publisher: "City One",
        publishedAt: "2026-10-31",
        relationship: "agenda_item",
        relevanceNote:
          "City One riproduce la stessa replica attribuita a Gennarino Masi e indica quest'ultimo come fonte. Il collegamento è conservato per tracciabilità ma non costituisce una conferma indipendente né prova di iscrizione, programmazione, trattazione, voto o esito.",
        reviewedAt: "2026-11-02T00:13:00+01:00",
      },
      {
        title:
          "Lamezia | Il PD attacca Fratelli d’Italia: «Legalità non vuol dire propaganda, basta criminalizzare lavoratori e studenti»",
        url: COUNCIL_NOVEMBER_3_MASI_LA_NOVITA_URL,
        publisher: "La Novità Online",
        publishedAt: "2026-10-31",
        relationship: "agenda_item",
        relevanceNote:
          "La Novità Online riproduce la stessa replica attribuita a Gennarino Masi. Il collegamento è conservato per tracciabilità ma non costituisce una conferma indipendente né prova di iscrizione, programmazione, trattazione, voto o esito.",
        reviewedAt: "2026-11-02T00:13:00+01:00",
      },
      {
        title:
          "Piano di riequilibrio: le decisioni non si prendono più nei luoghi della politica. Ma dove è finita la Politica?",
        url: COUNCIL_NOVEMBER_3_PROGETTO_CIVICO_CITY_ONE_URL,
        publisher: "City One",
        publishedAt: "2026-11-01",
        relationship: "agenda_item",
        relevanceNote:
          "City One presenta esplicitamente la pagina come comunicato stampa di Progetto Civico Italia e riproduce la stessa nota già collegata da tre testate. Non identifica il 3 novembre e non costituisce una conferma indipendente né prova di convocazione, iscrizione, trattazione, voto o esito.",
        reviewedAt: "2026-11-02T00:13:00+01:00",
      },
      {
        title:
          "Lamezia, il Consiglio comunale approva il Piano di riequilibrio: 10 anni per risanare l'Ente",
        url: COUNCIL_NOVEMBER_3_REPORT_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        relevanceNote:
          "Il resoconto identifica esplicitamente il Consiglio comunale, il Piano di riequilibrio e altri temi distintivi già associati alla seduta segnalata. Resta una fonte editoriale: le votazioni, lo svolgimento e gli esiti riportati non vengono trasferiti nei campi ufficiali.",
        reviewedAt: "2026-11-04T12:00:00+01:00",
      },
      {
        title:
          "Il Consiglio comunale di Lamezia approva il Piano di riequilibrio",
        url: COUNCIL_NOVEMBER_3_REPORT_ANSA_URL,
        publisher: "ANSA",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        relevanceNote:
          "Il dispaccio identifica esplicitamente il Consiglio comunale e il Piano di riequilibrio, con corrispondenza ai temi distintivi della seduta segnalata. È una fonte editoriale di agenzia, non una pubblicazione istituzionale: votazioni, svolgimento ed esiti riportati non valorizzano i campi ufficiali.",
        reviewedAt: "2026-11-04T12:00:00+01:00",
      },
      {
        title:
          "Il Consiglio comunale di Lamezia approva il Piano di riequilibrio",
        url: COUNCIL_NOVEMBER_3_REPORT_ESSETV_URL,
        publisher: "EsseTV News",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        relevanceNote:
          "EsseTV News riproduce titolo e contenuto del resoconto già pubblicato da LameziaTerme.it. Il collegamento è conservato per tracciabilità ma non costituisce una conferma indipendente o istituzionale né certifica convocazione, ordine del giorno, svolgimento, votazioni o risultati.",
        reviewedAt: "2026-11-05T00:04:00+01:00",
      },
      {
        title:
          "Il Consiglio comunale di Lamezia approva il Piano di riequilibrio",
        url: COUNCIL_NOVEMBER_3_REPORT_LAMEZIATERME_URL,
        publisher: "LameziaTerme.it",
        publishedAt: "2026-11-04",
        relationship: "same_session",
        relevanceNote:
          "La pagina riproduce il dispaccio ANSA sul Consiglio comunale e sul Piano di riequilibrio. È conservata per tracciabilità ma non costituisce una conferma indipendente o istituzionale; votazioni, svolgimento ed esiti riportati non valorizzano i campi ufficiali.",
        reviewedAt: "2026-11-04T12:00:00+01:00",
      },
      {
        title:
          "Il Comune di Lamezia prova a scongiurare il dissesto, piano decennale per il risanamento: decisivo il parere della Corte dei conti",
        url: COUNCIL_NOVEMBER_3_REPORT_CALABRIA7_URL,
        publisher: "Calabria7",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        relevanceNote:
          "Il resoconto identifica il Consiglio comunale e il Piano di riequilibrio, riprendendo il nucleo informativo del dispaccio ANSA. Non costituisce una conferma indipendente o istituzionale; votazioni, svolgimento ed esiti riportati non valorizzano i campi ufficiali.",
        reviewedAt: "2026-11-04T12:00:00+01:00",
      },
      {
        title:
          "Lamezia Terme, il Consiglio comunale approva il Piano di riequilibrio finanziario",
        url: COUNCIL_NOVEMBER_3_REPORT_REGGIOTV_URL,
        publisher: "ReggioTV",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        relevanceNote:
          "La pagina riproduce in misura sostanziale il dispaccio ANSA sul Consiglio comunale e sul Piano di riequilibrio. È conservata per tracciabilità ma non costituisce una conferma indipendente o istituzionale; votazioni, svolgimento ed esiti riportati non valorizzano i campi ufficiali.",
        reviewedAt: "2026-11-04T12:00:00+01:00",
      },
      {
        title:
          "Lamezia Terme, approvato il Piano di riequilibrio dal Consiglio Comunale",
        url: COUNCIL_NOVEMBER_3_REPORT_CALABRIA_TRIBUNE_URL,
        publisher: "Calabria Tribune",
        publishedAt: "2026-11-04",
        relationship: "same_session",
        relevanceNote:
          "Il resoconto identifica il Consiglio comunale e il Piano di riequilibrio e riprende la medesima ricostruzione editoriale diffusa da ANSA. Non costituisce una conferma indipendente o istituzionale; votazioni, svolgimento ed esiti riportati non valorizzano i campi ufficiali.",
        reviewedAt: "2026-11-04T12:00:00+01:00",
      },
      {
        title:
          "Comune di Lamezia, futuro finanziario incerto. Tra disavanzo e nodi ancora irrisolti",
        url: COUNCIL_NOVEMBER_3_FINANCIAL_GAZZETTA_URL,
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-11-01",
        relationship: "possible_same_session",
        relevanceNote:
          "L'articolo originale collega esplicitamente il Piano di riequilibrio al successivo Consiglio del 3 novembre e descrive criticità attribuite al parere dei Revisori. Resta una fonte editoriale: non certifica convocazione, programmazione, contenuto dell'atto, iscrizione, trattazione, voto o esito.",
        reviewedAt: "2026-11-04T17:46:00+01:00",
      },
      {
        title: "Futuro finanziario incerto a Lamezia Terme per il comune",
        url: COUNCIL_NOVEMBER_3_FINANCIAL_NTACALABRIA_URL,
        publisher: "NtaCalabria",
        publishedAt: "2026-11-01",
        relationship: "possible_same_session",
        relevanceNote:
          "NtaCalabria collega esplicitamente il Piano di riequilibrio al Consiglio del 3 novembre, ma riprende la stessa ricostruzione pubblicata da Gazzetta del Sud. È conservata per tracciabilità e non costituisce una conferma indipendente o istituzionale di convocazione, programmazione, contenuto dell'atto, iscrizione, trattazione, voto o esito.",
        reviewedAt: "2026-11-04T17:46:00+01:00",
      },
      {
        title:
          "Lamezia, Consiglio comunale sul bilancio: oggi il voto che ipoteca il futuro della città",
        url: COUNCIL_NOVEMBER_3_VOTE_GAZZETTA_URL,
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        relevanceNote:
          "L'articolo originale identifica esplicitamente il Consiglio comunale della stessa mattina, il Consuntivo 2025 e il Piano di riequilibrio pluriennale. È una fonte editoriale: non certifica convocazione, ordine del giorno ufficiale, svolgimento, votazioni o risultati e non valorizza i relativi campi ufficiali.",
        reviewedAt: "2026-11-04T17:46:00+01:00",
      },
      {
        title:
          "Lamezia, Consiglio comunale sul bilancio: oggi il voto che ipoteca il futuro della città",
        url: COUNCIL_NOVEMBER_3_VOTE_ITALY_TODAY_URL,
        publisher: "Italy Today",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        relevanceNote:
          "Italy Today ripubblica titolo e passaggi dell'anticipazione sul Consiglio della stessa mattina ed espone Gazzetta del Sud come fonte originale. Il collegamento è conservato per tracciabilità ma non costituisce una conferma indipendente o istituzionale né certifica convocazione, ordine del giorno, svolgimento, votazioni o risultati.",
        reviewedAt: "2026-11-04T17:46:00+01:00",
      },
      {
        title:
          'Lamezia, Lo Moro su Piano di riequilibrio: "Scelta grave che meritava maggiore coraggio e trasparenza"',
        url: COUNCIL_NOVEMBER_3_LO_MORO_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-11-06",
        relationship: "same_session",
        relevanceNote:
          "La pagina originale identifica esplicitamente il Consiglio comunale di Lamezia del 3 novembre e il Piano di riequilibrio decennale, riportando la posizione politica della consigliera Doris Lo Moro. È una fonte editoriale: non certifica convocazione, ordine del giorno ufficiale, completezza, svolgimento, votazioni o risultati.",
        reviewedAt: "2026-11-07T11:38:00+01:00",
      },
    ],
    media: [
      {
        title: "Lamezia, dieci anni di riequilibrio. Il PD dice no",
        url: COUNCIL_NOVEMBER_3_VESCIO_FACEBOOK_VIDEO_URL,
        publisher: "Lidia Vescio",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        mediaType: "excerpt",
        availability: "replay_available",
        relevanceNote:
          "La pagina Facebook originale, pubblicata il 3 novembre 2026 alle 18:13, identifica nel titolo e nella descrizione il Consiglio comunale della stessa giornata, il Piano di riequilibrio e l'orizzonte fino al 2035. È un estratto politico editoriale esterno: non certifica convocazione, ordine del giorno ufficiale, completezza, svolgimento, votazioni o risultati e non valorizza i campi ufficiali di streaming o registrazione.",
        reviewedAt: "2026-11-05T05:41:00+01:00",
      },
    ],
    editorialAgenda: [
      {
        title: "Bilancio consolidato 2025 e variazioni al Bilancio 2026–2028",
        sourceUrls: [
          COUNCIL_NOVEMBER_3_LAMETINO_URL,
          COUNCIL_NOVEMBER_3_GAZZETTA_URL,
          COUNCIL_NOVEMBER_3_TV6ONAIR_URL,
          COUNCIL_NOVEMBER_3_ITALY_TODAY_URL,
          COUNCIL_NOVEMBER_3_VOTE_GAZZETTA_URL,
          COUNCIL_NOVEMBER_3_VOTE_ITALY_TODAY_URL,
        ],
        confidence: "medium",
        reason:
          "La copertura editoriale associa questi temi al possibile Consiglio; TV6onAir e Italy Today ripubblicano Gazzetta del Sud e non sono conferme indipendenti. Non è stato acquisito l'ordine del giorno istituzionale e le fonti non provano iscrizione, trattazione, voto o esito.",
      },
      {
        title: "Piano di riequilibrio finanziario pluriennale",
        sourceUrls: [
          COUNCIL_NOVEMBER_3_LAMETINO_URL,
          COUNCIL_NOVEMBER_3_AUDITORS_LAMETINO_URL,
          COUNCIL_NOVEMBER_3_MASCARO_LAMETINO_URL,
          COUNCIL_NOVEMBER_3_MASCARO_CITY_ONE_URL,
          COUNCIL_NOVEMBER_3_GAZZETTA_URL,
          COUNCIL_NOVEMBER_3_TV6ONAIR_URL,
          COUNCIL_NOVEMBER_3_ITALY_TODAY_URL,
          PROGETTO_CIVICO_OCTOBER_31_LAMEZIATERME_URL,
          PROGETTO_CIVICO_OCTOBER_31_LAMETINO_URL,
          PROGETTO_CIVICO_OCTOBER_31_CORRIERE_LAMEZIA_URL,
          COUNCIL_NOVEMBER_3_PROGETTO_CIVICO_CITY_ONE_URL,
          COUNCIL_NOVEMBER_3_REPORT_LAMETINO_URL,
          COUNCIL_NOVEMBER_3_REPORT_ANSA_URL,
          COUNCIL_NOVEMBER_3_REPORT_LAMEZIATERME_URL,
          COUNCIL_NOVEMBER_3_REPORT_ESSETV_URL,
          COUNCIL_NOVEMBER_3_REPORT_CALABRIA7_URL,
          COUNCIL_NOVEMBER_3_REPORT_REGGIOTV_URL,
          COUNCIL_NOVEMBER_3_REPORT_CALABRIA_TRIBUNE_URL,
          COUNCIL_NOVEMBER_3_FINANCIAL_GAZZETTA_URL,
          COUNCIL_NOVEMBER_3_FINANCIAL_NTACALABRIA_URL,
          COUNCIL_NOVEMBER_3_VOTE_GAZZETTA_URL,
          COUNCIL_NOVEMBER_3_VOTE_ITALY_TODAY_URL,
        ],
        confidence: "medium",
        reason:
          "Il tema è esplicito nelle ventidue fonti editoriali collegate. I resoconti successivi e le due anticipazioni della stessa mattina identificano il Consiglio, ma più pagine riprendono il dispaccio ANSA, articoli di Gazzetta del Sud o, nel caso di EsseTV News, il resoconto di LameziaTerme.it; le altre comprendono ulteriori note e ripubblicazioni non indipendenti. Non sono stati acquisiti l'ordine del giorno, il parere o i documenti originali: le fonti non provano ufficialmente iscrizione, contenuto degli atti, trattazione, voto o esito.",
      },
      {
        title: "Piano delle alienazioni e valorizzazioni immobiliari 2027",
        sourceUrls: [COUNCIL_NOVEMBER_3_LAMETINO_URL],
        confidence: "medium",
        reason:
          "La testata collega il tema al possibile Consiglio e al bilancio 2027–2029; senza l'atto istituzionale resta un tema emerso dalla copertura e non prova iscrizione, trattazione, voto o esito.",
      },
      {
        title:
          "Debiti fuori bilancio e mozioni su emergenza idrica, viabilità, risorse dello staff e sicurezza urbana",
        sourceUrls: [
          COUNCIL_NOVEMBER_3_LAMETINO_URL,
          COUNCIL_NOVEMBER_3_GAZZETTA_URL,
          COUNCIL_NOVEMBER_3_FDI_LAMETINO_URL,
          COUNCIL_NOVEMBER_3_FDI_LAMEZIATERME_URL,
          COUNCIL_NOVEMBER_3_FDI_CITY_ONE_URL,
          COUNCIL_NOVEMBER_3_FDI_IL_DISPACCIO_URL,
          COUNCIL_NOVEMBER_3_FDI_LA_NOVITA_URL,
          COUNCIL_NOVEMBER_3_FDI_CORRIERE_URL,
          COUNCIL_NOVEMBER_3_MASI_LAMETINO_URL,
          COUNCIL_NOVEMBER_3_MASI_CITY_ONE_URL,
          COUNCIL_NOVEMBER_3_MASI_LA_NOVITA_URL,
        ],
        confidence: "medium",
        reason:
          "L'articolo generale de il Lametino riepiloga fra i temi del possibile Consiglio una mozione FdI con elementi distintivi coerenti con la nota ripubblicata da sei testate; tre pagine riproducono la replica attribuita a Gennarino Masi. Queste ripubblicazioni non identificano autonomamente il 3 novembre e non sono conferme indipendenti. Non è stato acquisito l'ordine del giorno istituzionale e le fonti non provano protocollo, iscrizione, trattazione, voto o esito.",
      },
    ],
  },
  title: {
    key: "title",
    label: "Titolo",
    value:
      "Consiglio comunale su Bilancio consolidato e Piano di riequilibrio — segnalazione editoriale",
    sourceStatus: "da_verificare",
    limit:
      "Organo e temi sono indicati da una fonte editoriale; manca una pubblicazione istituzionale acquisita che consenta di verificare la convocazione.",
  },
  scheduledAt: {
    key: "scheduledAt",
    label: "Data e ora",
    value: null,
    sourceStatus: "da_verificare",
    limit:
      "Il 3 novembre alle 10:30 e l'eventuale seconda convocazione del 4 novembre alle 11:30 sono riportati dalla testata e vengono usati soltanto per la ricerca. Non sono disponibili da una fonte istituzionale acquisita e non vengono presentati come dati ufficiali della seduta.",
  },
  sessionStatus: {
    key: "sessionStatus",
    label: "Stato seduta",
    value: "non_verificata",
    sourceStatus: "da_verificare",
    limit:
      "La copertura editoriale non certifica convocazione, programmazione, svolgimento, chiusura, rinvio o altro esito ufficiale.",
  },
  agenda: {
    key: "agenda",
    label: "Ordine del giorno",
    value: null,
    sourceStatus: "assente",
    limit:
      "Ordine del giorno istituzionale non acquisito. Gli argomenti riportati dalla stampa sono esposti soltanto nella sezione separata “Temi emersi dalla copertura”.",
  },
  sourceLink: {
    key: "sourceLink",
    label: "Fonte",
    value: null,
    sourceStatus: "assente",
    limit:
      "Non è stata acquisita una pubblicazione istituzionale associabile con precisione al Consiglio segnalato.",
  },
  liveStreaming: {
    key: "liveStreaming",
    label: "Streaming live",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessuna diretta istituzionale associabile con precisione è stata individuata.",
  },
  recording: {
    key: "recording",
    label: "Registrazione",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessuna registrazione istituzionale associabile con precisione è stata individuata.",
  },
  minutesOrReport: {
    key: "minutesOrReport",
    label: "Verbale o resoconto",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessun verbale o resoconto istituzionale associabile con precisione è stato individuato.",
  },
  lastCheckedAt: {
    key: "lastCheckedAt",
    label: "Ultimo controllo",
    value: "2026-11-07T11:38:00+01:00",
    sourceStatus: "verificato",
    sourceUrl: MUNICIPAL_ALBO_DOCUMENTS_URL,
    limit:
      "Indica quando sono state ricontrollate le fonti, non una conferma istituzionale della seduta segnalata.",
  },
  dataLimits: {
    key: "dataLimits",
    label: "Limiti del dato",
    value: [
      "Il 3 e il 4 novembre, gli orari e i venti punti riportati dalla testata non sono stati verificati su una fonte istituzionale e non vengono presentati come dati ufficiali della seduta.",
      "Non è stata acquisita una pubblicazione istituzionale con convocazione o allegato riferibile con precisione al Consiglio segnalato; il 7 novembre il nuovo Albo dinamico ha restituito soltanto quattro avvisi patrimoniali nella ricerca d'archivio dal 25 ottobre, mentre l'Albo storico non contiene atti successivi al passaggio di piattaforma.",
      "Data, ora, sede, ordine del giorno, stato, streaming, registrazione e verbale restano non verificati o non rilevati secondo il campo.",
      "I trentadue articoli e l'estratto video collegati sono fonti editoriali e non certificano programmazione, svolgimento, completezza, contenuto degli atti, partecipanti, votazioni o risultati; più pagine riproducono le medesime note, articoli o dispacci e non sono conferme indipendenti. Il video espone una posizione politica sulla seduta e sul Piano di riequilibrio, ma non valorizza i campi ufficiali di streaming o registrazione.",
      "I temi riportati dalla copertura restano nell'agenda editoriale separata e dovranno essere riconciliati se emergerà un atto istituzionale.",
    ],
    sourceStatus: "parziale",
    sourceUrl: MUNICIPAL_ALBO_DOCUMENTS_URL,
    limit:
      "Scheda prudenziale basata su una corrispondenza editoriale esplicita; tutti i campi ufficiali restano separati e non confermati.",
  },
};

const commissionIIOctoberEditorialCycle: CouncilSessionV0 = {
  id: "editorial-commissione-ii-ciclo-bilancio-2026-10",
  kind: "commission",
  isDemoFixture: false,
  contextResearch: {
    status: "reviewed_matches",
    checkedAt: "2026-10-31T23:43:00+01:00",
    searchNote:
      "Parallel Search e la verifica diretta di Comune, Albo, testate locali e canali audiovisivi indicizzati hanno individuato nove articoli pertinenti ai lavori della II Commissione. Alle sei fonti già collegate si aggiungono tre versioni della stessa nota di Progetto Civico Italia del 31 ottobre: identificano la Commissione Bilancio, riferiscono il venir meno del numero legale e usano “ieri” per collocare i lavori, ma non forniscono una data istituzionalmente verificata. Sono quindi `possible_same_session`; LameziaTerme.it etichetta il testo “Comunicato Stampa”, mentre il Lametino e Corriere di Lamezia riproducono la stessa nota e non costituiscono conferme indipendenti. Il nuovo Albo dinamico non ha restituito un atto istituzionale acquisibile o indicizzato: date e orari riportati dalla stampa restano soltanto indizi di ricerca. Organo, programmazione, sede, ordine del giorno, svolgimento, numero legale ed esiti restano da verificare su fonte istituzionale.",
    articles: [
      {
        title:
          "Lamezia, settimana cruciale per la Commissione bilancio prima del Consiglio su Piano di riequilibrio e Consolidato",
        url: COMMISSION_II_OCTOBER_26_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-10-26",
        relationship: "possible_same_session",
        relevanceNote:
          "L'articolo attribuisce alla II Commissione un calendario su tre giornate e riporta temi finanziari distintivi, dichiarando di ricavarli da un avviso di convocazione. Poiché l'atto istituzionale originale non è stato acquisito, il collegamento resta possibile e non certifica convocazione, date, orari, ordine del giorno, svolgimento, votazioni o esiti.",
        reviewedAt: "2026-10-27T06:25:00+01:00",
      },
      {
        title:
          "Oltre a consolidato 2025 e piano di riequilibrio, malumori politici e question time ricorsivi in via Perugini",
        url: COMMISSION_II_OCTOBER_25_LAMEZIAINFORMA_URL,
        publisher: "LameziaInforma",
        publishedAt: "2026-10-25",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo collega espressamente Bilancio consolidato 2025 e genesi del Piano di riequilibrio ai lavori della II Commissione, ma non identifica una singola seduta. La formulazione secondo cui i temi sarebbero già passati in Commissione non è corroborata da un atto istituzionale acquisito e non è pienamente coerente con il calendario editoriale pubblicato il giorno successivo; non prova trattazione, voto o esito.",
        reviewedAt: "2026-10-27T06:25:00+01:00",
      },
      {
        title: "A Lamezia Terme bilancio consolidato e riequilibrio",
        url: COMMISSION_II_OCTOBER_27_NTACALABRIA_URL,
        publisher: "NtaCalabria",
        publishedAt: "2026-10-27",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo associa il Bilancio consolidato 2025 e il Piano di riequilibrio alla seconda Commissione, ma non identifica una singola seduta. Ripete la ricostruzione secondo cui il consolidato sarebbe già stato esaminato e non costituisce una conferma indipendente della programmazione, della trattazione o di eventuali esiti.",
        reviewedAt: "2026-10-27T23:42:00+01:00",
      },
      {
        title:
          "Lamezia, consolidato e Piano di riequilibrio “infiammano” l’autunno politico",
        url: COMMISSION_II_OCTOBER_27_GAZZETTA_URL,
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-10-27",
        relationship: "agenda_item",
        relevanceNote:
          "L'articolo associa il Bilancio consolidato 2025 e il Piano di riequilibrio ai lavori della II Commissione, ma non identifica una singola seduta. La formulazione secondo cui il consolidato sarebbe già passato in Commissione resta una ricostruzione editoriale e non prova programmazione, trattazione, voto o esito ufficiale.",
        reviewedAt: "2026-10-28T11:56:00+01:00",
      },
      {
        title:
          "Lamezia, consolidato e Piano di riequilibrio “infiammano” l’autunno politico",
        url: COMMISSION_II_OCTOBER_27_ITALY_TODAY_URL,
        publisher: "Italy Today",
        publishedAt: "2026-10-27",
        relationship: "agenda_item",
        relevanceNote:
          "La pagina ripubblica titolo e passaggi dell'articolo di Gazzetta del Sud e ne espone il link come fonte originale. Associa Bilancio consolidato 2025 e Piano di riequilibrio alla II Commissione, ma non identifica una singola seduta: è un collegamento distinto, non una conferma indipendente, e non prova programmazione, trattazione, voto o esito ufficiale.",
        reviewedAt: "2026-10-29T17:55:00+01:00",
      },
      {
        title:
          "TV6onAIR – Lamezia, solidificato e Piano in riequilibrio “infiammano” l’autunno politico",
        url: COMMISSION_II_OCTOBER_27_TV6ONAIR_URL,
        publisher: "TV6onAir",
        publishedAt: "2026-10-27",
        relationship: "agenda_item",
        relevanceNote:
          "La pagina ripubblica la copertura di Gazzetta del Sud e ne espone il collegamento come fonte originale. Associa Bilancio consolidato 2025 e Piano di riequilibrio alla II Commissione, ma non identifica una singola seduta: è un mirror distinto per tracciabilità, non una conferma indipendente, e non prova convocazione del Consiglio, programmazione, trattazione, voto o esito ufficiale.",
        reviewedAt: "2026-10-30T12:17:00+01:00",
      },
      {
        title:
          "Lamezia, Progetto Civico attacca sul riequilibrio: «Dove è finita la politica?»",
        url: PROGETTO_CIVICO_OCTOBER_31_LAMEZIATERME_URL,
        publisher: "LameziaTerme.it",
        publishedAt: "2026-10-31",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina, etichettata “Comunicato Stampa”, riproduce una nota di Progetto Civico Italia sui lavori della Commissione Bilancio e sul venir meno del numero legale. Il riferimento relativo a “ieri” non viene presentato come data della seduta; senza convocazione o resoconto istituzionale il collegamento resta possibile e non certifica programmazione, svolgimento, numero legale, voto o esito.",
        reviewedAt: "2026-10-31T23:43:00+01:00",
      },
      {
        title:
          'Piano di riequilibrio, Progetto Civico Italia: "Lamezia merita trasparenza"',
        url: PROGETTO_CIVICO_OCTOBER_31_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-10-31",
        relationship: "possible_same_session",
        relevanceNote:
          "Il Lametino riproduce la stessa nota di Progetto Civico Italia sui lavori della Commissione Bilancio. Il riferimento relativo a “ieri” non viene presentato come data della seduta; la pagina non è una conferma indipendente e non certifica programmazione, svolgimento, numero legale, voto o esito.",
        reviewedAt: "2026-10-31T23:43:00+01:00",
      },
      {
        title:
          "Progetto Civico Italia Lamezia Terme, Piano di riequilibrio: “Le decisioni non si prendono più nei luoghi della politica. Ma dove è finita la Politica?”",
        url: PROGETTO_CIVICO_OCTOBER_31_CORRIERE_LAMEZIA_URL,
        publisher: "Corriere di Lamezia",
        publishedAt: "2026-10-31",
        relationship: "possible_same_session",
        relevanceNote:
          "Corriere di Lamezia riproduce la stessa nota di Progetto Civico Italia sui lavori della Commissione Bilancio. Il riferimento relativo a “ieri” non viene presentato come data della seduta; la pagina non è una conferma indipendente e non certifica programmazione, svolgimento, numero legale, voto o esito.",
        reviewedAt: "2026-10-31T23:43:00+01:00",
      },
    ],
    media: [],
    editorialAgenda: [
      {
        title: "Relazione sul Piano di riequilibrio finanziario pluriennale",
        sourceUrls: [
          COMMISSION_II_OCTOBER_26_LAMETINO_URL,
          COMMISSION_II_OCTOBER_25_LAMEZIAINFORMA_URL,
          COMMISSION_II_OCTOBER_27_NTACALABRIA_URL,
          COMMISSION_II_OCTOBER_27_GAZZETTA_URL,
          COMMISSION_II_OCTOBER_27_ITALY_TODAY_URL,
          COMMISSION_II_OCTOBER_27_TV6ONAIR_URL,
          PROGETTO_CIVICO_OCTOBER_31_LAMEZIATERME_URL,
          PROGETTO_CIVICO_OCTOBER_31_LAMETINO_URL,
          PROGETTO_CIVICO_OCTOBER_31_CORRIERE_LAMEZIA_URL,
        ],
        confidence: "medium",
        reason:
          "Il tema è riportato espressamente dalle fonti editoriali, ma la loro cronologia non è pienamente coerente. Le tre pagine del 31 ottobre riproducono la stessa nota di Progetto Civico Italia e non costituiscono conferme indipendenti. In assenza dell'avviso istituzionale resta un tema emerso dalla copertura e non prova iscrizione all'ordine del giorno, trattazione, numero legale o esito.",
      },
      {
        title: "Bilancio consolidato dell'esercizio 2025",
        sourceUrls: [
          COMMISSION_II_OCTOBER_26_LAMETINO_URL,
          COMMISSION_II_OCTOBER_25_LAMEZIAINFORMA_URL,
          COMMISSION_II_OCTOBER_27_NTACALABRIA_URL,
          COMMISSION_II_OCTOBER_27_GAZZETTA_URL,
          COMMISSION_II_OCTOBER_27_ITALY_TODAY_URL,
          COMMISSION_II_OCTOBER_27_TV6ONAIR_URL,
        ],
        confidence: "medium",
        reason:
          "Le fonti associano il tema alla II Commissione, ma LameziaInforma, NtaCalabria e Gazzetta del Sud lo descrivono come già passato mentre il Lametino lo colloca nel calendario successivo. L'atto di convocazione non è stato acquisito e nessun riferimento viene trasferito nei campi ufficiali.",
      },
      {
        title: "Ratifica di variazioni al Bilancio 2026–2028",
        sourceUrls: [COMMISSION_II_OCTOBER_26_LAMETINO_URL],
        confidence: "medium",
        reason:
          "La fonte editoriale cita due proposte di ratifica collegate a deliberazioni di Giunta; senza l'avviso originale il tema resta separato dall'ordine del giorno ufficiale e non implica esame o voto.",
      },
      {
        title: "Debiti fuori bilancio derivanti da sentenze esecutive",
        sourceUrls: [COMMISSION_II_OCTOBER_26_LAMETINO_URL],
        confidence: "medium",
        reason:
          "Il tema compare nella copertura editoriale, che non consente di stabilire numero e completezza delle proposte né di inferire trattazione, votazioni o risultati.",
      },
    ],
  },
  title: {
    key: "title",
    label: "Titolo",
    value:
      "II Commissione consiliare permanente — ciclo segnalato dalla copertura",
    sourceStatus: "da_verificare",
    limit:
      "L'organo e il ciclo di lavori sono indicati da una fonte editoriale; manca una pubblicazione istituzionale acquisita che consenta di verificare convocazione e singole sedute.",
  },
  scheduledAt: {
    key: "scheduledAt",
    label: "Data e ora",
    value: null,
    sourceStatus: "da_verificare",
    limit:
      "Date e orari non sono disponibili da una fonte istituzionale acquisita. Il calendario riportato dall'articolo viene usato soltanto per la ricerca e non come dato ufficiale delle sedute.",
  },
  sessionStatus: {
    key: "sessionStatus",
    label: "Stato seduta",
    value: "non_verificata",
    sourceStatus: "da_verificare",
    limit:
      "La copertura editoriale non certifica convocazione, programmazione, svolgimento, chiusura, rinvio o altro esito ufficiale.",
  },
  agenda: {
    key: "agenda",
    label: "Ordine del giorno",
    value: null,
    sourceStatus: "assente",
    limit:
      "Ordine del giorno istituzionale non acquisito. Gli argomenti riportati dalla stampa sono esposti soltanto nella sezione separata “Temi emersi dalla copertura”.",
  },
  sourceLink: {
    key: "sourceLink",
    label: "Fonte",
    value: null,
    sourceStatus: "assente",
    limit:
      "Non è stata acquisita una pubblicazione istituzionale associabile con precisione al ciclo di sedute segnalato.",
  },
  liveStreaming: {
    key: "liveStreaming",
    label: "Streaming live",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessuna diretta istituzionale associabile con precisione è stata individuata.",
  },
  recording: {
    key: "recording",
    label: "Registrazione",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessuna registrazione istituzionale associabile con precisione è stata individuata.",
  },
  minutesOrReport: {
    key: "minutesOrReport",
    label: "Verbale o resoconto",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessun verbale o resoconto istituzionale associabile con precisione è stato individuato.",
  },
  lastCheckedAt: {
    key: "lastCheckedAt",
    label: "Ultimo controllo",
    value: "2026-10-31T23:43:00+01:00",
    sourceStatus: "verificato",
    sourceUrl: MUNICIPAL_ALBO_DOCUMENTS_URL,
    limit:
      "Indica quando sono state ricontrollate le fonti, non una conferma istituzionale del ciclo di sedute.",
  },
  dataLimits: {
    key: "dataLimits",
    label: "Limiti del dato",
    value: [
      "Le date e gli orari pubblicati dalla testata non vengono presentati come dati ufficiali delle sedute.",
      "Non è stata acquisita una pubblicazione istituzionale con convocazione o allegato riferibile con precisione al ciclo; il nuovo Albo dinamico non ha restituito un atto utile durante il controllo diretto.",
      "Date, orari, sede, ordine del giorno, stato, streaming, registrazione e verbale restano non verificati o non rilevati secondo il campo.",
      "Gli articoli collegati sono fonti editoriali e non certificano programmazione, svolgimento, completezza, presenze, votazioni o risultati.",
      "Le nove pagine editoriali non sono pienamente coerenti sulla cronologia del Bilancio consolidato e non vengono usate per stabilire se il tema fosse già passato o ancora da esaminare in Commissione; NtaCalabria ripete la ricostruzione di LameziaInforma, Italy Today e TV6onAir ripubblicano Gazzetta del Sud, mentre LameziaTerme.it, il Lametino e Corriere di Lamezia riproducono la stessa nota di Progetto Civico Italia. Queste pagine non costituiscono conferme indipendenti; nessuna fonte fornisce prova istituzionale di una singola seduta, del numero legale o di un esito.",
      "I temi riportati dalla copertura restano nell'agenda editoriale separata e dovranno essere riconciliati se emergerà un atto istituzionale.",
    ],
    sourceStatus: "parziale",
    sourceUrl: MUNICIPAL_ALBO_DOCUMENTS_URL,
    limit:
      "Scheda prudenziale basata su una corrispondenza editoriale esplicita; tutti i campi ufficiali restano separati e non confermati.",
  },
};

const commissionPedestrianAreaNovemberEditorialSignal: CouncilSessionV0 = {
  id: "editorial-commissione-isola-pedonale-2026-11",
  kind: "commission",
  isDemoFixture: false,
  contextResearch: {
    status: "reviewed_matches",
    checkedAt: "2026-11-17T00:18:00+01:00",
    searchNote:
      "Parallel Search e la verifica diretta della pagina originale di LameziaInforma hanno individuato un riferimento a una discussione in commissione consiliare sull'isola pedonale di Corso Numistrano, espressa come prevista per “domani” nell'articolo del 16 novembre. La pagina non indica il numero della Commissione, l'ora, la sede o un ordine del giorno istituzionale. La pagina delle novità del Comune non pubblicava una convocazione associabile e la pagina istituzionale dell'Albo rinviava al nuovo portale; il portale ha bloccato il client automatizzato e non ha restituito l'elenco degli atti. È quindi materializzata una sola scheda editoriale prudenziale: l'espressione relativa è usata soltanto per la ricerca e non diventa data ufficiale della seduta.",
    articles: [
      {
        title:
          "A Lamezia Terme “It's beginning to look a lot like Christmas” in attesa di sapere quanto e come",
        url: COMMISSION_NOVEMBER_17_PEDESTRIAN_AREA_LAMEZIAINFORMA_URL,
        publisher: "LameziaInforma",
        publishedAt: "2026-11-16",
        relationship: "possible_same_session",
        relevanceNote:
          "L'articolo riferisce che “domani” in commissione consiliare si ridiscuterà dell'isola pedonale di Corso Numistrano, ma non identifica il numero dell'organo né fornisce una convocazione. Il riferimento temporale resta contesto editoriale e non certifica data, ora, sede, ordine del giorno, programmazione, svolgimento, partecipanti, votazioni o esiti.",
        reviewedAt: "2026-11-17T00:18:00+01:00",
      },
    ],
    media: [],
    editorialAgenda: [
      {
        title:
          "Isola pedonale serale su Corso Numistrano e gestione di sosta e transito",
        sourceUrls: [COMMISSION_NOVEMBER_17_PEDESTRIAN_AREA_LAMEZIAINFORMA_URL],
        confidence: "medium",
        reason:
          "Il tema è indicato esplicitamente dalla fonte editoriale, ma non è stato acquisito un ordine del giorno istituzionale e non è identificato il numero della Commissione. La voce descrive soltanto un tema emerso dalla copertura e non implica iscrizione, trattazione, voto o esito.",
      },
    ],
  },
  title: {
    key: "title",
    label: "Titolo",
    value:
      "Commissione consiliare sull'isola pedonale — segnalazione editoriale",
    sourceStatus: "da_verificare",
    limit:
      "L'organo generico e il tema sono indicati da una fonte editoriale; manca una pubblicazione istituzionale che consenta di identificare la Commissione e la seduta.",
  },
  scheduledAt: {
    key: "scheduledAt",
    label: "Data e ora",
    value: null,
    sourceStatus: "da_verificare",
    limit:
      "Data e ora non sono disponibili da una fonte istituzionale. L'espressione relativa “domani” viene usata soltanto per la ricerca e non come data ufficiale della seduta.",
  },
  sessionStatus: {
    key: "sessionStatus",
    label: "Stato seduta",
    value: "non_verificata",
    sourceStatus: "da_verificare",
    limit:
      "La copertura editoriale non certifica convocazione, programmazione, svolgimento, chiusura, rinvio o altro esito ufficiale.",
  },
  agenda: {
    key: "agenda",
    label: "Ordine del giorno",
    value: null,
    sourceStatus: "assente",
    limit:
      "Ordine del giorno istituzionale non acquisito. Il tema riportato dalla stampa è esposto soltanto nella sezione separata “Temi emersi dalla copertura”.",
  },
  sourceLink: {
    key: "sourceLink",
    label: "Fonte",
    value: null,
    sourceStatus: "assente",
    limit:
      "Non è stata acquisita una pubblicazione istituzionale associabile con precisione alla seduta segnalata.",
  },
  liveStreaming: {
    key: "liveStreaming",
    label: "Streaming live",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessuna diretta istituzionale associabile con precisione è stata individuata.",
  },
  recording: {
    key: "recording",
    label: "Registrazione",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessuna registrazione istituzionale associabile con precisione è stata individuata.",
  },
  minutesOrReport: {
    key: "minutesOrReport",
    label: "Verbale o resoconto",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessun verbale o resoconto istituzionale associabile con precisione è stato individuato.",
  },
  lastCheckedAt: {
    key: "lastCheckedAt",
    label: "Ultimo controllo",
    value: "2026-11-17T00:18:00+01:00",
    sourceStatus: "verificato",
    sourceUrl: MUNICIPAL_ALBO_DOCUMENTS_URL,
    limit:
      "Indica quando sono state ricontrollate le fonti, non una conferma istituzionale della seduta segnalata.",
  },
  dataLimits: {
    key: "dataLimits",
    label: "Limiti del dato",
    value: [
      "L'espressione relativa “domani” e la data di pubblicazione dell'articolo non vengono presentate come data ufficiale della seduta.",
      "La fonte non identifica il numero della Commissione e non è stata acquisita una pubblicazione istituzionale con convocazione o allegato riferibile con precisione alla seduta.",
      "La pagina delle novità del Comune non pubblicava una convocazione associabile; il portale Albo corrente ha bloccato il client automatizzato e non ha restituito l'elenco degli atti.",
      "Data, ora, sede, ordine del giorno, stato, streaming, registrazione e verbale restano non verificati o non rilevati secondo il campo.",
      "L'articolo collegato è una fonte editoriale e non certifica programmazione, svolgimento, completezza, presenze, votazioni o risultati.",
      "Il tema riportato dalla copertura resta nell'agenda editoriale separata e dovrà essere riconciliato se emergerà un atto istituzionale.",
    ],
    sourceStatus: "parziale",
    sourceUrl: MUNICIPAL_ALBO_DOCUMENTS_URL,
    limit:
      "Scheda prudenziale basata su una corrispondenza editoriale esplicita; tutti i campi ufficiali restano separati e non confermati.",
  },
};

const commissionIAffariGeneraliNovemberEditorialSignal: CouncilSessionV0 = {
  id: "editorial-commissione-i-polizia-mortuaria-2026-11",
  kind: "commission",
  isDemoFixture: false,
  contextResearch: {
    status: "reviewed_matches",
    checkedAt: "2026-11-26T17:30:00+01:00",
    searchNote:
      "Parallel Search e la verifica diretta delle pagine originali del Corriere di Lamezia, di City One, del Lametino e di LameziaTerme.it hanno individuato quattro riprese della stessa nota di Futuro Nazionale sulla Prima Commissione consiliare Affari Generali. Le pagine, pubblicate il 18 novembre, riferiscono che l'assenza di alcuni componenti avrebbe fatto venir meno il numero legale e impedito la discussione del regolamento di polizia mortuaria; non espongono una convocazione, una data assoluta della seduta, un orario, una sede o un ordine del giorno istituzionale e non costituiscono conferme indipendenti. Al controllo delle 17:30 del 26 novembre la pagina delle novità del Comune non pubblicava una convocazione associabile e la pagina istituzionale dell'Albo rinviava al portale corrente, che è andato in timeout senza restituire un elenco verificabile; il monitor specialistico Delibo non mostrava atti comunali successivi al 24 novembre. È quindi mantenuta una scheda editoriale prudenziale: il riferimento relativo a “oggi” è usato soltanto per la ricerca e non diventa data ufficiale; il numero legale e la mancata discussione restano affermazioni editoriali e non valorizzano lo stato della seduta o un esito ufficiale.",
    articles: [
      {
        title:
          "Lamezia, Futuro Nazionale: “Due Commissioni bloccate facendo mancare il numero legale, a pagare sono i cittadini”",
        url: COMMISSION_I_NOVEMBER_18_CORRIERE_LAMEZIA_URL,
        publisher: "Corriere di Lamezia",
        publishedAt: "2026-11-18",
        relationship: "possible_same_session",
        relevanceNote:
          "La pagina identifica la Prima Commissione Affari Generali e il regolamento di polizia mortuaria, ma deriva da una nota politica e non espone una convocazione o una data assoluta della seduta. Il riferimento a “oggi”, la perdita del numero legale e la mancata discussione restano contesto editoriale e non certificano data, ora, sede, ordine del giorno, programmazione, svolgimento, presenze, votazioni o esiti.",
        reviewedAt: "2026-11-18T17:41:00+01:00",
      },
      {
        title:
          "Lamezia, Futuro Nazionale attacca la maggioranza: Commissioni paralizzate, ‘è guerriglia politica’",
        url: COMMISSION_I_NOVEMBER_18_CITY_ONE_URL,
        publisher: "City One",
        publishedAt: "2026-11-18",
        relationship: "possible_same_session",
        relevanceNote:
          "City One riproduce la stessa nota di Futuro Nazionale già pubblicata dal Corriere di Lamezia. Il testo identifica la Prima Commissione Affari Generali e il regolamento di polizia mortuaria, ma non costituisce una conferma indipendente e non espone una convocazione o una data assoluta della seduta; numero legale e mancata discussione restano affermazioni editoriali.",
        reviewedAt: "2026-11-18T23:32:00+01:00",
      },
      {
        title:
          "Lamezia, Futuro Nazionale: due Commissioni consiliari bloccate per mancanza numero legale, a pagare sono i cittadini",
        url: COMMISSION_I_NOVEMBER_18_LAMETINO_URL,
        publisher: "il Lametino",
        publishedAt: "2026-11-18",
        relationship: "possible_same_session",
        relevanceNote:
          "Il Lametino riproduce la stessa nota di Futuro Nazionale già pubblicata dal Corriere di Lamezia e da City One. Il testo identifica la Prima Commissione Affari Generali e il regolamento di polizia mortuaria, ma non costituisce una conferma indipendente e non espone una convocazione o una data assoluta della seduta; numero legale e mancata discussione restano affermazioni editoriali.",
        reviewedAt: "2026-11-25T23:58:00+01:00",
      },
      {
        title:
          "Lamezia. Commissioni bloccate, Futuro Nazionale: «A pagare sono i cittadini»",
        url: COMMISSION_I_NOVEMBER_18_LAMEZIATERME_URL,
        publisher: "LameziaTerme.it",
        publishedAt: "2026-11-18",
        relationship: "possible_same_session",
        relevanceNote:
          "LameziaTerme.it riproduce la stessa nota di Futuro Nazionale già pubblicata dal Corriere di Lamezia, da City One e dal Lametino. Il testo identifica la Prima Commissione Affari Generali e il regolamento di polizia mortuaria, ma non costituisce una conferma indipendente e non espone una convocazione o una data assoluta della seduta; numero legale e mancata discussione restano affermazioni editoriali.",
        reviewedAt: "2026-11-26T17:30:00+01:00",
      },
    ],
    media: [],
    editorialAgenda: [
      {
        title: "Regolamento comunale di polizia mortuaria",
        sourceUrls: [
          COMMISSION_I_NOVEMBER_18_CORRIERE_LAMEZIA_URL,
          COMMISSION_I_NOVEMBER_18_CITY_ONE_URL,
          COMMISSION_I_NOVEMBER_18_LAMETINO_URL,
          COMMISSION_I_NOVEMBER_18_LAMEZIATERME_URL,
        ],
        confidence: "medium",
        reason:
          "Il tema è attribuito esplicitamente alla Prima Commissione dalla fonte editoriale, ma non è stato acquisito un ordine del giorno istituzionale. La voce descrive soltanto un tema emerso dalla copertura e non implica iscrizione, trattazione, voto o esito.",
      },
    ],
  },
  title: {
    key: "title",
    label: "Titolo",
    value:
      "Prima Commissione Affari Generali sul regolamento di polizia mortuaria — segnalazione editoriale",
    sourceStatus: "da_verificare",
    limit:
      "Organo e tema sono indicati da una fonte editoriale; manca una pubblicazione istituzionale che consenta di identificare e verificare la seduta.",
  },
  scheduledAt: {
    key: "scheduledAt",
    label: "Data e ora",
    value: null,
    sourceStatus: "da_verificare",
    limit:
      "Data e ora non sono disponibili da una fonte istituzionale. Il riferimento relativo a “oggi” viene usato soltanto per la ricerca e non come data ufficiale della seduta.",
  },
  sessionStatus: {
    key: "sessionStatus",
    label: "Stato seduta",
    value: "non_verificata",
    sourceStatus: "da_verificare",
    limit:
      "La copertura editoriale sulla perdita del numero legale e sulla mancata discussione non certifica costituzione, svolgimento, chiusura, rinvio o altro esito ufficiale.",
  },
  agenda: {
    key: "agenda",
    label: "Ordine del giorno",
    value: null,
    sourceStatus: "assente",
    limit:
      "Ordine del giorno istituzionale non acquisito. Il tema riportato dalla stampa è esposto soltanto nella sezione separata “Temi emersi dalla copertura”.",
  },
  sourceLink: {
    key: "sourceLink",
    label: "Fonte",
    value: null,
    sourceStatus: "assente",
    limit:
      "Non è stata acquisita una pubblicazione istituzionale associabile con precisione alla seduta segnalata.",
  },
  liveStreaming: {
    key: "liveStreaming",
    label: "Streaming live",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessuna diretta istituzionale associabile con precisione è stata individuata.",
  },
  recording: {
    key: "recording",
    label: "Registrazione",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessuna registrazione istituzionale associabile con precisione è stata individuata.",
  },
  minutesOrReport: {
    key: "minutesOrReport",
    label: "Verbale o resoconto",
    value: null,
    sourceStatus: "assente",
    limit:
      "Nessun verbale o resoconto istituzionale associabile con precisione è stato individuato.",
  },
  lastCheckedAt: {
    key: "lastCheckedAt",
    label: "Ultimo controllo",
    value: "2026-11-26T17:30:00+01:00",
    sourceStatus: "verificato",
    sourceUrl: MUNICIPAL_ALBO_DOCUMENTS_URL,
    limit:
      "Indica quando sono state ricontrollate le fonti, non una conferma istituzionale della seduta segnalata.",
  },
  dataLimits: {
    key: "dataLimits",
    label: "Limiti del dato",
    value: [
      "Il riferimento relativo a “oggi” e la data di pubblicazione dell'articolo non vengono presentati come data ufficiale della seduta.",
      "La fonte identifica la Prima Commissione Affari Generali e il tema, ma non è stata acquisita una pubblicazione istituzionale con convocazione o allegato riferibile con precisione alla seduta.",
      "La pagina delle novità del Comune non pubblicava una convocazione associabile; il portale Albo corrente non ha restituito un elenco verificabile al client automatizzato e il monitor specialistico Delibo non mostrava atti comunali successivi al 24 novembre.",
      "Data, ora, sede, ordine del giorno, stato, streaming, registrazione e verbale restano non verificati o non rilevati secondo il campo.",
      "L'articolo deriva da una nota politica ed è una fonte editoriale: non certifica programmazione, costituzione, svolgimento, completezza, presenze, numero legale, mancata discussione, votazioni o risultati.",
      "Corriere di Lamezia, City One, il Lametino e LameziaTerme.it riproducono la stessa nota di Futuro Nazionale: i quattro collegamenti sono conservati per tracciabilità ma non costituiscono conferme indipendenti.",
      "Il titolo richiama due Commissioni, ma il testo identifica con precisione soltanto la Prima Commissione Affari Generali; non viene quindi materializzata una seconda seduta.",
      "Il tema riportato dalla copertura resta nell'agenda editoriale separata e dovrà essere riconciliato se emergerà un atto istituzionale.",
    ],
    sourceStatus: "parziale",
    sourceUrl: MUNICIPAL_ALBO_DOCUMENTS_URL,
    limit:
      "Scheda prudenziale basata su una corrispondenza editoriale esplicita; tutti i campi ufficiali restano separati e non confermati.",
  },
};

const commissionIIDecemberAgendaIntegration: CouncilSessionV0 = {
  id: "albo-2026-291297-commissione-ii-data-non-disponibile",
  kind: "commission",
  isDemoFixture: false,
  provenance: commissionIIDecemberAgendaIntegrationNotice.provenance,
  contextResearch: decemberIICommissionAgendaIntegrationContextResearch,
  title: {
    key: "title",
    label: "Titolo",
    value:
      "II Commissione consiliare permanente — integrazione dell'ordine del giorno, data non disponibile",
    sourceStatus: "parziale",
    sourceUrl: commissionIIDecemberAgendaIntegrationNotice.candidate.source.url,
    limit:
      "La pubblicazione istituzionale identifica l'organo e un'integrazione dell'ordine del giorno, ma non espone la data della seduta richiamata dal calendario base prot. 95329/2026.",
  },
  scheduledAt: {
    key: "scheduledAt",
    label: "Data e ora",
    value: null,
    sourceStatus: "assente",
    sourceUrl:
      commissionIIDecemberAgendaIntegrationNotice.candidate.source
        .documentUrl ??
      commissionIIDecemberAgendaIntegrationNotice.candidate.source.url,
    limit:
      "L'allegato di integrazione non indica data o ora e il calendario base prot. 95329/2026 non è stato acquisito. La finestra di pubblicazione dell'Albo non viene interpretata come data della seduta.",
  },
  sessionStatus: {
    key: "sessionStatus",
    label: "Stato seduta",
    value: "non_verificata",
    sourceStatus: "da_verificare",
    sourceUrl:
      commissionIIDecemberAgendaIntegrationNotice.candidate.source
        .documentUrl ??
      commissionIIDecemberAgendaIntegrationNotice.candidate.source.url,
    limit:
      "L'integrazione dell'ordine del giorno non certifica programmazione per una data specifica, costituzione, svolgimento, rinvio, chiusura o altro esito della seduta.",
  },
  agenda: {
    key: "agenda",
    label: "Ordine del giorno",
    value: ["Elezione del vicepresidente."],
    sourceStatus: "parziale",
    sourceUrl:
      commissionIIDecemberAgendaIntegrationNotice.candidate.source
        .documentUrl ??
      commissionIIDecemberAgendaIntegrationNotice.candidate.source.url,
    limit:
      "L'allegato istituzionale aggiunge soltanto questo punto. Il calendario base prot. 95329/2026 e gli eventuali altri punti dell'ordine del giorno non sono stati acquisiti.",
  },
  sourceLink: {
    key: "sourceLink",
    label: "Fonte",
    value: commissionIIDecemberAgendaIntegrationNotice.candidate.source.url,
    sourceStatus: "verificato",
    sourceUrl: commissionIIDecemberAgendaIntegrationNotice.candidate.source.url,
    sourceLinkLabel:
      "Apri la pubblicazione ufficiale di integrazione della II Commissione",
    limit:
      "La fonte è la pubblicazione Albo 2026/4017 e il relativo allegato ufficiale. È registrata l’impronta SHA-256 del documento verificato; il PDF firmato non è ripubblicato.",
  },
  liveStreaming: {
    key: "liveStreaming",
    label: "Streaming live",
    value: null,
    sourceStatus: "assente",
    sourceUrl: commissionIIDecemberAgendaIntegrationNotice.candidate.source.url,
    limit:
      "La pubblicazione istituzionale di integrazione non indica una diretta streaming ufficiale.",
  },
  recording: {
    key: "recording",
    label: "Registrazione",
    value: null,
    sourceStatus: "assente",
    sourceUrl: commissionIIDecemberAgendaIntegrationNotice.candidate.source.url,
    limit:
      "Nessuna registrazione istituzionale associabile con precisione è stata individuata.",
  },
  minutesOrReport: {
    key: "minutesOrReport",
    label: "Verbale o resoconto",
    value: null,
    sourceStatus: "assente",
    sourceUrl: commissionIIDecemberAgendaIntegrationNotice.candidate.source.url,
    limit:
      "Nessun verbale o resoconto istituzionale associabile con precisione è stato individuato.",
  },
  lastCheckedAt: {
    key: "lastCheckedAt",
    label: "Ultimo controllo",
    value: DECEMBER_10_II_COMMISSION_CHECKED_AT,
    sourceStatus: "verificato",
    sourceUrl: commissionIIDecemberAgendaIntegrationNotice.candidate.source.url,
    limit:
      "Indica il momento dell'ultimo controllo delle fonti e non la data della seduta.",
  },
  dataLimits: {
    key: "dataLimits",
    label: "Limiti del dato",
    value: [
      "La pubblicazione 2026/4017 identifica la II Commissione e integra un calendario precedente, ma non riporta la data, l'ora o la sede della seduta.",
      "La finestra di pubblicazione dal 10 al 13 dicembre 2026 è un metadato dell'Albo e non viene presentata come data della seduta.",
      "Il calendario base prot. 95329 del 4 dicembre 2026 non è stato reperito nelle fonti pubbliche controllate.",
      "L'ordine del giorno è parziale: l'unico punto verificato è l'elezione del vicepresidente, aggiunta dall'integrazione del 10 dicembre.",
      "La pubblicazione e l'allegato non attestano programmazione per una data specifica, costituzione, svolgimento, presenze, completezza, votazioni o risultati.",
      "Non sono emersi articoli o contenuti audiovisivi associabili con precisione; l'esito negativo non prova l'assenza di copertura.",
    ],
    sourceStatus: "parziale",
    sourceUrl: commissionIIDecemberAgendaIntegrationNotice.candidate.source.url,
    limit:
      "Scheda ufficiale ma incompleta, materializzata senza inferire la data della seduta dal periodo di pubblicazione dell'Albo.",
  },
};

const commissionIVDecemberEventsAgenda = [
  "Mappatura degli eventi storicizzati e predisposizione del calendario annuale cittadino. Audizione prevista dell’assessore Tranquillo Paradiso.",
] as const;
const commissionIVDecemberStreetArtHearingAgenda = [
  "Regolamento per la disciplina delle arti di strada. Audizione prevista di Gianluca Vetromilo (Mammut Teatro).",
] as const;

const commissionIVDecember14To18Sessions = (
  [
    [18, "11:00", ["Regolamento per la disciplina delle arti di strada."]],
    [17, "11:00", commissionIVDecemberEventsAgenda],
    [16, "11:00", commissionIVDecemberEventsAgenda],
    [15, "15:30", commissionIVDecemberStreetArtHearingAgenda],
    [14, "11:00", commissionIVDecemberEventsAgenda],
  ] as const
).map(([day, time, agenda]) =>
  septemberCommissionSession({
    id: `albo-2026-292267-commissione-iv-2026-12-${day}`,
    title: `IV Commissione consiliare permanente — seduta del ${day} dicembre 2026`,
    scheduledAt: `2026-12-${day}T${time}:00+01:00`,
    agenda,
    candidate: commissionIVDecember14To18Notice.candidate,
    provenance: commissionIVDecember14To18Notice.provenance,
    contextResearch:
      day === 14 || day === 16 || day === 17
        ? december14_16_17IVCommissionContextResearch
        : december14To18IVCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La convocazione firmata l’11 dicembre distingue i temi per data tra il 14 e il 18 dicembre. La pubblicazione all’Albo dall’11 al 14 dicembre è una finestra di esposizione, non una durata delle sedute.",
  }),
);

export const councilSessionV0ReviewedRecords: readonly CouncilSessionV0[] = [
  septemberCommissionSession({
    id: "albo-2026-297640-consiglio-comunale-2026-12-30",
    title: "Consiglio comunale — seduta del 30 dicembre 2026",
    scheduledAt: "2026-12-30T10:00:00+01:00",
    venue: "Sala consiliare Renato Luisi, via Sen. Arturo Perugini",
    agenda: [
      "Mozione prot. n. 86534: messa in sicurezza di via Raul Morelli, prevenzione degli allagamenti e raccolta delle acque meteoriche.",
      "Mozione prot. n. 91829: partecipazione all’avviso regionale DGR 605/2026 sulla portualità turistica per un approdo leggero e un punto di alaggio e varo sul litorale lametino.",
      "Interrogazione prot. n. 81741: sicurezza, manutenzione, agibilità e gestione del campetto polivalente di Sant’Eufemia in via delle Nazioni.",
      "Interrogazione prot. n. 81872: sicurezza stradale, manutenzione, deflusso delle acque, igiene urbana e pulizia dei terreni privati in via della Vittoria.",
      "Interrogazione prot. n. 81873: viabilità, rischio franoso e sicurezza ad Acquadauzano, Gabella, Filicioni, Cubiti e Caria.",
      "Interrogazione prot. n. 81908: sicurezza stradale, igiene urbana e manutenzione del verde pubblico in via Tommaso Frontera.",
      "Interrogazione prot. n. 81921: igiene urbana, manutenzione del verde e delle strade della frazione di Zangarona.",
      "Interrogazione prot. n. 81932: messa in sicurezza e ripristino delle aree esterne del plesso Borrello-Fiorentino di Sant’Eufemia.",
      "Interrogazione prot. n. 83433: gestione degli stadi comunali Gianni Renda e Rocco Riga, trasmissione degli atti, SCIA antincendio e gare a porte chiuse.",
      "Interrogazione prot. n. 89722: condizioni del manto stradale di via degli Enotri e interventi urgenti per la sicurezza.",
      "Interrogazione prot. n. 89724: illuminazione pubblica e manutenzione delle alberature in via Montello, Sant’Eufemia.",
      "Interrogazione prot. n. 90707: illuminazione nella zona industriale e nell’area PIP di contrada Rotoli; procedure e tempi.",
      "Interrogazione prot. n. 90711: dissesto della viabilità nel quartiere Bella, in particolare via Lazio, e riscontro alla diffida di settembre.",
      "Interrogazione prot. n. 91174: illuminazione dell’area PIP di contrada Rotoli e attuazione della mozione del 19 maggio 2026.",
      "Interrogazione prot. n. 92144: sicurezza e ripristino del manto stradale in via Guido Dorso.",
      "Interpellanza prot. n. 93030: mancato completamento del collegamento tra via Gramsci e via Palermo, a Sambiase.",
    ],
    candidate: councilDecember30Notice.candidate,
    provenance: councilDecember30Notice.provenance,
    contextResearch: december30CouncilContext,
    sourceLinkLabel: "Apri la convocazione ufficiale del Consiglio comunale",
    calendarSummary: "L’avviso del 23 dicembre indica il 30 dicembre alle 10:00. La finestra di pubblicazione non indica la durata della seduta.",
  }),
  septemberCommissionSession({
    id: "albo-2026-297027-consiglio-comunale-2026-12-28",
    title: "Consiglio comunale — seduta del 28 dicembre 2026",
    scheduledAt: "2026-12-28T10:00:00+01:00",
    secondConvocationAt: "2026-12-29T11:30:00+01:00",
    venue: "Sala consiliare Renato Luisi, via Sen. Arturo Perugini",
    agenda: [
      "Comunicazioni del Presidente del Consiglio, comprese quelle sull’intervenuta approvazione dei verbali del 9 e 12 ottobre e del 3 e 19 novembre 2026.",
      "Consulta comunale giovanile: comunicazione e presa d’atto delle designazioni dei gruppi consiliari.",
      "Proposta n. 2791: conferma per il 2027 dell’aliquota 2026 dell’addizionale comunale all’IRPEF.",
      "Proposta n. 2792: conferma per il 2027 delle aliquote IMU 2026.",
      "Proposta n. 2793: determinazione provvisoria delle tariffe TARI 2027 in attesa del PEF 2027–2029 e delle tariffe definitive.",
      "Proposta n. 2795: ratifica della deliberazione di Giunta n. 292 del 26 novembre 2026, variazione d’urgenza al Bilancio 2026–2028.",
      "Proposta n. 2802: ratifica delle deliberazioni di Giunta n. 304 del 9 dicembre e n. 305 del 10 dicembre 2026.",
      "Proposta n. 2808: ratifica della deliberazione di Giunta n. 308 del 12 dicembre 2026, variazione urgente al Bilancio 2026–2028, annualità 2026.",
      "Proposta n. 2803: razionalizzazione periodica delle partecipazioni, esercizio 2025.",
      "Proposta n. 2807: regolamento delle sanzioni pecuniarie amministrative in materia edilizia e paesaggistica (D.P.R. 380/2001).",
      "Proposta n. 2811: variazione del programma triennale dei lavori pubblici 2026–2028 e dell’elenco annuale 2026.",
      "Proposta n. 2779: riconoscimento del debito fuori bilancio — sentenza n. 1350/2025 della Corte di giustizia tributaria di primo grado di Catanzaro.",
      "Proposta n. 2780: riconoscimento del debito fuori bilancio — sentenza n. 2372/2025 della Corte di giustizia tributaria di primo grado di Catanzaro.",
      "Proposta n. 2781: riconoscimento del debito fuori bilancio — sentenza n. 2268/2025 della Corte di giustizia tributaria di primo grado di Catanzaro.",
      "Proposta n. 2783: riconoscimento del debito fuori bilancio — sentenza n. 1085/2025 della Corte di giustizia tributaria di primo grado di Catanzaro.",
      "Proposta n. 2786: riconoscimento del debito fuori bilancio — sentenza n. 413/26 del Giudice di pace di Lamezia Terme.",
      "Proposta n. 2787: riconoscimento del debito fuori bilancio — sentenza n. 440/26 del Giudice di pace di Lamezia Terme.",
      "Proposta n. 2788: riconoscimento del debito fuori bilancio — sentenza n. 23/20 del Giudice di pace di Lamezia Terme.",
      "Proposta n. 2801: riconoscimento del debito fuori bilancio — sentenza n. 766/2023 del Giudice di pace di Lamezia Terme.",
      "Proposta n. 1050: riconoscimento del debito fuori bilancio — lavori di somma urgenza dopo l’evento meteorologico del 16 e 17 marzo 2026.",
      "Proposta n. 2523: riconoscimento del debito fuori bilancio — sentenza n. 1975/26 della Corte di giustizia tributaria di primo grado di Catanzaro.",
      "Proposta n. 2567: riconoscimento del debito fuori bilancio — decreto ingiuntivo n. 57/2018 del Tribunale di Lamezia Terme.",
      "Proposta n. 2593: riconoscimento del debito fuori bilancio — sentenza n. 158/25 della Corte di giustizia tributaria di primo grado di Catanzaro.",
      "Proposta n. 2678: riconoscimento del debito fuori bilancio — sentenza n. 382/26 del Giudice di pace di Lamezia Terme.",
      "Proposta n. 2700: riconoscimento del debito fuori bilancio — sentenza n. 408/26 del Giudice di pace di Lamezia Terme.",
      "Proposta n. 2730: riconoscimento del debito fuori bilancio — sentenza n. 411/26 del Giudice di pace di Lamezia Terme.",
      "Proposta n. 2209: affidamento in house a Lamezia Multiservizi del trasporto scolastico e dei servizi complementari, anni scolastici 2026/27–2030/31; approvazione delle relazioni ai sensi del D.Lgs. 201/2022.",
      "Ordine del giorno prot. n. 75645: verifica e aggiornamento del Regolamento edilizio urbanistico (REU).",
    ],
    candidate: councilDecember28Notice.candidate,
    provenance: {
      ...councilDecember28Notice.provenance,
      supplementalEvidence: december28FollowupActs,
    },
    contextResearch: december28CouncilContext,
    sourceLinkLabel: "Apri la convocazione ufficiale del Consiglio comunale",
    calendarSummary: "Il 28 dicembre alle 10:00 è la prima convocazione; il 29 alle 11:30 è la seconda eventuale dello stesso avviso, non una seduta già svolta né una seconda scheda.",
  }),
  septemberCommissionSession({
    id: "albo-2026-296164-commissione-v-2026-12-22",
    title: "V Commissione consiliare permanente — seduta del 22 dicembre 2026",
    scheduledAt: "2026-12-22T09:30:00+01:00",
    agenda: [
      "Esame della proposta di deliberazione di Consiglio comunale n. 2807 del 14 dicembre 2026: approvazione del Regolamento delle sanzioni pecuniarie amministrative in materia edilizia e paesaggistica previste dal D.P.R. n. 380/2001 e ss.mm.ii.",
    ],
    candidate: commissionVDecember22Notice.candidate,
    provenance: commissionVDecember22Notice.provenance,
    contextResearch: december22VCommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della V Commissione",
    calendarSummary:
      "La convocazione firmata il 21 dicembre programma la seduta della V Commissione il 22 dicembre 2026 alle 09:30. La pubblicazione all'Albo dal 21 al 24 dicembre è una finestra di esposizione, non una durata della seduta.",
  }),
  septemberCommissionSession({
    id: "albo-2026-295333-commissione-ii-2026-12-21",
    title: "II Commissione consiliare permanente — seduta del 21 dicembre 2026",
    scheduledAt: "2026-12-21T10:30:00+01:00",
    agenda: [
      "Esame della proposta di deliberazione di Consiglio comunale n. 2795 del 1° dicembre 2026: ratifica della deliberazione di Giunta comunale n. 292 del 26 novembre 2026, variazione d'urgenza al Bilancio di previsione 2026–2028 ai sensi dell'art. 175 del D.Lgs. n. 267/2000 e ss.mm.ii.",
      "Esame della proposta di deliberazione di Consiglio comunale n. 2802 dell'11 dicembre 2026: ratifica della deliberazione di Giunta comunale n. 304 del 9 dicembre 2026 e della deliberazione di Giunta comunale n. 305 del 10 dicembre 2026.",
      "Esame della proposta di deliberazione di Consiglio comunale n. 2808 del 14 dicembre 2026: ratifica della deliberazione di Giunta comunale n. 308 del 12 dicembre 2026, variazione urgente al Bilancio di previsione 2026–2028, annualità 2026.",
      "Esame della proposta di deliberazione di Consiglio comunale n. 2803 del 14 dicembre 2026: razionalizzazione periodica delle partecipazioni ai sensi dell'art. 20 del D.Lgs. n. 175/2016, modificato e integrato dal D.Lgs. n. 100/2017, esercizio 2025.",
      "Esame delle proposte di deliberazione di Consiglio comunale relative al riconoscimento di debiti fuori bilancio derivanti da sentenze esecutive.",
    ],
    candidate: commissionIIDecember21Notice.candidate,
    provenance: commissionIIDecember21Notice.provenance,
    contextResearch: december21IICommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della II Commissione",
    calendarSummary:
      "La convocazione firmata il 18 dicembre programma la seduta della II Commissione il 21 dicembre 2026 alle 10:30. La pubblicazione all'Albo dal 18 al 21 dicembre è una finestra di esposizione, non una durata della seduta.",
  }),
  septemberCommissionSession({
    id: "albo-2026-294864-commissione-i-2026-12-21",
    title: "I Commissione consiliare permanente — seduta del 21 dicembre 2026",
    scheduledAt: "2026-12-21T09:30:00+01:00",
    agenda: [
      "Prot. n. 97924 del 15 dicembre 2026 della consigliera Maria Lucia Raso: carenza di organico della Polizia Locale.",
    ],
    candidate: commissionIDecember21Notice.candidate,
    provenance: commissionIDecember21Notice.provenance,
    contextResearch: december21ICommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della I Commissione",
    calendarSummary:
      "La convocazione firmata il 16 dicembre programma la seduta della I Commissione il 21 dicembre 2026 alle 09:30. La pubblicazione all'Albo dal 17 al 20 dicembre è una finestra di esposizione, non una durata della seduta.",
  }),
  septemberCommissionSession({
    id: "albo-2026-294863-commissione-v-2026-12-18",
    title: "V Commissione consiliare permanente — seduta del 18 dicembre 2026",
    scheduledAt: "2026-12-18T09:30:00+01:00",
    agenda: [
      "Esame della proposta: approvazione del riassetto planimetrico del lotto n. 81 del Piano P.I.P. in contrada Rotoli mediante permuta compensativa e ricomposizione fondiaria senza conguaglio con la società CARGOM & SERVICES s.r.l.; declassificazione al patrimonio disponibile di un'area adibita a uso pubblico e approvazione dello schema di convenzione urbanistica attuativa.",
    ],
    candidate: commissionVDecember18Notice.candidate,
    provenance: commissionVDecember18Notice.provenance,
    contextResearch: december18VCommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della V Commissione",
    calendarSummary:
      "La convocazione firmata il 17 dicembre programma la seduta della V Commissione il 18 dicembre 2026 alle 09:30. La pubblicazione all'Albo dal 17 al 18 dicembre è una finestra di esposizione, non una durata della seduta.",
  }),
  septemberCommissionSession({
    id: "albo-2026-293624-commissione-vi-2026-12-18",
    title: "VI Commissione consiliare permanente — seduta del 18 dicembre 2026",
    scheduledAt: "2026-12-18T12:00:00+01:00",
    agenda: [
      "Regolamento per l'installazione e la gestione di infrastrutture di ricarica per veicoli elettrici ad accesso pubblico.",
    ],
    candidate: commissionVIDecember17And18Notice.candidate,
    provenance: commissionVIDecember17And18Notice.provenance,
    contextResearch: december18VICommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della VI Commissione",
    calendarSummary:
      "Il calendario firmato il 15 dicembre programma questa seduta della VI Commissione per il 18 dicembre 2026 alle 12:00. La pubblicazione all'Albo dal 15 al 18 dicembre è una finestra di esposizione, non una durata della seduta.",
  }),
  septemberCommissionSession({
    id: "albo-2026-293624-commissione-vi-2026-12-17",
    title: "VI Commissione consiliare permanente — seduta del 17 dicembre 2026",
    scheduledAt: "2026-12-17T12:00:00+01:00",
    agenda: [
      "Coneria Italiana, progetto \"Gelateria condivisa\". Audizione dell'ideatore dell'iniziativa sig. Valentino Pileggi;",
    ],
    candidate: commissionVIDecember17And18Notice.candidate,
    provenance: commissionVIDecember17And18Notice.provenance,
    contextResearch: december17VICommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della VI Commissione",
    calendarSummary:
      "Il calendario firmato il 15 dicembre programma questa seduta della VI Commissione per il 17 dicembre 2026 alle 12:00. La pubblicazione all'Albo dal 15 al 18 dicembre è una finestra di esposizione, non una durata della seduta.",
  }),
  septemberCommissionSession({
    id: "albo-2026-294084-commissione-v-2026-12-17",
    title: "V Commissione consiliare permanente — seduta del 17 dicembre 2026",
    scheduledAt: "2026-12-17T09:30:00+01:00",
    agenda: [
      "Riordino e ampliamento dei cimiteri cittadini. Audizione dell'assessore Gennaro Gianturco.",
    ],
    candidate: commissionVDecember17Notice.candidate,
    provenance: commissionVDecember17Notice.provenance,
    contextResearch: december17VCommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della V Commissione",
    calendarSummary:
      "La convocazione firmata il 16 dicembre programma la seduta della V Commissione il 17 dicembre 2026 alle 09:30. La pubblicazione all'Albo dal 16 al 19 dicembre è una finestra di esposizione, non una durata della seduta.",
  }),
  septemberCommissionSession({
    id: "albo-2026-293623-commissione-v-2026-12-16",
    title: "V Commissione consiliare permanente — seduta del 16 dicembre 2026",
    scheduledAt: "2026-12-16T09:30:00+01:00",
    agenda: [
      "Regolamento per la monetizzazione sostitutiva della cessione delle aree destinate a standard urbanistici.",
    ],
    candidate: commissionVDecember16Notice.candidate,
    provenance: commissionVDecember16Notice.provenance,
    contextResearch: december16VCommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della V Commissione",
    calendarSummary:
      "La convocazione firmata il 15 dicembre programma la seduta della V Commissione il 16 dicembre 2026 alle 09:30. La pubblicazione all'Albo dal 15 al 18 dicembre è una finestra di esposizione, non una durata della seduta.",
  }),
  ...commissionIVDecember14To18Sessions,
  septemberCommissionSession({
    id: "albo-2026-292767-commissione-v-2026-12-14",
    title: "V Commissione consiliare permanente — seduta del 14 dicembre 2026",
    scheduledAt: "2026-12-14T09:00:00+01:00",
    agenda: [
      "Stato dell'arte sulle schede del piano dei servizi. Audizione dell'assessore Rachele Vanessa Gatto.",
    ],
    candidate: commissionVDecember14Notice.candidate,
    provenance: commissionVDecember14Notice.provenance,
    contextResearch: december14VCommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della V Commissione",
    calendarSummary:
      "La convocazione firmata l'11 dicembre programma la seduta della V Commissione il 14 dicembre 2026 alle 09:00. La pubblicazione all'Albo dal 14 al 17 dicembre è una finestra di esposizione, non una durata della seduta.",
  }),
  commissionIIDecemberAgendaIntegration,
  septemberCommissionSession({
    id: "albo-2026-289929-commissione-iv-2026-12-11",
    title:
      "IV Commissione consiliare permanente — seduta dell'11 dicembre 2026",
    scheduledAt: "2026-12-11T11:00:00+01:00",
    agenda: commissionIVDecember9To11Agenda,
    candidate: commissionIVDecember9To11Notice.candidate,
    provenance: commissionIVDecember9To11Notice.provenance,
    contextResearch: december9To11IVCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma tre sedute della IV Commissione, il 9, 10 e 11 dicembre 2026 alle 11:00; i tre punti non sono associati dal documento a una singola data e sono quindi riportati senza inferenze su tutte le schede.",
  }),
  septemberCommissionSession({
    id: "albo-2026-290179-commissione-vi-2026-12-11",
    title:
      "VI Commissione consiliare permanente — seduta dell'11 dicembre 2026",
    scheduledAt: "2026-12-11T10:00:00+01:00",
    agenda: electricChargingInfrastructureAgenda,
    candidate: commissionVIDecember10And11Notice.candidate,
    provenance: commissionVIDecember10And11Notice.provenance,
    contextResearch: december10And11VICommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della VI Commissione",
    calendarSummary:
      "Lo stesso calendario convoca due sedute della VI Commissione, il 10 e l’11 dicembre 2026, entrambe alle 10:00 e con un unico punto in comune.",
  }),
  septemberCommissionSession({
    id: "albo-2026-289929-commissione-iv-2026-12-10",
    title: "IV Commissione consiliare permanente — seduta del 10 dicembre 2026",
    scheduledAt: "2026-12-10T11:00:00+01:00",
    agenda: commissionIVDecember9To11Agenda,
    candidate: commissionIVDecember9To11Notice.candidate,
    provenance: commissionIVDecember9To11Notice.provenance,
    contextResearch: december10IVCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma tre sedute della IV Commissione, il 9, 10 e 11 dicembre 2026 alle 11:00; i tre punti non sono associati dal documento a una singola data e sono quindi riportati senza inferenze su tutte le schede.",
  }),
  septemberCommissionSession({
    id: "albo-2026-290179-commissione-vi-2026-12-10",
    title: "VI Commissione consiliare permanente — seduta del 10 dicembre 2026",
    scheduledAt: "2026-12-10T10:00:00+01:00",
    agenda: electricChargingInfrastructureAgenda,
    candidate: commissionVIDecember10And11Notice.candidate,
    provenance: commissionVIDecember10And11Notice.provenance,
    contextResearch: december10And11VICommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della VI Commissione",
    calendarSummary:
      "Lo stesso calendario convoca due sedute della VI Commissione, il 10 e l’11 dicembre 2026, entrambe alle 10:00 e con un unico punto in comune.",
  }),
  septemberCommissionSession({
    id: "albo-2026-289929-commissione-iv-2026-12-09",
    title: "IV Commissione consiliare permanente — seduta del 9 dicembre 2026",
    scheduledAt: "2026-12-09T11:00:00+01:00",
    agenda: commissionIVDecember9To11Agenda,
    candidate: commissionIVDecember9To11Notice.candidate,
    provenance: commissionIVDecember9To11Notice.provenance,
    contextResearch: december9To11IVCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma tre sedute della IV Commissione, il 9, 10 e 11 dicembre 2026 alle 11:00; i tre punti non sono associati dal documento a una singola data e sono quindi riportati senza inferenze su tutte le schede.",
  }),
  septemberCommissionSession({
    id: "albo-2026-289930-commissione-v-2026-12-09",
    title: "V Commissione consiliare permanente — seduta del 9 dicembre 2026",
    scheduledAt: "2026-12-09T10:00:00+01:00",
    agenda: commissionVDecember3Agenda,
    candidate: commissionVDecember9Notice.candidate,
    provenance: commissionVDecember9Notice.provenance,
    contextResearch: december9VCommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della V Commissione",
    calendarSummary:
      "La convocazione programma una seduta della V Commissione il 9 dicembre 2026 alle 10:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-288718-commissione-iv-2026-12-03",
    title: "IV Commissione consiliare permanente — seduta del 3 dicembre 2026",
    scheduledAt: "2026-12-03T11:00:00+01:00",
    agenda: commissionIVDecember3Agenda,
    candidate: commissionIVDecember2And3Notice.candidate,
    provenance: commissionIVDecember2And3Notice.provenance,
    contextResearch: december2And3CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione, il 2 e 3 dicembre 2026.",
  }),
  septemberCommissionSession({
    id: "albo-2026-287720-commissione-vi-2026-12-03",
    title: "VI Commissione consiliare permanente — seduta del 3 dicembre 2026",
    scheduledAt: "2026-12-03T10:00:00+01:00",
    agenda: electricChargingInfrastructureAgenda,
    candidate: commissionVINovemberDecemberNotice.candidate,
    provenance: commissionVINovemberDecemberNotice.provenance,
    contextResearch: lateNovemberCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della VI Commissione",
    calendarSummary:
      "La stessa convocazione programma quattro sedute della VI Commissione, dal 30 novembre al 3 dicembre 2026.",
  }),
  septemberCommissionSession({
    id: "albo-2026-288717-commissione-v-2026-12-03",
    title: "V Commissione consiliare permanente — seduta del 3 dicembre 2026",
    scheduledAt: "2026-12-03T09:00:00+01:00",
    agenda: commissionVDecember3Agenda,
    candidate: commissionVDecember2And3Notice.candidate,
    provenance: commissionVDecember2And3Notice.provenance,
    contextResearch: december2And3CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della V Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della V Commissione, il 2 e 3 dicembre 2026.",
  }),
  septemberCommissionSession({
    id: "albo-2026-288718-commissione-iv-2026-12-02",
    title: "IV Commissione consiliare permanente — seduta del 2 dicembre 2026",
    scheduledAt: "2026-12-02T11:00:00+01:00",
    agenda: commissionIVDecember2Agenda,
    candidate: commissionIVDecember2And3Notice.candidate,
    provenance: commissionIVDecember2And3Notice.provenance,
    contextResearch: december2And3CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione, il 2 e 3 dicembre 2026.",
  }),
  septemberCommissionSession({
    id: "albo-2026-287720-commissione-vi-2026-12-02",
    title: "VI Commissione consiliare permanente — seduta del 2 dicembre 2026",
    scheduledAt: "2026-12-02T10:00:00+01:00",
    agenda: electricChargingInfrastructureAgenda,
    candidate: commissionVINovemberDecemberNotice.candidate,
    provenance: commissionVINovemberDecemberNotice.provenance,
    contextResearch: lateNovemberCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della VI Commissione",
    calendarSummary:
      "La stessa convocazione programma quattro sedute della VI Commissione, dal 30 novembre al 3 dicembre 2026.",
  }),
  septemberCommissionSession({
    id: "albo-2026-288717-commissione-v-2026-12-02",
    title: "V Commissione consiliare permanente — seduta del 2 dicembre 2026",
    scheduledAt: "2026-12-02T09:00:00+01:00",
    agenda: commissionVDecember2Agenda,
    candidate: commissionVDecember2And3Notice.candidate,
    provenance: commissionVDecember2And3Notice.provenance,
    contextResearch: december2And3CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della V Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della V Commissione, il 2 e 3 dicembre 2026.",
  }),
  septemberCommissionSession({
    id: "albo-2026-287720-commissione-vi-2026-12-01",
    title: "VI Commissione consiliare permanente — seduta del 1° dicembre 2026",
    scheduledAt: "2026-12-01T15:30:00+01:00",
    agenda: commissionVIDecember1Agenda,
    candidate: commissionVINovemberDecemberNotice.candidate,
    provenance: commissionVINovemberDecemberNotice.provenance,
    contextResearch: commissionViDecember1ContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della VI Commissione",
    calendarSummary:
      "La stessa convocazione programma quattro sedute della VI Commissione, dal 30 novembre al 3 dicembre 2026.",
  }),
  septemberCommissionSession({
    id: "albo-2026-287733-commissione-v-2026-12-01",
    title: "V Commissione consiliare permanente — seduta del 1° dicembre 2026",
    scheduledAt: "2026-12-01T10:00:00+01:00",
    agenda: commissionVDecember1Agenda,
    candidate: commissionVNovemberDecemberNotice.candidate,
    provenance: commissionVNovemberDecemberNotice.provenance,
    contextResearch: lateNovemberCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della V Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della V Commissione, il 30 novembre e il 1° dicembre 2026.",
  }),
  septemberCommissionSession({
    id: "albo-2026-287718-commissione-iv-2026-12-01",
    title: "IV Commissione consiliare permanente — seduta del 1° dicembre 2026",
    scheduledAt: "2026-12-01T11:00:00+01:00",
    agenda: commissionIVDecember1Agenda,
    candidate: commissionIVNovemberDecemberNotice.candidate,
    provenance: commissionIVNovemberDecemberNotice.provenance,
    contextResearch: lateNovemberCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione, il 30 novembre e il 1° dicembre 2026.",
  }),
  septemberCommissionSession({
    id: "albo-2026-287720-commissione-vi-2026-11-30",
    title: "VI Commissione consiliare permanente — seduta del 30 novembre 2026",
    scheduledAt: "2026-11-30T12:00:00+01:00",
    agenda: electricChargingInfrastructureAgenda,
    candidate: commissionVINovemberDecemberNotice.candidate,
    provenance: commissionVINovemberDecemberNotice.provenance,
    contextResearch: lateNovemberCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della VI Commissione",
    calendarSummary:
      "La stessa convocazione programma quattro sedute della VI Commissione, dal 30 novembre al 3 dicembre 2026.",
  }),
  septemberCommissionSession({
    id: "albo-2026-287718-commissione-iv-2026-11-30",
    title: "IV Commissione consiliare permanente — seduta del 30 novembre 2026",
    scheduledAt: "2026-11-30T11:00:00+01:00",
    agenda: commissionIVNovember30Agenda,
    candidate: commissionIVNovemberDecemberNotice.candidate,
    provenance: commissionIVNovemberDecemberNotice.provenance,
    contextResearch: lateNovemberCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione, il 30 novembre e il 1° dicembre 2026.",
  }),
  septemberCommissionSession({
    id: "albo-2026-287714-commissione-iii-2026-11-30",
    title:
      "III Commissione consiliare permanente — seduta del 30 novembre 2026",
    scheduledAt: "2026-11-30T10:00:00+01:00",
    agenda: commissionIIINovember30Agenda,
    candidate: commissionIIINovember30Notice.candidate,
    provenance: commissionIIINovember30Notice.provenance,
    contextResearch: lateNovemberCommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della III Commissione",
    calendarSummary:
      "La convocazione programma una seduta della III Commissione il 30 novembre 2026 alle 10:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-287733-commissione-v-2026-11-30",
    title: "V Commissione consiliare permanente — seduta del 30 novembre 2026",
    scheduledAt: "2026-11-30T09:00:00+01:00",
    agenda: commissionVNovember30Agenda,
    candidate: commissionVNovemberDecemberNotice.candidate,
    provenance: commissionVNovemberDecemberNotice.provenance,
    contextResearch: lateNovemberCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della V Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della V Commissione, il 30 novembre e il 1° dicembre 2026.",
  }),
  septemberCommissionSession({
    id: "albo-2026-286932-commissione-v-2026-11-27",
    title: "V Commissione consiliare permanente — seduta del 27 novembre 2026",
    scheduledAt: "2026-11-27T09:00:00+01:00",
    agenda: commissionVNovember27Agenda,
    candidate: commissionVNovember27Candidate,
    provenance: commissionVNovember27Provenance,
    contextResearch: commissionVNovember27ContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della V Commissione",
    calendarSummary:
      "La convocazione programma una seduta della V Commissione il 27 novembre 2026 alle 09:00.",
  }),
  commissionIAffariGeneraliNovemberEditorialSignal,
  commissionPedestrianAreaNovemberEditorialSignal,
  councilNovember3EditorialSignal,
  scordovilloOpenCouncilEditorialSignal,
  commissionIIOctoberEditorialCycle,
  commissionIOctober22EditorialSession,
  septemberCommissionSession({
    id: "albo-2026-3262-commissione-v-2026-10-13",
    title: "V Commissione consiliare permanente — seduta del 13 ottobre 2026",
    scheduledAt: "2026-10-13T09:00:00+02:00",
    agenda: roadNetworkWorksRulesAgenda,
    candidate: commissionVOctober12And13Notice.candidate,
    provenance: commissionVOctober12And13Notice.provenance,
    contextResearch: october13CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della V Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della V Commissione, il 12 e il 13 ottobre 2026 alle 09:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3262-commissione-v-2026-10-12",
    title: "V Commissione consiliare permanente — seduta del 12 ottobre 2026",
    scheduledAt: "2026-10-12T09:00:00+02:00",
    agenda: municipalAssetsRegulationAgenda,
    candidate: commissionVOctober12And13Notice.candidate,
    provenance: commissionVOctober12And13Notice.provenance,
    contextResearch: october12CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della V Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della V Commissione, il 12 e il 13 ottobre 2026 alle 09:00.",
  }),
  councilOctober9Session,
  septemberCommissionSession({
    id: "albo-2026-3190-commissione-iii-2026-10-06",
    title: "III Commissione consiliare permanente — seduta del 6 ottobre 2026",
    scheduledAt: "2026-10-06T11:00:00+02:00",
    agenda: disabilityGuarantorAgenda,
    candidate: commissionIiiOctober5And6Notice.candidate,
    provenance: commissionIiiOctober5And6Notice.provenance,
    contextResearch: october1To6CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della III Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della III Commissione, il 5 e il 6 ottobre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3197-commissione-ii-2026-10-06",
    title: "II Commissione consiliare permanente — seduta del 6 ottobre 2026",
    scheduledAt: "2026-10-06T10:00:00+02:00",
    agenda: multiYearFinancialRebalancingAgenda,
    candidate: commissionIiOctober5And6Notice.candidate,
    provenance: commissionIiOctober5And6Notice.provenance,
    contextResearch: commissionIiOctober6RebalancingContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della II Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della II Commissione: 5 ottobre alle 12:00 e 6 ottobre 2026 alle 10:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3197-commissione-ii-2026-10-05",
    title: "II Commissione consiliare permanente — seduta del 5 ottobre 2026",
    scheduledAt: "2026-10-05T12:00:00+02:00",
    agenda: courtJudgmentDebtsAgenda,
    candidate: commissionIiOctober5And6Notice.candidate,
    provenance: commissionIiOctober5And6Notice.provenance,
    contextResearch: october1To6CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della II Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della II Commissione: 5 ottobre alle 12:00 e 6 ottobre 2026 alle 10:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3190-commissione-iii-2026-10-05",
    title: "III Commissione consiliare permanente — seduta del 5 ottobre 2026",
    scheduledAt: "2026-10-05T11:00:00+02:00",
    agenda: disabilityGuarantorAgenda,
    candidate: commissionIiiOctober5And6Notice.candidate,
    provenance: commissionIiiOctober5And6Notice.provenance,
    contextResearch: october1To6CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della III Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della III Commissione, il 5 e il 6 ottobre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3198-commissione-iv-2026-10-05",
    title: "IV Commissione consiliare permanente — seduta del 5 ottobre 2026",
    scheduledAt: "2026-10-05T10:00:00+02:00",
    agenda: streetArtAgenda,
    candidate: commissionIvOctober5Notice.candidate,
    provenance: commissionIvOctober5Notice.provenance,
    contextResearch: october1To6CommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della IV Commissione",
    calendarSummary:
      "La convocazione programma una seduta della IV Commissione il 5 ottobre 2026 alle 10:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3152-commissione-vi-2026-10-02",
    title: "VI Commissione consiliare permanente — seduta del 2 ottobre 2026",
    scheduledAt: "2026-10-02T11:00:00+02:00",
    agenda: proximityMarketSantEufemiaAgenda,
    candidate: commissionViOctober2Notice.candidate,
    provenance: commissionViOctober2Notice.provenance,
    contextResearch: october1To6CommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della VI Commissione",
    calendarSummary:
      "La convocazione programma una seduta della VI Commissione il 2 ottobre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3157-commissione-iv-2026-10-02",
    title: "IV Commissione consiliare permanente — seduta del 2 ottobre 2026",
    scheduledAt: "2026-10-02T10:00:00+02:00",
    agenda: [
      "Regolamento comunale per la promozione della Street Art. Audizione dell'assessore dott.ssa Annalisa Spinelli.",
    ],
    candidate: commissionIvOctober1And2Notice.candidate,
    provenance: commissionIvOctober1And2Notice.provenance,
    contextResearch: october1To6CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione, il 1° e il 2 ottobre 2026 alle 10:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3151-commissione-v-2026-10-02",
    title: "V Commissione consiliare permanente — seduta del 2 ottobre 2026",
    scheduledAt: "2026-10-02T09:00:00+02:00",
    agenda: roadNetworkWorksRulesAgenda,
    candidate: commissionVOctober1And2Notice.candidate,
    provenance: commissionVOctober1And2Notice.provenance,
    contextResearch: october1To6CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della V Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della V Commissione, il 1° e il 2 ottobre 2026 alle 09:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3129-commissione-iii-2026-10-01",
    title: "III Commissione consiliare permanente — seduta del 1° ottobre 2026",
    scheduledAt: "2026-10-01T11:00:00+02:00",
    agenda: disabilityGuarantorAgenda,
    candidate: commissionIiiSeptember29AndOctober1Notice.candidate,
    provenance: commissionIiiSeptember29AndOctober1Notice.provenance,
    contextResearch: september29ToOctober1CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della III Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della III Commissione: 29 settembre e 1° ottobre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3157-commissione-iv-2026-10-01",
    title: "IV Commissione consiliare permanente — seduta del 1° ottobre 2026",
    scheduledAt: "2026-10-01T10:00:00+02:00",
    agenda: municipalNurseriesAndSchoolMealsTariffsAgenda,
    candidate: commissionIvOctober1And2Notice.candidate,
    provenance: commissionIvOctober1And2Notice.provenance,
    contextResearch: october1To6CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione, il 1° e il 2 ottobre 2026 alle 10:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3151-commissione-v-2026-10-01",
    title: "V Commissione consiliare permanente — seduta del 1° ottobre 2026",
    scheduledAt: "2026-10-01T09:00:00+02:00",
    agenda: municipalAssetsRegulationAgenda,
    candidate: commissionVOctober1And2Notice.candidate,
    provenance: commissionVOctober1And2Notice.provenance,
    contextResearch: october1To6CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della V Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della V Commissione, il 1° e il 2 ottobre 2026 alle 09:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3127-commissione-iv-2026-09-30",
    title:
      "IV Commissione consiliare permanente — seduta del 30 settembre 2026",
    scheduledAt: "2026-09-30T10:00:00+02:00",
    agenda: streetArtAgenda,
    candidate: commissionIvSeptember29And30Notice.candidate,
    provenance: commissionIvSeptember29And30Notice.provenance,
    contextResearch: september29ToOctober1CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione, il 29 e il 30 settembre 2026 alle 10:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3090-commissione-v-2026-09-30",
    title: "V Commissione consiliare permanente — seduta del 30 settembre 2026",
    scheduledAt: "2026-09-30T09:00:00+02:00",
    agenda: roadNetworkWorksRulesAgenda,
    candidate: commissionVSeptember28To30Notice.candidate,
    provenance: commissionVSeptember28To30Notice.provenance,
    contextResearch: september24To30CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della V Commissione",
    calendarSummary:
      "La stessa convocazione programma tre sedute della V Commissione dal 28 al 30 settembre 2026; il 30 settembre è fissata alle 09:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3129-commissione-iii-2026-09-29",
    title:
      "III Commissione consiliare permanente — seduta del 29 settembre 2026",
    scheduledAt: "2026-09-29T11:00:00+02:00",
    agenda: wasteAbandonmentMeasuresAgenda,
    candidate: commissionIiiSeptember29AndOctober1Notice.candidate,
    provenance: commissionIiiSeptember29AndOctober1Notice.provenance,
    contextResearch: september29ToOctober1CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della III Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della III Commissione: 29 settembre e 1° ottobre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3127-commissione-iv-2026-09-29",
    title:
      "IV Commissione consiliare permanente — seduta del 29 settembre 2026",
    scheduledAt: "2026-09-29T10:00:00+02:00",
    agenda: streetArtAgenda,
    candidate: commissionIvSeptember29And30Notice.candidate,
    provenance: commissionIvSeptember29And30Notice.provenance,
    contextResearch: september29ToOctober1CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione, il 29 e il 30 settembre 2026 alle 10:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3090-commissione-v-2026-09-29",
    title: "V Commissione consiliare permanente — seduta del 29 settembre 2026",
    scheduledAt: "2026-09-29T09:00:00+02:00",
    agenda: roadNetworkWorksRulesAgenda,
    candidate: commissionVSeptember28To30Notice.candidate,
    provenance: commissionVSeptember28To30Notice.provenance,
    contextResearch: september24To30CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della V Commissione",
    calendarSummary:
      "La stessa convocazione programma tre sedute della V Commissione dal 28 al 30 settembre 2026; il 29 settembre è fissata alle 09:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3091-commissione-iv-2026-09-28",
    title:
      "IV Commissione consiliare permanente — seduta del 28 settembre 2026",
    scheduledAt: "2026-09-28T10:00:00+02:00",
    agenda: streetArtAgenda,
    candidate: commissionIvSeptember28Notice.candidate,
    provenance: commissionIvSeptember28Notice.provenance,
    contextResearch: september24To30CommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della IV Commissione",
    calendarSummary:
      "La convocazione programma una seduta della IV Commissione il 28 settembre 2026 alle 10:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3090-commissione-v-2026-09-28",
    title: "V Commissione consiliare permanente — seduta del 28 settembre 2026",
    scheduledAt: "2026-09-28T09:00:00+02:00",
    agenda: municipalAssetsRegulationAgenda,
    candidate: commissionVSeptember28To30Notice.candidate,
    provenance: commissionVSeptember28To30Notice.provenance,
    contextResearch: commissionVSeptember28ReuContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della V Commissione",
    calendarSummary:
      "La stessa convocazione programma tre sedute della V Commissione dal 28 al 30 settembre 2026; il 28 settembre è fissata alle 09:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3089-commissione-iii-2026-09-25",
    title:
      "III Commissione consiliare permanente — seduta del 25 settembre 2026",
    scheduledAt: "2026-09-25T12:00:00+02:00",
    agenda: disabilityGuarantorAgenda,
    candidate: commissionIiiSeptember25Notice.candidate,
    provenance: commissionIiiSeptember25Notice.provenance,
    contextResearch: september24To30CommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della III Commissione",
    calendarSummary:
      "La convocazione programma una seduta della III Commissione il 25 settembre 2026 alle 12:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3097-commissione-iv-2026-09-25",
    title:
      "IV Commissione consiliare permanente — seduta del 25 settembre 2026",
    scheduledAt: "2026-09-25T11:00:00+02:00",
    agenda: streetArtAgenda,
    candidate: commissionIvSeptember24And25Notice.candidate,
    provenance: commissionIvSeptember24And25Notice.provenance,
    contextResearch: september24To30CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione: 24 settembre alle 12:00 e 25 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3011-commissione-v-2026-09-25",
    title: "V Commissione consiliare permanente — seduta del 25 settembre 2026",
    scheduledAt: "2026-09-25T10:00:00+02:00",
    agenda: roadNetworkWorksRulesAgenda,
    candidate: commissionVSeptember22To25Notice.candidate,
    provenance: commissionVSeptember22To25Notice.provenance,
    contextResearch: commissionVSeptember25RoadWorksContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della V Commissione",
    calendarSummary:
      "La stessa convocazione programma quattro sedute della V Commissione dal 22 al 25 settembre 2026; il 25 settembre è fissata alle 10:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3097-commissione-iv-2026-09-24",
    title:
      "IV Commissione consiliare permanente — seduta del 24 settembre 2026",
    scheduledAt: "2026-09-24T12:00:00+02:00",
    agenda: schoolClimateMotionAgenda,
    candidate: commissionIvSeptember24And25Notice.candidate,
    provenance: commissionIvSeptember24And25Notice.provenance,
    contextResearch: september24To30CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione: 24 settembre alle 12:00 e 25 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3043-commissione-iii-2026-09-24",
    title:
      "III Commissione consiliare permanente — seduta del 24 settembre 2026",
    scheduledAt: "2026-09-24T11:00:00+02:00",
    agenda: hillsideWasteCollectionAgenda,
    candidate: commissionIiiSeptember24Notice.candidate,
    provenance: commissionIiiSeptember24Notice.provenance,
    contextResearch: september24CommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della III Commissione",
    calendarSummary:
      "La convocazione programma una seduta della III Commissione il 24 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3011-commissione-v-2026-09-24",
    title: "V Commissione consiliare permanente — seduta del 24 settembre 2026",
    scheduledAt: "2026-09-24T10:00:00+02:00",
    agenda: municipalAssetsRegulationAgenda,
    candidate: commissionVSeptember22To25Notice.candidate,
    provenance: commissionVSeptember22To25Notice.provenance,
    contextResearch: september22To25CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della V Commissione",
    calendarSummary:
      "La stessa convocazione programma quattro sedute della V Commissione dal 22 al 25 settembre 2026; il 24 settembre è fissata alle 10:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3011-commissione-v-2026-09-23",
    title: "V Commissione consiliare permanente — seduta del 23 settembre 2026",
    scheduledAt: "2026-09-23T12:00:00+02:00",
    agenda: roadNetworkWorksRulesAgenda,
    candidate: commissionVSeptember22To25Notice.candidate,
    provenance: commissionVSeptember22To25Notice.provenance,
    contextResearch: september22To25CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della V Commissione",
    calendarSummary:
      "La stessa convocazione programma quattro sedute della V Commissione dal 22 al 25 settembre 2026; il 23 settembre è fissata alle 12:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3012-commissione-iv-2026-09-23",
    title:
      "IV Commissione consiliare permanente — seduta del 23 settembre 2026",
    scheduledAt: "2026-09-23T11:00:00+02:00",
    agenda: streetArtAgenda,
    candidate: commissionIvSeptember22And23Notice.candidate,
    provenance: commissionIvSeptember22And23Notice.provenance,
    contextResearch: september22To25CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione: 22 settembre alle 10:00 e 23 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3011-commissione-v-2026-09-22",
    title: "V Commissione consiliare permanente — seduta del 22 settembre 2026",
    scheduledAt: "2026-09-22T11:00:00+02:00",
    agenda: municipalAssetsRegulationAgenda,
    candidate: commissionVSeptember22To25Notice.candidate,
    provenance: commissionVSeptember22To25Notice.provenance,
    contextResearch: september22To25CommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della V Commissione",
    calendarSummary:
      "La stessa convocazione programma quattro sedute della V Commissione dal 22 al 25 settembre 2026; il 22 settembre è fissata alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3012-commissione-iv-2026-09-22",
    title:
      "IV Commissione consiliare permanente — seduta del 22 settembre 2026",
    scheduledAt: "2026-09-22T10:00:00+02:00",
    agenda: streetArtGiuliaUrbanaAgenda,
    candidate: commissionIvSeptember22And23Notice.candidate,
    provenance: commissionIvSeptember22And23Notice.provenance,
    contextResearch: commissionIvSeptember22StreetArtContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione: 22 settembre alle 10:00 e 23 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-3001-commissione-iii-2026-09-21",
    title:
      "III Commissione consiliare permanente — seduta del 21 settembre 2026",
    scheduledAt: "2026-09-21T10:30:00+02:00",
    agenda: wasteAbandonmentMotionAgenda,
    candidate: commissionIiiSeptember21Notice.candidate,
    provenance: commissionIiiSeptember21Notice.provenance,
    contextResearch: commissionIiiWasteMotionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della III Commissione",
    calendarSummary:
      "La convocazione programma una seduta della III Commissione il 21 settembre 2026 alle 10:30.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2986-commissione-v-2026-09-21",
    title: "V Commissione consiliare permanente — seduta del 21 settembre 2026",
    scheduledAt: "2026-09-21T09:30:00+02:00",
    agenda: workPlanningAgenda,
    candidate: commissionVSeptember21Notice.candidate,
    provenance: commissionVSeptember21Notice.provenance,
    contextResearch: lateSeptemberCommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della V Commissione",
    calendarSummary:
      "La convocazione programma una seduta della V Commissione il 21 settembre 2026 alle 09:30.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2960-commissione-iii-2026-09-18",
    title:
      "III Commissione consiliare permanente — seduta del 18 settembre 2026",
    scheduledAt: "2026-09-18T12:00:00+02:00",
    agenda: disabilityGuarantorAgenda,
    candidate: commissionIiiSeptember18Notice.candidate,
    provenance: commissionIiiSeptember18Notice.provenance,
    contextResearch: lateSeptemberCommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della III Commissione",
    calendarSummary:
      "La convocazione programma una seduta della III Commissione il 18 settembre 2026 alle 12:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2981-commissione-iv-2026-09-18",
    title:
      "IV Commissione consiliare permanente — seduta del 18 settembre 2026",
    scheduledAt: "2026-09-18T11:00:00+02:00",
    agenda: streetArtAgenda,
    candidate: commissionIvSeptemberCalendarNotice.candidate,
    provenance: commissionIvSeptemberCalendarNotice.provenance,
    contextResearch: lateSeptemberCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione, il 17 e il 18 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2959-commissione-ii-2026-09-18",
    title:
      "II Commissione consiliare permanente — seduta del 18 settembre 2026",
    scheduledAt: "2026-09-18T10:00:00+02:00",
    agenda: internalControlsAgenda,
    candidate: commissionIiSeptemberCalendarNotice.candidate,
    provenance: commissionIiSeptemberCalendarNotice.provenance,
    contextResearch: lateSeptemberCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della II Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della II Commissione: 17 settembre alle 15:30 e 18 settembre 2026 alle 10:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2971-commissione-i-2026-09-17",
    title: "I Commissione consiliare permanente — seduta del 17 settembre 2026",
    scheduledAt: "2026-09-17T16:30:00+02:00",
    agenda: legalDisputesAgenda,
    candidate: commissionISeptemberCalendarNotice.candidate,
    provenance: commissionISeptemberCalendarNotice.provenance,
    contextResearch: commissionISeptember17ContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della I Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della I Commissione: 16 settembre alle 12:00 e 17 settembre 2026 alle 16:30.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2959-commissione-ii-2026-09-17",
    title:
      "II Commissione consiliare permanente — seduta del 17 settembre 2026",
    scheduledAt: "2026-09-17T15:30:00+02:00",
    agenda: courtJudgmentDebtsAgenda,
    candidate: commissionIiSeptemberCalendarNotice.candidate,
    provenance: commissionIiSeptemberCalendarNotice.provenance,
    contextResearch: lateSeptemberCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della II Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della II Commissione: 17 settembre alle 15:30 e 18 settembre 2026 alle 10:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2953-commissione-v-2026-09-17",
    title: "V Commissione consiliare permanente — seduta del 17 settembre 2026",
    scheduledAt: "2026-09-17T12:00:00+02:00",
    agenda: commissionPresidentElectionAgenda,
    candidate: commissionVSeptember17Notice.candidate,
    provenance: commissionVSeptember17Notice.provenance,
    contextResearch: lateSeptemberCommissionContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della V Commissione",
    calendarSummary:
      "La convocazione programma una seduta della V Commissione il 17 settembre 2026 alle 12:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2981-commissione-iv-2026-09-17",
    title:
      "IV Commissione consiliare permanente — seduta del 17 settembre 2026",
    scheduledAt: "2026-09-17T11:00:00+02:00",
    agenda: streetArtAgenda,
    candidate: commissionIvSeptemberCalendarNotice.candidate,
    provenance: commissionIvSeptemberCalendarNotice.provenance,
    contextResearch: lateSeptemberCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione, il 17 e il 18 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2971-commissione-i-2026-09-16",
    title: "I Commissione consiliare permanente — seduta del 16 settembre 2026",
    scheduledAt: "2026-09-16T12:00:00+02:00",
    agenda: taxiRegulationAgenda,
    candidate: commissionISeptemberCalendarNotice.candidate,
    provenance: commissionISeptemberCalendarNotice.provenance,
    contextResearch: lateSeptemberCommissionContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della I Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della I Commissione: 16 settembre alle 12:00 e 17 settembre 2026 alle 16:30.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2925-commissione-iv-2026-09-16",
    title:
      "IV Commissione consiliare permanente — seduta del 16 settembre 2026",
    scheduledAt: "2026-09-16T11:00:00+02:00",
    agenda: streetArtIcicaAgenda,
    candidate: commissionIvMidSeptemberCandidate,
    provenance: commissionIvMidSeptemberProvenance,
    contextResearch: commissionIvMidSeptemberContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma tre sedute della IV Commissione: 14 settembre alle 11:00, 15 settembre alle 12:00 e 16 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2925-commissione-iv-2026-09-15",
    title:
      "IV Commissione consiliare permanente — seduta del 15 settembre 2026",
    scheduledAt: "2026-09-15T12:00:00+02:00",
    agenda: municipalNurseriesAgenda,
    candidate: commissionIvMidSeptemberCandidate,
    provenance: commissionIvMidSeptemberProvenance,
    contextResearch: commissionIvMunicipalNurseriesContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma tre sedute della IV Commissione: 14 settembre alle 11:00, 15 settembre alle 12:00 e 16 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2926-commissione-iii-2026-09-15",
    title:
      "III Commissione consiliare permanente — seduta del 15 settembre 2026",
    scheduledAt: "2026-09-15T11:00:00+02:00",
    agenda: disabilityGuarantorAgenda,
    candidate: commissionIiiMidSeptemberCandidate,
    provenance: commissionIiiMidSeptemberProvenance,
    contextResearch: commissionIiiGuarantorContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della III Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della III Commissione: 14 settembre alle 12:00 e 15 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2926-commissione-iii-2026-09-14",
    title:
      "III Commissione consiliare permanente — seduta del 14 settembre 2026",
    scheduledAt: "2026-09-14T12:00:00+02:00",
    agenda: disabilityGuarantorAgenda,
    candidate: commissionIiiMidSeptemberCandidate,
    provenance: commissionIiiMidSeptemberProvenance,
    contextResearch: commissionIiiGuarantorContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della III Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della III Commissione: 14 settembre alle 12:00 e 15 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2925-commissione-iv-2026-09-14",
    title:
      "IV Commissione consiliare permanente — seduta del 14 settembre 2026",
    scheduledAt: "2026-09-14T11:00:00+02:00",
    agenda: schoolTransportAgenda,
    candidate: commissionIvMidSeptemberCandidate,
    provenance: commissionIvMidSeptemberProvenance,
    contextResearch: commissionIvSchoolTransportContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma tre sedute della IV Commissione: 14 settembre alle 11:00, 15 settembre alle 12:00 e 16 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2879-commissione-iii-2026-09-11",
    title:
      "III Commissione consiliare permanente — seduta dell'11 settembre 2026",
    scheduledAt: "2026-09-11T12:00:00+02:00",
    agenda: disabilityGuarantorAgenda,
    candidate: commissionIiiGuarantorCandidate,
    provenance: commissionIiiGuarantorProvenance,
    contextResearch: commissionIiiGuarantorContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della III Commissione",
    calendarSummary:
      "La convocazione programma una seduta della III Commissione l'11 settembre 2026 alle 12:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2860-commissione-iv-2026-09-11",
    title:
      "IV Commissione consiliare permanente — seduta dell'11 settembre 2026",
    scheduledAt: "2026-09-11T11:00:00+02:00",
    agenda: streetArtAgenda,
    candidate: commissionIvLaterCandidate,
    provenance: commissionIvLaterProvenance,
    contextResearch: commissionIvStreetArtContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma quattro sedute: 8 settembre alle 12:00 e 9, 10 e 11 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2860-commissione-iv-2026-09-10",
    title:
      "IV Commissione consiliare permanente — seduta del 10 settembre 2026",
    scheduledAt: "2026-09-10T11:00:00+02:00",
    agenda: streetArtAgenda,
    candidate: commissionIvLaterCandidate,
    provenance: commissionIvLaterProvenance,
    contextResearch: commissionIvStreetArtContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma quattro sedute: 8 settembre alle 12:00 e 9, 10 e 11 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2860-commissione-iv-2026-09-09",
    title: "IV Commissione consiliare permanente — seduta del 9 settembre 2026",
    scheduledAt: "2026-09-09T11:00:00+02:00",
    agenda: streetArtAgenda,
    candidate: commissionIvLaterCandidate,
    provenance: commissionIvLaterProvenance,
    contextResearch: commissionIvStreetArtContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma quattro sedute: 8 settembre alle 12:00 e 9, 10 e 11 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2860-commissione-iv-2026-09-08",
    title:
      "IV Commissione consiliare permanente — seduta dell'8 settembre 2026",
    scheduledAt: "2026-09-08T12:00:00+02:00",
    agenda: streetArtAgenda,
    candidate: commissionIvLaterCandidate,
    provenance: commissionIvLaterProvenance,
    contextResearch: commissionIvStreetArtContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma quattro sedute: 8 settembre alle 12:00 e 9, 10 e 11 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2859-commissione-vi-2026-09-08",
    title:
      "VI Commissione consiliare permanente — seduta dell'8 settembre 2026",
    scheduledAt: "2026-09-08T11:00:00+02:00",
    agenda: decoAgenda,
    candidate: commissionViSeptemberCandidate,
    provenance: commissionViSeptemberProvenance,
    contextResearch: commissionViSeptemberContextResearch,
    sourceLinkLabel: "Apri la convocazione ufficiale della VI Commissione",
    calendarSummary:
      "La convocazione programma una seduta della VI Commissione l'8 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2861-commissioni-iii-iv-2026-09-07",
    title:
      "III e IV Commissioni consiliari permanenti — seduta congiunta del 7 settembre 2026",
    scheduledAt: "2026-09-07T12:00:00+02:00",
    agenda: sportDisabilityAgenda,
    candidate: commissionsIiiIvJointCandidate,
    provenance: commissionsIiiIvJointProvenance,
    contextResearch: commissionsIiiIvJointContextResearch,
    sourceLinkLabel:
      "Apri la convocazione ufficiale della seduta congiunta III–IV",
    calendarSummary:
      "La convocazione programma una seduta congiunta della III e IV Commissione il 7 settembre 2026 alle 12:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2840-commissione-iv-2026-09-04",
    title: "IV Commissione consiliare permanente — seduta del 4 settembre 2026",
    scheduledAt: "2026-09-04T11:00:00+02:00",
    agenda: streetArtAgenda,
    candidate: commissionIvEarlyCandidate,
    provenance: commissionIvEarlyProvenance,
    contextResearch: commissionIvStreetArtContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione, il 3 e il 4 settembre 2026 alle 11:00.",
  }),
  septemberCommissionSession({
    id: "albo-2026-2840-commissione-iv-2026-09-03",
    title: "IV Commissione consiliare permanente — seduta del 3 settembre 2026",
    scheduledAt: "2026-09-03T11:00:00+02:00",
    agenda: streetArtAgenda,
    candidate: commissionIvEarlyCandidate,
    provenance: commissionIvEarlyProvenance,
    contextResearch: commissionIvStreetArtContextResearch,
    sourceLinkLabel: "Apri il calendario ufficiale della IV Commissione",
    calendarSummary:
      "La stessa convocazione programma due sedute della IV Commissione, il 3 e il 4 settembre 2026 alle 11:00.",
  }),
  commissionViSession("2026-09-04"),
  commissionViSession("2026-09-01"),
  commissionSession("2026-08-11"),
  commissionSession("2026-08-10"),
  councilVerifiedSession,
  july21CouncilSession,
];

const reviewedRecordsById = new Map(
  councilSessionV0ReviewedRecords.map((session) => [session.id, session]),
);

export function findCouncilSessionV0ReviewedRecord(
  id: string,
): CouncilSessionV0 | undefined {
  return reviewedRecordsById.get(id);
}
