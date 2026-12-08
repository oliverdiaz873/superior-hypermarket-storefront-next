import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { IMAGE_REMOTE_PATTERNS } from './src/lib/image-remote-patterns.ts'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

/**
 * Origen del backend para los rewrites de mismo origen.
 *
 * Los rewrites se compilan en `routes-manifest.json` durante `next build`, así
 * que `API_URL` debe existir en build (en Docker: `http://api:3000/api`). El
 * navegador solo ve rutas relativas (`/api`, `/uploads`) y nunca el hostname
 * interno `api`.
 */
const API_ORIGIN = (() => {
  try {
    return new URL(process.env.API_URL ?? 'http://localhost:3000/api').origin
  } catch {
    return 'http://localhost:3000'
  }
})()

const nextConfig: NextConfig = {
  // `standalone` solo en la imagen Docker (`NEXT_OUTPUT=standalone`). En local
  // el repo sigue usando `next start` (npm start), que no admite este modo.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  async redirects() {
    return [
      {
        source: '/category/carnes-pescados-mariscos',
        destination: '/es/category/alimentos/carnes-pescados-mariscos',
        permanent: true,
      },
      {
        source: '/:locale/category/carnes-pescados-mariscos',
        destination: '/:locale/category/alimentos/carnes-pescados-mariscos',
        permanent: true,
      },
    ]
  },
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${API_ORIGIN}/api/:path*` },
      { source: '/uploads/:path*', destination: `${API_ORIGIN}/uploads/:path*` },
    ]
  },
  images: {
    remotePatterns: IMAGE_REMOTE_PATTERNS,
    // Cache-bust de la API (`?v=<updatedAt>`). Sin `search` se acepta cualquier
    // query; sin `localPatterns` Next aplica `[{ pathname: '**', search: '' }]`
    // por defecto y rechaza las imágenes locales con query (E871).
    // El segundo patrón restaura el default: imágenes locales estáticas
    // (`/assets/**`, logos, banners) no llevan query y deben seguir permitidas.
    localPatterns: [{ pathname: '/uploads/**' }, { pathname: '**', search: '' }],
    // Next 16 bloquea por SSRF upstreams que resuelven a IP privada.
    // En dev el storage del backend es localhost, así que se permite solo en
    // desarrollo; en prod se exige CDN/bucket público y permanece prohibido.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== 'production',
  },
}

export default withNextIntl(nextConfig)
