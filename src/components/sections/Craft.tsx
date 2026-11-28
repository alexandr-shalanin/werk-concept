import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { MediaPlaceholder } from '../ui/MediaPlaceholder'
import { REVEAL_TRANSITION } from '../../lib/motion'

const CNC_IMAGE = '/images/detail-cnc.png'

const PRINCIPLES = [
  {
    index: '01 // MATERIAL',
    title: 'SOLID BILLET',
    copy: 'CNC-milled 6063 aluminum and frosted polycarbonate enclosures eliminate hollow case resonance and plastic flex.',
    meta: 'MASS RANGE: 1.18 – 1.42 KG',
  },
  {
    index: '02 // ARCHITECTURE',
    title: 'MODULAR BY DESIGN',
    copy: 'Hot-swap sockets, Torx fasteners, replaceable daughterboards, and open firmware keep every unit serviceable for years.',
    meta: 'SERVICE RATING: FULL DIY ACCESS',
  },
  {
    index: '03 // RESTRAINT',
    title: 'ZERO VISUAL NOISE',
    copy: 'No rainbow RGB lighting or decorative vents. Only matte anodizing, legible legends, and functional signal indicators.',
    meta: 'PALETTE: MATTE + #FF5500',
  },
] as const

const CNC_SPECS = [
  { label: 'TOLERANCE', value: '±0.02 MM' },
  { label: 'ALLOY', value: '6063-T6 BILLET' },
  { label: 'FINISH', value: '180-GRIT BEAD BLAST' },
] as const

export function Craft() {
  const mediaRef = useRef<HTMLDivElement>(null)
  const [imageFailed, setImageFailed] = useState(false)

  const { scrollYProgress } = useScroll({
    target: mediaRef,
    offset: ['start end', 'end start'],
  })

  const imageY = useTransform(scrollYProgress, [0, 1], [-36, 36])
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.08, 1.02])

  return (
    <section
      id="craft"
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
              03 // MATERIALITY &amp; CRAFT
            </p>
            <h2 className="font-display text-2xl leading-[1.1] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[42px]">
              BUILT TO OUTLAST.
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
              Machined to tight industrial tolerances with standardized fasteners
              and full component serviceability.
            </p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
              CNC 6063-T6 // MODULAR
            </p>
          </motion.div>
        </div>
      </div>

      {/* Full-bleed macro scene */}
      <div className="border-t border-line">
        <div
          ref={mediaRef}
          className="relative h-[320px] w-full overflow-hidden bg-surface-alt sm:h-[440px] lg:h-[540px]"
        >
          {imageFailed ? (
            <MediaPlaceholder
              src={CNC_IMAGE}
              alt="WERK CNC Detail"
              code="IMG_04 // CNC DETAIL"
              aspectRatio="16/9"
              className="h-full w-full"
            />
          ) : (
            <motion.div
              className="h-full w-full will-change-transform"
              style={{ y: imageY, scale: imageScale }}
            >
              <img
                src={CNC_IMAGE}
                alt="WERK CNC 6063 Aluminum Chamfer Detail"
                onError={() => setImageFailed(true)}
                draggable={false}
                className="h-full w-full select-none object-cover"
              />
            </motion.div>
          )}

          {/* Single glass element: macro figure card */}
          <div className="glass-poly absolute bottom-4 left-4 z-10 w-[260px] rounded-[6px] p-4 sm:bottom-8 sm:left-8 sm:w-[300px] sm:p-5">
            <div className="flex items-center justify-between border-b border-ink/10 pb-3 font-mono text-[10px] tracking-[0.16em] text-ink-muted">
              <span>FIG. 04 // BEVEL</span>
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-signal"
              />
            </div>

            <dl className="space-y-2 pt-3 font-mono text-[11px]">
              {CNC_SPECS.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center justify-between gap-3"
                >
                  <dt className="text-ink-muted">{spec.label}</dt>
                  <dd className="text-right font-medium text-ink">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Corner technical label */}
          <span className="absolute right-8 top-6 z-10 hidden rounded-[3px] border border-ink/10 bg-surface/65 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-ink/60 backdrop-blur-sm sm:block">
            MACRO // 1:1 SURFACE
          </span>
        </div>
      </div>

      {/* Architectural principles */}
      <div className="grid grid-cols-1 divide-y divide-line border-t border-line bg-surface lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        {PRINCIPLES.map((principle, index) => (
          <motion.div
            key={principle.index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ ...REVEAL_TRANSITION, delay: index * 0.08 }}
            className="flex flex-col justify-between gap-6 p-6 sm:p-10 lg:p-12"
          >
            <div>
              <p className="font-mono text-[10px] tracking-[0.18em] text-signal">
                {principle.index}
              </p>
              <h3 className="mt-3 font-display text-base text-ink sm:text-lg">
                {principle.title}
              </h3>
              <p className="mt-3 font-sans text-sm leading-relaxed text-ink-muted">
                {principle.copy}
              </p>
            </div>

            <p className="border-t border-line/70 pt-4 font-mono text-[10px] tracking-[0.14em] text-ink-muted/80">
              {principle.meta}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
