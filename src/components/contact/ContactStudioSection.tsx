import { useEffect, useRef, useState, type FormEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Check, Code2, Copy, FileText, Mail, MapPin } from 'lucide-react'
import AnodizedSurface from '@/components/bits/AnodizedSurface'
import Magnet from '@/components/bits/Magnet'
import RevealHeading from '@/components/bits/RevealHeading'
import { LEAD_OPTIONS, PROFILE } from '@/data/portfolio'
import { useKarachiClock } from '@/hooks/useKarachiClock'
import { REDUCED_MOTION_QUERY } from '@/lib/perf'

gsap.registerPlugin(ScrollTrigger)

/**
 * Section 5 (`#contact`) — Dual-Theme Monumental Scroll-Scaled Contact Finale.
 */
export default function ContactStudioSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const clock = useKarachiClock()
  const [copied, setCopied] = useState(false)
  const [topic, setTopic] = useState<string>(LEAD_OPTIONS[0])

  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    if (!section || !stage || window.matchMedia(REDUCED_MOTION_QUERY).matches) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stage,
        { scale: 0.94, y: 44, opacity: 0.35 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 92%',
            end: 'top 24%',
            scrub: 0.7,
          },
        },
      )
    }, section)

    return () => ctx.revert()
  }, [])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.location.href = `mailto:${PROFILE.email}`
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '')
    const details = String(form.get('details') ?? '')

    const subject = encodeURIComponent(`Inquiry: ${topic}`)
    const body = encodeURIComponent(`Name: ${name}\nTopic: ${topic}\n\n${details}`)
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`
  }

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-labelledby="contact-heading"
      className="relative z-20 bg-[var(--bg-canvas)] px-4 pt-12 pb-20 transition-colors duration-300 sm:px-7 sm:pt-16 sm:pb-24 lg:px-10"
    >
      <div ref={stageRef} className="mx-auto max-w-[1440px] will-change-transform">
        <AnodizedSurface className="overflow-hidden rounded-[36px] p-6 sm:rounded-[46px] sm:p-10 lg:min-h-[min(76vh,720px)] lg:p-16">
          <div className="grid h-full grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left: Monumental Closing Callout */}
            <div className="flex flex-col items-start lg:col-span-6">
              <span className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2 font-mono text-[10.5px] font-bold tracking-[0.14em] text-[var(--accent-ink)] uppercase">
                <span className="h-2 w-2 rounded-full bg-[var(--status-dot)] ring-1 ring-black/20" />
                <span>{PROFILE.status}</span>
                <span className="opacity-45">·</span>
                <span>PKT {clock}</span>
              </span>

              <RevealHeading
                id="contact-heading"
                size="split"
                className="mt-7"
                lines={[{ text: "LET'S BUILD" }, { text: 'SOMETHING SHARP.', accent: true }]}
              />

              <p className="mt-6 max-w-[44ch] font-sans text-[16px] leading-[1.68] text-[var(--ink-muted)] sm:text-[17.5px]">
                {PROFILE.contactNote}
              </p>

              {/* Bold Untruncated Email + Copy Pill */}
              <div className="mt-8 flex w-full max-w-[480px] flex-col items-stretch justify-between gap-2.5 rounded-[24px] border border-[var(--border-strong)] bg-[var(--surface-well)] p-2.5 sm:flex-row sm:items-center sm:rounded-full sm:p-2 sm:pl-5">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="flex min-w-0 items-center gap-2.5 px-1.5 font-mono text-[12.5px] font-semibold break-all text-[var(--ink-primary)] no-underline transition-colors hover:text-[var(--accent-ink)] sm:px-0 sm:text-[14px] sm:break-normal"
                >
                  <Mail
                    className="h-4 w-4 shrink-0 text-[var(--accent-ink)]"
                    aria-hidden="true"
                  />
                  <span>{PROFILE.email}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  data-cursor="COPY"
                  aria-label={copied ? 'Email copied' : `Copy ${PROFILE.email}`}
                  className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-5 py-2.5 font-sans text-[12.5px] font-bold transition-colors ${
                    copied
                      ? 'border border-black/15 bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                      : 'border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--ink-primary)] hover:border-black/15 hover:bg-[var(--accent-fill)] hover:text-[var(--accent-on-fill)]'
                  }`}
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* Clean Social + Resume + Location Pills */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="OPEN ↗"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-2)] px-4.5 py-2.5 font-sans text-[13.5px] font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
                >
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  <span>GitHub</span>
                </a>

                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="OPEN ↗"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-2)] px-4.5 py-2.5 font-sans text-[13.5px] font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect width="4" height="12" x="2" y="9" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                  <span>LinkedIn</span>
                </a>

                <a
                  href={PROFILE.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="PDF ↗"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-2)] px-4.5 py-2.5 font-sans text-[13.5px] font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>Resume PDF</span>
                </a>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-well)] px-4 py-2.5 font-mono text-[11.5px] text-[var(--ink-muted)]">
                  <MapPin className="h-3.5 w-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                  <span>{PROFILE.location}</span>
                </span>
              </div>
            </div>

            {/* Right: Recessed Spacious Quick Message Form */}
            <form
              onSubmit={handleSubmit}
              className="rounded-[32px] border border-[var(--border-subtle)] bg-[var(--surface-well)] p-6 sm:p-8 lg:col-span-6 lg:p-10"
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-5">
                <h3 className="font-hero text-[1.9rem] leading-none tracking-[0.02em] text-[var(--ink-primary)] uppercase">
                  Quick Message
                </h3>
                <span className="shrink-0 whitespace-nowrap rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-mono text-[10px] font-bold tracking-[0.12em] text-[var(--accent-ink)] uppercase">
                  Replies &lt; 24h
                </span>
              </div>

              <div className="space-y-5">
                <div>
                  <span className="mb-2.5 block font-mono text-[10.5px] font-semibold tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                    Topic
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {LEAD_OPTIONS.map((option) => {
                      const active = topic === option
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setTopic(option)}
                          className={`cursor-pointer rounded-full border px-3.5 py-2 font-mono text-[11px] font-bold transition-colors ${
                            active
                              ? 'border-black/15 bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                              : 'border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {option}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block font-mono text-[10.5px] font-semibold tracking-[0.14em] text-[var(--ink-muted)] uppercase"
                  >
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    required
                    placeholder="Alex Rivera"
                    className="w-full rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-2)] px-4.5 py-3.5 font-sans text-[15px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)]/70 outline-none transition-colors focus:border-[var(--accent-ink)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-details"
                    className="mb-2 block font-mono text-[10.5px] font-semibold tracking-[0.14em] text-[var(--ink-muted)] uppercase"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-details"
                    name="details"
                    rows={4}
                    required
                    placeholder="Tell me about what you're building or the role you're hiring for..."
                    className="w-full resize-none rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-2)] px-4.5 py-3.5 font-sans text-[15px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)]/70 outline-none transition-colors focus:border-[var(--accent-ink)]"
                  />
                </div>

                <div className="pt-2">
                  <Magnet strength={0.2} maxOffset={8} className="w-full sm:w-auto">
                    <button
                      type="submit"
                      className="btn-lime-primary inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full px-7 py-4 font-mono text-[12px] font-bold tracking-[0.12em] uppercase sm:w-auto"
                    >
                      <span>Send Message</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </Magnet>
                </div>
              </div>
            </form>
          </div>
        </AnodizedSurface>
      </div>
    </section>
  )
}
