import { cn } from '../../lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'glass'
export type ButtonSize = 'sm' | 'md' | 'lg'

const baseClasses =
  'inline-flex select-none items-center justify-center gap-2 rounded-[4px] border font-mono text-xs font-medium uppercase tracking-wider transition-[background-color,border-color,color,transform] duration-150 active:translate-y-[1px] disabled:pointer-events-none disabled:opacity-40 [&_svg]:h-3.5 [&_svg]:w-3.5 [&_svg]:shrink-0'

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'border-transparent bg-signal text-white hover:bg-signal-hover',
  secondary: 'border-transparent bg-ink text-surface hover:bg-hardware',
  outline:
    'border-ink/20 bg-transparent text-ink hover:border-ink hover:bg-ink/5',
  glass: 'glass-poly text-ink hover:bg-white/90',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 gap-1.5 px-3',
  md: 'h-10 gap-2 px-4',
  lg: 'h-12 gap-2.5 px-5',
}

export interface ButtonClassOptions {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
}

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: ButtonClassOptions = {}): string {
  return cn(baseClasses, variantClasses[variant], sizeClasses[size], className)
}
