import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, X } from 'lucide-react'
import { SWITCHES } from '../../data/catalog'
import type { Keyboard, Switch } from '../../data/catalog'
import { Button } from '../ui/Button'
import { OledDisplay } from '../ui/OledDisplay'
import { MediaPlaceholder } from '../ui/MediaPlaceholder'
import { EASE_INDUSTRIAL } from '../../lib/motion'
import { cn } from '../../lib/cn'

function shortSwitchName(profile: Switch): string {
  return profile.name.replace(/^WERK\s+/i, '').toUpperCase()
}

function modelShortName(keyboard: Keyboard): string {
  const part = keyboard.code.split('//')[1]
  return part ? part.trim() : keyboard.name
}

interface DrawerPanelProps {
  keyboard: Keyboard
  onClose: () => void
}

function DrawerPanel({ keyboard, onClose }: DrawerPanelProps) {
  const [selectedId, setSelectedId] = useState<string>(SWITCHES[0].id)
  const [reservation, setReservation] = useState<string | null>(null)
  const [imageFailed, setImageFailed] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  const selectedSwitch =
    SWITCHES.find((profile) => profile.id === selectedId) ?? SWITCHES[0]
  const selectedName = shortSwitchName(selectedSwitch)
  const soundLead = selectedSwitch.soundProfile.split('/')[0].trim()
  const oledConfig = `CFG // ${modelShortName(keyboard)} + ${selectedSwitch.code} ${selectedName}`

  const reserve = () => {
    const serial = Math.floor(1000 + Math.random() * 9000)
    setReservation(`WERK-04-${serial}`)
  }

  const trapTab = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Tab') return

    const panel = panelRef.current
    if (!panel) return

    const focusable = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    )
    if (focusable.length === 0) return

    const first = focusable[0]
    const last = focusable[focusable.length - 1]

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <motion.aside
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${keyboard.name} technical dossier`}
      onKeyDown={trapTab}
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ duration: 0.5, ease: EASE_INDUSTRIAL }}
      className="fixed right-0 top-0 z-[70] flex h-full w-full max-w-[540px] flex-col border-l border-ink/15 bg-[#F4F4F2]/[0.88] shadow-[-24px_0_48px_rgba(24,25,27,0.12)] backdrop-blur-xl"
    >
      {/* Sticky header */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-line px-6 sm:px-8">
        <span className="min-w-0 truncate font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
          TECHNICAL DOSSIER //{' '}
          <span className="text-signal">{keyboard.code}</span>
        </span>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close technical dossier"
          className="inline-flex shrink-0 items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-ink-muted transition-colors hover:text-ink"
        >
          ESC
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 space-y-8 overflow-y-auto overscroll-contain px-6 py-6 sm:px-8">
        {/* Model preview */}
        <section>
          <h3 className="font-display text-xl text-ink sm:text-2xl">
            {keyboard.name}
          </h3>
          <p className="mt-1 text-sm text-ink-muted">{keyboard.tagline}</p>

          <div className="bg-tech-grid mt-4 flex flex-col items-center gap-4 rounded-[4px] border border-line bg-surface-alt/75 p-6">
            {imageFailed ? (
              <MediaPlaceholder
                src={keyboard.image}
                alt={`${keyboard.name} technical render`}
                code={`CFG_${keyboard.id.toUpperCase()}`}
                aspectRatio="16/9"
                className="w-full"
              />
            ) : (
              <img
                src={keyboard.image}
                alt={`${keyboard.name} — ${keyboard.layout}`}
                onError={() => setImageFailed(true)}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="max-h-[170px] w-full select-none object-contain drop-shadow-[0_14px_20px_rgba(24,25,27,0.16)]"
              />
            )}

            <OledDisplay className="max-w-full">
              {oledConfig}
            </OledDisplay>
          </div>
        </section>

        {/* Switch configurator */}
        <section>
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            01 // SWITCH SPECIFICATION
          </p>

          <div
            role="group"
            aria-label="Select switch profile"
            className="grid grid-cols-3 gap-2.5"
          >
            {SWITCHES.map((profile) => {
              const isActive = profile.id === selectedSwitch.id

              return (
                <button
                  key={profile.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedId(profile.id)}
                  className={cn(
                    'relative rounded-[4px] border p-3 text-left transition-all',
                    isActive
                      ? 'border-signal bg-surface-card'
                      : 'border-line bg-surface/60 hover:border-ink/40',
                  )}
                >
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-signal"
                    />
                  ) : null}

                  <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-ink-muted">
                    {profile.code}
                  </span>
                  <span className="mt-1.5 block font-mono text-[11px] font-semibold text-ink">
                    {shortSwitchName(profile)}
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] text-ink-muted">
                    {profile.actuationForce}g
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        {/* Hardware specification table */}
        <section>
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            02 // HARDWARE SPECIFICATIONS
          </p>

          <dl className="divide-y divide-line/80 border-y border-line">
            {keyboard.specs.map((spec) => (
              <div
                key={spec.label}
                className="flex items-start justify-between gap-6 py-2.5"
              >
                <dt className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                  {spec.label}
                </dt>
                <dd className="text-right font-mono text-xs text-ink">
                  {spec.value}
                </dd>
              </div>
            ))}

            <div className="flex items-start justify-between gap-6 py-2.5">
              <dt className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                SELECTED SWITCH
              </dt>
              <dd className="text-right font-mono text-xs text-ink">
                {selectedSwitch.name} — {selectedSwitch.actuationForce}g /{' '}
                {soundLead}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Sticky action footer */}
      <div className="shrink-0 border-t border-line bg-surface/80 px-6 py-5 sm:px-8">
        <AnimatePresence mode="wait" initial={false}>
          {reservation ? (
            <motion.div
              key="reservation"
              role="status"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE_INDUSTRIAL }}
            >
              <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.16)]"
                />
                BATCH 04 ALLOCATED
              </p>
              <p className="mt-2 font-mono text-xs text-ink">
                REF // {reservation}
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                {keyboard.name} · {selectedSwitch.code} {selectedName}
              </p>

              <button
                type="button"
                onClick={() => setReservation(null)}
                className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ink underline-offset-4 transition-colors hover:text-signal hover:underline"
              >
                MODIFY CONFIG
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="action"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE_INDUSTRIAL }}
              className="flex flex-wrap items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-muted">
                  BATCH 04 UNIT
                </p>
                <p className="font-mono text-lg font-semibold text-ink">
                  ${keyboard.price} USD
                </p>
              </div>

              <Button
                variant="primary"
                size="md"
                onClick={reserve}
                iconRight={<ArrowRight />}
              >
                RESERVE BATCH 04
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.aside>
  )
}

export interface SpecDrawerProps {
  keyboard: Keyboard | null
  onClose: () => void
}

export function SpecDrawer({ keyboard, onClose }: SpecDrawerProps) {
  // Lock page scroll while the dossier is open.
  useEffect(() => {
    if (!keyboard) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [keyboard])

  // Close on Escape.
  useEffect(() => {
    if (!keyboard) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [keyboard, onClose])

  return (
    <AnimatePresence>
      {keyboard ? (
        <motion.div
          key="spec-backdrop"
          aria-hidden="true"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE_INDUSTRIAL }}
          className="fixed inset-0 z-[60] bg-ink/30 backdrop-blur-[2px]"
        />
      ) : null}

      {keyboard ? (
        <DrawerPanel
          key={`spec-panel-${keyboard.id}`}
          keyboard={keyboard}
          onClose={onClose}
        />
      ) : null}
    </AnimatePresence>
  )
}
