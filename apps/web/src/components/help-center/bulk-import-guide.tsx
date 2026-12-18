import { useRef, useState } from 'react'
import './bulk-import-guide.css'
import type labelsByLocale from '@/lib/shared/help-guides/labels.json'

type Step = { heading: string; body: string }
type Props = {
  article: { title: string; step1: Step; step2: Step; step3: Step }
  labels: typeof labelsByLocale.en.bulkImport
  prompt: string
  uploadImage: string
  shareLink?: boolean
}
export function BulkImportGuide({ article, labels, prompt, uploadImage, shareLink = true }: Props) {
  const { title, step1, step2, step3 } = article
  const [intro, path, files, portrait] = step1.body.split('\n\n')
  const [draft, review, duplicate, sizes, count] = step3.body.split('\n\n')
  const [status, setStatus] = useState<'copy' | 'copied' | 'failed'>('copy')
  const [linkStatus, setLinkStatus] = useState<'copyLink' | 'copied' | 'failed'>('copyLink')
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.origin + window.location.pathname)
      setLinkStatus('copied')
    } catch {
      setLinkStatus('failed')
    }
  }
  const dialog = useRef<HTMLDialogElement>(null)
  const steps = [step1, step2, step3]
  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }
  return (
    <div className="bulk-guide">
      <article>
        <h1>{title}</h1>
        {shareLink && (
          <div className="big-share">
            <button type="button" onClick={copyLink} aria-live="polite">
              {linkStatus === 'failed' ? labels.retry : labels[linkStatus]}
            </button>
            {linkStatus === 'failed' && (
              <>
                <span role="alert">{labels.failed}</span>
                <input
                  readOnly
                  aria-label={labels.copyLink}
                  onFocus={(e) => e.target.select()}
                  value={window.location.origin + window.location.pathname}
                />
              </>
            )}
          </div>
        )}
        <p className="big-intro">{intro}</p>
        <section id="files">
          <h2>
            <span>01</span>
            {step1.heading}
          </h2>
          <p>{files}</p>
          <a className="big-path" href="https://laffi.app/create?type=character">
            {path} ↗
          </a>
          <button className="big-picture" type="button" onClick={() => dialog.current?.showModal()}>
            <img src={uploadImage} alt={step1.heading} />
          </button>
          <p>{portrait}</p>
        </section>
        <section id="migration">
          <h2>
            <span>02</span>
            {step2.heading}
          </h2>
          <p>{step2.body}</p>
          <MigrationDiagram labels={labels} />
          <div className="big-code">
            <div>
              <strong>laffi-import-prompt.txt</strong>
              <button type="button" onClick={copyPrompt} aria-live="polite">
                {status === 'failed' ? labels.retry : labels[status]}
              </button>
            </div>
            {status === 'failed' && <p role="alert">{labels.failed}</p>}
            <pre dir="ltr" lang="en" tabIndex={0}>
              {prompt}
            </pre>
          </div>
        </section>
        <section id="drafts">
          <h2>
            <span>03</span>
            {step3.heading}
          </h2>
          <strong>{draft}</strong>
          <p>{review}</p>
          <p>{duplicate}</p>
          <div className="big-limits">
            {count}
            <br />
            {sizes}
          </div>
        </section>
      </article>
      <nav>
        {steps.map((s, i) => (
          <a key={i} href={'#' + ['files', 'migration', 'drafts'][i]}>
            <span>0{i + 1}</span>
            {s.heading}
          </a>
        ))}
      </nav>
      <dialog ref={dialog} onClick={() => dialog.current?.close()} aria-label={step1.heading}>
        <img src={uploadImage} alt={step1.heading} />
      </dialog>
    </div>
  )
}

function MigrationDiagram({ labels }: Pick<Props, 'labels'>) {
  return (
    <figure className="migration-flow">
      <div className="migration-sources">
        <div>
          <svg aria-hidden="true" viewBox="0 0 40 40">
            <circle cx="20" cy="13" r="6" />
            <path d="M9 32v-2c0-9 22-9 22 0v2M7 11a5 5 0 0 0 0 10M33 11a5 5 0 0 1 0 10M3 30v-2q0-4 5-4M37 30v-2q0-4-5-4" />
          </svg>
          <strong>{labels.profile}</strong>
          <small>{labels.allCharacters}</small>
        </div>
        <div>
          <svg aria-hidden="true" viewBox="0 0 40 40">
            <circle cx="16" cy="13" r="6" />
            <path d="M5 31v-2c0-5 8-8 14-6M21 32l1-5 11-11 4 4-11 11zM30 19l4 4" />
          </svg>
          <strong>{labels.edit}</strong>
          <small>{labels.oneCharacter}</small>
        </div>
      </div>
      <svg
        className="migration-join"
        aria-hidden="true"
        viewBox="0 0 200 44"
        preserveAspectRatio="none"
      >
        <path vectorEffect="non-scaling-stroke" d="M1 0v9q0 10 7 10h184q7 0 7-10V0M100 19v25" />
      </svg>
      <div className="migration-target">
        <svg aria-hidden="true" viewBox="0 0 32 32">
          <path d="M13 5q1 10 11 11-10 1-11 11-1-10-11-11Q12 15 13 5ZM25 3v8m-4-4h8" />
        </svg>
        <strong>{labels.assistant}</strong>
      </div>
      <svg className="migration-next" aria-hidden="true" viewBox="0 0 32 32">
        <path d="M16 0v25m-6-6 6 6 6-6" />
      </svg>
      <div className="migration-target">
        <svg aria-hidden="true" viewBox="0 0 32 32">
          <path d="M3 24V8q0-3 3-3h7l3 4h10q3 0 3 3v12q0 3-3 3H6q-3 0-3-3ZM11 18l4 4 7-8" />
        </svg>
        <strong>{labels.drafts}</strong>
      </div>
    </figure>
  )
}
