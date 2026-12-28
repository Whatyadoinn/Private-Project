import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Reveal from "../components/Reveal";
import Newsletter from "../components/Newsletter";
import { fadeUpItem, staggerParent } from "../motion";
import { getAllImages } from "../data/products";
import { useShop } from "../store";
import { ArrowRight, Gem, Hand, Shield, Sparkle, Truck } from "../components/icons";

const ICONS = { truck: Truck, shield: Shield, gem: Gem, sparkle: Sparkle };

export default function About() {
  const images = getAllImages();
  const { site } = useShop();

  return (
    <>
      {/* ---------- HERO ---------- */}
      <section className="about-hero">
        <div className="hero-bg" style={{ backgroundImage: `url(${images.herit})` }} />
        <div className="hero-overlay" />
        <div className="container">
          <motion.div className="about-hero-content" variants={staggerParent} initial="hidden" animate="show">
            <motion.div className="eyebrow" variants={fadeUpItem}>
              Est. 1984 · Amritsar
            </motion.div>
            <motion.h1 variants={fadeUpItem}>
              Three generations.
              <br />
              <em>One obsession.</em>
            </motion.h1>
            <motion.p variants={fadeUpItem}>
              ZARMAHÉ began at a single bench in Hall Bazaar, Amritsar. Our pieces are made by hand and sent
              across India and beyond — and the same family still signs off every setting.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ---------- STORY ---------- */}
      <section className="section band-ivory about-story">
        <div className="container">
          <Reveal className="story">
            <div className="story-label">Our Story</div>
            <div>
              <p className="story-lead">
                In 1984, our grandfather set one rule at his bench: if a piece is not good enough for your own
                daughter, it does not leave the room.
              </p>
              <div className="story-body">
                <p>
                  We grew up sweeping gold dust from the workshop floor. We watched our father melt old wedding
                  jewellery into new bands, and learned that gold has no end — only chapters. That is how ZARMAHÉ
                  still works: slow, careful, and by hand.
                </p>
                <p>
                  Every necklace, jhumki and tikka is designed under one roof in Amritsar. Our artisans set stones with
                  tools that belonged to their grandfathers, and we test each clasp a hundred times before it is
                  boxed. Nothing is rushed. Nothing is outsourced to a factory.
                </p>
                <p>
                  Today the maison is run by the third generation, with the same rule — and a second one added: the
                  planet that gave us the gold deserves to see it recycled. So we melt, refine and remade, again and
                  again.
                </p>
              </div>

              <div className="stat-band">
                <div>
                  <strong>1984</strong>
                  <span>Founded in Amritsar</span>
                </div>
                <div>
                  <strong>40+</strong>
                  <span>Master artisans</span>
                </div>
                <div>
                  <strong>7-Day</strong>
                  <span>Easy returns</span>
                </div>
                <div>
                  <strong>Free</strong>
                  <span>Shipping over ₹2,500</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- VALUES ---------- */}
      <section className="section" style={{ paddingTop: 30 }}>
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div className="eyebrow">What We Believe</div>
              <h2 className="section-title">
                The ZARMAHÉ <em>way</em>
              </h2>
            </div>
          </Reveal>
          <div className="values-grid">
            {site.values.map((v, i) => (
              <Reveal key={`${v.number}-${i}`} delay={i * 90}>
                <div className="value-card">
                  <span className="value-num">{v.number}</span>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- ATELIER SPLIT ---------- */}
      <section className="section" style={{ paddingTop: 30 }}>
        <div className="container">
          <div className="editorial">
            <Reveal className="editorial-media">
              <div className="editorial-frame" />
              <img src={images.hands} alt="Gold rings and chains from the ZARMAHÉ atelier" loading="lazy" />
              <div className="editorial-tag">
                <strong>11</strong>
                <span>Pairs of hands per piece</span>
              </div>
            </Reveal>
            <Reveal className="editorial-body" delay={120}>
              <div className="eyebrow">The Bench</div>
              <h2 className="section-title">
                Where every piece <em>begins</em>
              </h2>
              <p>
                Wax, flame, file, polish. The first drawing of a piece happens in pencil, the next one in wax, and
                the last one in gold. Our designers work beside our artisans — so an idea can go from paper to a
                finished necklace without leaving the building.
              </p>
              <ul className="feature-list">
                <li>
                  <Hand />
                  <div>
                    <b>Designed and made in-house</b>
                    <small>No third-party factories. No mass production.</small>
                  </div>
                </li>
                <li>
                  <Gem />
                  <div>
                    <b>Trusted materials</b>
                    <small>Pearls, crystals and semi-precious stones, checked by hand and set in gold-plated brass.</small>
                  </div>
                </li>
              </ul>
              <Link to="/collections" className="link-arrow">
                Shop the Collection <ArrowRight style={{ width: 15, height: 15 }} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------- PROMISE ---------- */}
      <section className="section band-ivory promise-band">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div className="eyebrow">Our Promise</div>
              <h2 className="section-title">
                Looked after, <em>for life</em>
              </h2>
            </div>
          </Reveal>
          <div className="promise-grid">
            {site.promises.map((pr, i) => {
              const Icon = ICONS[pr.icon] || Sparkle;
              return (
                <Reveal key={`${pr.title}-${i}`} delay={i * 80}>
                  <div className="promise-item">
                    <div className="promise-icon">
                      <Icon />
                    </div>
                    <h3>{pr.title}</h3>
                    <p>{pr.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="cta-band">
        <Reveal>
          <div className="script-accent">your piece awaits</div>
          <div className="eyebrow">Visit the House of ZARMAHÉ</div>
          <h2>
            Find the one that feels <em style={{ color: "var(--gold-light)", fontStyle: "italic" }}>like you</em>.
          </h2>
                        <p>Explore the collection, or write to our concierge for a private appointment.</p>
          <div className="cta-actions">
            <Link to="/collections" className="btn btn-gold">
              Explore the Collection
            </Link>
            <a href="mailto:concierge@zarmahe.example" className="btn btn-outline">
              Book an Appointment
            </a>
          </div>
        </Reveal>
      </section>

      <Newsletter />
    </>
  );
}
