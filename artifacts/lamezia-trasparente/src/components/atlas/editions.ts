import { Bike, BookOpen, BusFront, CarFront, House, Map as MapIcon, MoonStar, Vote } from "lucide-react";

// Share destinations with the home and navigation without loading the map viewer.
export const atlases = {
  themes: {
    title: "Atlante dei temi",
    short: "Temi",
    subtitle: "Lamezia Terme",
    description: "Atti e proposte per quartiere",
    href: "/temi",
    Icon: BookOpen,
  },
  territory: {
    title: "Atlante territoriale",
    short: "Territorio",
    subtitle: "Lamezia Terme",
    description: "Popolazione e sezioni ISTAT",
    href: "/atlante-territoriale",
    Icon: MapIcon,
  },
  housing: {
    title: "Atlante immobiliare",
    short: "Abitare",
    subtitle: "Lamezia Terme",
    description: "Quotazioni OMI e affitti",
    href: "/atlante-territoriale?tema=casa",
    Icon: House,
  },
  roads: {
    title: "Sicurezza stradale",
    short: "Incidenti",
    subtitle: "Lamezia Terme",
    description: "Incidenti · Copertura parziale",
    href: "/atlante-territoriale?tema=incidenti",
    Icon: CarFront,
  },
  elections: {
    title: "Atlante elettorale",
    short: "Elezioni",
    subtitle: "Comunali 2025",
    description: "Comunali 2025 · Confini stimati",
    href: "/atlante-elettorale",
    Icon: Vote,
  },
  night: {
    title: "Lamezia di notte",
    short: "Notte",
    subtitle: "Luce e traffico",
    description: "Luce e traffico · 30 tratti da verificare",
    href: "/atlante-notturno",
    Icon: MoonStar,
  },
  mobility: {
    title: "Atlante della mobilità",
    short: "Mobilità",
    subtitle: "Lamezia Terme",
    description: "18 linee e tempi di viaggio",
    href: "/atlante-mobilita",
    Icon: BusFront,
  },
  bike: {
    title: "Lamezia ciclabile",
    short: "In bici",
    subtitle: "Atlante della mobilità",
    description: "Piste, pendenze e servizi in 15 minuti",
    href: "/lamezia-ciclabile",
    Icon: Bike,
  },
};
