import { ArrowUp } from 'lucide-react'
import { ScrambleText } from '@/components/bits/ScrambleText'
import { NAV_LINKS, PROFILE } from '@/data/portfolio'

const CURRENT_YEAR = new Date().getFullYear()

/**
 * Restored Iconic Footer with `ScrambleText` glyph-decoding + interactive letter hover/click
 * effects on the giant edge-to-edge `ABDUL BASEER` wordmark.
 */
export default function FooterSection() {
  const scrollToTop = () => {
    const lenis = (
      window as unknown as { lenis?: { scrollTo(target: number): void } }
    ).lenis
    if (lenis) lenis.scrollTo(0)
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer
      id="site-footer"
      className="relative z-20 overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] transition-colors duration-300"
    >
      {/* Giant edge-to-edge ABDUL BASEER watermark — decodes on scroll + replays/glows on hover & click */}
      <div className="relative flex w-full flex-col items-center justify-center overflow-hidden px-3 pt-10 pb-3 sm:pt-14 sm:pb-4">
        <span className="mb-3 font-mono text-[9.5px] tracking-[0.18em] text-[var(--ink-muted)] uppercase">
          HOVER OR CLICK WORDMARK TO DECODE
        </span>
        <div data-cursor="DECODE" className="cursor-pointer">
          <ScrambleText
            text={`${PROFILE.firstName} ${PROFILE.lastName}`}
            interactive
            className="watermark-text block whitespace-nowrap text-center"
            style={{
              fontSize: 'clamp(2.2rem, 11.2vw, 13.6rem)',
              letterSpacing: '0.02em',
              lineHeight: '0.86',
            }}
          />
        </div>
      </div>

      {/* Bottom Telemetry Bar */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-5 border-t border-[var(--border-subtle)] px-4 pt-6 pb-8 sm:px-7 md:flex-row md:items-center lg:px-10">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] tracking-[0.14em] text-[var(--ink-muted)] uppercase sm:text-[10.5px]">
          <span className="font-bold text-[var(--ink-primary)]">
            © {CURRENT_YEAR} {PROFILE.displayName.toUpperCase()}
          </span>
          <span className="opacity-40">/</span>
          <span>FULL STACK DEVELOPER · GRAPHIC DESIGNER</span>
          <span className="opacity-40">/</span>
          <span>{PROFILE.location}</span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-2">
          {NAV_LINKS.filter((link) => link.id !== 'contact').map((link) => (
            <a
              key={link.id}
              href={link.href}
              className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-1)] px-3.5 py-1.5 font-sans text-[12px] font-semibold text-[var(--ink-muted)] no-underline transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--ink-primary)]"
            >
              {link.label}
            </a>
          ))}

          <button
            type="button"
            onClick={scrollToTop}
            className="btn-lime-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-[11px] font-bold tracking-[0.1em] uppercase"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </nav>
      </div>
    </footer>
  )
}
