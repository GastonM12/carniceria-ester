/** Fuegos: cómo se cocina cada corte. El primero de cada lista es el que mejor le va. */
export type Fuego = "parrilla" | "horno" | "olla" | "sarten";

/** Cómo se dice en "cortes para…". */
export const PARA: Record<Fuego, string> = { parrilla: "la parrilla", horno: "el horno", olla: "la olla", sarten: "la sartén" };

export type Corte = {
  id: string;
  nombre: string;
  fuegos: Fuego[];
  consejo: string;
};

export const CORTES: Corte[] = [
  {
    id: "asado",
    nombre: "Asado",
    fuegos: ["parrilla", "horno"],
    consejo: "Arrancalo del lado del hueso y dejalo ahí casi todo el tiempo. Una sola vuelta, corta, y a la mesa.",
  },
  {
    id: "vacio",
    nombre: "Vacío",
    fuegos: ["parrilla", "horno"],
    consejo: "Primero del lado de la grasa y sin apuro: afuera queda crocante y adentro guarda todo el jugo.",
  },
  {
    id: "matambre",
    nombre: "Matambre",
    fuegos: ["parrilla", "horno", "olla"],
    consejo: "Finito y con mucho sabor. A la pizza, arrollado o tiernizado en leche antes de la parrilla.",
  },
  {
    id: "bife-ancho",
    nombre: "Bife ancho",
    fuegos: ["parrilla", "sarten"],
    consejo: "El de más grasa entre la carne, por eso el más jugoso. Pedilo de dos dedos de alto.",
  },
  {
    id: "bife-angosto",
    nombre: "Bife angosto",
    fuegos: ["parrilla", "sarten"],
    consejo: "Fuego fuerte, sellado de los dos lados y un ratito de descanso antes de cortar.",
  },
  {
    id: "lomo",
    nombre: "Lomo",
    fuegos: ["sarten", "horno", "parrilla"],
    consejo: "Es el músculo que menos trabaja, y se nota: el más tierno de todos. No lo pases de punto.",
  },
  {
    id: "tapa-de-asado",
    nombre: "Tapa de asado",
    fuegos: ["horno", "parrilla"],
    consejo: "Al horno con papas y tiempo. Sale para cortar con el tenedor.",
  },
  {
    id: "cuadril",
    nombre: "Cuadril",
    fuegos: ["sarten", "horno"],
    consejo: "Bifes magros para todos los días, o entero al horno con ajo y romero.",
  },
  {
    id: "colita-de-cuadril",
    nombre: "Colita de cuadril",
    fuegos: ["horno", "parrilla"],
    consejo: "Entera y rosada en el centro. El secreto está en cortarla fina, contra la fibra.",
  },
  {
    id: "nalga",
    nombre: "Nalga",
    fuegos: ["sarten"],
    consejo: "La de las milanesas: fetas grandes, parejas y sin nervios. Te las cortamos listas para empanar.",
  },
  {
    id: "bola-de-lomo",
    nombre: "Bola de lomo",
    fuegos: ["sarten", "olla"],
    consejo: "Magra y rendidora. Milanesas, bifecitos a la criolla o al jugo.",
  },
  {
    id: "peceto",
    nombre: "Peceto",
    fuegos: ["horno", "olla", "sarten"],
    consejo: "Redondo y parejo. Vitel toné, mechado con tuco o milanesas chicas.",
  },
  {
    id: "cuadrada",
    nombre: "Cuadrada",
    fuegos: ["olla", "horno"],
    consejo: "Para mechar y cocinar despacio. Al otro día está todavía mejor.",
  },
  {
    id: "paleta",
    nombre: "Paleta",
    fuegos: ["olla", "sarten"],
    consejo: "La que más rinde: guiso, estofado, albóndigas o milanesas para toda la semana.",
  },
  {
    id: "aguja",
    nombre: "Aguja",
    fuegos: ["olla", "horno", "parrilla"],
    consejo: "Con hueso a la parrilla o sin hueso a la olla. Mucho sabor por lo que cuesta.",
  },
  {
    id: "falda",
    nombre: "Falda",
    fuegos: ["olla", "parrilla"],
    consejo: "La reina del puchero. Con paciencia, también va muy bien a la parrilla.",
  },
  {
    id: "pecho",
    nombre: "Pecho",
    fuegos: ["horno", "olla"],
    consejo: "Fuego bajo y varias horas. Se deshace solo.",
  },
  {
    id: "osobuco",
    nombre: "Osobuco",
    fuegos: ["olla"],
    consejo: "Con el caracú en el medio. Guiso, puchero o arriba de una polenta bien caliente.",
  },
  {
    id: "cogote",
    nombre: "Cogote",
    fuegos: ["olla"],
    consejo: "Para caldos y guisos de invierno, de esos que se hacen solos toda la tarde.",
  },
];

export const cortePorId = (id: string) => CORTES.find((c) => c.id === id);
