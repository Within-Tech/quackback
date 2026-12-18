import { guideTopicSuffix } from './guide-locale'
import { useIntl } from 'react-intl'

import { HC_LOCALE_COOKIE, localizedHcPath, parseHcLocalePath } from '@/lib/shared/help-center-url'

const LOCALE_LABELS: Record<string, string> = {
  en: 'English',
  de: 'Deutsch',
  fr: 'Français',
  es: 'Español',
  ar: 'العربية',
  ru: 'Русский',
  'pt-br': 'Português (Brasil)',
  'zh-cn': '简体中文',
  'zh-tw': '繁體中文',
  nl: 'Nederlands',
  pl: 'Polski',
  th: 'ภาษาไทย',
  uk: 'Українська',
}

interface HelpCenterLocaleSwitcherProps {
  path: string
  defaultLocale: string
  additionalLocales: string[]
}

/**
 * Manual locale switcher (domains/languages §2), rendered on every /hc page
 * so it's reachable regardless of default vs. locale-prefixed subtree.
 * Hidden entirely when no additional locale is enabled.
 */
export function HelpCenterLocaleSwitcher({
  path,
  defaultLocale,
  additionalLocales,
}: HelpCenterLocaleSwitcherProps) {
  const intl = useIntl()
  if (additionalLocales.length === 0) return null

  const locales = [defaultLocale, ...additionalLocales]

  const { locale: currentLocale, canonicalPath } = parseHcLocalePath(path, locales)

  function handleChange(next: string) {
    if (typeof document !== 'undefined') {
      const primary = /(?:^|; *)laffi_help_lang=([a-z-]+)(?:;|$)/.exec(document.cookie)?.[1]
      document.cookie = `hc_main_at_switch=${primary ?? ''}; path=/hc; max-age=31536000; samesite=lax`
      // 1 year, readable by the server for the browser-detect redirect on /hc.
      document.cookie = `${HC_LOCALE_COOKIE}=${next}; path=/hc; max-age=31536000; samesite=lax`
    }
    const target =
      localizedHcPath(next, canonicalPath) + guideTopicSuffix(canonicalPath, window.location.search)
    // Reload the whole language boundary, including the parent header and SSR catalog.
    window.location.assign(target)
  }

  return (
    <label className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border/70 px-3 hover:bg-muted focus-within:ring-2 focus-within:ring-ring">
      <svg className="size-5!" fill="currentColor" viewBox="0 0 1024 1024" aria-hidden="true">
        <path d="M550.761 343.763l1.717 3.313 122.97 281.118a26.353 26.353 0 0 1-46.772 24.064l-1.506-2.952-31.533-72.071H461.011l-31.503 72.071a26.353 26.353 0 0 1-49.423-18.01l1.114-3.102 123-281.118a26.383 26.383 0 0 1 46.562-3.313zm-22.407 79.601-44.273 101.165h88.516l-44.273-101.165z" />
        <path d="M521.306 120.471a377.826 377.826 0 0 1 370.146 302.2 26.353 26.353 0 1 1-51.621 10.481 325.12 325.12 0 0 0-623.195-48.489l-.903 2.56 58.307-19.426a26.353 26.353 0 0 1 32.106 13.583l1.204 3.072a26.353 26.353 0 0 1-13.552 32.106l-3.103 1.204-105.411 35.147a26.353 26.353 0 0 1-34.154-30.238 377.826 377.826 0 0 1 370.146-302.2zm334.878 423.393a26.353 26.353 0 0 1 35.298 29.847 377.826 377.826 0 0 1-740.352 0 26.353 26.353 0 0 1 51.652-10.481 325.12 325.12 0 0 0 620.213 56.23l2.891-7.469-42.134 16.203a26.353 26.353 0 0 1-32.678-12.107l-1.385-3.012a26.353 26.353 0 0 1 12.137-32.678l3.012-1.385 91.346-35.148z" />
      </svg>
      <select
        className="max-w-24 cursor-pointer bg-transparent text-sm outline-none"
        value={currentLocale}
        onChange={(event) => handleChange(event.currentTarget.value)}
        aria-label={intl.formatMessage({
          id: 'portal.hc.localeSwitcher.ariaLabel',
          defaultMessage: 'Language',
        })}
      >
        {locales.map((locale) => (
          <option className="bg-background text-foreground" key={locale} value={locale}>
            {LOCALE_LABELS[locale] ?? locale}
          </option>
        ))}
      </select>
    </label>
  )
}
