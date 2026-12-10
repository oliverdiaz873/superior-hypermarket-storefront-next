'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { getImageProps } from 'next/image'
import { useTranslations } from 'next-intl'
import { isSafeBannerLink, type PublicBanner } from '@/lib/api-client'
import { resolveSwipeDirection } from './hero-carousel-swipe'
import './HeroCarousel.css'

const AUTO_SLIDE_INTERVAL_MS = 5000
// Ancho renderizado del carrusel: 100vw - 16px en movil, min(1336px, 100vw - 64px) en >=768px
const SIZES = '(min-width: 768px) min(1336px, calc(100vw - 64px)), calc(100vw - 16px)'

interface HeroCarouselProps {
  /** Banners de la API (§15bis). Sin banners → el componente no renderiza nada. */
  banners?: PublicBanner[]
}

const HeroCarousel = ({ banners = [] }: HeroCarouselProps) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  // Refs para el gesto táctil: no requieren re-render
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const touchSwipeEnabledRef = useRef(true)
  const [focusWithin, setFocusWithin] = useState(false)
  const [documentHidden, setDocumentHidden] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  // Se incrementa en cada navegación manual para reiniciar la ventana de 5s.
  const [autoplayResetCount, setAutoplayResetCount] = useState(0)
  const [failedImages, setFailedImages] = useState<ReadonlySet<string>>(new Set())
  const t = useTranslations('home')

  const autoplayPaused = banners.length <= 1 || focusWithin || documentHidden || reducedMotion

  // Pausa el autoplay cuando la pestaña del navegador está oculta
  useEffect(() => {
    const onVisibilityChange = () => setDocumentHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [])

  // Respeta prefers-reduced-motion del sistema operativo
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReducedMotion(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Autoplay de 5s: el efecto se reinicia cuando cambia la pausa, el número
  // de banners o tras cada navegación manual (autoplayResetCount).
  useEffect(() => {
    if (autoplayPaused) return
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1))
    }, AUTO_SLIDE_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [autoplayPaused, banners.length, autoplayResetCount])

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1))
    setAutoplayResetCount((c) => c + 1)
  }, [banners.length])

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1))
    setAutoplayResetCount((c) => c + 1)
  }, [banners.length])

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
    setAutoplayResetCount((c) => c + 1)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (banners.length <= 1) return
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      prevSlide()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      nextSlide()
    }
  }

  const handleFocusOut = (e: React.FocusEvent<HTMLDivElement>) => {
    const next = e.relatedTarget as Node | null
    if (!next || !e.currentTarget.contains(next)) {
      setFocusWithin(false)
    }
  }

  /**
   * Registra el punto inicial del gesto táctil.
   * Si comienza sobre un botón o enlace, se desactiva el swipe para que el
   * tap lo gestione el propio control sin doble navegación.
   */
  const handleTouchStart = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement | null
    touchSwipeEnabledRef.current = !target?.closest('button, a')
    const touch = e.targetTouches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
  }

  /**
   * Evalúa el gesto al levantar el dedo usando `changedTouches` (posición final).
   * Un tap sin desplazamiento queda por debajo del umbral; los swipes
   * predominantemente verticales se ignoran.
   */
  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current
    const swipeEnabled = touchSwipeEnabledRef.current
    touchStartRef.current = null
    touchSwipeEnabledRef.current = true

    if (!swipeEnabled || !start) return

    const endTouch = e.changedTouches[0]
    if (!endTouch) return

    const direction = resolveSwipeDirection(start.x, start.y, endTouch.clientX, endTouch.clientY)
    if (direction === 'next') {
      nextSlide()
    } else if (direction === 'prev') {
      prevSlide()
    }
  }

  const handleImageError = (id: string) => {
    setFailedImages((prev) => new Set(prev).add(id))
  }

  // La API es la única fuente: lista vacía → no hay carrusel.
  if (banners.length === 0) return null

  return (
    <section className="hero-carousel-section">
      <div
        className="hero-carousel-container relative overflow-hidden rounded-[20px] bg-neutral-900 w-full mx-auto mt-0"
        role="region"
        aria-roledescription="carousel"
        aria-label={t('hero.carousel')}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onFocus={() => setFocusWithin(true)}
        onBlur={handleFocusOut}
        onKeyDown={handleKeyDown}
      >
        {/* Banners Wrapper con transición deslizante de 700ms */}
        <div
          className="hero-slides-wrapper flex transition-transform duration-700 ease-in-out h-full"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {banners.map((banner, index) => {
            const mobileSrc = banner.imageMobileUrl ?? banner.imageDesktopUrl
            const { props: desktopProps } = getImageProps({
              src: banner.imageDesktopUrl,
              alt: banner.altText,
              fill: true,
              sizes: SIZES,
              quality: 90,
              priority: index === 0,
            })
            const {
              props: { srcSet: mobileSrcSet },
            } = getImageProps({
              src: mobileSrc,
              alt: '',
              fill: true,
              sizes: SIZES,
              quality: 90,
            })
            const slideMedia = (
              <picture>
                <source media="(max-width: 639px)" srcSet={mobileSrcSet} sizes={SIZES} />
                <img
                  {...desktopProps}
                  alt={banner.altText}
                  className="w-full h-full object-cover select-none"
                  draggable={false}
                  hidden={failedImages.has(banner.id)}
                  onError={() => handleImageError(banner.id)}
                />
              </picture>
            )
            // linkUrl interno → navegación SPA; externo → pestaña nueva
            const linkUrl = isSafeBannerLink(banner.linkUrl) ? banner.linkUrl : undefined
            const slide = linkUrl ? (
              linkUrl.startsWith('/') && !linkUrl.startsWith('//') ? (
                <Link href={linkUrl} className="block h-full w-full">
                  {slideMedia}
                </Link>
              ) : (
                <a
                  href={linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block h-full w-full"
                >
                  {slideMedia}
                </a>
              )
            ) : (
              slideMedia
            )
            return (
              <div
                key={banner.id}
                className="banner relative w-full h-full flex-shrink-0"
                role="group"
                aria-roledescription="slide"
                aria-label={t('hero.slide_of', { current: index + 1, total: banners.length })}
                aria-hidden={currentIndex === index ? undefined : true}
              >
                {slide}
              </div>
            )
          })}
        </div>

        {/* Navigation Controls - Hidden on mobile and tablet */}
        <button
          type="button"
          onClick={(e) => {
            prevSlide()
            // Quita el foco del botón: si no, focusWithin pausarí
            // el autoplay indefinidamente tras la navegación manual.
            e.currentTarget.blur()
          }}
          className="hero-control-prev absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-black/40 text-white rounded-full items-center justify-center hover:bg-black/70 transition-all opacity-0 lg:flex lg:opacity-100 hidden"
          aria-label={t('hero.prev')}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
        <button
          type="button"
          onClick={(e) => {
            nextSlide()
            e.currentTarget.blur()
          }}
          className="hero-control-next absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-black/40 text-white rounded-full items-center justify-center hover:bg-black/70 transition-all opacity-0 lg:flex lg:opacity-100 hidden"
          aria-label={t('hero.next')}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Indicators (Dots) - Visible on all screen sizes */}
        {banners.length > 1 && (
          <div className="hero-indicators absolute bottom-4 left-1/2 -translate-x-1/2 gap-2 z-10 flex">
            {banners.map((banner, index) => (
              <button
                key={banner.id}
                type="button"
                onClick={(e) => {
                  goToSlide(index)
                  e.currentTarget.blur()
                }}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  currentIndex === index
                    ? 'bg-white scale-125 w-4'
                    : 'bg-white/50 hover:bg-white/80'
                }`}
                aria-label={t('hero.go_to', { index: index + 1 })}
                aria-current={currentIndex === index ? 'true' : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default HeroCarousel
