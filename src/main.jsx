import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Hero, { Loader } from './Hero'
import MenuBook from './MenuBook'
import Brews from './Brews'
import About from './About'
import Venue, { Footer } from './Venue'
import { usePageMotion } from './motion'
import OrderDialogs from './OrderDialogs'
import { bindOrderControls } from './orderControls'
import '../styles.css'
import './experience.css'

const links = [['hero', 'Home'], ['brews', 'Brews'], ['about', 'Our Story'], ['menu', 'Menu'], ['gallery', 'Gallery'], ['visit', 'Visit Us']]

function Navigation() {
  const toggle = useRef(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('hero')
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    let frame = 0
    function update() {
      frame = 0
      setScrolled(window.scrollY > 60)
      const threshold = Math.min(180, window.innerHeight * .4)
      const current = links.findLast(([id]) => document.getElementById(id)?.getBoundingClientRect().top <= threshold)
      setActive(current?.[0] || 'hero')
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])
  useEffect(() => {
    if (!open) return
    const closeOnEscape = event => {
      if (event.key === 'Escape') { setOpen(false); toggle.current.focus() }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open])
  return <nav id="navbar" aria-label="Main navigation" className={open || scrolled ? 'scrolled' : ''}><div className="nav-container">
    <a href="#hero" className="nav-logo" aria-label="Folks Pub and Brewery home"><div className="logo-mark"><span className="logo-script">folks</span><div className="logo-label"><span>PUB</span><span className="logo-divider" /><span>BREWERY</span></div></div></a>
    <ul className={'nav-links' + (open ? ' open' : '')} id="navLinks" onClickCapture={() => setOpen(false)}>
      {links.map(([id,label]) => <li key={id}><a className={'nav-link' + (active === id ? ' active' : '')} aria-current={active === id ? 'location' : undefined} href={'#' + id}>{label}</a></li>)}
      <li><a href="#" className="nav-link" data-modal="takeaway-modal">Takeaway</a></li>
      <li className="mobile-reserve-item"><a href="#" className="nav-link nav-link-reserve" data-modal="reservation-modal">Reserve a Table</a></li>
    </ul>
    <a className="nav-cta" href="#" data-modal="reservation-modal">Reserve a Table</a>
    <button ref={toggle} className={'hamburger' + (open ? ' active' : '')} aria-controls="navLinks" aria-expanded={open} aria-label="Toggle navigation menu" onClick={() => setOpen(!open)}><span /><span /><span /></button>
  </div></nav>
}

function HappyHours() {
  const [visible, setVisible] = useState(true)
  return visible && <aside className="happy-hours-banner" aria-label="Happy hours"><div className="happy-hours-inner">
    <strong>Happy hours</strong><span>1 pm – 7 pm daily</span><span className="happy-hours-offer">Buy 2 beers, get 1 free.</span>
    <button className="happy-hours-close" aria-label="Close banner" onClick={() => setVisible(false)}>×</button>
  </div></aside>
}

function App() {
  const main = useRef(null)
  const [ready, setReady] = useState(false)
  const finishLoading = useCallback(() => setReady(true), [])
  usePageMotion(main)
  useEffect(bindOrderControls, [])
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])
  return <>{!ready && <Loader onFinish={finishLoading} />}<Navigation /><main ref={main}><Hero ready={ready} /><Brews /><HappyHours /><About /><MenuBook /><Venue /></main><Footer /><OrderDialogs /></>
}

createRoot(document.getElementById('root')).render(<App />)

