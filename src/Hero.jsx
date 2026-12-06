import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'

const photos = ['real-interior-bar.jpg', 'real-curry.jpg', 'real-bar-counter.jpg', 'real-interior-lounge.jpg']
function usePhotoTrail() {
  const layer = useRef(null)
  const last = useRef(null)
  const serial = useRef(0)
  useEffect(() => {
    const frames = Array.from(layer.current.children)
    return () => gsap.killTweensOf(frames)
  }, [])
  function move(event) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || event.target.closest('a, button')) return
    const now = performance.now()
    const { clientX: x, clientY: y } = event
    if (last.current && (now - last.current.time < 125 || Math.hypot(x - last.current.x, y - last.current.y) < 78)) return
    last.current = { x, y, time: now }
    const index = serial.current++ % photos.length
    const frame = layer.current.children[index]
    const rect = layer.current.getBoundingClientRect()
    frame.style.left = (x - rect.left) + 'px'
    frame.style.top = (y - rect.top) + 'px'
    frame.style.zIndex = serial.current
    gsap.killTweensOf(frame)
    const tilt = index % 2 ? 1 : -1
    gsap.timeline()
      .fromTo(frame, { opacity: 0, xPercent: -50, yPercent: -40, rotation: 0, scale: .8 },
        { opacity: .94, yPercent: -54, rotation: tilt * 8, scale: 1, duration: .16, ease: 'power2.out' })
      .to(frame, { opacity: 0, yPercent: -104, rotation: tilt * 14, scale: .94, duration: .66, ease: 'power1.in' })
  }
  return { layer, move }
}

export function Loader({ onFinish }) {
  const cover = useRef(null)
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: reduce)', onFinish)
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const fade = gsap.to(cover.current, { opacity: 0, duration: .22, paused: true, onComplete: onFinish })
      const started = performance.now()
      let active = true
      let timer
      const dismiss = () => { if (active) fade.play() }
      const ready = () => {
        if (active) timer = setTimeout(dismiss, Math.max(0, 760 - (performance.now() - started)))
      }
      document.querySelector('.hero-img').decode().then(ready, ready)
      const deadline = setTimeout(dismiss, 1600)
      return () => { active = false; clearTimeout(timer); clearTimeout(deadline) }
    })
    return () => media.revert()
  }, [onFinish])
  return <div className="pour-loader" ref={cover} role="status">
    <div className="loader-vessel" aria-hidden="true">
      <img className="loader-glass" src="images/mug-0.webp" alt="" />
      <i className="pour-stream" />
      <img className="loader-pour" src="images/mug-0.webp" alt="" />
    </div>
    <strong>folks</strong><span>Pouring your first pint…</span>
  </div>
}

export default function Hero({ ready }) {
  const runway = useRef(null)
  const stage = useRef(null)
  const trail = usePhotoTrail()

  useLayoutEffect(() => {
    if (!ready || runway.current.getBoundingClientRect().bottom <= 0) return
    const media = gsap.matchMedia(stage.current)
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ defaults: { duration: .55, ease: 'power2.out', clearProps: 'opacity,transform' } })
        .from('.tap-copy > *', { y: 14, opacity: .3, stagger: .07 })
    })
    return () => media.revert()
  }, [ready])

  return <section id="hero" ref={runway}>
    <div className="tap-stage" ref={stage} onPointerMove={trail.move}>
      <div className="hero-bg"><img className="hero-img" src="images/real-interior-screen.jpg" alt="" fetchPriority="high" /><div className="tap-shade" /></div>
      <div ref={trail.layer} className="photo-trail" aria-hidden="true">{photos.map(file => <img key={file} src={'images/trail/' + file} alt="" decoding="async" />)}</div>
      <div className="tap-layout">
        <div className="tap-copy">
          <p className="tap-kicker">Agra’s first brewery</p>
          <h1>We Brew<br /><em>Memories</em></h1>
          <p className="tap-intro">Fresh beer brewed in-house, irresistible food, and a corner of Agra to call your own.</p>
          <div className="tap-actions"><a className="btn btn-primary" href="#brews">Explore our brews</a><a className="text-link" href="#visit">Visit us ↓</a></div>
        </div>
      </div>
    </div>
  </section>
}
