/**
 * Datos del negocio. Todo lo que está en null no se muestra en la página:
 * completalo acá y aparece solo (historia, WhatsApp, dirección, horarios, redes).
 */

export type Turno = { desde: string; hasta: string };

type Negocio = {
  nombre: string;
  lema: string;
  localidad: string;
  provincia: string;
  codigoPais: string;
  /** Quién es Ester y desde cuándo está la carnicería, en una o dos frases (hasta unas 25 palabras). */
  historia: string | null;
  /** Calle y número. Ej: "San Martín 123" */
  direccion: string | null;
  /** Solo números, con código de país y sin el 15. Ej: "5493409123456" */
  whatsapp: string | null;
  /** Como se lee. Ej: "03409 12-3456" */
  telefono: string | null;
  instagram: string | null;
  facebook: string | null;
  /** Horario de cada turno. Ej: { desde: "8:00", hasta: "12:30" } */
  turnoManana: Turno | null;
  turnoTarde: Turno | null;
  /** 0 = domingo … 6 = sábado */
  diasAbiertos: number[];
  sitio: string;
};

export const NEGOCIO: Negocio = {
  nombre: "Carnicería Ester",
  lema: "Calidad y tradición",
  localidad: "Moisés Ville",
  provincia: "Santa Fe",
  codigoPais: "AR",
  historia: null,
  direccion: "Moreno 416",
  whatsapp: "5493409668735",
  telefono: "3409 66-8735",
  instagram: "carniceriaester",
  facebook: null,
  turnoManana: null,
  turnoTarde: null,
  diasAbiertos: [2, 3, 4, 5, 6, 0],
  sitio: "https://www.carniceriaestermoisesville.com.ar",
};

export const MEDIOS_DE_PAGO = [
  "Efectivo",
  "Débito",
  "Crédito",
  "Transferencia",
  "Mercado Pago",
];

/** Moisés Ville y los pueblos a los que llevan pedidos. */
export const PUEBLOS = ["Moisés Ville", "Palacios", "Virginia", "Humberto Primo", "Monigotes", "Constanza"];

export const enlaceMapa = () => {
  const partes = [NEGOCIO.nombre, NEGOCIO.direccion, NEGOCIO.localidad, NEGOCIO.provincia];
  const consulta = encodeURIComponent(partes.filter(Boolean).join(", "));
  return `https://www.google.com/maps/search/?api=1&query=${consulta}`;
};

/** Para llamar desde cualquier lado hace falta el número completo, con el código de país. */
export const enlaceTelefono = () => {
  const { telefono, whatsapp } = NEGOCIO;
  return telefono && `tel:${whatsapp ? `+${whatsapp}` : telefono.replace(/[^\d+]/g, "")}`;
};

export const SALUDO = "Hola Carnicería Ester, quiero hacer un pedido.";

export const enlaceWhatsApp = (mensaje: string) =>
  NEGOCIO.whatsapp
    ? `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(mensaje)}`
    : null;
