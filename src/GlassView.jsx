import { useEffect, useRef, useState } from 'react'
import { beers } from './beers'

const reduceMotion = '(prefers-reduced-motion: reduce)'
const atlasColumns = 6
const frameCount = atlasColumns ** 2

// The atlas contains views of the same mesh at ten-degree intervals. This
// preserves the turn on devices without WebGL and after graphics context loss.
function createTurntable(canvas, showFrame) {
  const ctx = canvas.getContext('2d')
  let image = null
  let beer = -1
  let lastFrame = -1
  let current = 0
  function draw(progress) {
    current = progress
    const next = Math.round(progress)
    if (next !== beer) {
      beer = next
      lastFrame = -1
      showFrame(false)
      if (image) image.onload = null
      image = new Image()
      image.decoding = 'async'
      image.onload = () => draw(current)
      image.src = 'images/mug-turn-' + beer + '.webp'
    }
    const frame = Math.round(progress * frameCount) % frameCount
    if (!ctx || !image?.complete || !image.naturalWidth || frame === lastFrame) return
    const w = canvas.width, h = canvas.height
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(image, (frame % atlasColumns)*w, Math.floor(frame / atlasColumns)*h, w, h, 0, 0, w, h)
    lastFrame = frame
    showFrame(true)
  }
  return { draw, dispose() { if (image) image.onload = null; image = null } }
}

export default function GlassView({ index, rendererRef, position }) {
  const host = useRef(null)
  const surface = useRef(null)
  const film = useRef(null)
  const [view, setView] = useState('poster')
  const [reduced, setReduced] = useState(() => matchMedia(reduceMotion).matches)
  useEffect(() => {
    const media = matchMedia(reduceMotion)
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    setView('poster')
    if (reduced) return
    const canvas = surface.current
    let live = true, contextLost = false
    let backend, resize
    function fallback() {
      resize?.disconnect()
      backend?.dispose()
      backend = createTurntable(film.current, ready => setView(ready ? 'frames' : 'poster'))
      rendererRef.current = backend
      backend.draw(position.current)
    }
    function lost() {
      contextLost = true
      fallback()
    }
    canvas.addEventListener('webglcontextlost', lost)
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      try {
        const context = canvas.getContext('webgl2', {alpha:true, antialias:true, powerPreference:'low-power'})
        if (!context || context.isContextLost()) { fallback(); return }
        const { createBrewScene } = await import('./brewScene')
        if (!live || contextLost) return
        const model = await createBrewScene(canvas, {context})
        if (!live || contextLost) { model.dispose(); return }
        backend = model
        rendererRef.current = model
        model.draw(position.current)
        resize = new ResizeObserver(model.resize)
        resize.observe(canvas)
        setView('webgl')
      } catch {
        if (live && !contextLost) fallback()
      }
    }, {rootMargin:'400px'})
    observer.observe(host.current)
    return () => {
      live = false
      observer.disconnect()
      resize?.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      rendererRef.current = null
      backend?.dispose()
    }
  }, [position, rendererRef, reduced])

  return <div ref={host} className="product-model" role="img"
    aria-label={'Tall, dimpled Folks glass filled with ' + beers[index].name + ', topped with a head of foam.'}>
    {view === 'poster' && <img className="mug-poster" src={'images/mug-' + index + '.webp'} alt="" decoding="async" />}
    <canvas ref={surface} className="live-glass" style={{visibility:view === 'webgl' ? 'visible' : 'hidden'}} aria-hidden="true" />
    <canvas ref={film} className="glass-frames" width="208" height="384" style={{visibility:view === 'frames' ? 'visible' : 'hidden'}} aria-hidden="true" />
  </div>
}

