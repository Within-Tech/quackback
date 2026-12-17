import { isGuideLocale } from './guide-locale'
import { useIntl } from 'react-intl'
import { LightBulbIcon } from '@heroicons/react/24/outline'
import labels from '@/lib/shared/help-guides/labels.json'
import { isProductEnabled } from '@/lib/shared/types/settings'
import { Link } from '@tanstack/react-router'
import { FormattedMessage } from 'react-intl'
import {
  useSectionLinks,
  useSessionContext,
  useWorkspaceSettings,
} from '@/lib/client/hooks/use-root-context'
import { crossHostTabHref } from '@/lib/shared/portal-header-nav'
import { isPortalSupportSurfaceEnabled } from '@/lib/shared/support-surfaces'

export function HelpFooter() {
  const locale = useIntl().locale.toLowerCase()
  const copy = isGuideLocale(locale) ? labels[locale] : null
  const settings = useWorkspaceSettings()
  const links = useSectionLinks()
  const user = useSessionContext()?.user
  const signedIn = !!user && user.principalType !== 'anonymous'
  const support = isPortalSupportSurfaceEnabled(settings?.featureFlags, settings?.portalConfig)
  const feedback = isProductEnabled(settings?.featureFlags, 'feedback')
  const action =
    'inline-flex min-w-0 items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 py-4 text-center text-sm font-medium transition-colors hover:border-primary/50 hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-ring'
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6">
      {(support || feedback) && (
        <div className={`grid gap-3 ${support && feedback ? 'grid-cols-2' : ''}`}>
          {support && (
            <Link
              to={crossHostTabHref('support', '/support', links, { signedIn }) ?? '/support'}
              className={action}
            >
              <svg
                aria-hidden="true"
                className="size-5 shrink-0 text-primary-ink"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 14v-3a9 9 0 0 1 18 0v6q0 4-6 4h-3M3 12h4v6H5q-2 0-2-2Zm18 0h-4v6h2q2 0 2-2Z" />
              </svg>
              {copy?.support ?? (
                <FormattedMessage
                  id="portal.hc.articleFeedback.contactSupport"
                  defaultMessage="Contact support"
                />
              )}
            </Link>
          )}
          {feedback && (
            <Link
              to={crossHostTabHref('feedback', '/', links, { signedIn }) ?? '/'}
              className={action}
            >
              <LightBulbIcon aria-hidden="true" className="size-5 shrink-0 text-primary-ink" />
              {copy?.feedback ?? (
                <FormattedMessage id="portal.header.nav.feedback" defaultMessage="Feedback" />
              )}
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
