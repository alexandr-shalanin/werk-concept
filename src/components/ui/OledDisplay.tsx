import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type OledAccent = 'signal' | 'cyan'

export interface OledDisplayProps {
  children: ReactNode
  tag?: string
  accent?: OledAccent
  className?: string
}

const accentClasses: Record<OledAccent, string> = {
  signal: 'border-signal/60 text-signal',
  cyan: 'border-led-cyan/60 text-led-cyan',
}

export function OledDisplay({
  children,
  tag,
  accent = 'signal',
  className,
}: OledDisplayProps) {
  return (
    <span
      className={cn(
        'oled-scanlines inline-flex max-w-full items-center gap-2 overflow-hidden rounded-[4px] border border-ink/80 bg-[#0E0F11] px-3 py-1.5 font-oled text-[11px] leading-none tracking-wider text-surface',
        className,
      )}
    >
      {tag ? (
        <span
          className={cn(
            'relative z-[2] shrink-0 rounded-[2px] border px-1 py-0.5 text-[9px]',
            accentClasses[accent],
          )}
        >
          {tag}
        </span>
      ) : null}
      <span className="relative z-[2] truncate">{children}</span>
    </span>
  )
}
