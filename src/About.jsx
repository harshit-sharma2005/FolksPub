export default function About() {
  return <>
<section id="about">
        <div className="about-container">
            <div className="about-images">
                <div className="about-img-main scroll-reveal">
                    <img loading="lazy" src="images/real-interior-bar.jpg"
                        alt="Folks Pub rustic interior with vintage photo wall and bar" />
                </div>
                <div className="about-img-accent scroll-reveal">
                    <img loading="lazy" src="images/real-wall-decor.jpg" alt="Wall with sports photos and license plates" />
                </div>
                <div className="about-badge scroll-reveal">
                    <span className="badge-number">1<sup>st</sup></span>
                    <span className="badge-text">Brewery<br />in Agra</span>
                </div>
            </div>
            <div className="about-text">
                <p className="section-tag scroll-reveal">Our Story</p>
                <h2 className="section-title scroll-reveal">Where Great Beer<br />Meets <span className="text-accent">Great
                        Vibes</span></h2>
                <p className="about-desc scroll-reveal">
                    Nestled in the heart of Agra, <strong>Folks Pub</strong> isn't just a brewery — it's a feeling.
                    As the city's very first brewery, we pioneered the craft beer culture in the city of the Taj,
                    bringing world-class brewing right to your glass.
                </p>
                <p className="about-desc scroll-reveal">
                    Step inside and let the cozy, dingy atmosphere wrap around you like an old friend.
                    Exposed brick walls adorned with vintage sports memorabilia, license plates from
                    across the world, warm Edison lights, and the aroma of freshly brewed beer — this is
                    a place where you can forget all your tensions, one sip at a time.
                </p>
                <div className="about-stats scroll-reveal">
                    <div className="stat">
                        <span className="stat-number" data-count="6">6</span><span className="stat-plus">+</span>
                        <span className="stat-label">Craft Beers</span>
                    </div>
                    <div className="stat">
                        <span className="stat-number" data-count="50">50</span><span className="stat-plus">+</span>
                        <span className="stat-label">Menu Items</span>
                    </div>
                    <div className="stat">
                        <span className="stat-number" data-count="1000">1000</span><span className="stat-plus">+</span>
                        <span className="stat-label">Happy Folks</span>
                    </div>
                </div>
            </div>
        </div>
    </section>
  </>
}
