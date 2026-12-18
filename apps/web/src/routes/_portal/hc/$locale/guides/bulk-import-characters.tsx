import { createFileRoute, notFound } from '@tanstack/react-router'
import { BulkImportGuide } from '@/components/help-center/bulk-import-guide'
import { HelpFooter } from '@/components/help-center/help-footer'
import { isGuideLocale } from '@/components/help-center/guide-locale'
import labels from '@/lib/shared/help-guides/labels.json'
import prompt from '@/components/help-center/generated/laffi-import-prompt.txt?raw'
import type english from '@/components/help-center/generated/articles/en.json'

const catalogs = import.meta.glob<typeof english>(
  '/src/components/help-center/generated/articles/*.json',
  { import: 'default' }
)
export const Route = createFileRoute('/_portal/hc/$locale/guides/bulk-import-characters')({
  loader: async ({ params: { locale } }) => {
    if (!isGuideLocale(locale)) throw notFound()
    const { bulkImport } =
      await catalogs['/src/components/help-center/generated/articles/' + locale + '.json']()
    const [step1, step2, step3] = bulkImport.steps
    return {
      article: { title: bulkImport.title, step1, step2, step3 },
      copy: labels[locale].bulkImport,
    }
  },
  head: ({ loaderData }) => ({ meta: [{ title: loaderData?.article.title }] }),
  component: ImportPage,
})
function ImportPage() {
  const { article, copy } = Route.useLoaderData()
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <BulkImportGuide
          article={article}
          labels={copy}
          prompt={prompt}
          uploadImage="/help-guides/laffi-upload-entry.png"
        />
      </div>
      <HelpFooter />
    </>
  )
}
