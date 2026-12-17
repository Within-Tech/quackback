// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { IntlProvider } from 'react-intl'
import { WidgetOverview } from '../widget-overview'
import { sendToHost } from '@/lib/client/widget-bridge'
import { generateOneTimeToken } from '@/lib/client/widget-auth'

const auth = vi.hoisted(() => ({ isIdentified: false, canPortalHandoff: true }))
vi.mock('../widget-auth-provider', () => ({ useWidgetAuth: () => auth }))
vi.mock('@/lib/client/widget-auth', () => ({
  generateOneTimeToken: vi.fn(async () => 'test-token'),
}))
vi.mock('@/lib/client/widget-bridge', () => ({ sendToHost: vi.fn() }))
vi.mock('../use-messenger-summary', () => ({ useConversationSummary: () => ({}) }))
vi.mock('../widget-recent-tickets', () => ({ WidgetRecentTicketsCard: () => null }))
vi.mock('../widget-changelog-teaser', () => ({ WidgetChangelogTeaser: () => null }))
vi.mock('../widget-resume-card', () => ({ WidgetResumeCard: () => null }))
afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

function home(help = true) {
  const feedback = vi.fn()
  render(
    <IntlProvider locale="en">
      <WidgetOverview
        tabs={{ help, feedback: true }}
        home={null}
        assistant={null}
        team={[]}
        topArticles={[]}
        onLeaveFeedback={feedback}
        onOpenHelp={vi.fn()}
        onOpenHelpArticle={vi.fn()}
        onStartConversation={vi.fn()}
        onResumeMessenger={vi.fn()}
        onOpenTicket={vi.fn()}
        onSeeChangelog={vi.fn()}
        onOpenChangelogEntry={vi.fn()}
      />
    </IntlProvider>
  )
  return feedback
}
it.each([
  [false, true],
  [true, true],
  [true, false],
])('opens the full guide for identified=%s, handoff=%s', async (isIdentified, canPortalHandoff) => {
  Object.assign(auth, { isIdentified, canPortalHandoff })
  const feedback = home()
  fireEvent.click(screen.getByText('Creator Guide'))
  const signed = isIdentified && canPortalHandoff
  await waitFor(() =>
    expect(sendToHost).toHaveBeenCalledWith({
      type: 'quackback:navigate',
      url:
        window.location.origin +
        (signed ? '/auth/widget-handoff?ott=test-token&returnTo=%2Fhc' : '/hc'),
    })
  )
  expect(generateOneTimeToken).toHaveBeenCalledTimes(signed ? 1 : 0)
  expect(feedback).not.toHaveBeenCalled()
})
it('retains the feedback action if help is disabled', () => {
  const feedback = home(false)
  fireEvent.click(screen.getByText('Suggest a feature'))
  expect(feedback).toHaveBeenCalledOnce()
})
