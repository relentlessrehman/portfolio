import { Link } from '@tanstack/react-router'
import { SplitHeading } from '../SplitHeading'

const EXPERIENCE_ITEMS = [
  {
    title: 'Founder, Stayza',
    period: '2026 - Present',
    detail:
      'Building student accommodation infrastructure for Pakistan, leading product strategy, software architecture, backend engineering, and property-owner operations.',
  },
  {
    title: 'Technical Contributor, GDGoC NUST (Learn-your-own-x)',
    period: '2026 - 2027',
    detail:
      'Developing hands-on learning modules focused on systems engineering and practical technical education.',
  },
] as const

const RECOGNITION_ITEMS = [
  {
    title: 'Top 55: PIEAS National Science Talent Contest',
    detail: 'National finalist ranking in scientific aptitude and problem solving.',
  },
  {
    title: '99.32 Percentile: PIEAS Entry Test',
    detail: 'Scored in the 99.32 percentile on the national PIEAS admission exam.',
  },
  {
    title: 'Winner: STEM Competition, University of Agriculture Faisalabad',
    detail: 'Recognized for first-place performance in a national STEM competition.',
  },
  {
    title: 'Google Antigravity National Hackathon (Participant)',
    detail: 'Developed Raabta AI, a multilingual service marketplace prototype.',
  },
  {
    title: 'GDGoC NUST x Capital Youth Expo 2026',
    detail: 'FinTech track innovation sprint with DukaanOS.',
  },
] as const

export function ExperienceRecognitionSection() {
  return (
    <section className="beat" id="experience">
      <div className="v3-wrap full-interact">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <SplitHeading size="md" text="Experience & Recognition" />
            <p className="v3-lede r" style={{ ['--d' as string]: '0.18s' }}>
              Experiences, collaborations, and milestones that have shaped my
              journey in technology and product development.
            </p>
          </div>
          <Link className="repo-link hi" to="/experience">
            Full timeline →
          </Link>
        </div>

        <div className="cols-2">
          <div className="r" style={{ ['--d' as string]: '0.22s' }}>
            <span className="col-h">Experience</span>
            {EXPERIENCE_ITEMS.map((item) => (
              <div className="rw" key={item.title}>
                <div>
                  <b>{item.title}</b>
                  <small>{item.detail}</small>
                </div>
                <span className="rw-yr">{item.period}</span>
              </div>
            ))}
          </div>

          <div className="r" style={{ ['--d' as string]: '0.28s' }}>
            <span className="col-h">Recognition</span>
            {RECOGNITION_ITEMS.map((item) => (
              <div className="rw" key={item.title}>
                <div>
                  <b>{item.title}</b>
                  <small>{item.detail}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
