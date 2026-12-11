import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, Github, Presentation, Share2 } from 'lucide-react'
import { CopyButton } from '#/components/shared/CopyButton'
import { Button, buttonVariants } from '#/components/ui/button'
import type { Project } from '#/content/schemas/project'

interface ShareActionsProps {
  project: Project
  /** Canonical URL of the case study */
  url: string
}

/** Primary external/deck action first, source code secondary, utility copy/share quiet. */
export function ShareActions({ project, url }: ShareActionsProps) {
  // navigator.share exists only on the client - gate after mount to keep SSR markup stable
  const [canShare, setCanShare] = useState(false)
  useEffect(() => {
    setCanShare(typeof navigator.share === 'function')
  }, [])

  const hasPrimaryExternal = Boolean(project.links.live)
  const hasPresentation = Boolean(project.links.presentation)

  return (
    <div className="flex flex-wrap items-center gap-2.5 print:hidden">
      {project.links.live ? (
        <a
          href={project.links.live}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ variant: 'primary', size: 'md' })}
        >
          Visit live product
          <ArrowUpRight aria-hidden />
        </a>
      ) : null}

      {project.links.presentation ? (
        <Link
          to={project.links.presentation}
          reloadDocument
          className={buttonVariants({
            variant: hasPrimaryExternal ? 'secondary' : 'primary',
            size: 'md',
          })}
        >
          <Presentation aria-hidden />
          View presentation
        </Link>
      ) : null}

      {project.links.github ? (
        <a
          href={project.links.github}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({
            variant:
              hasPrimaryExternal || hasPresentation ? 'secondary' : 'primary',
            size: 'md',
          })}
        >
          <Github aria-hidden />
          Source code
        </a>
      ) : null}

      <CopyButton value={url} label="Copy link to this case study" />

      {canShare ? (
        <Button
          type="button"
          variant="ghost"
          size="md"
          onClick={() => {
            navigator
              .share({ title: project.name, text: project.summary, url })
              .catch(() => {
                // User dismissed the share sheet - nothing to do
              })
          }}
        >
          <Share2 aria-hidden />
          Share
        </Button>
      ) : null}
    </div>
  )
}
