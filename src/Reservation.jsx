import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import './reservation.css'

const partyNames = ['One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty']
const hours = Array.from({length:10}, (_, i) => i + 1)
const minutes = Array.from({length:12}, (_, i) => String(i * 5).padStart(2, '0'))

function bookingWeek() {
  const local = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata', day:'numeric', month:'numeric', year:'numeric'}).format(new Date())
  const [day,month,year] = local.split('/').map(Number)
  return Array.from({length:7}, (_, i) => {
    const date = new Date(Date.UTC(year, month - 1, day + i))
    const format = options => date.toLocaleDateString('en-GB', {timeZone:'UTC', ...options})
    return {id:date.toISOString().slice(0,10), day:date.getUTCDate(), weekday:format({weekday:'short'}),
      label:format({weekday:'short', month:'short', day:'numeric'})}
  })
}

function TableCard({guests, date, time}) {
  return <div className="booking-tableau" aria-hidden="true">
    <div className="booking-room" />
    <div className="booking-imprint"><b>folks</b><span>Pub &amp; Brewery</span></div>
    <div className="booking-stage">
      <div className="booking-contact-shadow" />
      <div className="booking-parallax"><div className="booking-tent">
        <div className="tent-side tent-left" /><div className="tent-side tent-right" />
        <div className="tent-front"><div className="tent-print">
          <span>Table for</span><b>{partyNames[guests-1]}</b><small>{date} · {time}</small>
        </div></div>
        <div className="tent-back"><div className="tent-print"><span>Folks Pub &amp; Brewery</span><b>Agra</b><small>M.G. Road · Civil Lines</small></div></div>
      </div></div>
    </div>
    <span className="booking-location">M.G. Road <i /> Agra</span>
  </div>
}

export default function Reservation() {
  const root = useRef(null)
  const reviewTitle = useRef(null)
  const reviewButton = useRef(null)
  const [open, setOpen] = useState(false)
  const [review, setReview] = useState(false)
  const [week, setWeek] = useState(bookingWeek)
  const [day, setDay] = useState(week[0].id)
  const [guests,setGuests] = useState(2)
  const [hour,setHour] = useState(7)
  const [minute,setMinute] = useState('00')
  const [name,setName] = useState('')
  const [phone,setPhone] = useState('')
  const date = week.find(d => d.id === day) || week[0]
  const time = hour + ':' + minute + ' PM'

  useLayoutEffect(() => {
    const node = root.current
    function enter() {
      const days = bookingWeek()
      setWeek(days)
      setDay(old => days.some(d => d.id === old) ? old : days[0].id)
      setReview(false)
      setOpen(true)
      node.querySelector('.booking-scroll').scrollTop = 0
    }
    const leave = () => setOpen(false)
    node.addEventListener('reservation:open', enter)
    node.addEventListener('reservation:close', leave)
    return () => {
      node.removeEventListener('reservation:open', enter)
      node.removeEventListener('reservation:close', leave)
    }
  }, [])

  useLayoutEffect(() => {
    if (!open) return
    const media = gsap.matchMedia(root.current)
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({defaults:{ease:'power3.out'}})
        .from('.booking-room', {scale:1.075, duration:.85}, 0)
        .from('.booking-stage', {rotationX:-50, y:30, opacity:0, transformOrigin:'50% 95%', duration:.72}, .05)
        .from('.booking-reveal', {y:10, opacity:0, stagger:.045, duration:.32, clearProps:'transform,opacity'}, .06)
    })
    media.add('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)', () => {
      const scene = root.current.querySelector('.booking-tableau')
      const paper = scene.querySelector('.booking-parallax')
      const tilt = gsap.quickTo(paper, 'rotationY', {duration:.36,ease:'power2.out'})
      const lift = gsap.quickTo(paper, 'rotationX', {duration:.36,ease:'power2.out'})
      function move(e) {
        const r = scene.getBoundingClientRect()
        tilt(14 * ((e.clientX-r.left)/r.width-.5))
        lift(-10 * ((e.clientY-r.top)/r.height-.5))
      }
      const reset = () => { tilt(0); lift(0) }
      scene.addEventListener('pointermove',move)
      scene.addEventListener('pointerleave',reset)
      return () => {scene.removeEventListener('pointermove',move); scene.removeEventListener('pointerleave',reset)}
    })
    return () => media.revert()
  }, [open])

  useLayoutEffect(() => {
    if (!open) return
    const media = gsap.matchMedia(root.current)
    media.add('(prefers-reduced-motion:no-preference)', () => {
      const tent = root.current.querySelector('.booking-tent')
      const tween = gsap.fromTo(tent, {rotationY:review ? -16 : 164}, {rotationY:review ? 164 : -16,duration:.72,ease:'power2.inOut'})
      if (!review && !reviewButton.current?.matches(':focus')) tween.progress(1)
      if (review) gsap.from('.booking-review > *', {y:8, opacity:0, stagger:.045, duration:.3, clearProps:'opacity,transform'})
    })
    return () => media.revert()
  }, [open, review])

  useLayoutEffect(() => {
    if (open && review) reviewTitle.current.focus({preventScroll:true})
  }, [open, review])

  const submit = e => {
    e.preventDefault()
    setReview(true)
    root.current.querySelector('.booking-scroll').scrollTop = 0
  }
  return <div ref={root} className="modal-overlay" id="reservation-modal" role="dialog" aria-modal="true" aria-labelledby="reservation-title" inert>
    <div className="modal-backdrop" />
    <div className="modal-panel booking-panel">
      <button type="button" className="modal-close booking-close" aria-label="Close reservation">×</button>
      <div className="booking-scroll"><div className="booking-layout">
        {open && <TableCard guests={guests} date={date.label} time={time} />}
        <div className="booking-sheet">
          <header className="booking-reveal booking-heading"><p>Table reservations</p>
            <h2 id="reservation-title">Book a <em>table.</em></h2>
          </header>
          {review ? <div className="booking-review">
            <h3 tabIndex="-1" ref={reviewTitle}>Confirm with the taproom</h3>
            <p>Call Folks to check availability and confirm these details.</p>
            <dl>{[['Guest',name],['Phone',phone],['Party size',guests],['Date',date.label],['Arrival',time]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <a className="booking-submit" href="tel:+917303690721">Call +91 73036 90721 <span aria-hidden="true">↗</span></a>
            <button type="button" className="booking-edit" onClick={()=>{setReview(false);requestAnimationFrame(()=>reviewButton.current?.focus())}}>Edit reservation details</button>
          </div> : <form onSubmit={submit}>
            <div className="booking-reveal booking-party"><div><h3>Party size</h3><small>1–20 guests</small></div>
              <div className="booking-stepper">
                <button type="button" aria-label="Remove one guest" disabled={guests<=1} onClick={()=>setGuests(v=>v-1)}>−</button>
                <output aria-label="Guests">{guests}</output>
                <button type="button" aria-label="Add one guest" disabled={guests>=20} onClick={()=>setGuests(v=>v+1)}>+</button>
              </div>
            </div>
            <fieldset className="booking-reveal booking-dates"><legend>Choose a date</legend>
              <div>{week.map(d=><label key={d.id}><input type="radio" name="booking-date" aria-label={d.label} checked={day===d.id} onChange={()=>setDay(d.id)} /><span>{d.weekday}<b>{d.day}</b></span></label>)}</div>
            </fieldset>
            <fieldset className="booking-reveal booking-time"><legend>Arrival time</legend>
              <div><label><span>Hour</span><select aria-label="Arrival hour" value={hour} onChange={e=>setHour(Number(e.target.value))}>{hours.map(h=><option key={h} value={h}>{h} PM</option>)}</select></label>
              <label><span>Minutes</span><select aria-label="Arrival minutes" value={minute} onChange={e=>setMinute(e.target.value)}>{minutes.map(m=><option key={m}>{m}</option>)}</select></label></div>
              <small>Happy hours, 1–7 pm · Buy 2 beers, get 1 free.</small>
            </fieldset>
            <div className="booking-reveal booking-details">
              <label>Guest name<input autoComplete="name" name="name" required pattern=".*\S.*" placeholder="Full name" value={name} onChange={e=>setName(e.target.value)} /></label>
              <label>Phone number<input type="tel" name="phone" autoComplete="tel" required pattern=".*\S.*" placeholder="Contact number" value={phone} onChange={e=>setPhone(e.target.value)} /></label>
            </div>
            <div className="booking-reveal booking-action"><button ref={reviewButton} className="booking-submit" type="submit">Review reservation <span aria-hidden="true">→</span></button>
              <small>Confirm availability by phone with the taproom.</small></div>
          </form>}
        </div>
      </div></div>
    </div>
  </div>
}
