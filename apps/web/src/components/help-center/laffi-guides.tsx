import { isGuideLocale } from './guide-locale'
import { useState } from 'react'
import labels from './generated/labels.json'
import guides from './guide-index.json'
import articles from './generated/articles.json'

type Article = { title: string; steps: { heading?: string; body: string }[] }

const topics = ['all', 'character', 'story', 'worldbook', 'media']

export function LaffiGuides({
  locale,
  slug,
  query,
  preview = false,
}: {
  locale: string
  slug?: string
  query?: string
  preview?: boolean
}) {
  const [topic, setTopic] = useState('all')
  const language = isGuideLocale(locale) ? locale : 'en'
  const texts: Record<string, Article> = articles[language]
  const search = query?.trim().toLowerCase()
  if (!search && !slug) return null
  const copy = labels[language]
  const creation = !preview && !search && slug === 'characters-and-creating'
  const items = guides
    .map((item) => ({ ...item, ...texts[item.id] }))
    .filter((item) =>
      search
        ? [item.title, ...item.steps.flatMap((step) => [step.heading ?? '', step.body])].some(
            (line) => line.toLowerCase().includes(search)
          )
        : item.slug === slug &&
          (!preview || item.faq) &&
          (!creation || topic === 'all' || item.section === topic)
    )
  items.sort((a, b) => Number('lesson' in b) - Number('lesson' in a))
  if (!items.length) return null
  return (
    <section lang={language} dir="auto" className="my-6 text-start">
      {!preview && (
        <h2 className="mb-3 text-lg font-semibold">
          {creation ? copy.heading : copy.instructions}
        </h2>
      )}
      {creation && (
        <div className="mb-5 flex flex-wrap gap-2">
          {topics.map((id, i) => (
            <button
              key={id}
              type="button"
              onClick={() => setTopic(id)}
              aria-pressed={id === topic}
              className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary/60 aria-pressed:border-primary/50 aria-pressed:bg-primary/15 aria-pressed:text-primary-ink"
            >
              {copy.tabs[i]}
            </button>
          ))}
        </div>
      )}
      <div
        className={
          preview
            ? 'border-t border-border'
            : 'divide-y divide-border rounded-2xl border border-border bg-card px-5'
        }
      >
        {items.slice(0, preview ? 4 : undefined).map((item) => {
          const { title: question, steps } = item
          return (
            <details key={item.id} className={preview ? 'group border-b border-border' : 'group'}>
              <summary className="flex cursor-pointer items-center justify-between gap-3 py-4 font-medium">
                {question}
                <span aria-hidden className="text-primary-ink group-open:rotate-45">
                  ＋
                </span>
              </summary>
              <ol className="list-decimal space-y-2 pb-5 ps-5 text-sm leading-6 text-muted-foreground marker:text-primary-ink">
                {steps.map(({ heading: label, body }, i) => {
                  if (!label) return <li key={i}>{body}</li>
                  return (
                    <li key={i} className="mb-5 max-w-[70ch] ps-1">
                      <strong className="block font-semibold text-foreground">{label}</strong>
                      <p className="my-2">{body}</p>
                    </li>
                  )
                })}
              </ol>
            </details>
          )
        })}
      </div>
    </section>
  )
}
