import { useEffect, useState } from 'react'

/**
 * True when this page runs inside another site's iframe (e.g. an operator
 * console that embeds the Quackback admin). Always false during SSR and the
 * first client render, so hydration matches; it flips right after mount.
 */
export function useIsEmbedded(): boolean {
  const [embedded, setEmbedded] = useState(false)
  useEffect(() => {
    try {
      setEmbedded(window.self !== window.top)
    } catch {
      // Reading window.top can throw in a sandboxed frame: that is a frame.
      setEmbedded(true)
    }
  }, [])
  return embedded
}
