import localFont from "next/font/local";

/** Libre Caslon Condensed, de Impallari Type (Rosario, Santa Fe). Títulos. */
export const caslon = localFont({
  src: "../../node_modules/@fontsource-variable/libre-caslon-condensed/files/libre-caslon-condensed-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--fuente-caslon",
  display: "swap",
});

/** Sarabun: equivalente libre de la Artifakt Element del manual de marca. Textos. */
export const sarabun = localFont({
  src: [
    { path: "../../node_modules/@fontsource/sarabun/files/sarabun-latin-400-normal.woff2", weight: "400" },
    { path: "../../node_modules/@fontsource/sarabun/files/sarabun-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--fuente-sarabun",
  display: "swap",
});

/** Reenie Beanie: la letra a mano del papel del pedido. */
export const lapicera = localFont({
  src: "../../node_modules/@fontsource/reenie-beanie/files/reenie-beanie-latin-400-normal.woff2",
  weight: "400",
  variable: "--fuente-lapicera",
  display: "swap",
  preload: false,
});
