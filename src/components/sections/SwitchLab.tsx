import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import { SWITCHES } from '../../data/catalog'
import type { Switch } from '../../data/catalog'
import { Button } from '../ui/Button'
import { MediaPlaceholder } from '../ui/MediaPlaceholder'
import { OledDisplay } from '../ui/OledDisplay'
import { ForceCurveChart } from './ForceCurveChart'
import { playSwitchDown, playSwitchUp } from '../../lib/audio'
import type { SwitchAudioProfile } from '../../lib/audio'
import { cn } from '../../lib/cn'
import { EASE_INDUSTRIAL, REVEAL_TRANSITION } from '../../lib/motion'

function getAudioProfile(item: Switch): SwitchAudioProfile {
  if (item.id === 'tactile') return 'tactile'
  if (item.id === 'silent') return 'silent'
  return 'linear'
}

function getTabLabel(item: Switch): string {
  if (item.id === 'silent') return 'SILENT'
  return item.type.toUpperCase()
}

const SWITCH_VISUAL_SCALE: Record<string, number> = {
  linear: 1.08,
  tactile: 1.08,
  silent: 1.34,
}

export function SwitchLab() {
  const [activeId, setActiveId] = useState<string>(SWITCHES[0].id)
  const [isMuted, setIsMuted] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  const [failedImages, setFailedImages] = useState<string[]>([])

  const pressedRef = useRef(false)

  const activeSwitch =
    SWITCHES.find((item) => item.id === activeId) ?? SWITCHES[0]
  const audioProfile = getAudioProfile(activeSwitch)
  const imageFailed = failedImages.includes(activeSwitch.id)
  const soundLabel = activeSwitch.soundProfile
    .replace(/\s*\/\s*/, ' · ')
    .toUpperCase()

  // Warm the three macro renders so profile switching stays immediate.
  useEffect(() => {
    SWITCHES.forEach((item) => {
      const image = new Image()
      image.src = item.image
    })
  }, [])

  const engage = () => {
    if (pressedRef.current) return
    pressedRef.current = true
    setIsPressed(true)
    if (!isMuted) playSwitchDown(audioProfile)
  }

  const release = () => {
    if (!pressedRef.current) return
    pressedRef.current = false
    setIsPressed(false)
    if (!isMuted) playSwitchUp(audioProfile)
  }

  const selectSwitch = (item: Switch) => {
    if (item.id === activeSwitch.id) return
    pressedRef.current = false
    setIsPressed(false)
    setActiveId(item.id)
  }

  const handleImageError = () => {
    setFailedImages((current) =>
      current.includes(activeSwitch.id)
        ? current
        : [...current, activeSwitch.id],
    )
  }

  const specs = [
    { label: 'ACTUATION', value: `${activeSwitch.actuationForce} gf` },
    { label: 'BOTTOM-OUT', value: `${activeSwitch.bottomOutForce} gf` },
    { label: 'PRE-TRAVEL', value: `${activeSwitch.preTravel.toFixed(1)} mm` },
    { label: 'TOTAL TRAVEL', value: `${activeSwitch.totalTravel.toFixed(1)} mm` },
  ]

  return (
    <section
      id="switch-lab"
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
              02 // ACOUSTICS &amp; MECHANICS
            </p>
            <h2 className="font-display text-2xl leading-[1.1] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[42px]">
              ENGINEERED ACTUATION.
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
              Copper-alloy contact leaves, factory-calibrated springs, and
              distinct acoustic tuning.
            </p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
              3 PROPRIETARY PROFILES
            </p>
          </motion.div>
        </div>
      </div>

      {/* Laboratory grid */}
      <div className="grid grid-cols-1 border-t border-line lg:grid-cols-12">
        {/* Macro bench */}
        <div className="relative flex flex-col justify-between overflow-hidden border-b border-line bg-surface lg:col-span-5 lg:border-b-0 lg:border-r">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-tech-grid opacity-60"
          />

          <div className="relative z-10 flex items-center justify-between gap-4 px-6 pt-6 sm:px-8">
            <div className="flex min-w-0 items-baseline gap-2">
              <span className="font-mono text-[11px] tracking-[0.16em] text-signal">
                {activeSwitch.code}
              </span>
              <span className="truncate font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                // {activeSwitch.type}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsMuted((muted) => !muted)}
              aria-pressed={isMuted}
              aria-label={isMuted ? 'Unmute switch audio' : 'Mute switch audio'}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-[4px] border border-line bg-surface/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink/40"
            >
              {isMuted ? (
                <VolumeX className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3 w-3" aria-hidden="true" />
              )}
              {isMuted ? 'Unmute' : 'Mute'}
            </button>
          </div>

          <div className="relative z-10 flex min-h-[300px] flex-1 items-center justify-center px-4 py-4 sm:min-h-[360px]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 flex select-none items-center justify-center overflow-hidden font-display text-[104px] tracking-[-0.03em] text-ink/[0.04] sm:text-[128px]"
            >
              <span className="whitespace-nowrap">{activeSwitch.code}</span>
            </span>

            <div
              className="relative z-10 cursor-pointer select-none touch-none"
              onPointerDown={(event) => {
                try {
                  event.currentTarget.setPointerCapture(event.pointerId)
                } catch {
                  /* pointer capture is best-effort */
                }
                engage()
              }}
              onPointerUp={release}
              onPointerLeave={release}
              onPointerCancel={release}
              onContextMenu={(event) => event.preventDefault()}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeSwitch.id}
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: EASE_INDUSTRIAL }}
                >
                  <motion.div
                    animate={{
                      y: isPressed ? 10 : 0,
                      scale: isPressed ? 0.965 : 1,
                    }}
                    transition={{ duration: 0.08, ease: 'easeOut' }}
                  >
                    {imageFailed ? (
                      <MediaPlaceholder
                        src={activeSwitch.image}
                        alt={`${activeSwitch.name} macro render`}
                        code={`IMG_${activeSwitch.code}`}
                        aspectRatio="1/1"
                        className="w-72 sm:w-80 lg:w-[340px]"
                      />
                    ) : (
                      <img
                        src={activeSwitch.image}
                        alt={`${activeSwitch.name} — ${activeSwitch.type} switch`}
                        onError={handleImageError}
                        loading="eager"
                        decoding="async"
                        draggable={false}
                        style={{
                          transform: `scale(${SWITCH_VISUAL_SCALE[activeSwitch.id] ?? 1})`,
                        }}
                        className={cn(
                          'pointer-events-none h-72 w-72 select-none object-contain transition-[filter] duration-150 sm:h-80 sm:w-80 lg:h-[340px] lg:w-[340px]',
                          isPressed
                            ? 'drop-shadow-[0_10px_14px_rgba(24,25,27,0.24)]'
                            : 'drop-shadow-[0_24px_28px_rgba(24,25,27,0.18)]',
                        )}
                      />
                    )}
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-6 pb-6 pt-2 sm:px-8">
            <Button
              variant="outline"
              size="sm"
              aria-pressed={isPressed}
              className="touch-none"
              onPointerDown={(event) => {
                try {
                  event.currentTarget.setPointerCapture(event.pointerId)
                } catch {
                  /* pointer capture is best-effort */
                }
                engage()
              }}
              onPointerUp={release}
              onPointerLeave={release}
              onPointerCancel={release}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  if (!event.repeat) engage()
                }
              }}
              onKeyUp={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  release()
                }
              }}
              onBlur={release}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'h-1.5 w-1.5 rounded-full transition-colors',
                  isPressed ? 'bg-signal' : 'bg-ink/40',
                )}
              />
              HOLD TO ACTUATE
            </Button>

            <span
              className={cn(
                'inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.16em] transition-colors',
                isPressed ? 'text-signal' : 'text-ink-muted',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'h-1.5 w-1.5 rounded-full transition-colors',
                  isPressed ? 'bg-signal' : 'bg-ink/30',
                )}
              />
              {isPressed ? 'CONTACT // CLOSED' : 'IDLE // READY'}
            </span>
          </div>
        </div>

        {/* Chart, tabs, and hard numbers */}
        <div className="flex flex-col justify-between bg-surface lg:col-span-7">
          <div className="grid grid-cols-3 divide-x divide-line border-b border-line">
            {SWITCHES.map((item) => {
              const active = item.id === activeSwitch.id

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSwitch(item)}
                  aria-pressed={active}
                  className={cn(
                    'relative px-4 py-4 text-left transition-colors sm:px-6',
                    active ? 'bg-surface-card/40' : 'hover:bg-ink/[0.02]',
                  )}
                >
                  <span
                    className={cn(
                      'font-mono text-[10px] tracking-[0.16em]',
                      active ? 'text-signal' : 'text-ink-muted',
                    )}
                  >
                    {item.code}
                  </span>
                  <span className="mt-1 block font-display text-xs text-ink sm:text-sm">
                    {getTabLabel(item)}
                  </span>

                  {active ? (
                    <motion.div
                      layoutId="switch-tab-indicator"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-signal"
                      transition={{ duration: 0.3, ease: EASE_INDUSTRIAL }}
                    />
                  ) : null}
                </button>
              )
            })}
          </div>

          <div className="flex flex-1 flex-col justify-center px-6 py-6 sm:px-10 sm:py-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                FORCE — TRAVEL TELEMETRY
              </p>
              <OledDisplay className="text-[10px]">
                {isPressed
                  ? `TRIGGER // ${activeSwitch.actuationForce}GF ACTUATED`
                  : `SOUND // ${soundLabel}`}
              </OledDisplay>
            </div>

            <ForceCurveChart
              key={activeSwitch.id}
              switchItem={activeSwitch}
              isPressed={isPressed}
            />
          </div>

          <div className="grid grid-cols-2 divide-x divide-y divide-line border-t border-line bg-surface-card/40 sm:grid-cols-4 sm:divide-y-0">
            {specs.map((spec) => (
              <div key={spec.label} className="px-5 py-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-muted">
                  {spec.label}
                </p>
                <p className="mt-1 font-mono text-xs text-ink sm:text-sm">
                  {spec.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
