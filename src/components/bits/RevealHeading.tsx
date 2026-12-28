import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { REDUCED_MOTION_QUERY } from '@/lib/perf'

gsap.registerPlugin(ScrollTrigger)

export interface RevealHeadingProps {
  id?: string
  lines: readonly { text: string; accent?: boolean }[]
  className?: string
  counterScroll?: boolean
  size?: 'monumental' | 'split'
}

/**
 * Dual-theme monumental masked line-reveal headline powered by GSAP ScrollTrigger.
 */
export default function RevealHeading({
  id,
  lines,
  className = '',
  counterScroll = false,
  size = 'monumental',
}: RevealHeadingProps) {
  const rootRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const el = rootRef.current
    if (!el || window.matchMedia(REDUCED_MOTION_QUERY).matches) return

    const ctx = gsap.context(() => {
      const innerLines = gsap.utils.toArray<HTMLElement>('[data-reveal-line]')

      gsap.fromTo(
        innerLines,
        { yPercent: 112, opacity: 0.01 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.92,
          stagger: 0.1,
          ease: 'power4.out',
          clearProps: 'opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        },
      )

      if (counterScroll && window.innerWidth >= 900) {
        const tracks = gsap.utils.toArray<HTMLElement>('[data-drift-track]')
        tracks.forEach((track, idx) => {
          const dir = idx % 2 === 0 ? 1 : -1
          gsap.fromTo(
            track,
            { xPercent: dir * -2.2 },
            {
              xPercent: dir * 2.2,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            },
          )
        })
      }
    }, el)

    return () => ctx.revert()
  }, [counterScroll])

  return (
    <h2
      id={id}
      ref={rootRef}
      className={`font-hero leading-[0.86] tracking-[0.015em] uppercase ${className}`}
      style={{
        fontSize:
          size === 'split'
            ? 'clamp(3rem, 5.2vw, 5.2rem)'
            : 'clamp(3.6rem, 9.6vw, 8.8rem)',
      }}
    >
      {lines.map((line, i) => (
        <span
          key={`${line.text}-${i}`}
          data-drift-track=""
          className="block overflow-hidden pb-[0.04em]"
        >
          <span
            data-reveal-line=""
            className={`block will-change-transform ${
              line.accent ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-primary)]'
            }`}
          >
            {line.text}
          </span>
        </span>
      ))}
    </h2>
  )
}
