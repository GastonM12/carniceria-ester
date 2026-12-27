import { BotonMovimiento } from "@/componentes/BotonMovimiento";
import { DatosDelNegocio } from "@/componentes/DatosDelNegocio";
import { Encabezado } from "@/componentes/Encabezado";
import { Muro } from "@/componentes/Muro";
import { Cocina } from "@/secciones/Cocina";
import { Cortes } from "@/secciones/Cortes";
import { Frente } from "@/secciones/Frente";
import { Inicio } from "@/secciones/Inicio";
import { Mesa } from "@/secciones/Mesa";
import { NEGOCIO } from "@/datos/negocio";

export default function Pagina() {
  return (
    <>
      <a className="saltar" href="#cocina">
        Ir a los cortes
      </a>
      <Encabezado />
      <main>
        <Inicio />
        <Cocina />
        <Muro hiladas={14} amanece>
          <Cortes />
          <Mesa />
          <Frente />
        </Muro>
      </main>
      <footer className="pie">
        <p>
          {NEGOCIO.nombre}, {NEGOCIO.localidad}
        </p>
        <BotonMovimiento />
      </footer>
      <DatosDelNegocio />
    </>
  );
}
