import { it, expect } from 'vitest'
import { helpLocalePreference, resolveHcLandingLocale } from '../help-center-url'

it.each([
  ['', 'fr'],
  ['laffi_help_lang=zh-tw', 'zh-tw'],
  ['laffi_help_lang=zh-tw; hc_main_at_switch=zh-tw; hc_locale=en', null],
  ['hc_locale=fr; hc_main_at_switch=en; laffi_help_lang=zh-tw', 'zh-tw'],
  ['hc_locale=zh-tw', 'zh-tw'],
  ['laffi_help_lang=unknown', null],
  ['other_hc_locale=en; laffi_help_lang=fr', 'fr'],
])('resolves main and manual language preferences for %s', (cookie, expected) => {
  expect(
    resolveHcLandingLocale({
      cookieLocale: helpLocalePreference(cookie),
      acceptLanguage: 'fr',
      enabledAdditionalLocales: ['fr', 'zh-tw'],
      defaultLocale: 'en',
    })
  ).toBe(expected)
})
