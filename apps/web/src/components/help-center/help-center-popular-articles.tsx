import { isGuideLocale } from './guide-locale'
import labels from '@/lib/shared/help-guides/labels.json'
import { faqSlugs } from './guide-locale'
import { DeferredGuides } from './deferred-guides'
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { FormattedMessage } from 'react-intl'
import { DEFAULT_LOCALE } from '@/lib/shared/i18n'
import { hcArticlePath, formatHcIdSlug, hcCollectionPath } from '@/lib/shared/help-center-url'
import { getPublicCollectionPageFn } from '@/lib/server/functions/help-center'
import { getTopLevelCategories } from './help-center-utils'
import { useSessionContext } from '@/lib/client/hooks/use-root-context'

export interface PopularArticle {
  id: string
  urlId: number
  slug: string
  title: string
  description?: string | null
}
type Topic = { id: string; urlId: number; slug: string; name: string; parentId?: string | null }
interface Props {
  articles: PopularArticle[]
  categories: Topic[]
  locale?: string
}

export function HelpCenterPopularArticles({
  articles,
  categories,
  locale = DEFAULT_LOCALE,
}: Props) {
  const topics = getTopLevelCategories(categories)
  const [selected, setSelected] = useState<string>()
  const active = topics.find((t) => t.id === selected) ?? (articles.length ? undefined : topics[0])
  const preview = active && isGuideLocale(locale) && faqSlugs.has(active.slug)
  const viewer = useSessionContext()?.user?.id
  const query = useQuery({
    queryKey: ['hc-topic-preview', locale, active?.id, viewer],
    enabled: !!active && !preview,
    queryFn: async () => {
      if (!active) return []
      const data = await getPublicCollectionPageFn({
        data: { locale, idSlug: formatHcIdSlug(active.urlId, active.slug) },
      })
      return [...data.articles, ...data.subcategories.flatMap((s) => s.articles)].slice(0, 6)
    },
  })
  const list: PopularArticle[] = active ? (query.data ?? []) : articles
  if (!topics.length && !articles.length) return null
  const pill =
    'rounded-full border border-border px-4 py-2 text-sm transition-colors hover:border-foreground/40 aria-pressed:bg-primary/20 aria-pressed:text-primary-ink aria-pressed:border-primary/40'
  return (
    <section aria-labelledby="hc-popular" className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <h2 id="hc-popular" className="mb-4 text-xl font-semibold">
        <FormattedMessage id="portal.hc.home.faq" defaultMessage="Frequently asked questions" />
      </h2>
      <div className="mb-3 flex flex-wrap gap-2">
        {articles.length > 0 && (
          <button className={pill} aria-pressed={!active} onClick={() => setSelected(undefined)}>
            <FormattedMessage
              id="portal.hc.popularArticles.title"
              defaultMessage="Popular articles"
            />
          </button>
        )}
        {topics.map((t) => (
          <button
            key={t.id}
            className={pill}
            aria-pressed={active?.id === t.id}
            onClick={() => setSelected(t.id)}
          >
            {t.name}
          </button>
        ))}
      </div>
      {active && preview && (
        <>
          <DeferredGuides preview locale={locale} slug={active.slug} />
          <Link
            className="inline-flex mt-3 text-sm font-medium text-primary-ink hover:underline"
            to={hcCollectionPath({ locale, ...active }) as '/hc'}
          >
            {active.slug === 'characters-and-creating'
              ? locale === 'en'
                ? labels.en.more
                : labels[locale].all
              : labels[locale].all + ' · ' + active.name + ' →'}
          </Link>
        </>
      )}
      <div aria-live="polite" className="divide-y divide-border">
        {active && !preview && query.isPending && (
          <div role="status" className="my-5 h-5 w-1/2 animate-pulse rounded bg-muted" />
        )}
        {active && !preview && query.isError && (
          <Link
            className="block py-4 underline"
            to={hcCollectionPath({ locale, ...active }) as '/hc'}
          >
            {active.name} →
          </Link>
        )}
        {active && !preview && query.isSuccess && !list.length && (
          <p className="py-4">
            <FormattedMessage
              id="portal.hc.collection.empty"
              defaultMessage="No articles in this category yet."
            />
          </p>
        )}
        {(preview ? [] : list.slice(0, 4)).map((a) => {
          const link = (
            <Link
              className="flex items-center justify-between gap-3 py-4 hover:underline"
              to={hcArticlePath({ locale, urlId: a.urlId, slug: a.slug }) as '/hc'}
            >
              {a.title}
              <span aria-hidden>→</span>
            </Link>
          )
          return a.description?.trim() ? (
            <details key={a.id} className="group">
              <summary className="flex cursor-pointer items-center justify-between gap-3 py-4 font-medium">
                {a.title}
                <span aria-hidden className="text-lg group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
                {a.description}
              </p>
              <div className="text-sm text-primary-ink">{link}</div>
            </details>
          ) : (
            <div key={a.id}>{link}</div>
          )
        })}
      </div>
    </section>
  )
}
