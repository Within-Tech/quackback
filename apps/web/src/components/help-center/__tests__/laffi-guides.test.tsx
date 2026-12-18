import { matchesCollection } from '@/lib/shared/help-guides/matches-collection'
import { faqSlugs, guideTopicSuffix } from '../guide-locale'
// @vitest-environment happy-dom
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { it, expect, afterEach } from 'vitest'
import { GuideList, LaffiGuides as LazyGuides } from '../laffi-guides'
import guides from '@/lib/shared/help-guides/guide-index.json'
import labels from '@/lib/shared/help-guides/labels.json'
import type { ComponentProps } from 'react'
import type english from '../generated/articles/en.json'
const catalogs = import.meta.glob<typeof english>('../generated/articles/*.json', {
  eager: true,
  import: 'default',
})
const locales = Object.keys(labels)
const articles = Object.fromEntries(
  locales.map((locale) => [locale, catalogs[`../generated/articles/${locale}.json`]])
)
function LaffiGuides(props: ComponentProps<typeof LazyGuides>) {
  return <GuideList {...props} texts={articles[props.locale] ?? articles.en} />
}
it('loads the selected article catalog and switches languages', async () => {
  const { rerender } = render(<LazyGuides locale="de" slug="getting-started" />)
  expect(await screen.findByText(articles.de.startChat.title)).toBeVisible()
  rerender(<LazyGuides locale="ar" slug="getting-started" />)
  expect(await screen.findByText(articles.ar.startChat.title)).toBeVisible()
  expect(screen.queryByText(articles.de.startChat.title)).toBeNull()
})
afterEach(cleanup)
it.each(locales)('renders every guide with three steps in %s', (locale) => {
  const slugs = new Set(guides.map((g) => g.slug))
  expect(slugs.size).toBe(6)
  for (const slug of slugs) {
    const { container } = render(<LaffiGuides locale={locale} slug={slug} />)
    const summaries = container.querySelectorAll('summary')
    expect(summaries.length + container.querySelectorAll('a').length).toBe(
      guides.filter((g) => matchesCollection(g, slug)).length
    )
    for (const summary of summaries) {
      fireEvent.click(summary)
      expect(summary.parentElement).toHaveAttribute('open')
      expect(summary.parentElement?.querySelectorAll('li')).toHaveLength(3)
    }
    cleanup()
  }
})
it('matches steps as well as titles and keeps non-localized pages clean', () => {
  const { rerender } = render(<LaffiGuides locale="zh-cn" query="互相矛盾" />)
  expect(screen.getByText('角色忘了之前的剧情怎么办？')).toBeInTheDocument()
  rerender(<LaffiGuides locale="de" query="互相矛盾" />)
  expect(screen.queryByText('角色忘了之前的剧情怎么办？')).toBeNull()
})
it('separates creation topics and compares limits', () => {
  render(<LaffiGuides locale="en" slug="characters-and-creating" />)
  for (const [label, question] of [
    ['Characters', 'How do I create a character?'],
    ['Stories', 'How many characters can a story have?'],
    ['Worldbooks', 'What are the Worldbook limits?'],
    ['Images & audio/video', 'What size should gallery images be?'],
  ]) {
    fireEvent.click(screen.getByRole('button', { name: label }))
    expect(screen.getByText(question)).toBeInTheDocument()
  }
  expect(screen.queryByRole('complementary')).toBeNull()
  fireEvent.click(screen.getByText('What are the upload limits for images, videos and music?'))
  expect(screen.getByText(/Gallery videos accept MP4/)).toBeVisible()
  expect(screen.queryByText('How do I create a character?')).toBeNull()
})

it.each(locales)('each lesson has three labeled explanations without examples in %s', (locale) => {
  const { container } = render(<LaffiGuides locale={locale} slug="characters-and-creating" />)
  const lessons = guides.filter((g) => 'lesson' in g && g.id !== 'bulkImport')
  expect(container.querySelector('blockquote')).toBeNull()
  expect(container.querySelectorAll('li strong')).toHaveLength(lessons.length * 3)
  for (const article of Object.values(articles[locale])) {
    expect(article.steps).toHaveLength(3)
    for (const step of article.steps) expect(step.body.trim()).toBeTruthy()
  }
})
it('distinguishes worldbook matching from scene illustration triggers', () => {
  render(<LaffiGuides locale="zh-cn" slug="characters-and-creating" />)
  fireEvent.click(screen.getByText('世界书关键词什么时候生效？'))
  expect(screen.getByText('只检查最近两条玩家消息')).toBeVisible()
  fireEvent.click(screen.getByText('为什么提到了触发词，插图仍没有出现？'))
  expect(screen.getByText(/本轮玩家输入和角色回复/)).toBeVisible()
})
it.each(locales)('keeps four creation FAQs inline in %s', (locale) => {
  const { container } = render(
    <LaffiGuides preview locale={locale} slug="characters-and-creating" />
  )
  const summaries = container.querySelectorAll('summary')
  expect(summaries).toHaveLength(4)
  expect(container.querySelectorAll('button')).toHaveLength(0)
  fireEvent.click(summaries[0])
  fireEvent.click(summaries[1])
  expect(summaries[1].parentElement).toHaveAttribute('open')
  expect(summaries[0].parentElement).toHaveAttribute('open')
})

it('indexes all FAQ topics without loading the articles on unrelated pages', () => {
  expect(faqSlugs).toEqual(new Set(guides.filter((g) => g.faq).map((g) => g.slug)))
})

it('uses translated headings for search and English when no article translation is shipped', () => {
  const { rerender } = render(<LaffiGuides locale="fr" query="Deux derniers messages du joueur" />)
  expect(screen.getByText(articles.fr.keywordActivation.title)).toBeInTheDocument()
  rerender(<LaffiGuides locale="unknown" query="keyword" />)
  expect(screen.getByText(articles.en.keywordActivation.title)).toBeInTheDocument()
})
it('has matching article IDs for every exported locale', () => {
  for (const catalog of Object.values(articles))
    expect(Object.keys(catalog).sort()).toEqual(guides.map((g) => g.id).sort())
})

it.each(locales)('finds a localized heading in %s', (locale) => {
  const article = articles[locale].keywordActivation
  render(<LaffiGuides locale={locale} query={article.steps[1].heading} />)
  expect(screen.getByText(article.title)).toBeInTheDocument()
})

it.each(locales)(
  'links the same import tutorial from creation, a dedicated tab and support once in %s',
  (locale) => {
    const { rerender } = render(<LaffiGuides locale={locale} slug="characters-and-creating" />)
    const link = () => screen.queryByRole('link', { name: articles[locale].bulkImport.title })
    const href = '/hc/' + locale + '/guides/bulk-import-characters'
    expect(link()).toHaveAttribute('href', href)
    const tabs = screen.getAllByRole('button')
    fireEvent.click(tabs[1])
    expect(link()).toBeNull()
    fireEvent.click(tabs[2])
    expect(tabs[2]).toHaveAttribute('aria-pressed', 'true')
    expect(link()).toHaveAttribute('href', href)
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(document.querySelectorAll('details')).toHaveLength(0)
    for (const tab of tabs.slice(3)) {
      fireEvent.click(tab)
      expect(link()).toBeNull()
    }
    rerender(<LaffiGuides locale={locale} slug="support" />)
    expect(link()).toHaveAttribute('href', href)
    rerender(<LaffiGuides locale={locale} query="PASTE_YOUR_LINK_HERE" />)
    expect(link()).toHaveAttribute('href', href)
  }
)

it('opens the bulk import entry directly with only topic buttons and one article', () => {
  render(<LaffiGuides locale="zh-cn" slug="characters-and-creating" activeTopic="bulkImport" />)
  expect(screen.getByRole('button', { name: '批量导入' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getAllByRole('button')).toHaveLength(labels['zh-cn'].tabs.length)
  expect(screen.queryByText('复制链接')).toBeNull()
  expect(screen.getAllByRole('link')).toHaveLength(1)
})

it('preserves the selected creation topic across language changes without carrying unrelated parameters', () => {
  const path = '/hc/collections/4-characters-and-creating'
  expect(guideTopicSuffix(path, '?topic=bulkImport&ref=source')).toBe('?topic=bulkImport')
  expect(guideTopicSuffix(path, '?topic=unknown')).toBe('')
  expect(guideTopicSuffix('/hc/collections/2-support', '?topic=bulkImport')).toBe('')
})
it.each(locales)('includes all paragraphs required by the import tutorial in %s', (locale) => {
  const [files, , drafts] = articles[locale].bulkImport.steps
  expect(files.body.split('\n\n').filter(Boolean)).toHaveLength(4)
  expect(drafts.body.split('\n\n').filter(Boolean)).toHaveLength(5)
})
