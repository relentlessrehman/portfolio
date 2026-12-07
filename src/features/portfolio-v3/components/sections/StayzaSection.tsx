import { ProductShowcase } from '../ProductShowcase'

export function StayzaSection() {
  return (
    <ProductShowcase
      id="b3"
      sectionHeader={{
        title: 'Selected Work',
        subtitle:
          "Products I've taken from ideas to implementation, exploring different problems across software, engineering, and everyday life.",
      }}
      categoryLabel="01 · Student Accommodation Infrastructure"
      title="Stayza."
      description="Student accommodation infrastructure founded and led by CEO Abdul Rehman, connecting university students across Pakistan with verified hostels, shared flats, and private rooms built around discovery, verification, and live availability."
      special="Combines product engineering, trust infrastructure, and real-world marketplace operations to solve a persistent student housing problem with zero broker commission."
      stackLine="TypeScript · React · TanStack Start · Supabase · PostgreSQL · PostGIS"
      outcomes={[
        { value: '8 Cities', label: 'Covered across Pakistan' },
        { value: '260', label: 'Campuses mapped' },
        { value: '0%', label: 'Student broker commission' },
      ]}
      features={[
        {
          title: 'Direct owner connections',
          detail:
            'Students communicate directly with property owners without intermediaries.',
        },
        {
          title: 'Multi-level property verification',
          detail:
            'Owner identity checks, room walkthroughs, and on-site verification help establish listing credibility.',
        },
        {
          title: 'Availability confirmation',
          detail:
            'Property owners reconfirm available beds every 14 days to keep accommodation information current.',
        },
      ]}
      primaryAction={{
        label: 'Case study →',
        to: '/projects/$slug',
        slug: 'stayza',
      }}
      secondaryAction={{
        label: 'Visit stayza.pk ↗',
        externalHref: 'https://www.stayza.pk',
      }}
    />
  )
}
