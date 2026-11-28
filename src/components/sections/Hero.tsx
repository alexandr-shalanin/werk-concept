import { useRef, useState } from 'react'
import {
  motion,
  useMotionTemplate,
  useScroll,
  useTransform,
} from 'framer-motion'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { buttonClasses } from '../ui/buttonStyles'
import { MediaPlaceholder } from '../ui/MediaPlaceholder'
import {
  HARDWARE_SETTLE,
  LINE_TRANSITION,
  REVEAL_TRANSITION,
} from '../../lib/motion'

const HERO_IMAGE = '/images/hero-cmd.png'

const SPECS = [
  { label: 'MODEL', value: 'WERK-03 CMD' },
  { label: 'CHASSIS', value: '6063 CNC ALUMINUM' },
  { label: 'MASS', value: '1.42 KG' },
  { label: 'STARTING AT', value: '$399 USD' },
] as const

export function Hero() {
  const heroRef = useRef<HTMLElement>(null)
  const [imageFailed, setImageFailed] = useState(false)

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  const keyboardY = useTransform(scrollYProgress, [0, 1], [0, 100])
  const keyboardScale = useTransform(scrollYProgress, [0, 1], [1, 0.86])
  const keyboardOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.18])
  const keyboardBlur = useTransform(scrollYProgress, [0, 0.85], [0, 10])
  const keyboardFilter = useMotionTemplate`blur(${keyboardBlur}px)`

  const watermarkY = useTransform(scrollYProgress, [0, 1], [0, -45])
  const watermarkOpacity = useTransform(scrollYProgress, [0, 1], [1, 0])

  const scrollIndicatorOpacity = useTransform(
    scrollYProgress,
    [0, 0.15],
    [1, 0],
  )

  return (
    <section
      ref={heroRef}
      className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1440px] flex-col justify-between overflow-x-clip border-x border-line/70 bg-surface"
    >
      {/* Editorial header */}
      <div className="px-6 pb-4 pt-10 sm:px-10 sm:pt-14 lg:px-14">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="min-w-0">
            <motion.p
              className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ ...REVEAL_TRANSITION, delay: 0.05 }}
            >
              03 // FLAGSHIP INSTRUMENT
            </motion.p>

            <h1 className="font-display text-2xl leading-[1.08] tracking-[-0.02em] text-ink min-[390px]:text-3xl sm:text-5xl lg:text-[clamp(44px,4.3vw,54px)]">
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ ...REVEAL_TRANSITION, delay: 0.05 }}
                >
                  PRECISION
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ ...REVEAL_TRANSITION, delay: 0.15 }}
                >
                  INSTRUMENTS.
                </motion.span>
              </span>
            </h1>
          </div>

          <motion.div
            className="max-w-sm lg:pb-1"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...REVEAL_TRANSITION, delay: 0.28 }}
          >
            <p className="font-sans text-sm leading-relaxed text-ink-muted sm:text-[15px]">
              CNC 6063 aluminum. Engineered without excess.
            </p>

            <div className="mt-5 flex items-center gap-6">
              <a
                href="#series"
                className={buttonClasses({ variant: 'primary', size: 'md' })}
              >
                EXPLORE SERIES
              </a>
              <a
                href="#switch-lab"
                className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink transition-colors hover:text-signal"
              >
                SWITCH LAB
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                />
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Monumental product scene */}
      <div className="relative flex flex-1 items-center justify-center px-6 py-2 sm:px-12 sm:py-4 lg:px-20">
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-1/2 h-[1px] origin-center bg-line/60 sm:inset-x-14"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={LINE_TRANSITION}
        />

        <span className="absolute left-6 top-1/2 hidden -translate-y-1/2 font-mono text-[9px] tracking-[0.2em] text-ink-muted/60 xl:left-14 xl:block">
          SCALE 1:1
        </span>
        <span className="absolute right-6 top-1/2 hidden -translate-y-1/2 font-mono text-[9px] tracking-[0.2em] text-ink-muted/60 xl:right-14 xl:block">
          ISOMETRIC 3:4
        </span>

        {/* Typographic watermark — behind the product, above the guide line */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
          style={{ y: watermarkY, opacity: watermarkOpacity }}
        >
          <motion.span
            className="select-none whitespace-nowrap font-display text-[15vw] leading-none tracking-[0.06em] text-ink/[0.035] lg:text-[170px] xl:text-[200px]"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={HARDWARE_SETTLE}
          >
            WERK-03
          </motion.span>
        </motion.div>

        {/* Scroll inertia layer — moves the product into depth */}
        <motion.div
          className="relative z-10 flex w-full justify-center will-change-transform"
          style={{
            y: keyboardY,
            scale: keyboardScale,
            opacity: keyboardOpacity,
            filter: keyboardFilter,
          }}
        >
          {/* Entrance layer — weighted metal settle */}
          <motion.div
            className="w-full max-w-[920px] xl:max-w-[1060px]"
            initial={{ opacity: 0, scale: 1.045, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ ...HARDWARE_SETTLE, delay: 0.12 }}
          >
            {imageFailed ? (
              <MediaPlaceholder
                src={HERO_IMAGE}
                alt="WERK-03 CMD flagship keyboard render"
                code="IMG_00 // HERO"
                aspectRatio="16/9"
                className="max-h-[58vh]"
              />
            ) : (
              <img
                src={HERO_IMAGE}
                alt="WERK-03 CMD flagship keyboard, isometric render"
                onError={() => setImageFailed(true)}
                draggable={false}
                className="relative z-10 max-h-[58vh] w-full max-w-[920px] select-none object-contain drop-shadow-[0_32px_48px_rgba(24,25,27,0.18)] drop-shadow-[0_6px_14px_rgba(24,25,27,0.08)] xl:max-w-[1060px]"
              />
            )}
          </motion.div>
        </motion.div>

        <motion.div
          className="absolute bottom-4 right-10 z-20 hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted md:flex lg:right-14"
          style={{ opacity: scrollIndicatorOpacity }}
        >
          SCROLL
          <ArrowDown aria-hidden="true" className="h-3 w-3 text-signal" />
        </motion.div>
      </div>

      {/* Architectural specification row */}
      <div className="relative px-6 sm:px-10 lg:px-14">
        <motion.div
          aria-hidden="true"
          className="h-[1px] w-full origin-left bg-line"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ ...LINE_TRANSITION, delay: 0.25 }}
        />

        <motion.dl
          className="grid grid-cols-2 gap-x-6 gap-y-3 py-4 sm:grid-cols-4 sm:py-5"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...REVEAL_TRANSITION, delay: 0.45 }}
        >
          {SPECS.map((spec, index) => (
            <div
              key={spec.label}
              className={
                index === SPECS.length - 1 ? 'sm:text-right' : undefined
              }
            >
              <dt className="font-mono text-[9px] tracking-[0.18em] text-ink-muted">
                {spec.label}
              </dt>
              <dd className="mt-0.5 font-mono text-xs font-medium text-ink">
                {spec.value}
              </dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  )
}
