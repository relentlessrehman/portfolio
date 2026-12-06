import { ProductShowcase } from '../ProductShowcase'

export function CampusFlowSection() {
  return (
    <ProductShowcase
      id="b6"
      categoryLabel="02 · University Schedule Assistant"
      title="CampusFlow."
      description="An intelligent, offline-first Android schedule assistant that transforms university timetables into actionable, real-time guidance on what class is happening now and where to go next."
      special="Goes beyond static timetable apps with time-aware scheduling, campus transition context, and reliable offline functionality."
      stackLine="TypeScript · React Native · Expo · Kotlin · SQLite · Supabase"
      outcomes={[
        { value: 'Offline', label: 'Local SQLite architecture' },
        { value: 'Widget', label: 'Android home screen' },
        { value: 'v1.0', label: 'Android beta' },
      ]}
      features={[
        {
          title: 'Time-aware scheduling',
          detail:
            'Automatically identifies current and upcoming classes, countdowns, and free periods.',
        },
        {
          title: 'Real-world schedule adaptation',
          detail:
            'Handles cancelled lectures, lab swaps, makeup classes, and walking time between campus buildings.',
        },
        {
          title: 'Guided timetable import',
          detail:
            'Turn timetable photos into structured, conflict-checked weekly schedules via guided JSON import.',
        },
      ]}
      primaryAction={{
        label: 'Case study →',
        to: '/projects/$slug',
        slug: 'campusflow',
      }}
      secondaryAction={{
        label: 'Get the APK ↗',
        externalHref: 'https://www.stayza.pk/campusflow',
      }}
    />
  )
}
