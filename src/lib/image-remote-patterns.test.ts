import { describe, expect, it } from '@jest/globals'
import { matchRemotePattern } from 'next/dist/shared/lib/match-remote-pattern'
import { IMAGE_REMOTE_PATTERNS } from './image-remote-patterns'

/**
 * E9.3 P0.4 — Regresión del defecto E231 de next/image.
 *
 * La forma `new URL('http://localhost:3000/uploads/**')` en remotePatterns
 * normaliza `search: ''` (string vacío, no `undefined`); matchRemotePattern
 * entonces exige `pattern.search === url.search`, y las URLs reales del
 * backend llevan cache-bust `?v=<updatedAt>` → no matchean → E231 → página de
 * producto en error boundary. Este test verifica que los patrones exportados
 * (forma OBJETO, sin `search`) aceptan esas URLs y siguen rechazando hosts
 * ajenos.
 */

const uploadedUrl = (query: string): URL =>
  new URL(`http://localhost:3000/uploads/products/abc/uuid.png${query}`)

describe('IMAGE_REMOTE_PATTERNS (E231 next/image)', () => {
  it('no fija `search` (undefined) para que cualquier query matchee', () => {
    for (const p of IMAGE_REMOTE_PATTERNS) {
      expect(p.search).toBeUndefined()
    }
  })

  it('acepta imagen subida con cache-bust ?v=<updatedAt> (caso E231)', () => {
    const url = uploadedUrl('?v=2026-08-18T21%3A07%3A22.786Z')
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, url))).toBe(true)
  })

  it('acepta imagen subida sin query', () => {
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, uploadedUrl('')))).toBe(true)
  })

  it('acepta imágenes seed relativas (sin query)', () => {
    const seed = new URL('http://localhost:3000/uploads/products/bebidas/coca-cola.avif')
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, seed))).toBe(true)
  })

  it('rechaza hosts no configurados (no se abre el patrón)', () => {
    const evil = new URL('https://evil.example.com/uploads/x.png')
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, evil))).toBe(false)
  })

  it('rechaza puertos distintos del backend', () => {
    const other = new URL('http://localhost:9999/uploads/x.png')
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, other))).toBe(false)
  })

  it('rechaza rutas fuera de /uploads/**', () => {
    const outside = new URL('http://localhost:3000/assets/x.png')
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, outside))).toBe(false)
  })

  it('acepta URL prefirmada SigV4 path-style de Tigris (bucket privado)', () => {
    const signed = new URL(
      'https://t3.storage.dev/superior-hypermarket-storage/products/tablets/t.png' +
        '?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=tid_x%2F20260615%2Fauto%2Fs3%2Faws4_request' +
        '&X-Amz-Date=20260615T120000Z&X-Amz-Expires=604800&X-Amz-Signature=abc123&X-Amz-SignedHeaders=host',
    )
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, signed))).toBe(true)
  })

  it('acepta imagen de producto en Tigris path-style sin query', () => {
    const plain = new URL(
      'https://t3.storage.dev/superior-hypermarket-storage/products/bebidas/coca-cola.avif',
    )
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, plain))).toBe(true)
  })

  it('rechaza otros buckets y hosts ajenos en t3.storage.dev', () => {
    const otherBucket = new URL('https://t3.storage.dev/other-bucket/products/x.png')
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, otherBucket))).toBe(false)
    const otherHost = new URL(
      'https://evil-t3.storage.dev/superior-hypermarket-storage/products/x.png',
    )
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, otherHost))).toBe(false)
    const otherTld = new URL(
      'https://t3.storage.dev.evil.com/superior-hypermarket-storage/products/x.png',
    )
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, otherTld))).toBe(false)
  })

  it('rechaza el formato virtual-hosted legado del bucket', () => {
    const virtualHosted = new URL(
      'https://superior-hypermarket-storage.t3.storage.dev/products/bebidas/coca-cola.avif',
    )
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, virtualHosted))).toBe(false)
  })

  it('rechaza rutas fuera de /<bucket>/products/** en Tigris', () => {
    const pending = new URL('https://t3.storage.dev/superior-hypermarket-storage/pending/tmp.png')
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, pending))).toBe(false)
    const root = new URL('https://t3.storage.dev/superior-hypermarket-storage/x.png')
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, root))).toBe(false)
  })
})

describe('IMAGE_REMOTE_PATTERNS · banners (§15bis)', () => {
  it('acepta URL prefirmada SigV4 de banner en Tigris (/banners/**)', () => {
    const signed = new URL(
      'https://superior-hypermarket-storage.t3.storage.dev/banners/b1/uuid.webp' +
        '?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=tid_x%2F20260615%2Fauto%2Fs3%2Faws4_request' +
        '&X-Amz-Date=20260615T120000Z&X-Amz-Expires=604800&X-Amz-Signature=abc123&X-Amz-SignedHeaders=host',
    )
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, signed))).toBe(true)
  })

  it('acepta URL prefirmada SigV4 path-style de banner en Tigris (/superior-hypermarket-storage/banners/**)', () => {
    const signed = new URL(
      'https://t3.storage.dev/superior-hypermarket-storage/banners/b1/uuid.jpeg' +
        '?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=tid_x%2F20260615%2Fauto%2Fs3%2Faws4_request' +
        '&X-Amz-Date=20260615T120000Z&X-Amz-Expires=604800&X-Amz-Signature=abc123&X-Amz-SignedHeaders=host',
    )
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, signed))).toBe(true)
  })

  it('rechaza rutas o hostnames no autorizados para banners', () => {
    const evilHost = new URL(
      'https://t3.storage.dev.evil.com/superior-hypermarket-storage/banners/b1/x.jpeg',
    )
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, evilHost))).toBe(false)
    const otherBucket = new URL('https://t3.storage.dev/other-bucket/banners/b1/x.jpeg')
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, otherBucket))).toBe(false)
  })

  it('acepta /uploads/banners/** del storage local proxied', () => {
    const local = new URL('http://localhost:3000/uploads/banners/b1/uuid.webp')
    expect(IMAGE_REMOTE_PATTERNS.some((p) => matchRemotePattern(p, local))).toBe(true)
  })
})
