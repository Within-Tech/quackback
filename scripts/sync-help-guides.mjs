// Export only public Help Center fields from a reviewed translation commit.
// Run with a local checkout and a full SHA. CI and production need no private credentials.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { format, resolveConfig } from 'prettier'

const [root, ref, mode] = process.argv.slice(2)
const dir = fileURLToPath(new URL('../apps/web/src/components/help-center/', import.meta.url))
const target = join(dir, 'generated')
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const shared = join(dir, '../../lib/shared/help-guides')
const index = readJson(join(shared, 'guide-index.json'))
const sha = ref || readJson(join(target, 'revision.json')).revision
assert(
  root && /^[a-f0-9]{40}$/.test(sha),
  'Usage: node scripts/sync-help-guides.mjs <checkout> [commit SHA] [--check]'
)
const read = (file) =>
  JSON.parse(
    execFileSync('git', ['-C', root, 'show', sha + ':' + file], {
      encoding: 'utf8',
      maxBuffer: 1024 * 1024 * 8,
    })
  )
const pending = read('pending-translations.json')
const langMap = {
  en: 'en',
  'zh-cn': 'supplemental/zh-Hans',
  'zh-tw': 'zh-Hant',
  es: 'es-ES',
  fr: 'fr',
  ar: 'ar',
  de: 'de',
  nl: 'nl',
  pl: 'pl',
  'pt-br': 'pt-BR',
  ru: 'ru',
  th: 'th',
  uk: 'supplemental/uk',
}
const supported = new Set(read('manifest.json').locales)
const english = read('en/help-center.json')
const labels = {},
  articles = {}
const sections = ['all', 'character', 'bulkImport', 'story', 'worldbook', 'media']
assert.equal(new Set(index.map((g) => g.id)).size, index.length)
assert.deepEqual(Object.keys(english.articles).sort(), index.map((g) => g.id).sort())
for (const [locale, source] of Object.entries(langMap)) {
  assert(supported.has(source) || source.startsWith('supplemental/'), source)
  const data = read(source + '/help-center.json')
  const text = (path) => {
    const value = path
      .split('.')
      .reduce(
        (o, key) => o?.[key],
        pending['help-center.' + path]?.includes(source) ? english : data
      )
    assert(typeof value === 'string' && value.trim(), source + ':' + path)
    return value
  }
  const ui = { tabs: sections.map((k) => text('ui.tabs.' + k)) }
  for (const key of ['heading', 'category', 'instructions', 'all', 'support', 'feedback', 'more'])
    ui[key] = text('ui.' + key)
  ui.bulkImport = Object.fromEntries(
    [
      'copy',
      'copied',
      'failed',
      'retry',
      'copyLink',
      'profile',
      'allCharacters',
      'edit',
      'oneCharacter',
      'assistant',
      'drafts',
    ].map((key) => [key, text('ui.bulkImport.' + key)])
  )
  const entries = {}
  for (const { id, lesson } of index) {
    const prefix = 'articles.' + id + '.'
    entries[id] = {
      title: text(prefix + 'title'),
      steps: [1, 2, 3].map((n) => {
        const step = prefix + 'step' + n + '.'
        return { ...(lesson ? { heading: text(step + 'heading') } : {}), body: text(step + 'body') }
      }),
    }
  }
  // Untranslated locales use the same English copy without duplicating it in the bundle.
  if (
    locale !== 'en' &&
    JSON.stringify(entries) === JSON.stringify(articles.en) &&
    JSON.stringify(ui) === JSON.stringify(labels.en)
  )
    continue
  labels[locale] = ui
  articles[locale] = entries
}
const prompt = execFileSync(
  'git',
  ['-C', root, 'show', sha + ':docs/help-center/laffi-import-prompt.txt'],
  { encoding: 'utf8' }
)
const promptFile = join(target, 'laffi-import-prompt.txt')
if (mode === '--check') assert.equal(readFileSync(promptFile, 'utf8'), prompt)
else writeFileSync(promptFile, prompt)
const articleDir = join(target, 'articles')
if (mode !== '--check') mkdirSync(articleDir, { recursive: true })
const files = Object.fromEntries(
  Object.entries(articles).map(([locale, data]) => ['articles/' + locale, data])
)
for (const [name, data] of Object.entries({ ...files, labels, revision: { revision: sha } })) {
  const file = join(name === 'labels' ? shared : target, name + '.json')
  if (mode === '--check') assert.deepEqual(readJson(file), data, file)
  else
    writeFileSync(
      file,
      await format(JSON.stringify(data), { ...(await resolveConfig(file)), filepath: file })
    )
}
console.log(index.length + ' guides: ' + Object.keys(articles).join(', ') + ' @ ' + sha)
