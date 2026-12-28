import React, { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/lib/theme'

const TIMESTAMPS = ['01.00', '02.00', '03.00', '04.00', '05.00', '06.00', '07.00', '08.00'] as const

export const TimelineTrack: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(true)
  const theme = useTheme()
  const isLight = theme === 'light'

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting))
      },
      { rootMargin: '100px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={trackRef}
      data-paused={inView ? 'false' : 'true'}
      className="timeline-track relative z-20 w-full overflow-x-clip select-none"
      aria-hidden="true"
    >
      <div className="relative h-12 w-full">
        <div
          className={`absolute right-0 bottom-5 left-0 h-px ${
            isLight ? 'bg-[#191410]/20' : 'bg-[#C8FF00]/20'
          }`}
        />

        <div
          className="timeline-halftone-bar absolute right-0 bottom-[17px] left-0 h-[7px] opacity-95"
          style={{
            backgroundImage: isLight
              ? `
                radial-gradient(circle, #D9381E 1.45px, transparent 1.7px),
                radial-gradient(circle, #191410 1.15px, transparent 1.5px)
              `
              : `
                radial-gradient(circle, #C8FF00 1.45px, transparent 1.7px),
                radial-gradient(circle, #9BE600 1.2px, transparent 1.5px)
              `,
            backgroundSize: '8px 7px, 8px 7px',
            backgroundPosition: '0 0, 4px 3.5px',
            filter: isLight ? 'none' : 'drop-shadow(0 0 6px rgba(200,255,0,0.42))',
          }}
        />

        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="timeline-sweep-beam pointer-events-none absolute bottom-[16px] left-0 h-[9px] w-40 rounded-full blur-[2px]"
            style={{
              background: isLight
                ? 'linear-gradient(90deg, transparent, rgba(217,56,30,0.75), transparent)'
                : 'linear-gradient(90deg, transparent, rgba(229,255,117,0.8), transparent)',
            }}
          />
        </div>

        {/* Right-side halftone radar semi-circle dome (Acid Lime in Dark / Vermilion Sun in Light) */}
        <div className="pointer-events-none absolute right-[2%] bottom-[20px] hidden h-20 w-40 overflow-hidden sm:block md:right-[3.5%] md:w-48">
          <div
            className={`timeline-radar-ring absolute bottom-[-84px] left-1/2 h-[168px] w-[168px] rounded-full border ${
              isLight ? 'border-[#D9381E]/40' : 'border-[#C8FF00]/35'
            }`}
          />
          <div
            className="absolute bottom-[-62px] left-1/2 h-[124px] w-[124px] -translate-x-1/2 rounded-full"
            style={{
              background: isLight
                ? 'radial-gradient(circle at 50% 35%, #F26A44 0%, #D9381E 58%, #8E1F0D 100%)'
                : 'radial-gradient(circle at 50% 35%, #DEFF66 0%, #C8FF00 58%, #7FAF00 100%)',
              boxShadow: isLight
                ? '0 0 24px rgba(217,56,30,0.28)'
                : '0 0 32px rgba(200,255,0,0.42)',
            }}
          />
          <div
            className="absolute bottom-[-62px] left-1/2 h-[124px] w-[124px] -translate-x-1/2 rounded-full opacity-35"
            style={{
              backgroundImage: 'radial-gradient(rgba(25,20,16,0.72) 1px, transparent 1.2px)',
              backgroundSize: '4px 4px',
            }}
          />
        </div>

        <div className="absolute right-0 bottom-0 left-0 mx-auto flex w-full max-w-[1600px] items-center justify-between px-4 sm:px-8 lg:px-12">
          {TIMESTAMPS.map((ts, idx) => (
            <div
              key={ts}
              className={`flex flex-col items-center ${
                idx % 2 === 1 ? 'hidden sm:flex' : 'flex'
              }`}
            >
              <span className="mb-1 h-1.5 w-px bg-[var(--accent-ink)]/70" />
              <span className="font-mono text-[8.5px] tracking-[0.12em] text-[var(--ink-muted)] tabular-nums">
                {ts}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
