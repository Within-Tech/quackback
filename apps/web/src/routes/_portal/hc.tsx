import { createFileRoute, notFound, Outlet } from '@tanstack/react-router'
import { parseHcLocalePath } from '@/lib/shared/help-center-url'
import {
  DEFAULT_LOCALE,
  isRtlLocale,
  seedAreaMessages,
  normalizeLocale,
  loadPortalMessages,
} from '@/lib/shared/i18n'
import type { FeatureFlags, HelpCenterConfig } from '@/lib/shared/types/settings'
import { setPublicDocumentCacheHeaders } from '@/lib/server/functions/public-cache'

export const Route = createFileRoute('/_portal/hc')({
  beforeLoad: async ({ context }) => {
    const { settings } = context

    const flags = settings?.featureFlags as FeatureFlags | undefined
    if (!flags?.helpCenter) throw notFound()

    // The primary domain's /hc pages move to the help center's own domain in
    // the section host middleware (lib/server/middleware/section-host.ts).
  },
  staleTime: 0,
  shouldReload: true,
  loader: async ({ context, location }) => {
    const { settings } = context
    const helpCenterConfig = (settings?.helpCenterConfig as HelpCenterConfig | null) ?? null
    // Help center strings stay out of the catalog every other page seeds;
    // these pages read them with the page.
    const language =
      normalizeLocale(
        parseHcLocalePath(location.pathname, [
          DEFAULT_LOCALE,
          ...(helpCenterConfig?.locales?.additional ?? []),
        ]).locale
      ) ?? DEFAULT_LOCALE
    const [messages, portal] = await Promise.all([
      seedAreaMessages(language, 'helpCenter'),
      loadPortalMessages(language),
      typeof window === 'undefined' ? setPublicDocumentCacheHeaders() : undefined,
    ])
    return { helpCenterConfig, messages, language, catalog: { ...portal, ...messages } }
  },
  head: ({ loaderData }) => {
    const indexable = loaderData?.helpCenterConfig?.seo?.indexable !== false
    return {
      meta: indexable ? [] : [{ name: 'robots', content: 'noindex, nofollow' }],
    }
  },
  component: HelpCenterLayoutRoute,
})

function HelpCenterLayoutRoute() {
  const { language } = Route.useLoaderData()
  return (
    <div
      className="flex flex-1 min-h-0 flex-col"
      lang={language}
      dir={isRtlLocale(language) ? 'rtl' : 'ltr'}
    >
      <div className="flex-1 min-w-0">
        <Outlet />
      </div>
      <footer className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
        <a href="https://laffi.app" className="text-sm text-muted-foreground hover:underline">
          Laffi ↗
        </a>
      </footer>
    </div>
  )
}
