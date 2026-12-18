import labels from '@/lib/shared/help-guides/labels.json'
export function isGuideLocale(locale: string): locale is keyof typeof labels {
  return Object.prototype.hasOwnProperty.call(labels, locale)
}

// Avoid pulling the full article catalog into the initial homepage bundle.
export const faqSlugs = new Set([
  'getting-started',
  'support',
  'characters-and-creating',
  'crystals-and-rewards',
  'account',
  'safety-and-privacy',
])

export const topics = ['all', 'character', 'bulkImport', 'story', 'worldbook', 'media']

export function guideTopicSuffix(canonicalPath: string, search: string) {
  const topic = new URLSearchParams(search).get('topic')
  return canonicalPath.endsWith('-characters-and-creating') && topic && topics.includes(topic)
    ? '?topic=' + topic
    : ''
}
