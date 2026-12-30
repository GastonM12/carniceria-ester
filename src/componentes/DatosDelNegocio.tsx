import { MEDIOS_DE_PAGO, NEGOCIO, PUEBLOS } from "@/datos/negocio";

const DIAS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Ficha para buscadores (schema.org). Solo incluye lo que está cargado en negocio.ts. */
export function DatosDelNegocio() {
  const turnos = [NEGOCIO.turnoManana, NEGOCIO.turnoTarde].filter((t) => t !== null);
  const redes = [
    NEGOCIO.instagram && `https://www.instagram.com/${NEGOCIO.instagram}`,
    NEGOCIO.facebook && `https://www.facebook.com/${NEGOCIO.facebook}`,
  ].filter(Boolean);
  const ficha = {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": `${NEGOCIO.sitio}/#carniceria`,
    name: NEGOCIO.nombre,
    slogan: NEGOCIO.lema,
    description: "Carnicería de familia en Moisés Ville: cortes frescos, milanesas caseras y todo para el asado.",
    url: NEGOCIO.sitio,
    image: `${NEGOCIO.sitio}/opengraph-image.jpg`,
    address: {
      "@type": "PostalAddress",
      ...(NEGOCIO.direccion && { streetAddress: NEGOCIO.direccion }),
      addressLocality: NEGOCIO.localidad,
      addressRegion: NEGOCIO.provincia,
      addressCountry: NEGOCIO.codigoPais,
    },
    areaServed: PUEBLOS.map((name) => ({ "@type": "City", name })),
    paymentAccepted: MEDIOS_DE_PAGO.join(", "),
    ...(NEGOCIO.telefono && { telephone: NEGOCIO.whatsapp ? `+${NEGOCIO.whatsapp}` : NEGOCIO.telefono }),
    ...(redes.length > 0 && { sameAs: redes }),
    ...(turnos.length > 0 && {
      openingHoursSpecification: turnos.map((t) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: NEGOCIO.diasAbiertos.map((d) => DIAS[d]),
        opens: t.desde.padStart(5, "0"),
        closes: t.hasta.padStart(5, "0"),
      })),
    }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(ficha).replace(/</g, "\\u003c") }}
    />
  );
}
