import { TubesBackground } from '#/components/ui/neon-flow'

const HERO_TUBE_COLORS = ['#e07a47', '#b45309', '#f5dfd2']
const HERO_LIGHT_COLORS = ['#f59e0b', '#e07a47', '#fde68a', '#9a3c16']

export function IntroSection() {
  return (
    <section className="beat hero-portrait-beat on" id="b0">
      <div className="hero-copper-glow" aria-hidden="true" />

      <div className="hero-tubes-layer">
        <TubesBackground
          colors={HERO_TUBE_COLORS}
          lightColors={HERO_LIGHT_COLORS}
          lightIntensity={135}
          bloomStrength={0.58}
          enableClickInteraction
        />
      </div>

      <div className="hero-giant-name" aria-hidden="true">
        ABDUL REHMAN
      </div>

      <div className="hero-portrait-wrap">
        <picture>
          <source srcSet="/film/hero-portrait-1200.avif" type="image/avif" />
          <source srcSet="/film/hero-portrait-1200.webp" type="image/webp" />
          <img
            src="/film/hero-portrait-1200.webp"
            alt="Abdul Rehman"
            width={1093}
            height={1439}
            loading="eager"
            decoding="async"
            fetchPriority="high"
          />
        </picture>
      </div>

      <div className="hero-floor-vignette" aria-hidden="true" />

      <div className="hero-flanks">
        <div className="hero-statement">
          <span className="hero-statement-bar" aria-hidden="true" />
          <h1 className="hero-headline">
            I turn complex problems into products people can use.
          </h1>
        </div>

        <aside className="hero-aside" aria-label="Introduction">
          <span className="hero-aside-rule" aria-hidden="true" />
          <p className="hero-bio">
            I’m Abdul Rehman, a computer science student, founder, and software
            engineer interested in building useful products, exploring systems,
            and solving real-world problems through technology.
          </p>
        </aside>
      </div>
    </section>
  )
}
