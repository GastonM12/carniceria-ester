import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // El circulito de Next tapaba el botón de comprar mientras se trabaja. Los errores se siguen mostrando.
  devIndicators: false,
  turbopack: { root: path.resolve(".") },
};

export default config;
