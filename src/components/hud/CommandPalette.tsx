import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { CHAPTERS } from '#/features/portfolio-v3/config/chapters'

interface CommandItem {
  id: string
  label: string
  meta: string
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
    const chapterCommands: Array<CommandItem> = CHAPTERS.map((c) => ({
      id: `ch-${c.id}`,
      label: `${c.num} · ${c.name}`,
      meta: 'Chapter',
      run: () => onSelectBeat(c.beatIndex),
    }))
    return [
      ...chapterCommands,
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
        id: 'act-email',
        label: 'Copy Email (relentlessrehman@gmail.com)',
        meta: 'Action',
        run: onCopyEmail,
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
      {
        id: 'route-resume',
        label: 'View Résumé',
        meta: 'Page',
        run: () => {
          void navigate({ to: '/resume' })
        },
      },
      {
        id: 'route-writing',
        label: 'All Engineering Articles',
        meta: 'Page',
        run: () => {
          void navigate({ to: '/writing' })
        },
      },
      {
        id: 'route-projects',
        label: 'All Case Studies',
        meta: 'Page',
        run: () => {
          void navigate({ to: '/projects' })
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
        label: 'Skills & Tech Stack',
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
        id: 'route-contact',
        label: 'Contact Page',
        meta: 'Page',
        run: () => {
          void navigate({ to: '/contact' })
        },
      },
    ]
  }, [navigate, onCopyEmail, onSelectBeat, onToggleCruise, onToggleSmooth])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) || c.meta.toLowerCase().includes(q),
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
          <span className="v3-mono" style={{ color: '#38bdf8' }}>
            ⌘K
          </span>
          <input
            ref={inputRef}
            id="cmd-input"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            placeholder="Jump to chapter, project, or action..."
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
              No matching commands.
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
