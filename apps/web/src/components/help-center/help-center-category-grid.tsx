import { isGuideLocale } from './guide-locale'
import labels from './generated/labels.json'
import { Link } from '@tanstack/react-router'
import { FormattedMessage } from 'react-intl'
import { getTopLevelCategories } from './help-center-utils'
import { DEFAULT_LOCALE } from '@/lib/shared/i18n'
import { hcCollectionPath } from '@/lib/shared/help-center-url'

interface SerializedCategory {
  id: string
  urlId: number
  parentId?: string | null
  slug: string
  name: string
  icon: string | null
  description: string | null
  articleCount: number
}

interface HelpCenterCategoryGridProps {
  categories: SerializedCategory[]
  /** Content locale (domains/languages §2); omitted = default locale links. */
  locale?: string
}

export function HelpCenterCategoryGrid({ categories, locale }: HelpCenterCategoryGridProps) {
  const language = locale ?? DEFAULT_LOCALE
  const copy = isGuideLocale(language) ? labels[language] : null
  const topLevel = getTopLevelCategories(categories)

  if (topLevel.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <FormattedMessage
          id="portal.hc.categoryGrid.empty"
          defaultMessage="No categories yet. Check back soon."
        />
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
      {topLevel.map((cat, index) => (
        <Link
          key={cat.id}
          to={
            hcCollectionPath({
              locale: locale ?? DEFAULT_LOCALE,
              urlId: cat.urlId,
              slug: cat.slug,
            }) as '/hc'
          }
          className="group relative flex flex-col items-start gap-3 rounded-xl border border-border bg-card p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:bg-primary/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background animate-in fade-in fill-mode-backwards"
          style={{
            animationDelay: `${index * 40}ms`,
          }}
        >
          <div className="min-w-0 flex-1">
            <h3 className="break-words text-base font-semibold text-foreground">
              {cat.slug === 'characters-and-creating' && copy ? copy.category : cat.name}
            </h3>
            {cat.slug === 'characters-and-creating' && copy ? (
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {copy.tabs.slice(1).join(' · ')}
              </p>
            ) : (
              cat.description && (
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {cat.description}
                </p>
              )
            )}
            <span className="sr-only">
              <FormattedMessage
                id="portal.hc.articleCount"
                defaultMessage="{count, plural, one {# article} other {# articles}}"
                values={{ count: cat.articleCount }}
              />
            </span>
          </div>
        </Link>
      ))}
    </div>
  )
}
