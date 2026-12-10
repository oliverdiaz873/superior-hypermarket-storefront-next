/**
 * Resolución de gestos de swipe para el carrusel hero.
 *
 * Función pura (sin DOM) para poder probarla con Jest en entorno node.
 * Un tap sin desplazamiento produce dx≈0 y retorna null; los movimientos
 * predominantemente verticales también se ignoran.
 */

export const SWIPE_THRESHOLD_PX = 50

export type SwipeDirection = 'next' | 'prev' | null

/**
 * Determina la dirección del swipe a partir de las coordenadas inicial y final.
 * `dx` es startX - endX: positivo cuando el dedo se mueve hacia la izquierda.
 */
export function resolveSwipeDirection(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  threshold: number = SWIPE_THRESHOLD_PX,
): SwipeDirection {
  const dx = startX - endX
  const dy = startY - endY

  if (Math.abs(dx) <= threshold || Math.abs(dx) <= Math.abs(dy)) {
    return null
  }

  return dx > 0 ? 'next' : 'prev'
}
