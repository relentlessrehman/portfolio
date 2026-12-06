import { Link } from '@tanstack/react-router'
import { SplitHeading } from '../SplitHeading'

const EDUCATION_ITEMS = [
  {
    degree: 'BS Computer Science',
    place: 'NUST SEECS, Islamabad',
    period: '2025 - 2029',
  },
  {
    degree: 'F.Sc Pre-Engineering',
    place: 'Punjab College',
    period: '2023 - 2025',
  },
  {
    degree: 'Matriculation',
    place: 'Completed',
    period: '2023',
  },
] as const

export function AboutSection() {
  return (
    <section className="beat" id="about">
      <div className="v3-wrap full-interact">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <SplitHeading size="md" text="About" />
          <Link className="repo-link hi" to="/about">
            Full profile →
          </Link>
        </div>

        <div className="about-grid">
          <div className="about-story r" style={{ ['--d' as string]: '0.2s' }}>
            <p>
              I’m Abdul Rehman, a Computer Science student at NUST SEECS with a
              strong interest in software engineering, product development, and
              systems.
            </p>
            <p>
              I enjoy working at the intersection of technology and real-world
              problems, from building software products and exploring search
              systems to developing tools that make everyday tasks simpler.
            </p>
            <p>
              Alongside my academic journey, I founded Stayza, where I work on
              product architecture, engineering, and bringing software into
              real-world use.
            </p>
            <p>
              I’m particularly interested in understanding how things work
              beneath the surface, learning new technologies, and turning ideas
              into practical, usable products.
            </p>
          </div>

          <div className="about-edu r" style={{ ['--d' as string]: '0.26s' }}>
            <span className="col-h">Education</span>
            {EDUCATION_ITEMS.map((item) => (
              <div className="rw" key={item.degree}>
                <div>
                  <b>{item.degree}</b>
                  <small>{item.place}</small>
                </div>
                <span className="rw-yr">{item.period}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
