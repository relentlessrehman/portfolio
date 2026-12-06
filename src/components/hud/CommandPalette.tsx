import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Search } from 'lucide-react'
import { content } from '#/content'
import { posts } from '#/features/writing/lib/posts'
import { CHAPTERS } from '#/features/portfolio-v3/config/chapters'

interface CommandItem {
  id: string
  label: string
  meta: string
  keywords?: string
  run: () => void
}

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  onSelectBeat: (beatIndex: number) => void
  onToggleCruise: () => void
  onToggleSmooth: () => void
  onCopyEmail: () => void
}

export function CommandPalette({
  open,
  onClose,
  onSelectBeat,
  onToggleCruise,
  onToggleSmooth,
  onCopyEmail,
}: CommandPaletteProps) {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)

  const commands = useMemo<Array<CommandItem>>(() => {
    const projectCommands: Array<CommandItem> = content.projects.map((p) => ({
      id: `proj-${p.slug}`,
      label: p.name,
      meta: 'Case study',
      keywords: `${p.tagline} ${p.techStack.join(' ')} ${p.status}`,
      run: () => {
        void navigate({ to: '/projects/$slug', params: { slug: p.slug } })
      },
    }))
    const writingCommands: Array<CommandItem> = posts.map((post) => ({
      id: `post-${post.slug}`,
      label: post.title,
      meta: 'Article',
      keywords: `${post.description} ${post.tags.join(' ')}`,
      run: () => {
        void navigate({ to: '/writing/$slug', params: { slug: post.slug } })
      },
    }))
    const chapterCommands: Array<CommandItem> = CHAPTERS.map((c) => ({
      id: `ch-${c.id}`,
      label: `${c.num} · ${c.name}`,
      meta: 'Section',
      run: () => onSelectBeat(c.beatIndex),
    }))
    return [
      {
        id: 'route-projects',
        label: 'All Engineering Case Studies',
        meta: 'Page',
        run: () => {
          void navigate({ to: '/projects' })
        },
      },
      {
        id: 'route-writing',
        label: 'Engineering Blog & Notes',
        meta: 'Page',
        run: () => {
          void navigate({ to: '/writing' })
        },
      },
      {
        id: 'route-about',
        label: 'About Abdul Rehman',
        meta: 'Page',
        run: () => {
          void navigate({ to: '/about' })
        },
      },
      {
        id: 'route-skills',
        label: 'Skills & Systems Stack',
        meta: 'Page',
        run: () => {
          void navigate({ to: '/skills' })
        },
      },
      {
        id: 'route-timeline',
        label: 'Engineering Timeline',
        meta: 'Page',
        run: () => {
          void navigate({ to: '/timeline' })
        },
      },
      {
        id: 'route-resume',
        label: 'View Résumé',
        meta: 'Page',
        run: () => {
          void navigate({ to: '/resume' })
        },
      },
      {
        id: 'route-contact',
        label: 'Contact Page',
        meta: 'Page',
        run: () => {
          void navigate({ to: '/contact' })
        },
      },
      ...projectCommands,
      ...writingCommands,
      ...chapterCommands,
      {
        id: 'act-email',
        label: `Copy Email (${content.profile.email})`,
        meta: 'Action',
        run: onCopyEmail,
      },
      {
        id: 'ctrl-cruise',
        label: 'Toggle Guided Auto-Cruise',
        meta: 'Control',
        run: onToggleCruise,
      },
      {
        id: 'ctrl-smooth',
        label: 'Toggle Smooth Scroll Physics',
        meta: 'Control',
        run: onToggleSmooth,
      },
      {
        id: 'ext-stayza',
        label: 'Open Stayza (stayza.pk)',
        meta: 'External',
        run: () => {
          window.open('https://stayza.pk', '_blank', 'noopener,noreferrer')
        },
      },
      {
        id: 'ext-github',
        label: 'Open GitHub (@rehmanoncloud9)',
        meta: 'External',
        run: () => {
          window.open(
            'https://github.com/rehmanoncloud9',
            '_blank',
            'noopener,noreferrer',
          )
        },
      },
      {
        id: 'ext-linkedin',
        label: 'Open LinkedIn (arehman-builds)',
        meta: 'External',
        run: () => {
          window.open(
            'https://www.linkedin.com/in/arehman-builds',
            '_blank',
            'noopener,noreferrer',
          )
        },
      },
    ]
  }, [navigate, onCopyEmail, onSelectBeat, onToggleCruise, onToggleSmooth])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands.slice(0, 12)
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.meta.toLowerCase().includes(q) ||
        (c.keywords?.toLowerCase().includes(q) ?? false),
    )
  }, [commands, query])

  useEffect(() => {
    if (open) {
      setQuery('')
      setSelectedIndex(0)
      const timer = window.setTimeout(() => inputRef.current?.focus(), 20)
      return () => window.clearTimeout(timer)
    }
    return undefined
  }, [open])

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) =>
          filtered.length > 0 ? (prev + 1) % filtered.length : 0,
        )
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) =>
          filtered.length > 0
            ? (prev - 1 + filtered.length) % filtered.length
            : 0,
        )
      } else if (e.key === 'Enter') {
        const item = filtered.at(selectedIndex)
        if (item) {
          e.preventDefault()
          onClose()
          item.run()
        }
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [filtered, onClose, open, selectedIndex])

  return (
    <div
      id="cmd-backdrop"
      className={open ? 'open' : undefined}
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div id="cmd-modal">
        <div className="cmd-top">
          <Search
            className="size-4 shrink-0 text-[#38bdf8]"
            aria-hidden
          />
          <input
            ref={inputRef}
            id="cmd-input"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            placeholder="Search case studies, writing, pages, or jump to section…"
            autoComplete="off"
          />
          <button
            className="v3-hdr-btn"
            id="cmd-close"
            type="button"
            style={{ padding: '5px 9px', fontSize: '10px' }}
            onClick={onClose}
          >
            ESC
          </button>
        </div>
        <div className="cmd-list" id="cmd-list">
          {filtered.length === 0 ? (
            <div style={{ padding: '16px', opacity: 0.6, fontSize: '13px' }}>
              No matching results.
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`cmd-item${idx === selectedIndex ? ' sel' : ''}`}
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => {
                  onClose()
                  item.run()
                }}
              >
                <span>{item.label}</span>
                <small>{item.meta}</small>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
