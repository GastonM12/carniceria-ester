import type { Metadata } from "next";
import { PaginaCorta } from "@/componentes/PaginaCorta";

export const metadata: Metadata = { title: "Esa página no está | Carnicería Ester" };

export default function NoEncontrada() {
  return (
    <PaginaCorta titulo={["Ese corte", "no lo", "tenemos"]}>
      <p>La página que buscás no existe o cambió de lugar.</p>
      <div>
        <a className="boton claro" href="/">
          Volver al inicio
        </a>
      </div>
    </PaginaCorta>
  );
}
