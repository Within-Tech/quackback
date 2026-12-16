import { HelpFooter } from '@/components/help-center/help-footer'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { FormattedMessage } from 'react-intl'
import { createIsomorphicFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { HelpCenterHero } from '@/components/help-center/help-center-hero'
import { HelpCenterHeroSearch } from '@/components/help-center/help-center-search'
import { HelpCenterCategoryGrid } from '@/components/help-center/help-center-category-grid'
import { HelpCenterPopularArticles } from '@/components/help-center/help-center-popular-articles'
import {
  helpCenterHeadMessages,
  helpCenterHeadPortal,
} from '@/components/help-center/help-center-head'
import {
  listPublicCategoriesFn,
  listPopularPublicArticlesFn,
} from '@/lib/server/functions/help-center'
import { helpLocalePreference, resolveHcLandingLocale } from '@/lib/shared/help-center-url'
import type { HelpCenterConfig } from '@/lib/shared/types/settings'
import { landingCopy } from '@/components/help-center/help-center-landing-copy'
import { useHelpCenterLandingCopy } from '@/components/help-center/use-help-center-landing-copy'
import { resolvePortalOgImageUrl } from '@/lib/shared/portal-og-image'
import { useWorkspaceSettings } from '@/lib/client/hooks/use-root-context'

/**
 * Request context for browser-locale detection. The isomorphic split
 * keeps the server-only header import out of the client bundle
 * (import-protection denies it there); a client-side nav that already landed
 * here has nothing to detect.
 */
const landingRequestContext = createIsomorphicFn()
  .client((): { cookieHeader: string; acceptLanguage: string | null } | null => ({
    cookieHeader: document.cookie,
    acceptLanguage: null,
  }))
  .server((): { cookieHeader: string; acceptLanguage: string | null } | null => {
    try {
      const headers = getRequestHeaders()
      return {
        cookieHeader: headers.get('cookie') ?? '',
        acceptLanguage: headers.get('accept-language'),
      }
    } catch {
      return null
    }
  })

/** Respect a saved choice on both initial requests and portal navigation. */
function landingLocaleRedirectTarget(helpCenterConfig?: HelpCenterConfig): string | null {
  const additional = helpCenterConfig?.locales?.additional ?? []
  if (additional.length === 0) return null
  const req = landingRequestContext()
  if (!req) return null
  return resolveHcLandingLocale({
    cookieLocale: helpLocalePreference(req.cookieHeader),
    acceptLanguage: req.acceptLanguage,
    enabledAdditionalLocales: additional,
    defaultLocale: helpCenterConfig?.locales?.default ?? 'en',
  })
}

export const Route = createFileRoute('/_portal/hc/')({
  beforeLoad: async ({ context }) => {
    const { settings } = context
    const helpCenterConfig = settings?.helpCenterConfig as HelpCenterConfig | undefined
    const target = landingLocaleRedirectTarget(helpCenterConfig)
    if (target) throw redirect({ to: `/hc/${target}` as '/', replace: true })
  },
  loader: async ({ context }) => {
    const { settings } = context
    const helpCenterConfig = settings?.helpCenterConfig as HelpCenterConfig | undefined
    const [categories, popularArticles] = await Promise.all([
      listPublicCategoriesFn({ data: {} }),
      listPopularPublicArticlesFn({ data: { limit: 6 } }),
    ])

    return {
      categories,
      popularArticles,
      helpCenterConfig: helpCenterConfig ?? null,
      workspaceName: settings?.name ?? 'Help Center',
      logoUrl: resolvePortalOgImageUrl(
        { logoUrl: settings?.brandingData?.logoUrl },
        context.baseUrl
      ),
    }
  },
  head: ({ loaderData, matches }) => {
    if (!loaderData) return {}

    const { helpCenterConfig, workspaceName, logoUrl } = loaderData
    const messages = helpCenterHeadMessages(matches)
    const { title, description } = landingCopy(
      helpCenterConfig,
      (copy) => messages[copy.id] ?? copy.defaultMessage
    )

    const pageTitle = `${title} - ${workspaceName}`
    const { helpUrl } = helpCenterHeadPortal(matches)
    const canonicalUrl = helpUrl('/hc')

    return {
      meta: [
        { title: pageTitle },
        { name: 'description', content: description },
        { property: 'og:title', content: pageTitle },
        { property: 'og:description', content: description },
        { property: 'og:image', content: logoUrl },
        { name: 'twitter:title', content: pageTitle },
        { name: 'twitter:description', content: description },
      ],
      links: canonicalUrl ? [{ rel: 'canonical', href: canonicalUrl }] : [],
    }
  },
  component: HelpCenterLandingPage,
})

function HelpCenterLandingPage() {
  const { categories, popularArticles, helpCenterConfig } = Route.useLoaderData()
  const settings = useWorkspaceSettings()
  const askAiEnabled = !!settings?.featureFlags?.helpCenter

  const { title, description } = useHelpCenterLandingCopy(helpCenterConfig)

  return (
    <>
      <HelpCenterHero variant="home" title={title} description={description}>
        <HelpCenterHeroSearch showGuides askAiEnabled={askAiEnabled} />
      </HelpCenterHero>

      <section
        aria-labelledby="hc-topics"
        className="mx-auto max-w-6xl px-4 pb-9 pt-2 sm:px-6 animate-in fade-in duration-300 fill-mode-backwards"
        style={{ animationDelay: '100ms' }}
      >
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 id="hc-topics" className="text-2xl font-semibold tracking-tight text-foreground">
            <FormattedMessage id="portal.hc.home.browseByTopic" defaultMessage="Browse by topic" />
          </h2>
        </div>
        <HelpCenterCategoryGrid categories={categories} />
      </section>

      <HelpCenterPopularArticles categories={categories} articles={popularArticles} />
      <HelpFooter />
    </>
  )
}
