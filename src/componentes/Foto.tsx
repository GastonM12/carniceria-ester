import type { ImgHTMLAttributes } from "react";
import { FORMATO_FIJO, FOTOS, srcSet, urlFoto, type IdFoto, type Recorte } from "@/datos/fotos";

type Props = {
  id: IdFoto;
  alt: string;
  sizes: string;
  anchos?: readonly number[];
  calidad?: number;
  /** Para pedir solo un cuadrado de la foto. */
  recorte?: Recorte;
  /** La va a tomar un lienzo. Se ofrece con el formato escrito en la dirección, así el código la lee sin bajarla otra vez. */
  animada?: boolean;
} & Omit<ImgHTMLAttributes<HTMLImageElement>, "id" | "src" | "srcSet">;

/** Una foto de datos/fotos.ts, en el tamaño justo para cada pantalla. */
export function Foto({ id, anchos = [640, 960, 1440, 2000], calidad, recorte, animada, ...resto }: Props) {
  const lista = srcSet(id, anchos, calidad, recorte);
  const foto = (
    <img
      loading="lazy"
      decoding="async"
      width={1200}
      height={recorte ? 1200 : Math.round(1200 / FOTOS[id].proporcion)}
      crossOrigin={animada ? "anonymous" : undefined}
      {...resto}
      srcSet={lista}
      src={urlFoto(id, 1200, calidad, recorte)}
    />
  );
  if (!animada) return foto;
  return (
    <picture style={{ display: "contents" }}>
      <source type="image/avif" srcSet={lista.replaceAll("auto=format", FORMATO_FIJO)} sizes={resto.sizes} />
      {foto}
    </picture>
  );
}
