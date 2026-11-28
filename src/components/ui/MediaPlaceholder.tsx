import { useState } from 'react'
import { cn } from '../../lib/cn'

export type MediaAspectRatio = '16/9' | '4/3' | '1/1'

export interface MediaPlaceholderProps {
  src: string
  alt: string
  code: string
  aspectRatio?: MediaAspectRatio
  className?: string
}

const aspectClasses: Record<MediaAspectRatio, string> = {
  '16/9': 'aspect-[16/9]',
  '4/3': 'aspect-[4/3]',
  '1/1': 'aspect-square',
}

const cornerClasses = [
  'left-3 top-3 border-l border-t',
  'right-3 top-3 border-r border-t',
  'bottom-3 left-3 border-b border-l',
  'bottom-3 right-3 border-b border-r',
]

export function MediaPlaceholder({
  src,
  alt,
  code,
  aspectRatio = '16/9',
  className,
}: MediaPlaceholderProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const failed = failedSrc === src

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden rounded-[4px] border border-line bg-surface-alt',
        aspectClasses[aspectRatio],
        className,
      )}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          role="img"
          aria-label={`${alt} — image pending`}
          className="bg-tech-grid absolute inset-0 flex flex-col justify-between p-3"
        >
          {cornerClasses.map((corner) => (
            <span
              key={corner}
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute h-4 w-4 border-ink/30',
                corner,
              )}
            />
          ))}

          <div className="flex items-start justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
            <span>{code}</span>
            <span className="hidden sm:inline">ASSET PENDING</span>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
            <span className="relative flex h-6 w-6 items-center justify-center">
              <span className="absolute h-px w-6 bg-ink/30" />
              <span className="absolute h-6 w-px bg-ink/30" />
              <span className="relative h-1.5 w-1.5 rounded-full border border-ink/40 bg-surface-alt" />
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink">
              {code}
            </span>
            <span className="max-w-full break-all font-mono text-[10px] tracking-wide text-ink-muted">
              {src}
            </span>
          </div>

          <div className="flex items-end justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-muted">
            <span>DROP FILE IN /PUBLIC/IMAGES</span>
            <span className="hidden sm:inline">{aspectRatio}</span>
          </div>
        </div>
      )}
    </div>
  )
}
