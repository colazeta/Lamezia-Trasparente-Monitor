import {
  BusFront,
  BookOpen,
  House,
  Map as MapIcon,
  MoonStar,
  Vote,
} from "lucide-react";

// Share destinations with the home and navigation without loading the map viewer.
export const atlases = {
  themes: {
    title: "Atlante dei temi",
    short: "Temi",
    subtitle: "Lamezia Terme",
    description: "Dagli atti ai quartieri, dalle proposte agli interventi",
    href: "/temi",
    Icon: BookOpen,
  },
  territory: {
    title: "Atlante territoriale",
    short: "Territorio",
    subtitle: "Lamezia Terme",
    description: "Sezioni censuarie e territorio",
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
  elections: {
    title: "Atlante elettorale",
    short: "Elezioni",
    subtitle: "Comunali 2025",
    description: "Comunali 2025 · Confini stimati",
    href: "/atlante-elettorale",
    Icon: Vote,
  },
  mobility: {
    title: "Atlante della mobilità",
    short: "Mobilità",
    subtitle: "Lamezia Terme",
    description: "Quanto lontano puoi arrivare a piedi e in autobus?",
    href: "/atlante-mobilita",
    Icon: BusFront,
  },
  night: {
    title: "Lamezia di notte",
    short: "Notte",
    subtitle: "Luce e traffico",
    description: "30 tratti da verificare",
    href: "/atlante-notturno",
    Icon: MoonStar,
  },
};
