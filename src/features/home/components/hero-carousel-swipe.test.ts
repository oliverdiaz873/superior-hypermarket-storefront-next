import { resolveSwipeDirection, SWIPE_THRESHOLD_PX } from './hero-carousel-swipe'

describe('resolveSwipeDirection', () => {
  it('retorna null con un tap simple (sin desplazamiento)', () => {
    expect(resolveSwipeDirection(300, 200, 300, 200)).toBeNull()
  })

  it('retorna null con un tap aunque la coordenada inicial X sea 0', () => {
    expect(resolveSwipeDirection(0, 200, 0, 200)).toBeNull()
  })

  it('retorna "next" con swipe hacia la izquierda', () => {
    expect(resolveSwipeDirection(300, 200, 200, 200)).toBe('next')
  })

  it('retorna "prev" con swipe hacia la derecha', () => {
    expect(resolveSwipeDirection(100, 200, 200, 200)).toBe('prev')
  })

  it('ignora movimientos predominantemente verticales', () => {
    expect(resolveSwipeDirection(300, 200, 295, 100)).toBeNull()
    expect(resolveSwipeDirection(300, 200, 250, 100)).toBeNull()
  })

  it('ignora desplazamientos horizontales en el umbral exacto', () => {
    expect(resolveSwipeDirection(300, 200, 300 - SWIPE_THRESHOLD_PX, 200)).toBeNull()
  })

  it('reconoce un swipe justo por encima del umbral', () => {
    expect(resolveSwipeDirection(300, 200, 300 - SWIPE_THRESHOLD_PX - 1, 200)).toBe('next')
  })

  it('usa el umbral por defecto de 50px', () => {
    expect(SWIPE_THRESHOLD_PX).toBe(50)
  })
})
