import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { BrandMark } from '../ui/BrandMark'
import { buttonClasses } from '../ui/buttonStyles'
import { OledDisplay } from '../ui/OledDisplay'
import { cn } from '../../lib/cn'
import { EASE_INDUSTRIAL } from '../../lib/motion'

const NAV_LINKS = [
  { index: '01', label: 'SERIES', href: '#series', id: 'series' },
  { index: '02', label: 'SWITCH LAB', href: '#switch-lab', id: 'switch-lab' },
  { index: '03', label: 'CRAFT', href: '#craft', id: 'craft' },
] as const

const SECTION_STATUS: Record<(typeof NAV_LINKS)[number]['id'], string> = {
  series: '01 // SERIES',
  'switch-lab': '02 // LAB',
  craft: '03 // CRAFT',
}

function useActiveSection(): (typeof NAV_LINKS)[number]['id'] | null {
  const [active, setActive] = useState<(typeof NAV_LINKS)[number]['id'] | null>(
    null,
  )

  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2
      let current: (typeof NAV_LINKS)[number]['id'] | null = null

      if (atBottom) {
        for (const link of NAV_LINKS) {
          if (document.getElementById(link.id)) current = link.id
        }
      } else {
        const probe = window.scrollY + window.innerHeight * 0.35
        for (const link of NAV_LINKS) {
          const element = document.getElementById(link.id)
          if (!element) continue
          const top = element.getBoundingClientRect().top + window.scrollY
          if (top <= probe) current = link.id
        }
      }

      setActive(current)
    }

    const schedule = () => {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return active
}

function NavMarker({ visible }: { visible: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'h-1.5 w-1.5 shrink-0 bg-signal transition-opacity duration-200',
        visible ? 'opacity-100' : 'opacity-0 group-hover/nav:opacity-100',
      )}
    />
  )
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const activeSection = useActiveSection()
  const statusLabel = activeSection
    ? SECTION_STATUS[activeSection]
    : 'SYS // READY'

  useEffect(() => {
    if (!menuOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const onResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onResize)
    }
  }, [menuOpen])

  return (
    <div className="sticky top-0 z-50 w-full">
      <header className="glass-poly h-16 w-full border-x-0 border-t-0 border-b border-line">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-6 sm:px-10 lg:px-14">
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2.5"
            aria-label="WERK — back to top"
          >
            <BrandMark />
            <span className="font-display text-sm leading-none tracking-[0.24em] text-ink sm:text-base">
              WERK
            </span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-4 md:flex lg:gap-10"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'group/nav flex items-center gap-2 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.15em] transition-colors duration-200',
                    isActive ? 'text-ink' : 'text-ink-muted hover:text-ink',
                  )}
                >
                  <NavMarker visible={isActive} />
                  <span>
                    {link.index} {link.label}
                  </span>
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-4">
            <OledDisplay className="hidden px-2.5 py-1 text-[10px] lg:inline-flex">
              {statusLabel}
            </OledDisplay>

            <a
              href="#series"
              className={buttonClasses({ variant: 'outline', size: 'sm' })}
            >
              CATALOG
            </a>

            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen((open) => !open)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-ink/20 text-ink transition-colors hover:border-ink hover:bg-ink/5 md:hidden"
            >
              {menuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE_INDUSTRIAL }}
            className="glass-poly absolute inset-x-0 top-full border-x-0 border-t border-b border-line shadow-[0_24px_48px_rgba(24,25,27,0.08)] md:hidden"
          >
            <nav
              aria-label="Mobile primary"
              className="mx-auto max-w-[1440px] px-6 pb-4 pt-2 sm:px-10"
            >
              <ul className="flex flex-col">
                {NAV_LINKS.map((link) => {
                  const isActive = activeSection === link.id
                  return (
                    <li key={link.id}>
                      <a
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        aria-current={isActive ? 'true' : undefined}
                        className={cn(
                          'flex items-center justify-between border-b border-line py-3 font-mono text-[11px] uppercase tracking-[0.15em] transition-colors',
                          isActive
                            ? 'text-ink'
                            : 'text-ink-muted hover:text-ink',
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'h-1.5 w-1.5 bg-signal',
                              isActive ? 'opacity-100' : 'opacity-0',
                            )}
                          />
                          {link.index} {link.label}
                        </span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-ink-muted"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  )
                })}
              </ul>

              <div className="mt-4">
                <OledDisplay className="px-2.5 py-1 text-[10px]">
                  {statusLabel}
                </OledDisplay>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
