import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type TechBadgeVariant = 'default' | 'signal' | 'glass' | 'dark'
export type TechBadgeDot = 'signal' | 'amber' | 'cyan' | 'green'

export interface TechBadgeProps {
  children: ReactNode
  variant?: TechBadgeVariant
  dot?: TechBadgeDot
  className?: string
}

const variantClasses: Record<TechBadgeVariant, string> = {
  default: 'border-line bg-surface-alt text-ink-muted',
  signal: 'border-signal/30 bg-signal/10 text-signal',
  glass: 'glass-poly text-ink',
  dark: 'border-transparent bg-hardware text-surface',
}

const dotClasses: Record<TechBadgeDot, string> = {
  signal: 'bg-signal',
  amber: 'bg-led-amber',
  cyan: 'bg-led-cyan',
  green: 'bg-emerald-500',
}

export function TechBadge({
  children,
  variant = 'default',
  dot,
  className,
}: TechBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[4px] border px-2 py-1 font-mono text-[10px] font-medium uppercase leading-none tracking-[0.12em]',
        variantClasses[variant],
        className,
      )}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className={cn(
            'h-1.5 w-1.5 shrink-0 rounded-full ring-1 ring-ink/10',
            dotClasses[dot],
          )}
        />
      ) : null}
      {children}
    </span>
  )
}
