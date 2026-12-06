import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { beers } from './beers'
import GlassView from './GlassView'
import { useSwipe } from './Gestures'
import './tasting.css'

const editions = [
  { word: 'Lager', color: '#efb335', ink: '#40270c' },
  { word: 'Amber', color: '#ba582d', ink: '#28140d' },
  { word: 'Wheat', color: '#ecce86', ink: '#473411' },
  { word: 'Stout', color: '#542633', ink: '#fff0d8' },
]

export default function Brews() {
  const runway = useRef(null)
  const stage = useRef(null)
  const scene = useRef(null)
  const position = useRef(0)
  const goTo = useRef(null)
  const [selection, setSelection] = useState({ index: 0, previous: 0 })
  const {index, previous} = selection
  const beer = beers[index]
  const theme = editions[index]
  const gestures = useSwipe(delta => goTo.current?.(Math.max(0, Math.min(beers.length - 1, index + delta))))

  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add({ tall: '(min-height: 571px)', motion: '(prefers-reduced-motion: no-preference)', all: 'all' }, context => {
      const { tall, motion } = context.conditions
      const pinned = tall && motion
      const section = runway.current
      const sticky = stage.current
      let frame = 0
      const cursor = { value: position.current }
      let current = Math.round(cursor.value)
      function paint() {
        position.current = cursor.value
        scene.current?.draw(cursor.value)
        const next = Math.round(cursor.value)
        if (next !== current) {
          setSelection({index: next, previous: current})
          current = next
        }
      }
      const ease = gsap.quickTo(cursor, 'value', {duration: .28, ease: 'power2.out', onUpdate: paint})
      function progress() {
        frame = 0
        const box = section.getBoundingClientRect()
        const distance = section.offsetHeight - sticky.offsetHeight
        if (distance <= 0) return
        const value = gsap.utils.clamp(0, beers.length - 1, -box.top / distance * (beers.length - 1))
        if (Math.abs(value - cursor.value) > .0001) ease(value)
      }
      function schedule() { if (!frame) frame = requestAnimationFrame(progress) }
      goTo.current = next => {
        if (pinned) {
          const top = window.scrollY + section.getBoundingClientRect().top
          const distance = section.offsetHeight - sticky.offsetHeight
          window.scrollTo({ top: top + distance * next / (beers.length - 1), behavior: 'smooth' })
        } else if (motion) {
          ease(next)
        } else {
          cursor.value = next
          paint()
        }
      }

      function stageInView() {
        const box = section.getBoundingClientRect()
        return pinned
          ? box.top <= 2 && box.bottom >= sticky.offsetHeight - 2
          : box.top < innerHeight * .45 && box.bottom > innerHeight * .55
      }

      // Each gesture advances one pour. At the first and last pour the
      // outward gesture scrolls the page. The scrollbar scrubs continuous turns.
      let lastEvent = 0, direction = 0, delta = 0, stepped = false, lockUntil = 0
      function wheel(event) {
        if (event.ctrlKey || !event.cancelable || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
        if (!stageInView()) return
        const now = performance.now()
        const sign = Math.sign(event.deltaY)
        if (now - lastEvent > 170 || sign !== direction) {
          stepped = false
          delta = 0
        }
        lastEvent = now
        direction = sign
        if (stepped || now < lockUntil) { event.preventDefault(); return }
        const next = Math.round(position.current) + sign
        if (next < 0 || next >= beers.length) return
        event.preventDefault()
        delta += Math.abs(event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1)
        if (delta >= 18) {
          stepped = true
          lockUntil = now + 450
          goTo.current(next)
        }
      }
      let touch = null
      function startTouch(event) {
        touch = null
        if (event.touches.length !== 1 || !stageInView() || event.target.closest('button')) return
        const { clientX: x, clientY: y } = event.touches[0]
        touch = { x, y, index: Math.round(position.current), stepped:false }
      }
      function moveTouch(event) {
        if (!touch || event.touches.length !== 1 || !event.cancelable) return
        const finger = event.touches[0]
        const dy = touch.y - finger.clientY
        if (Math.abs(dy) < 6 || Math.abs(finger.clientX - touch.x) >= Math.abs(dy)) return
        const next = touch.index + Math.sign(dy)
        if (next < 0 || next >= beers.length) return
        event.preventDefault()
        if (Math.abs(dy) > 36 && !touch.stepped) {
          touch.stepped = true
          goTo.current(next)
        }
      }
      if (pinned) {
        progress()
        window.addEventListener('scroll', schedule, {passive: true})
        window.addEventListener('resize', schedule)
      }
      if (motion) {
        sticky.addEventListener('wheel', wheel, {passive: false})
        sticky.addEventListener('touchstart', startTouch, {passive:true})
        sticky.addEventListener('touchmove', moveTouch, {passive:false})
      }
      return () => {
        cancelAnimationFrame(frame)
        ease.tween.kill()
        window.removeEventListener('scroll', schedule)
        window.removeEventListener('resize', schedule)
        sticky.removeEventListener('wheel', wheel)
        sticky.removeEventListener('touchstart', startTouch)
        sticky.removeEventListener('touchmove', moveTouch)
        goTo.current = null
      }
    })
    return () => media.revert()
  }, [])

  return <section ref={runway} id="brews" aria-label="Our brews">
    <div ref={stage} className="flavour-stage" style={{'--ink':theme.ink, '--wash':theme.color, backgroundColor:editions[previous].color}}>
      <div key={index} className="flavour-wash" aria-hidden="true" />
      <div className="flavour-shell">
        <header className="flavour-header"><h2>Flavour Spin</h2><span>{String(index+1).padStart(2,'0')} / 04</span></header>
        <div className="flavour-studio" role="region" tabIndex="0" aria-label="Scroll, swipe or use the arrow keys to change the beer" {...gestures}>
          <span className="flavour-word" aria-hidden="true" key={theme.word}>{theme.word}</span>
          <div className="mug-shadow" />
          <GlassView index={index} rendererRef={scene} position={position} />
        </div>
        <div className="flavour-foot">
          <div className="flavour-notes" aria-live="polite" aria-atomic="true">
            <p className="flavour-spec">{beer.style}　·　{beer.abv}　·　{beer.ibu}</p>
            <h3>{beer.name}</h3><p className="flavour-desc">{beer.desc}</p>
          </div>
          <div className="flavour-picker"><span className="motion-hint">Scroll or swipe to change beer</span><span className="static-hint">Choose a pour</span>
            <div role="group" aria-label="Choose a beer">{beers.map((b,i)=><button key={b.name} type="button" aria-label={b.name} title={b.name}
              aria-pressed={i===index} style={{'--swatch':editions[i].color}} onClick={()=>goTo.current?.(i)} />)}</div>
          </div>
        </div>
      </div>
    </div>
  </section>
}
