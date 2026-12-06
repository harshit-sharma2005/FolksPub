import { useRef } from 'react'

export function useSwipe(step) {
  const start = useRef(null)
  return {
    onPointerDown(e) {
      if (e.button === 0 && e.isPrimary && !e.target.closest('button, a, select')) {
        start.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
        e.currentTarget.setPointerCapture(e.pointerId)
      }
    },
    onPointerCancel() { start.current = null },
    onPointerUp(e) {
      const point = start.current
      start.current = null
      if (!point || e.pointerId !== point.id) return
      const dx = e.clientX - point.x
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - point.y) * 1.3) step(dx < 0 ? 1 : -1)
    },
    onKeyDown(e) {
      if (e.target !== e.currentTarget) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        step(e.key === 'ArrowLeft' ? -1 : 1)
      }
    },
  }
}
