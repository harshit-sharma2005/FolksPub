import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import menu from './menu.json'
import './book.css'

const photographs = [
  ['real-food-beer.jpg', 'Lunch at Folks'], ['real-dining.png', 'The dining room'],
  ['real-bar-counter.jpg', 'At the bar'], ['real-curry.jpg', 'The house curry'],
]
const pages = menu.flatMap((category, c) =>
  Array.from({length: Math.ceil(category.items.length / 5)}, (_, i) => ({
    category, items: category.items.slice(i * 5, (i + 1) * 5), photo: photographs[(c + i) % photographs.length],
  }))
)
const strips = Array.from({length: 20}, (_, i) => i)
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function Leaf({ page }) {
  const { category, items } = pages[page]
  return <article className="menu-leaf">
    <div className="leaf-imprint">Folks Pub &amp; Brewery</div>
    <h3>{category.title}</h3>
    <ul>{items.map(item => <li key={item.name}>
      <span role="img" aria-label={{ veg: 'Vegetarian', nonveg: 'Non-vegetarian', egg: 'Egg' }[item.diet]} className={item.diet + '-indicator'} />
      <div><strong>{item.name}</strong>{item.notes && <small>{item.notes}</small>}</div><b>{item.price}</b>
    </li>)}</ul>
    <div className="folio">{page + 1} / {pages.length}</div>
  </article>
}

function Photo({ page }) {
  const [file, caption] = pages[page].photo
  return <figure className="photo-leaf">
    <img src={'images/' + file} alt={caption} loading="lazy" draggable="false" />
    <figcaption>{caption}</figcaption>
  </figure>
}

// Each narrow strip is tangent to the same curved sheet. Integrating the
// tangents keeps adjacent edges joined and the first edge fixed to the spine.
function Curl({ turn, narrow, finish }) {
  const surface = useRef(null)
  useLayoutEffect(() => {
    const sheet = surface.current
    const parts = Array.from(sheet.children)
    let width = sheet.clientWidth
    const draw = () => {
      sheet.style.setProperty('--leaf-width', width + 'px')
      const t = turn.forward ? turn.amount : 1 - turn.amount
      const lift = Math.sin(Math.PI * t)
      const rest = narrow ? 0 : 2.5 * Math.PI / 180
      let x = 0, z = .8
      for (let i = 0; i < parts.length; i++) {
        const u = (i + .5) / parts.length
        const angle = -rest - (Math.PI - 2 * rest) * t - lift * (u - .38) * 1.92
        parts[i].style.transform = 'translate3d(' + x + 'px,0,' + z + 'px) rotateY(' + angle + 'rad)'
        parts[i].style.setProperty('--shade', Math.min(.46, .39 * lift * (.25 + .75 * Math.abs(Math.sin(angle)))))
        x += Math.cos(angle) * width / parts.length
        z -= Math.sin(angle) * width / parts.length
      }
      sheet.style.setProperty('--lift',lift)
      sheet.style.setProperty('--shadow-scale',Math.cos(Math.PI * t))
    }
    const resize = new ResizeObserver(() => { width = sheet.clientWidth; draw() })
    resize.observe(sheet)
    let tween
    turn.draw = draw
    turn.settle = commit => {
      tween?.kill()
      const end = commit ? 1 : 0
      tween = gsap.to(turn, { amount: end, duration: .18 + .62 * Math.abs(end - turn.amount),
        ease: 'power2.inOut', onUpdate: draw, onComplete: () => finish(turn,commit) })
    }
    draw()
    if (!turn.dragging) turn.settle(true)
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const skip = () => { if (motion.matches) finish(turn,true) }
    motion.addEventListener('change',skip)
    return () => { resize.disconnect(); tween?.kill(); motion.removeEventListener('change',skip) }
  }, [turn, finish, narrow])

  const front = turn.forward ? turn.from : turn.to
  const back = turn.forward ? turn.to : turn.from
  return <div ref={surface} className="curl-sheet" aria-hidden="true" inert>
    {strips.map(i => <div className="curl-strip" key={i}>
      <div className="curl-face"><div className="curl-print" style={{'--offset':-i/strips.length}}>
        {narrow ? <Leaf page={front}/> : <Photo page={front}/>}
      </div></div>
      <div className="curl-face curl-verso"><div className="curl-print" style={{'--offset':-(strips.length-1-i)/strips.length}}>
        <Leaf page={back}/>
      </div></div>
    </div>)}
  </div>
}

export default function MenuBook() {
  const [page,setPage] = useState(0)
  const [turn,setTurn] = useState(null)
  const active = useRef(null)
  const book = useRef(null)
  const drag = useRef(null)
  const wheelGesture = useRef({lastEvent:0,sum:0,used:false})
  const [narrow,setNarrow] = useState(() => matchMedia('(max-width: 760px)').matches)
  useEffect(() => {
    const query = matchMedia('(max-width: 760px)')
    const change = () => setNarrow(query.matches)
    query.addEventListener('change',change)
    return () => query.removeEventListener('change',change)
  }, [])
  const finish = useCallback((action, commit) => {
    if (action !== active.current) return
    if (commit) setPage(action.to)
    active.current = null
    setTurn(null)
  }, [])
  const go = useCallback((to, dragging = false) => {
    if (to < 0 || to >= pages.length) return
    if (to === page) { active.current?.settle?.(false); return }
    if (reduced()) { if (!dragging) setPage(to); return }
    const action = {from:page,to,forward:to>page,amount:0,dragging}
    active.current = action
    setTurn(action)
    return action
  }, [page])

  useEffect(() => {
    const node = book.current
    const gesture = wheelGesture.current
    function wheel(event) {
      if (event.ctrlKey || event.deltaY === 0 || Math.abs(event.deltaX)>Math.abs(event.deltaY)) return
      const rect = node.getBoundingClientRect()
      if (rect.top > innerHeight * .45 || rect.bottom < innerHeight * .56) return
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1)
      const next = page + Math.sign(delta)
      if (next < 0 || next >= pages.length) return
      if (performance.now()-gesture.lastEvent > 150) { gesture.used=false; gesture.sum=0 }
      gesture.lastEvent = performance.now()
      event.preventDefault()
      if (active.current || gesture.used) return
      gesture.sum += delta
      if (Math.abs(gesture.sum) >= 36) { gesture.used=true; go(next) }
    }
    node.addEventListener('wheel',wheel,{passive:false})
    return () => node.removeEventListener('wheel',wheel)
  }, [go,page])

  function down(e) {
    if (e.button !== 0 || !e.isPrimary || active.current) return
    const rect = book.current.getBoundingClientRect()
    drag.current = {x:e.clientX,y:e.clientY,width:rect.width/(narrow?1:2),right:e.clientX>rect.left+rect.width/2}
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e) {
    const d = drag.current
    if (!d) return
    const dx = e.clientX-d.x, dy = e.clientY-d.y
    if (!d.action) {
      if (Math.abs(dx)<8 || Math.abs(dy)>Math.abs(dx)) return
      d.direction = dx<0?1:-1
      if (reduced()) return
      d.action = go(page+d.direction,true)
    }
    if (d.action) {
      d.action.amount = gsap.utils.clamp(0,1,-dx*d.direction/d.width)
      d.action.draw?.()
    }
  }
  function up(e,cancelled) {
    const d = drag.current
    drag.current = null
    if (!d) return
    const dx=e.clientX-d.x
    if (d.action) d.action.settle?.(!cancelled && d.action.amount>.10)
    else if (!cancelled && Math.abs(e.clientY-d.y)<32) {
      if (Math.abs(dx)>35) go(page+(dx<0?1:-1))
      else if (Math.abs(dx)<8) go(page+(d.right?1:-1))
    }
  }

  const left = turn ? (turn.forward ? turn.from : turn.to) : page
  const right = turn ? (turn.forward ? turn.to : turn.from) : page
  const target = turn?.to ?? page
  return <section id="menu"><div className="section-container">
    <header className="section-header"><p className="section-tag">Our menu</p><h2 className="section-title">From the <em className="text-accent">Kitchen</em></h2></header>
    <div className="book-tools"><label>Category <select value={pages[target].category.id} onChange={e=>go(pages.findIndex(p=>p.category.id===e.target.value))}>
      {menu.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label>
      <div className="page-arrows"><button className="round-arrow" aria-label="Previous menu page" disabled={!target} onClick={()=>go(target-1)}>←</button><span aria-live="polite">Page {target+1} of {pages.length}</span><button className="round-arrow" aria-label="Next menu page" disabled={target===pages.length-1} onClick={()=>go(target+1)}>→</button></div>
    </div>
    <div className="book-desk"><div className="menu-book" ref={book} role="region" aria-label="Menu book. Drag, scroll, or use the left and right arrow keys." tabIndex="0"
      onPointerDown={down} onPointerMove={move} onPointerUp={e=>up(e,false)} onPointerCancel={e=>up(e,true)}
      onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(target+(e.key==='ArrowRight'?1:-1))}}}>
      <div className="book-page"><Leaf page={narrow ? right : left}/>
        {turn && <div aria-hidden="true" inert className="book-measure"><Leaf page={narrow ? left : right}/></div>}
      </div>
      {!narrow && <div className="book-picture"><Photo page={right}/></div>}
      {turn && <Curl turn={turn} narrow={narrow} finish={finish}/>}
    </div></div>
    <p className="book-instruction">Scroll or drag to turn the page</p>
    <div className="menu-tax-note">
      <span><i className="veg-indicator" /> Veg</span>
      <span><i className="nonveg-indicator" /> Non-Veg</span>
      <span><i className="egg-indicator" /> Egg</span>
      <span>Prices exclude government taxes.</span>
    </div>
  </div></section>
}
