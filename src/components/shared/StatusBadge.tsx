import { cn } from '#/lib/utils'
import type { ProjectStatus } from '#/content/schemas/project'

const statusConfig: Record<ProjectStatus, { label: string; dot: string }> = {
  idea: { label: 'Idea', dot: 'bg-subtle-foreground' },
  planning: { label: 'Planning', dot: 'bg-subtle-foreground' },
  building: { label: 'Building', dot: 'bg-warning' },
  testing: { label: 'Testing', dot: 'bg-warning' },
  production: { label: 'In production', dot: 'bg-success' },
  maintained: { label: 'Maintained', dot: 'bg-success' },
  archived: { label: 'Archived', dot: 'bg-subtle-foreground' },
}

export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  const config = statusConfig[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10.5px] tracking-[0.04em] text-foreground/85',
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', config.dot)} aria-hidden />
      {config.label}
    </span>
  )
}
