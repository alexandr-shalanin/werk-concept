import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { KEYBOARDS } from '../../data/catalog'
import type { Keyboard, KeyboardStatus } from '../../data/catalog'
import { TechBadge } from '../ui/TechBadge'
import type { TechBadgeDot } from '../ui/TechBadge'
import { MediaPlaceholder } from '../ui/MediaPlaceholder'
import { SpecDrawer } from './SpecDrawer'
import { REVEAL_TRANSITION } from '../../lib/motion'
import { cn } from '../../lib/cn'

const STATUS_DOT: Record<KeyboardStatus, TechBadgeDot> = {
  'IN STOCK': 'green',
  'LIMITED BATCH': 'amber',
  FLAGSHIP: 'signal',
}

interface SeriesCardProps {
  keyboard: Keyboard
  delay?: number
  wide?: boolean
  onOpen: (keyboard: Keyboard, trigger: HTMLElement | null) => void
}

function SeriesCard({ keyboard, delay = 0, wide = false, onOpen }: SeriesCardProps) {
  const [imageFailed, setImageFailed] = useState(false)

  const open = (trigger: HTMLElement | null) => onOpen(keyboard, trigger)

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ ...REVEAL_TRANSITION, delay }}
      className="flex min-w-0"
    >
      <div
        role="button"
        tabIndex={0}
        aria-label={`Inspect ${keyboard.name} technical dossier`}
        onClick={(event) => open(event.currentTarget)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            open(event.currentTarget)
          }
        }}
        className="group relative flex h-full w-full cursor-pointer flex-col justify-between overflow-hidden bg-surface focus:outline-none focus-visible:ring-1 focus-visible:ring-signal"
      >
        {/* Engineering grid — revealed on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-tech-grid opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />

        {/* Top rail: model index, status, price */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-6 pt-6 sm:px-8 sm:pt-8 lg:px-10">
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <span className="font-mono text-[11px] tracking-[0.16em] text-signal">
              {keyboard.code}
            </span>
            <TechBadge variant="default" dot={STATUS_DOT[keyboard.status]}>
              {keyboard.status}
            </TechBadge>
          </div>

          <span className="font-mono text-xs font-medium text-ink sm:text-sm">
            ${keyboard.price}
          </span>
        </div>

        {/* Product render stage */}
        <div
          className={cn(
            'relative z-10 flex items-center justify-center',
            wide
              ? 'min-h-[300px] px-6 py-10 sm:min-h-[420px] sm:px-14 sm:py-16 lg:px-24'
              : 'min-h-[280px] px-6 py-10 sm:min-h-[340px] sm:px-10 sm:py-14',
          )}
        >
          {imageFailed ? (
            <MediaPlaceholder
              src={keyboard.image}
              alt={`${keyboard.name} studio render`}
              code={`IMG_${keyboard.code.replace(' // ', '_')}`}
              aspectRatio="16/9"
              className={wide ? 'max-w-[920px]' : 'max-w-[560px]'}
            />
          ) : (
            <img
              src={keyboard.image}
              alt={`${keyboard.name} — ${keyboard.layout}`}
              onError={() => setImageFailed(true)}
              loading="lazy"
              decoding="async"
              draggable={false}
              className={cn(
                'w-full select-none object-contain transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] drop-shadow-[0_20px_28px_rgba(24,25,27,0.14)] group-hover:-translate-y-1.5 group-hover:scale-[1.035] group-hover:drop-shadow-[0_32px_40px_rgba(24,25,27,0.22)]',
                wide ? 'max-h-[340px] max-w-[920px]' : 'max-h-[260px]',
              )}
            />
          )}
        </div>

        {/* Bottom rail: model designation + inspect trigger */}
        <div className="relative z-10 flex flex-col justify-between gap-4 px-6 pb-6 pt-2 sm:flex-row sm:items-end sm:px-8 sm:pb-8 lg:px-10">
          <div className="min-w-0">
            <p className="font-display text-lg tracking-[0.02em] text-ink sm:text-xl">
              {keyboard.name}
            </p>
            <p className="mt-1 font-sans text-xs text-ink-muted sm:text-sm">
              {keyboard.tagline} · {keyboard.layout}
            </p>
          </div>

          <span className="inline-flex shrink-0 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink transition-colors group-hover:text-signal">
            INSPECT SPEC
            <ArrowUpRight
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </motion.article>
  )
}

export function SeriesShowcase() {
  const [selected, setSelected] = useState<Keyboard | null>(null)
  const triggerRef = useRef<HTMLElement | null>(null)

  const openDrawer = (keyboard: Keyboard, trigger: HTMLElement | null) => {
    triggerRef.current = trigger
    setSelected(keyboard)
  }

  const closeDrawer = () => {
    setSelected(null)

    const trigger = triggerRef.current
    triggerRef.current = null
    if (trigger) {
      window.requestAnimationFrame(() => trigger.focus({ preventScroll: true }))
    }
  }

  const mono = KEYBOARDS.find((keyboard) => keyboard.id === 'mono')
  const proto = KEYBOARDS.find((keyboard) => keyboard.id === 'proto')
  const cmd = KEYBOARDS.find((keyboard) => keyboard.id === 'cmd')

  return (
    <section
      id="series"
      className="relative mx-auto max-w-[1440px] scroll-mt-16 border-x border-b border-line/70 bg-surface"
    >
      {/* Editorial header */}
      <div className="px-6 pb-10 pt-16 sm:px-10 sm:pb-14 sm:pt-24 lg:px-14">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={REVEAL_TRANSITION}
            className="min-w-0"
          >
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
              01 // THE LINEUP
            </p>
            <h2 className="font-display text-2xl leading-[1.1] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[42px]">
              THREE INSTRUMENTS.
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ ...REVEAL_TRANSITION, delay: 0.08 }}
            className="max-w-sm lg:text-right"
          >
            <p className="font-sans text-sm leading-relaxed text-ink-muted">
              One architectural standard. Three distinct tactile layouts
              machined for focused work.
            </p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
              3 MODELS // BATCH 04
            </p>
          </motion.div>
        </div>
      </div>

      <div className="border-t border-line">
        {/* Asymmetric 2 + 1 grid */}
        <div className="grid grid-cols-1 divide-y divide-line border-b border-line lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          {mono ? (
            <SeriesCard keyboard={mono} onOpen={openDrawer} />
          ) : null}
          {proto ? (
            <SeriesCard keyboard={proto} delay={0.08} onOpen={openDrawer} />
          ) : null}
        </div>

        {cmd ? (
          <SeriesCard keyboard={cmd} wide onOpen={openDrawer} />
        ) : null}
      </div>

      <SpecDrawer keyboard={selected} onClose={closeDrawer} />
    </section>
  )
}
