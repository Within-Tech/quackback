import { useNavigate } from '@tanstack/react-router'
import { useIntl } from 'react-intl'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { HC_LOCALE_COOKIE, localizedHcPath } from '@/lib/shared/help-center-url'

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
  currentLocale: string
  defaultLocale: string
  additionalLocales: string[]
  /** The unprefixed /hc path of the page currently being viewed. */
  canonicalPath: string
}

/**
 * Manual locale switcher (domains/languages §2), rendered on every /hc page
 * so it's reachable regardless of default vs. locale-prefixed subtree.
 * Hidden entirely when no additional locale is enabled.
 */
export function HelpCenterLocaleSwitcher({
  currentLocale,
  defaultLocale,
  additionalLocales,
  canonicalPath,
}: HelpCenterLocaleSwitcherProps) {
  const intl = useIntl()
  const navigate = useNavigate()
  if (additionalLocales.length === 0) return null

  const locales = [defaultLocale, ...additionalLocales]

  function handleChange(next: string) {
    if (typeof document !== 'undefined') {
      const primary = /(?:^|; *)laffi_help_lang=([a-z-]+)(?:;|$)/.exec(document.cookie)?.[1]
      document.cookie = `hc_main_at_switch=${primary ?? ''}; path=/hc; max-age=31536000; samesite=lax`
      // 1 year, readable by the server for the browser-detect redirect on /hc.
      document.cookie = `${HC_LOCALE_COOKIE}=${next}; path=/hc; max-age=31536000; samesite=lax`
    }
    const target = localizedHcPath(next, canonicalPath)
    void navigate({ to: target as string as '/', replace: true, resetScroll: false })
  }

  return (
    <Select value={currentLocale} onValueChange={handleChange}>
      <SelectTrigger
        size="sm"
        className="h-9 gap-1.5 border-none bg-transparent shadow-none text-xs"
        aria-label={intl.formatMessage({
          id: 'portal.hc.localeSwitcher.ariaLabel',
          defaultMessage: 'Language',
        })}
      >
        <svg className="size-6!" fill="currentColor" viewBox="0 0 1024 1024" aria-hidden="true">
          <path d="M550.761 343.763l1.717 3.313 122.97 281.118a26.353 26.353 0 0 1-46.772 24.064l-1.506-2.952-31.533-72.071H461.011l-31.503 72.071a26.353 26.353 0 0 1-49.423-18.01l1.114-3.102 123-281.118a26.383 26.383 0 0 1 46.562-3.313zm-22.407 79.601-44.273 101.165h88.516l-44.273-101.165z" />
          <path d="M521.306 120.471a377.826 377.826 0 0 1 370.146 302.2 26.353 26.353 0 1 1-51.621 10.481 325.12 325.12 0 0 0-623.195-48.489l-.903 2.56 58.307-19.426a26.353 26.353 0 0 1 32.106 13.583l1.204 3.072a26.353 26.353 0 0 1-13.552 32.106l-3.103 1.204-105.411 35.147a26.353 26.353 0 0 1-34.154-30.238 377.826 377.826 0 0 1 370.146-302.2zm334.878 423.393a26.353 26.353 0 0 1 35.298 29.847 377.826 377.826 0 0 1-740.352 0 26.353 26.353 0 0 1 51.652-10.481 325.12 325.12 0 0 0 620.213 56.23l2.891-7.469-42.134 16.203a26.353 26.353 0 0 1-32.678-12.107l-1.385-3.012a26.353 26.353 0 0 1 12.137-32.678l3.012-1.385 91.346-35.148z" />
        </svg>
        <SelectValue>{LOCALE_LABELS[currentLocale] ?? currentLocale}</SelectValue>
      </SelectTrigger>
      <SelectContent align="end">
        {locales.map((locale) => (
          <SelectItem key={locale} value={locale}>
            {LOCALE_LABELS[locale] ?? locale}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
