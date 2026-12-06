import Visit from './Visit'

const gallery = [
  { photo: 'real-interior-screen.jpg', caption: 'The taproom', alt: 'The main taproom with a big screen and amber lights' },
  { photo: 'real-interior-bar.jpg', caption: 'At the bar', alt: 'A brick-lined bar with vintage framed photographs' },
  { photo: 'real-bar-counter.jpg', caption: 'Bar counter', alt: 'Tall stools at the polished wooden bar' },
  { photo: 'real-curry.jpg', caption: 'Signature curry', alt: 'A serving of the house curry' },
  { photo: 'real-interior-lounge.jpg', caption: 'The lounge', alt: 'Tables set for an evening in the lounge' },
]

export default function Venue() {
  return <>
    <section id="gallery" aria-labelledby="gallery-title">
      <div className="section-container">
        <header className="section-header">
          <p className="section-tag">Gallery</p>
          <h2 className="section-title" id="gallery-title">A glimpse <em className="text-accent">inside.</em></h2>
        </header>
        <div className="gallery-grid">
          {gallery.map(({ photo, caption, alt }) => (
            <figure key={photo} className="gallery-item">
              <img loading="lazy" decoding="async" src={'images/' + photo} alt={alt} />
              <figcaption>{caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
    <section id="quote" aria-label="From the Folks family">
      <div className="quote-bg" aria-hidden="true"><div className="quote-overlay" /></div>
      <div className="quote-content">
        <span className="quote-icon" aria-hidden="true">“</span>
        <blockquote>Come for the beer, stay for the vibes. <br />At Folks, every evening turns into a celebration.</blockquote>
        <p className="quote-attribution">— The Folks Family</p>
      </div>
    </section>
    <Visit />
  </>
}

export function Footer() {
  return <footer id="footer">
    <div className="footer-container">
      <div className="footer-top">
        <div className="footer-brand">
          <a className="footer-logo" href="#hero" aria-label="Folks Pub and Brewery home">
            <span className="logo-mark"><span className="logo-script">folks</span><span className="logo-label">
              <span>PUB</span><span className="logo-divider" /><span>BREWERY</span>
            </span></span>
          </a>
          <p className="footer-tagline">Agra's First Brewery — We Brew Memories</p>
        </div>
        <div className="footer-links-group">
          <h3>Explore</h3>
          <ul><li><a href="#about">Our Story</a></li><li><a href="#brews">Brews</a></li><li><a href="#menu">Menu</a></li><li><a href="#gallery">Gallery</a></li></ul>
        </div>
        <div className="footer-links-group">
          <h3>Get in touch</h3>
          <ul><li><a href="#visit">Visit us</a></li><li><a href="mailto:hello@folkspub.in">Email the pub</a></li>
            <li><a href="https://instagram.com/folkspubagra" target="_blank" rel="noopener noreferrer">Instagram ↗</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom"><p>© 2026 Folks Pub, Agra. All rights reserved.</p><p className="footer-legal">Drink responsibly. Must be 21+ to consume alcohol.</p></div>
    </div>
  </footer>
}
