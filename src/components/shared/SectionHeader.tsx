import { cn } from '#/lib/utils'

interface SectionHeaderProps {
  /** Retained for prop compatibility across routes; omitted visually for clean editorial restraint */
  eyebrow?: string
  title: string
  description?: string
  className?: string
  /** Render the title as h1 (page-level, centered) or h2 (section-level, left-aligned) */
  as?: 'h1' | 'h2'
}

export function SectionHeader({
  title,
  description,
  className,
  as: Tag = 'h2',
}: SectionHeaderProps) {
  const isPageTitle = Tag === 'h1'

  return (
    <header
      className={cn(
        isPageTitle
          ? 'mx-auto mb-12 max-w-3xl text-center md:mb-16'
          : 'mb-8 max-w-2xl md:mb-10',
        className,
      )}
    >
      <Tag
        className={cn(
          'font-display font-semibold text-foreground',
          isPageTitle
            ? 'text-[clamp(2.6rem,6vw,5rem)] leading-[0.95] tracking-[-0.045em]'
            : 'text-title-1 tracking-[-0.035em]',
        )}
      >
        {title}
      </Tag>
      {description ? (
        <p
          className={cn(
            'text-body-lg text-muted-foreground',
            isPageTitle ? 'mx-auto mt-4 max-w-xl sm:mt-5' : 'mt-3 sm:mt-4',
          )}
        >
          {description}
        </p>
      ) : null}
    </header>
  )
}
