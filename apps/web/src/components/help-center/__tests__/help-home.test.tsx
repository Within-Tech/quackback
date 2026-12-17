// @vitest-environment happy-dom
import { afterEach, it, expect, vi } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import { IntlProvider } from 'react-intl'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import { HelpCenterPopularArticles } from '../help-center-popular-articles'
import { HelpFooter } from '../help-footer'
import labels from '@/lib/shared/help-guides/labels.json'
import zh from '@/locales/zh-tw.json'

vi.mock('@tanstack/react-router', () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}))
vi.mock('@/lib/client/hooks/use-root-context', () => ({
  useSectionLinks: () => null,
  useSessionContext: () => null,
  useWorkspaceSettings: () => ({ featureFlags: { supportTickets: true } }),
}))
vi.mock('@/lib/server/functions/help-center', () => ({
  getPublicCollectionPageFn: async () => ({
    articles: [
      { id: 'a', title: '如何聊天？', slug: 'start', urlId: 7, description: '選擇一個角色。' },
    ],
    subcategories: [],
  }),
}))
afterEach(cleanup)
it('loads localized topics with summaries, full article links and a single support destination', async () => {
  render(
    <IntlProvider locale="zh-tw" messages={zh}>
      <QueryClientProvider client={new QueryClient()}>
        <HelpCenterPopularArticles
          locale="zh-tw"
          categories={[{ id: 'chat', urlId: 5, slug: 'chat', name: '聊天' }]}
          articles={[]}
        />
        <HelpFooter />
      </QueryClientProvider>
    </IntlProvider>
  )
  fireEvent.click(await screen.findByText('如何聊天？', { selector: 'summary' }))
  expect(screen.getByText('選擇一個角色。').closest('details')).toHaveAttribute('open')
  expect(screen.getByRole('link', { name: '如何聊天？' })).toHaveAttribute(
    'href',
    '/hc/zh-tw/articles/7-start'
  )
  expect(screen.getByRole('link', { name: '聯絡客服' })).toHaveAttribute('href', '/support')
})

it.each(Object.keys(labels) as (keyof typeof labels)[])(
  'uses the selected language for the creation collection in %s',
  (locale) => {
    render(
      <IntlProvider locale="zh-tw" messages={zh}>
        <QueryClientProvider client={new QueryClient()}>
          <HelpCenterPopularArticles
            locale={locale}
            categories={[
              { id: 'creation', urlId: 42, slug: 'characters-and-creating', name: 'Creation' },
            ]}
            articles={[]}
          />
        </QueryClientProvider>
      </IntlProvider>
    )
    expect(
      screen.getByRole('link', { name: locale === 'en' ? 'see more' : labels[locale].all })
    ).toHaveAttribute('href', '/hc/' + locale + '/collections/42-characters-and-creating')
  }
)
