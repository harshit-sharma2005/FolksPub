import { useState } from 'react'

const street = '2/207B, Surya Nagar Crossing, M.G. Road'
const locality = 'Civil Lines, Agra'
const destination = encodeURIComponent('Folks Pub & Brewery, M.G. Road, Agra')
const directions = 'https://www.google.com/maps/dir/?api=1&destination=' + destination
const map = 'https://maps.google.com/maps?output=embed&hl=en&z=16&q=' + destination

export default function Visit() {
  const [showMap, setShowMap] = useState(false)

  return (
    <section id="visit" aria-labelledby="visit-title">
      <div className="section-container visit-layout">
        <div className="visit-info">
          <header className="visit-intro">
            <p className="section-tag">Visit us</p>
            <h2 id="visit-title">Meet us on<br /><em>M.G. Road.</em></h2>
          </header>
          <address className="visit-address">
            {street}<br />{locality}, Uttar Pradesh 282002
          </address>
          <div className="visit-actions">
            <a className="visit-directions" href={directions} target="_blank" rel="noopener noreferrer">
              Get directions <span aria-hidden="true">↗</span>
            </a>
            <button type="button" className="visit-reserve" data-modal="reservation-modal">
              Reserve a table
            </button>
          </div>
          <dl className="visit-details">
            <div><dt>Opening hours</dt><dd>Daily from 1 pm<br /><a href="tel:+917303690721">Call for closing time</a></dd></div>
            <div><dt>Contact</dt><dd><a href="tel:+917303690721">+91 73036 90721</a><br /><a href="mailto:hello@folkspub.in">hello@folkspub.in</a></dd></div>
          </dl>
          <a className="visit-social" href="https://instagram.com/folkspubagra" target="_blank" rel="noopener noreferrer">
            @folkspubagra <span aria-hidden="true">↗</span>
          </a>
        </div>
        <figure className="visit-view">
          <div className="visit-window" id="visit-view-content">
            <img className="visit-photo" loading="lazy" src="images/real-bar-counter.jpg"
              alt="High wooden stools lining the bar at Folks Pub" hidden={showMap} />
            {showMap && <iframe title="Map of Folks Pub & Brewery on M.G. Road in Agra"
              src={map} referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />}
          </div>
          <figcaption>
            <span>Folks Pub &amp; Brewery</span>
            <button type="button" className="visit-map-toggle" aria-controls="visit-view-content"
              onClick={() => setShowMap(value => !value)}>
              {showMap ? 'Show photo' : 'Show map'} <span aria-hidden="true">{showMap ? '↶' : '⌖'}</span>
            </button>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

