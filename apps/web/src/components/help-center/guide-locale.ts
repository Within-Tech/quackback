import labels from './creation-topics.json'
export function isGuideLocale(locale: string): locale is keyof typeof labels {
  return Object.prototype.hasOwnProperty.call(labels, locale)
}
