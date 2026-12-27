import type { Metadata, Viewport } from "next";
import { preconnect } from "react-dom";
import { NEGOCIO } from "@/datos/negocio";
import { caslon, sarabun } from "./fuentes";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(NEGOCIO.sitio),
  title: "Carnicería Ester | Calidad y tradición en Moisés Ville",
  description:
    "Carnicería de familia en Moisés Ville, Santa Fe. Cortes frescos seleccionados, milanesas caseras y todo para tu asado del domingo.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Carnicería Ester | Calidad y tradición en Moisés Ville",
    description: "Cortes frescos, milanesas caseras y todo para tu asado del domingo.",
    locale: "es_AR",
    type: "website",
    siteName: NEGOCIO.nombre,
  },
};

export const viewport: Viewport = {
  themeColor: "#14110f",
  width: "device-width",
  initialScale: 1,
};

/**
 * Corre antes de pintar: prende el movimiento salvo que la persona o su aparato pidan una página quieta.
 * Si a los 9 segundos el resto del código no llegó, la deja quieta para que se pueda leer igual.
 */
const ARRANQUE = `(function(d,m){try{m=localStorage.getItem("movimiento")}catch(e){}
if(m?m==="si":matchMedia("(prefers-reduced-motion: no-preference)").matches){d.setAttribute("data-anim","");
setTimeout(function(){if(!d.hasAttribute("data-lista")){d.removeAttribute("data-anim");d.setAttribute("data-quieta","")}},9000)}})(document.documentElement)`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  preconnect("https://images.unsplash.com");
  preconnect("https://images.unsplash.com", { crossOrigin: "anonymous" });
  return (
    <html lang="es-AR" className={`${caslon.variable} ${sarabun.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ARRANQUE }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
