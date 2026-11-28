import { useEffect, useRef, useState } from 'react'
import { animate, motion } from 'framer-motion'
import type { Switch } from '../../data/catalog'
import { EASE_INDUSTRIAL } from '../../lib/motion'

const VIEW_WIDTH = 560
const VIEW_HEIGHT = 250

const PLOT = {
  left: 48,
  top: 22,
  right: 20,
  bottom: 38,
} as const

const PLOT_WIDTH = VIEW_WIDTH - PLOT.left - PLOT.right
const PLOT_HEIGHT = VIEW_HEIGHT - PLOT.top - PLOT.bottom

const MAX_TRAVEL = 4
const MAX_FORCE = 80

const TRAVEL_TICKS = [0, 1, 2, 3, 4] as const
const FORCE_TICKS = [0, 20, 40, 60, 80] as const

const SIGNAL = '#FF5500'
const INK = '#18191B'
const GRID = '#D8D8D3'
const MUTED = '#6E7175'
const SURFACE = '#F4F4F2'

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Travel (mm) → SVG x. */
function x(mm: number): number {
  return PLOT.left + (clamp(mm, 0, MAX_TRAVEL) / MAX_TRAVEL) * PLOT_WIDTH
}

/** Force (gf) → SVG y. */
function y(gf: number): number {
  return PLOT.top + (1 - clamp(gf, 0, MAX_FORCE) / MAX_FORCE) * PLOT_HEIGHT
}

interface CurveGeometry {
  line: string
  area: string
  stopTop: number
}

function buildCurve(item: Switch): CurveGeometry {
  const total = item.totalTravel
  const bottom = item.bottomOutForce

  let line: string

  if (item.id === 'tactile') {
    // Rounded tactile hump, a slight dip, then a firm bottom-out.
    line = [
      `M ${x(0)} ${y(30)}`,
      `C ${x(0.42)} ${y(43)} ${x(0.8)} ${y(58)} ${x(1.1)} ${y(63)}`,
      `C ${x(1.32)} ${y(65)} ${x(1.62)} ${y(59)} ${x(item.preTravel)} ${y(item.actuationForce)}`,
      `C ${x(item.preTravel + 0.34)} ${y(item.actuationForce + 2.4)} ${x(total - 0.45)} ${y(bottom - 4)} ${x(total)} ${y(bottom)}`,
    ].join(' ')
  } else if (item.id === 'silent') {
    // Gentle, even ramp that flattens into the dampened bottom-out.
    line = [
      `M ${x(0)} ${y(26)}`,
      `C ${x(0.55)} ${y(30.5)} ${x(1.2)} ${y(38)} ${x(item.preTravel)} ${y(item.actuationForce)}`,
      `C ${x(item.preTravel + 0.55)} ${y(item.actuationForce + 4)} ${x(total - 0.65)} ${y(bottom - 0.8)} ${x(total)} ${y(bottom)}`,
    ].join(' ')
  } else {
    // Linear: an even, uninflected rise.
    line = [
      `M ${x(0)} ${y(28)}`,
      `C ${x(0.7)} ${y(34)} ${x(1.35)} ${y(41.5)} ${x(item.preTravel)} ${y(item.actuationForce)}`,
      `C ${x(item.preTravel + 0.45)} ${y(item.actuationForce + 3)} ${x(total - 0.55)} ${y(bottom - 3)} ${x(total)} ${y(bottom)}`,
    ].join(' ')
  }

  return {
    line,
    area: `${line} L ${x(total)} ${y(0)} L ${x(0)} ${y(0)} Z`,
    stopTop: Math.min(78, bottom + 13),
  }
}

interface CursorState {
  x: number
  y: number
  mm: number
  gf: number
  visible: boolean
}

const INITIAL_CURSOR: CursorState = {
  x: x(0),
  y: y(28),
  mm: 0,
  gf: 0,
  visible: false,
}

export interface ForceCurveChartProps {
  switchItem: Switch
  isPressed: boolean
}

export function ForceCurveChart({
  switchItem,
  isPressed,
}: ForceCurveChartProps) {
  const pathRef = useRef<SVGPathElement | null>(null)
  const progressRef = useRef(0)
  const [cursor, setCursor] = useState<CursorState>(INITIAL_CURSOR)

  const curve = buildCurve(switchItem)
  const actuationX = x(switchItem.preTravel)
  const actuationY = y(switchItem.actuationForce)
  const labelToLeft = actuationX > VIEW_WIDTH - 190
  const labelX = labelToLeft ? actuationX - 12 : actuationX + 12
  const labelAnchor = labelToLeft ? 'end' : 'start'

  // Drive the cursor along the real curve geometry while the key is held.
  useEffect(() => {
    const path = pathRef.current
    if (!path) return

    const target = isPressed ? 1 : 0
    const from = progressRef.current

    if (from === target) {
      if (target === 0) {
        progressRef.current = 0
      }
      return
    }

    const controls = animate(from, target, {
      duration: isPressed ? 0.11 : 0.14,
      ease: 'linear',
      onUpdate: (value) => {
        progressRef.current = value

        const length = path.getTotalLength()
        const point = path.getPointAtLength(length * value)
        const mm = clamp(
          ((point.x - PLOT.left) / PLOT_WIDTH) * MAX_TRAVEL,
          0,
          MAX_TRAVEL,
        )
        const gf = clamp(
          (1 - (point.y - PLOT.top) / PLOT_HEIGHT) * MAX_FORCE,
          0,
          MAX_FORCE,
        )

        setCursor({
          x: point.x,
          y: point.y,
          mm,
          gf,
          visible: true,
        })
      },
      onComplete: () => {
        if (target === 0) {
          progressRef.current = 0
          setCursor(INITIAL_CURSOR)
        }
      },
    })

    return () => {
      controls.stop()
    }
  }, [isPressed, switchItem.id])

  const telemetry = `${cursor.visible ? cursor.mm.toFixed(2) : '0.00'} MM / ${
    cursor.visible ? Math.round(cursor.gf).toString().padStart(2, '0') : '00'
  } GF`

  return (
    <svg
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      role="img"
      aria-label={`Force-travel curve for ${switchItem.name}: ${switchItem.actuationForce} gram actuation at ${switchItem.preTravel} millimeters, ${switchItem.bottomOutForce} gram bottom-out at ${switchItem.totalTravel} millimeters.`}
      className="h-auto w-full overflow-visible"
    >
      {/* Engineering grid */}
      <g aria-hidden="true">
        {TRAVEL_TICKS.map((tick) => (
          <line
            key={`travel-${tick}`}
            x1={x(tick)}
            y1={y(0)}
            x2={x(tick)}
            y2={y(MAX_FORCE)}
            stroke={GRID}
            strokeWidth="1"
          />
        ))}

        {FORCE_TICKS.map((tick) => (
          <line
            key={`force-${tick}`}
            x1={x(0)}
            y1={y(tick)}
            x2={x(MAX_TRAVEL)}
            y2={y(tick)}
            stroke={GRID}
            strokeWidth="1"
          />
        ))}
      </g>

      {/* Axis labels */}
      <g aria-hidden="true">
        {FORCE_TICKS.map((tick) => (
          <text
            key={`force-label-${tick}`}
            x={x(0) - 8}
            y={y(tick) + 3}
            textAnchor="end"
            fill={MUTED}
            className="font-mono text-[9px]"
          >
            {tick}
          </text>
        ))}

        {TRAVEL_TICKS.map((tick) => (
          <text
            key={`travel-label-${tick}`}
            x={x(tick)}
            y={y(0) + 16}
            textAnchor="middle"
            fill={MUTED}
            className="font-mono text-[9px]"
          >
            {tick.toFixed(1)}
          </text>
        ))}
      </g>

      {/* Delicate area under the measured curve */}
      <motion.path
        key={`area-${switchItem.id}`}
        d={curve.area}
        fill="rgba(24,25,27,0.035)"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        pointerEvents="none"
      />

      {/* Measured force-travel curve */}
      <motion.path
        key={`curve-${switchItem.id}`}
        ref={pathRef}
        d={curve.line}
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.55, ease: EASE_INDUSTRIAL }}
        pointerEvents="none"
      />

      {/* Hard bottom-out wall at total travel */}
      <motion.path
        key={`stop-${switchItem.id}`}
        d={`M ${x(switchItem.totalTravel)} ${y(switchItem.bottomOutForce)} L ${x(switchItem.totalTravel)} ${y(curve.stopTop)}`}
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.25, ease: EASE_INDUSTRIAL }}
        pointerEvents="none"
      />

      {/* Actuation point */}
      <motion.g
        key={`actuation-${switchItem.id}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, delay: 0.18, ease: EASE_INDUSTRIAL }}
        pointerEvents="none"
      >
        <line
          x1={actuationX}
          y1={y(0)}
          x2={actuationX}
          y2={actuationY}
          stroke={SIGNAL}
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <circle
          cx={actuationX}
          cy={actuationY}
          r="4.5"
          fill={SURFACE}
          stroke={SIGNAL}
          strokeWidth="1.5"
        />
        <circle cx={actuationX} cy={actuationY} r="1.5" fill={SIGNAL} />

        <text
          x={labelX}
          y={actuationY + 18}
          textAnchor={labelAnchor}
          fill={MUTED}
          className="font-mono text-[9px] tracking-[0.08em]"
        >
          {`ACTUATION // ${switchItem.preTravel.toFixed(1)}MM · ${switchItem.actuationForce}GF`}
        </text>
      </motion.g>

      {/* Live cursor along the curve */}
      {cursor.visible ? (
        <g pointerEvents="none">
          <circle
            cx={cursor.x}
            cy={cursor.y}
            r="10"
            fill={SIGNAL}
            opacity="0.22"
          />
          <circle cx={cursor.x} cy={cursor.y} r="5" fill={SIGNAL} />
        </g>
      ) : null}

      {/* Live telemetry readout */}
      <text
        x={VIEW_WIDTH - PLOT.right}
        y={13}
        textAnchor="end"
        fill={cursor.visible ? SIGNAL : MUTED}
        className="font-mono text-[10px] tracking-[0.08em]"
      >
        {telemetry}
      </text>
    </svg>
  )
}
