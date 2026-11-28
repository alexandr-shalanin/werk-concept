import { useState } from 'react'
import type { FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { KEYBOARDS } from '../../data/catalog'
import { BrandMark } from '../ui/BrandMark'
import { Button } from '../ui/Button'
import { EASE_INDUSTRIAL } from '../../lib/motion'

const SECTIONS = [
  { label: '01 SERIES', href: '#series' },
  { label: '02 SWITCH LAB', href: '#switch-lab' },
  { label: '03 CRAFT', href: '#craft' },
] as const

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type FormStatus = 'idle' | 'error' | 'submitted'

const linkClasses =
  'font-mono text-xs text-ink-muted transition-colors hover:text-ink'

export function Footer() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<FormStatus>('idle')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!EMAIL_PATTERN.test(email.trim())) {
      setStatus('error')
      return
    }

    setStatus('submitted')
  }

  const resetForm = () => {
    setEmail('')
    setStatus('idle')
  }

  return (
    <footer className="mx-auto max-w-[1440px] border-x border-b border-line/70 bg-surface">
      <div className="grid grid-cols-1 divide-y divide-line lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Brand */}
        <div className="flex flex-col justify-between gap-8 p-6 sm:p-10 lg:col-span-4 lg:p-12">
          <div>
            <a
              href="#top"
              className="inline-flex items-center gap-2.5"
              aria-label="WERK — back to top"
            >
              <BrandMark />
              <span className="font-display text-base tracking-[0.24em] text-ink">
                WERK
              </span>
            </a>

            <p className="mt-4 max-w-xs font-sans text-sm leading-relaxed text-ink-muted">
              Industrial input instruments machined for clarity, longevity, and
              tactile precision.
            </p>
          </div>

          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            EST. 2026 // INDUSTRIAL DESIGN STUDIO
          </p>
        </div>

        {/* Navigation and lineup */}
        <div className="grid grid-cols-2 gap-8 p-6 sm:p-10 lg:col-span-4 lg:p-12">
          <div>
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
              SECTIONS
            </p>
            <ul className="space-y-2.5">
              {SECTIONS.map((section) => (
                <li key={section.href}>
                  <a href={section.href} className={linkClasses}>
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
              LINEUP
            </p>
            <ul className="space-y-2.5">
              {KEYBOARDS.map((keyboard) => (
                <li key={keyboard.id}>
                  <a href="#series" className={linkClasses}>
                    {keyboard.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Batch dispatch */}
        <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-4 lg:p-12">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
              BATCH 05 DISPATCH
            </p>
            <p className="mt-2 font-sans text-sm leading-relaxed text-ink-muted">
              Receive production schedules and batch allocation notices. Zero
              marketing spam.
            </p>
          </div>

          <div className="mt-5">
            <AnimatePresence mode="wait" initial={false}>
              {status === 'submitted' ? (
                <motion.div
                  key="submitted"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.25, ease: EASE_INDUSTRIAL }}
                  className="flex items-center justify-between gap-3 rounded-[4px] border border-line bg-surface-card px-3.5 py-2.5"
                >
                  <span className="flex items-center gap-2 font-mono text-[11px] text-ink">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                    />
                    LOGGED // BATCH 05 QUEUE
                  </span>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="font-mono text-[10px] text-ink-muted transition-colors hover:text-ink"
                  >
                    RESET
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.25, ease: EASE_INDUSTRIAL }}
                  noValidate
                >
                  <div className="flex items-stretch gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value)
                        if (status === 'error') setStatus('idle')
                      }}
                      placeholder="operator@domain.com"
                      aria-label="Email address"
                      aria-invalid={status === 'error'}
                      aria-describedby={
                        status === 'error' ? 'batch-email-error' : undefined
                      }
                      className="min-w-0 flex-1 rounded-[4px] border border-line bg-surface-card px-3 py-2 font-mono text-xs text-ink transition-colors placeholder:text-ink-muted/60 focus:border-ink focus:outline-none"
                    />
                    <Button type="submit" variant="primary" size="sm">
                      NOTIFY
                    </Button>
                  </div>

                  {status === 'error' ? (
                    <p
                      id="batch-email-error"
                      role="alert"
                      className="mt-2 font-mono text-[10px] text-signal"
                    >
                      INVALID ADDRESS FORMAT
                    </p>
                  ) : null}
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Bottom technical strip */}
      <div className="flex flex-col items-start justify-between gap-3 border-t border-line px-6 py-4 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted sm:flex-row sm:items-center sm:px-10 lg:px-14">
        <span>WERK INDUSTRIAL DESIGN © 2026</span>

        <span className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-emerald-500"
          />
          BATCH 04 // PRODUCTION OPEN
        </span>

        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-ink"
        >
          BACK TO TOP
          <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </div>
    </footer>
  )
}
