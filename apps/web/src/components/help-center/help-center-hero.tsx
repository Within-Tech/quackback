import type { ReactNode } from 'react'
import { cn } from '@/lib/shared/utils'

interface HelpCenterHeroProps {
  /** 'home' shows the heading + subtitle above the search; 'compact' is search-only. */
  variant: 'home' | 'compact'
  title?: string
  description?: string
  /** The search element (rendered below the heading on home, alone on compact). */
  children: ReactNode
}

const wash =
  'radial-gradient(ellipse 50% 80% at 50% 45%, color-mix(in srgb, var(--primary) 23%, transparent), transparent 92%)'

/**
 * Full-bleed hero band shared across the help-center pages. The <section> itself
 * is never clipped so the search autocomplete dropdown and Ask-AI answer panel can
 * overflow below it; only the decorative background layer clips its own glow.
 */
export function HelpCenterHero({ variant, title, description, children }: HelpCenterHeroProps) {
  return (
    <section
      className={cn(
        'relative w-full',
        variant === 'home' ? 'mb-6 py-10 sm:py-14' : 'py-8 sm:py-10'
      )}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0" style={{ background: wash }} />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        {variant === 'home' && title && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <h1
              data-qb-edit="hc-home"
              className="text-center text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl"
            >
              {title}
            </h1>
            {description && (
              <p
                data-qb-edit="hc-home"
                className="mx-auto mt-3 max-w-xl text-center text-base leading-relaxed text-muted-foreground"
              >
                {description}
              </p>
            )}
            <div className="mt-7 mx-auto max-w-3xl">{children}</div>
          </div>
        )}
        {variant === 'compact' && children}
      </div>
    </section>
  )
}
