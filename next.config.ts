import type { NextConfig } from 'next';

// Exportación estática: se puede alojar en GitHub Pages, Netlify o cualquier hosting.
// Para GitHub Pages en un subdirectorio, define NEXT_PUBLIC_BASE_PATH=/NombreDelRepo al compilar.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
