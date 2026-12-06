import { Link } from '@tanstack/react-router'
import { Container } from '#/components/shared/Container'
import { buttonVariants } from '#/components/ui/button'
import { cn } from '#/lib/utils'

export function NotFound() {
  return (
    <Container className="flex flex-col items-start justify-center py-section">
      <p className="inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.14em] text-accent uppercase">
        <span className="h-[1.5px] w-5 bg-accent" aria-hidden />
        404 · Not found
      </p>
      <h1 className="mt-4 font-display text-display text-foreground">
        Page not <em className="font-serif font-normal text-accent">found.</em>
      </h1>
      <p className="mt-4 max-w-md text-body-lg text-muted-foreground">
        The page you are looking for does not exist or has moved.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/"
          className={cn(buttonVariants({ variant: 'primary', size: 'md' }))}
        >
          Back to home
        </Link>
        <Link
          to="/projects"
          className={cn(buttonVariants({ variant: 'secondary', size: 'md' }))}
        >
          View projects
        </Link>
      </div>
    </Container>
  )
}
