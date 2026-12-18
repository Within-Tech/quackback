// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { BulkImportGuide } from '../bulk-import-guide'
import labels from '@/lib/shared/help-guides/labels.json'
import { bulkImport } from '../generated/articles/zh-cn.json'
import prompt from '../generated/laffi-import-prompt.txt?raw'

const copy = labels['zh-cn'].bulkImport
function showGuide() {
  const [step1, step2, step3] = bulkImport.steps
  return render(
    <BulkImportGuide
      article={{ title: bulkImport.title, step1, step2, step3 }}
      labels={copy}
      prompt={prompt}
      uploadImage="/help-guides/laffi-upload-entry.png"
    />
  )
}
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('shows both migration choices without third-party screenshots and copies the full prompt', async () => {
  const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
  showGuide()
  const diagram = screen.getByRole('figure')
  expect(diagram).toHaveTextContent(copy.profile)
  expect(diagram).toHaveTextContent(copy.edit)
  expect(diagram.querySelector('img')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: copy.copy }))
  expect(await screen.findByText(copy.copied)).toBeVisible()
  expect(write).toHaveBeenCalledWith(prompt)
})

it('allows manual copying if clipboard access is denied', async () => {
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
  showGuide()
  fireEvent.click(screen.getByRole('button', { name: copy.copyLink }))
  expect(await screen.findByRole('textbox')).toHaveValue(location.origin + location.pathname)
  expect(screen.getByRole('alert')).toHaveTextContent(copy.failed)
})
