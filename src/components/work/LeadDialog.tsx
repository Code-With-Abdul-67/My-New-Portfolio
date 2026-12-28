import { useEffect, useRef, type FormEvent, type MouseEvent as ReactMouseEvent } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { LEAD_OPTIONS, PROFILE } from '@/data/portfolio'
import { cn } from '@/lib/utils'
import styles from './lead-dialog.module.css'

type LenisControl = { start(): void; stop(): void }

function getLenis(): LenisControl | undefined {
  return (window as unknown as { lenis?: LenisControl }).lenis
}

/**
 * Multi-theme rounded Project Brief Dialog (`<dialog data-lenis-prevent>`):
 *  - Opens on any click of `[data-lead]` or `window.dispatchEvent(new CustomEvent('lead:prefill', ...))`
 *  - Pauses Lenis cleanly while open and submits straight to `codewithabdul67@gmail.com`.
 */
export default function LeadDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const selectRef = useRef<HTMLSelectElement>(null)
  const whenRef = useRef<HTMLInputElement>(null)
  const msgRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const onClick = (event: MouseEvent) => {
      const trigger = (event.target as Element | null)?.closest<HTMLElement>('[data-lead]')
      if (!trigger) return

      const requested = trigger.dataset.lead || LEAD_OPTIONS[0]
      const select = selectRef.current
      if (select) {
        const exact = LEAD_OPTIONS.find((opt) => opt.toLowerCase() === requested.toLowerCase())
        select.value = exact ?? LEAD_OPTIONS[0]
      }

      if (!dialog.open) {
        dialog.showModal()
        getLenis()?.stop()
      }
    }

    const onPrefill = (event: Event) => {
      const custom = event as CustomEvent<{ what?: string; when?: string; msg?: string }>
      const detail = custom.detail ?? {}
      if (selectRef.current && detail.what) {
        const exact = LEAD_OPTIONS.find((opt) => opt.toLowerCase() === detail.what?.toLowerCase())
        selectRef.current.value = exact ?? LEAD_OPTIONS[0]
      }
      if (whenRef.current && detail.when) whenRef.current.value = detail.when
      if (msgRef.current && detail.msg) msgRef.current.value = detail.msg
      if (!dialog.open) {
        dialog.showModal()
        getLenis()?.stop()
      }
    }

    const onClose = () => {
      getLenis()?.start()
    }

    document.addEventListener('click', onClick)
    window.addEventListener('lead:prefill', onPrefill)
    dialog.addEventListener('close', onClose)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('lead:prefill', onPrefill)
      dialog.removeEventListener('close', onClose)
    }
  }, [])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const what = String(form.get('what') ?? '')
    const who = String(form.get('who') ?? '')
    const when = String(form.get('when') ?? '')
    const msg = String(form.get('msg') ?? '')

    const subject = encodeURIComponent(`Project Inquiry: ${what}`)
    const body = encodeURIComponent(`Name: ${who}\nTimeline: ${when || 'Flexible'}\n\n${msg}`)
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`
  }

  const handleBackdropClick = (event: ReactMouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      dialogRef.current?.close()
    }
  }

  return (
    <dialog
      id="lead"
      ref={dialogRef}
      data-lenis-prevent=""
      onClick={handleBackdropClick}
      className={styles.dialog}
    >
      <form id="brief" onSubmit={handleSubmit} className={styles.form}>
        <div aria-hidden="true" className={styles.topHairline} />

        <div className={styles.header}>
          <h3 className={styles.title}>Start a project</h3>
          <button
            type="button"
            aria-label="Close project brief"
            onClick={() => dialogRef.current?.close()}
            className={styles.closeIconBtn}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className={styles.fields}>
          <label className={styles.fieldLabel}>
            <span className={styles.labelText}>Your name</span>
            <input name="who" required placeholder="Your name" className={styles.input} />
          </label>

          <div className={styles.twoCol}>
            <label className={styles.fieldLabel}>
              <span className={styles.labelText}>What do you need?</span>
              <select
                name="what"
                ref={selectRef}
                defaultValue={LEAD_OPTIONS[0]}
                className={styles.input}
              >
                {LEAD_OPTIONS.map((option) => (
                  <option key={option} value={option} className={styles.selectOption}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.fieldLabel}>
              <span className={styles.labelText}>Timeline</span>
              <input name="when" ref={whenRef} placeholder="e.g. next month" className={styles.input} />
            </label>
          </div>

          <label className={styles.fieldLabel}>
            <span className={styles.labelText}>Tell me about it</span>
            <textarea
              name="msg"
              ref={msgRef}
              rows={4}
              required
              placeholder="What are you building, and what should it achieve?"
              className={cn(styles.input, styles.textarea)}
            />
          </label>
        </div>

        <div className={styles.actions}>
          <button type="submit" className={styles.submitBtn}>
            Open email to send
            <ArrowUpRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className={styles.cancelBtn}
          >
            Close
          </button>
        </div>

        <p className={styles.directNote}>
          Or email directly:{' '}
          <a href={`mailto:${PROFILE.email}`} className={styles.directLink}>
            {PROFILE.email}
          </a>
        </p>
      </form>
    </dialog>
  )
}
