import { useState } from 'react'
import { ArrowUpRight, BookMarked, Code2, ExternalLink, Star } from 'lucide-react'
import AnodizedSurface from '@/components/bits/AnodizedSurface'
import Magnet from '@/components/bits/Magnet'
import RevealHeading from '@/components/bits/RevealHeading'
import { GITHUB_REPOS, PROFILE } from '@/data/portfolio'

type HeatLevel = 0 | 1 | 2 | 3 | 4

interface ContribCell {
  id: number
  week: number
  day: number
  level: HeatLevel
  focus: string
  tag: string
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

const FOCUS_TRACKS = [
  { tag: 'NEXT.JS', focus: 'App Router, React 19 & Server Actions' },
  { tag: 'GEMINI AI', focus: 'AI Resume Analyzer & Smart Summaries' },
  { tag: 'GRAPHIC UI', focus: 'Brand Marks, Visual Kits & Figma Systems' },
  { tag: 'PYTHON CLI', focus: 'PhonSint OSINT & Carrier Footprinting' },
  { tag: 'LINUX OPS', focus: 'Net Switch Bash Utility & Quickstart Ops' },
] as const

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178C6',
  'Python 3': '#3572A5',
  'Bash / Linux': '#89E051',
  'Next.js / PG': '#2EA043',
}

/* Full 52-week (1-year Jan–Dec) x 7-day authentic boxy GitHub contribution grid filling 100% card width */
const WEEKS = 52
const DAYS = 7

const CONTRIB_GRID: readonly ContribCell[][] = Array.from({ length: WEEKS }, (_, week) =>
  Array.from({ length: DAYS }, (_, day) => {
    const idx = week * DAYS + day
    const hash = (week * 19 + day * 37 + (week % 5) * 11 + (day % 3) * 7) % 13
    const level: HeatLevel =
      hash === 0 ? 0 : hash <= 3 ? 1 : hash <= 6 ? 2 : hash <= 10 ? 3 : 4
    const meta = FOCUS_TRACKS[(week + day) % FOCUS_TRACKS.length]
    return { id: idx, week, day, level, focus: meta.focus, tag: meta.tag }
  }),
)

const HEAT_VAR: Record<HeatLevel, string> = {
  0: 'var(--gh-0)',
  1: 'var(--gh-1)',
  2: 'var(--gh-2)',
  3: 'var(--gh-3)',
  4: 'var(--gh-4)',
}

/**
 * Section (`#telemetry`) — Full-Width 52-Week Boxy Full-Green GitHub Contribution Graph & Starred Repos:
 *  - Authentic 52-week (Jan–Dec) edge-to-edge compact boxy green squares (zero empty right margin!)
 *  - Compact GitHub Stars-styled repository cards linking directly to @Code-With-Abdul-67
 */
export default function TelemetryWallSection() {
  const [selectedCell, setSelectedCell] = useState<ContribCell>(CONTRIB_GRID[46][3])

  return (
    <section
      id="telemetry"
      aria-labelledby="telemetry-heading"
      className="relative z-20 bg-[var(--bg-canvas)] px-4 py-24 transition-colors duration-300 sm:px-7 sm:py-32 lg:px-10 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header */}
        <div className="flex flex-col justify-between gap-8 border-b border-[var(--border-subtle)] pb-12 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-1)] px-4 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.16em] text-[var(--accent-ink)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-ink)]" />
              08 / Build Telemetry
            </span>

            <RevealHeading
              id="telemetry-heading"
              counterScroll
              className="mt-6"
              lines={[{ text: 'OPEN SOURCE' }, { text: '& GITHUB.', accent: true }]}
            />
          </div>

          <Magnet strength={0.18} maxOffset={7}>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="GITHUB ↗"
              className="btn-lime-primary inline-flex items-center gap-2.5 self-start rounded-full px-6 py-3.5 font-mono text-[11.5px] font-bold tracking-[0.1em] uppercase no-underline lg:self-end"
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
              <span>@{PROFILE.githubHandle}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </Magnet>
        </div>

        {/* Full-Fill 52-Week GitHub Contribution Heatmap + Compact Starred Repo Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left 7 Cols: Edge-to-Edge 52-Week Boxy Full-Green GitHub Contribution Graph */}
          <AnodizedSurface className="rounded-[28px] p-5 sm:p-7 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#2EA043]/35 bg-[#2EA043]/15 text-[#2EA043]">
                  <Star className="h-4 w-4 fill-current" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-[14.5px] font-extrabold text-[var(--ink-primary)]">
                    GitHub Contribution Activity
                  </h3>
                  <p className="font-mono text-[10px] text-[var(--ink-muted)]">
                    @{PROFILE.githubHandle} · 52-week full year
                  </p>
                </div>
              </div>

              {/* Compact Active Cell Pill */}
              <div className="inline-flex max-w-full items-center gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-well)] px-3 py-1.5 font-mono text-[10px]">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: HEAT_VAR[selectedCell.level] }}
                />
                <span className="shrink-0 font-bold text-[var(--ink-primary)]">
                  {selectedCell.tag}
                </span>
                <span className="hidden truncate text-[var(--ink-muted)] sm:inline">
                  · {selectedCell.focus}
                </span>
              </div>
            </div>

            {/* Edge-to-Edge 52-Week Boxy Green Contribution Heatmap (Fills 100% Width Cleanly!) */}
            <div className="mt-5 overflow-x-auto pb-1">
              <div className="w-full min-w-[540px]">
                {/* Month Row */}
                <div className="mb-2 flex justify-between pl-7 font-mono text-[9.5px] text-[var(--ink-muted)]">
                  {MONTHS.map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </div>

                {/* Weekday Axis + 52-Column Fluid Boxy Green Grid */}
                <div className="flex items-stretch gap-2">
                  <div className="flex w-5 shrink-0 flex-col justify-between py-[6px] font-mono text-[8.5px] leading-none text-[var(--ink-muted)]">
                    <span>Mon</span>
                    <span>Wed</span>
                    <span>Fri</span>
                  </div>

                  <div className="grid flex-1 grid-cols-[repeat(52,minmax(0,1fr))] gap-[3px]">
                    {CONTRIB_GRID.map((weekCol, wIdx) => (
                      <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                        {weekCol.map((cell) => {
                          const isSelected = cell.id === selectedCell.id
                          return (
                            <button
                              key={cell.id}
                              type="button"
                              aria-label={`${cell.tag}: ${cell.focus}`}
                              onMouseEnter={() => setSelectedCell(cell)}
                              onFocus={() => setSelectedCell(cell)}
                              onClick={() => setSelectedCell(cell)}
                              style={{ backgroundColor: HEAT_VAR[cell.level] }}
                              className={`aspect-square w-full cursor-pointer rounded-[2.5px] border transition-transform duration-100 ${
                                isSelected
                                  ? 'z-10 scale-125 border-[var(--ink-primary)]'
                                  : 'border-black/15 hover:z-10 hover:scale-125'
                              }`}
                            />
                          )
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Authentic GitHub Less -> More Legend Footer */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5 font-mono text-[10px] text-[var(--ink-muted)]">
              <span className="truncate">{selectedCell.focus}</span>
              <div className="flex shrink-0 items-center gap-1.5">
                <span>Less</span>
                {([0, 1, 2, 3, 4] as const).map((lvl) => (
                  <span
                    key={lvl}
                    className="h-[10px] w-[10px] rounded-[2px] border border-black/15"
                    style={{ backgroundColor: HEAT_VAR[lvl] }}
                  />
                ))}
                <span>More</span>
              </div>
            </div>
          </AnodizedSurface>

          {/* Right 5 Cols: Compact GitHub Stars & Pinned Repo Stack */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {GITHUB_REPOS.map((repo) => (
              <AnodizedSurface
                key={repo.name}
                className="flex flex-col justify-between rounded-[22px] p-4.5 sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <BookMarked
                      className="h-4 w-4 shrink-0 text-[var(--ink-muted)]"
                      aria-hidden="true"
                    />
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate font-mono text-[13px] font-bold text-[var(--ink-primary)] no-underline transition-colors hover:text-[var(--accent-ink)]"
                    >
                      {repo.name}
                    </a>
                  </div>

                  {/* GitHub Star Pill */}
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="STAR ↗"
                    className="inline-flex shrink-0 items-center gap-1 rounded-[8px] border border-[#2EA043]/35 bg-[#2EA043]/12 px-2.5 py-1 font-mono text-[10px] font-bold text-[#2EA043] no-underline transition-colors hover:bg-[#2EA043] hover:text-white"
                  >
                    <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span>Star</span>
                  </a>
                </div>

                <p className="mt-2 font-sans text-[13px] leading-snug text-[var(--ink-muted)]">
                  {repo.summary}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-[10.5px]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)]">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: LANG_COLORS[repo.lang] ?? '#2EA043' }}
                    />
                    <span>{repo.lang}</span>
                  </span>

                  <div className="flex items-center gap-3">
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[var(--ink-muted)] no-underline hover:text-[var(--accent-ink)]"
                    >
                      Code ↗
                    </a>
                    {repo.live && (
                      <a
                        href={repo.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[var(--accent-ink)] no-underline hover:underline"
                      >
                        <span>Live</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </AnodizedSurface>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
