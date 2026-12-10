/**
 * @fileoverview Patrones remotos de next/image para imágenes de productos.
 *
 * E9.3 P0.4 — Defecto E231 corregido: las URLs reales que genera el backend
 * para imágenes subidas llevan cache-bust `?v=<updatedAt>`. La forma
 * `new URL(...)` que se usaba en next.config normaliza `search: ''` y
 * next/image lo interpreta como "solo query vacía", rechazando esas URLs
 * (E231) y tirando la página de producto al error boundary.
 *
 * Regla segura (F5.0): se declaran como OBJETO sin clave `search` (undefined →
 * cualquier query matchea), scoped a localhost/127.0.0.1:3000 `/uploads/**`.
 * Producción: bucket privado Tigris (`superior-hypermarket-storage`) — las URLs
 * son GET prefirmadas SigV4 path-style (`https://t3.storage.dev/<bucket>/<key>`)
 * servidas desde el endpoint compartido; el query firmado (`X-Amz-*`) matchea
 * al no fijar `search`.
 */

export interface ImageRemotePattern {
  protocol?: 'http' | 'https'
  hostname: string
  port?: string
  pathname?: string
  search?: string
}

export const IMAGE_REMOTE_PATTERNS: ImageRemotePattern[] = [
  { protocol: 'http', hostname: 'localhost', port: '3000', pathname: '/uploads/**' },
  { protocol: 'http', hostname: '127.0.0.1', port: '3000', pathname: '/uploads/**' },
  {
    protocol: 'https',
    hostname: 't3.storage.dev',
    pathname: '/superior-hypermarket-storage/products/**',
  },
  {
    protocol: 'https',
    hostname: 't3.storage.dev',
    pathname: '/superior-hypermarket-storage/banners/**',
  },
  // §15bis: imágenes de banners (`banners/...`) servidas como GET prefirmadas.
  {
    protocol: 'https',
    hostname: 'superior-hypermarket-storage.t3.storage.dev',
    pathname: '/banners/**',
  },
]
