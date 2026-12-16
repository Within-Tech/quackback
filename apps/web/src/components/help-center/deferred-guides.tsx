import { lazy, Suspense } from 'react'
import type { ComponentProps } from 'react'

const Guides = lazy(async () => ({ default: (await import('./laffi-guides')).LaffiGuides }))

export function DeferredGuides(props: ComponentProps<typeof Guides>) {
  return (
    <Suspense fallback={<div role="status" className="h-6 animate-pulse rounded bg-muted" />}>
      <Guides {...props} />
    </Suspense>
  )
}
