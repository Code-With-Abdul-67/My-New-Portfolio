import React, { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { HERO_METRICS, PROJECTS, PROFILE, STACK } from '@/data/portfolio'
import type { HeroInput } from '@/lib/heroBus'
import { charKeyId, emitHeroKeyPress, onHeroInput } from '@/lib/heroBus'
import { unlockHeroAudio } from '@/lib/keySound'

type LineKind = 'cmd' | 'out' | 'dim' | 'err' | 'ok'

interface Line {
  id: number
  kind: LineKind
  text: string
}

const QUICK_COMMANDS = ['help', 'whoami', 'projects', 'stack', 'contact', 'hire', 'clear'] as const
type QuickCommand = (typeof QUICK_COMMANDS)[number]

const HELP_LINES = [
  'available commands:',
  '  help        list all commands',
  '  whoami      identity + live status',
  '  projects    the 05 featured builds',
  '  stack       full-stack toolchain',
  '  contact     direct reach links',
  '  hire        open project brief',
  '  clear       wipe console',
]

const WHOAMI_LINES = [
  'abdul baseer — full-stack dev & platform support engineer',
  `location: ${PROFILE.location} · ${PROFILE.timezone}`,
  'stack: Next.js, React, PostgreSQL, TypeScript, Gemini AI',
  `metrics: ${HERO_METRICS[0].value} projects · ${HERO_METRICS[2].value} tools in stack`,
  'status: online & open for projects',
]

const pad = (value: string, width: number): string =>
  value.length >= width ? value : value + ' '.repeat(width - value.length)

const PROJECT_LINES = [
  `${String(PROJECTS.length).padStart(2, '0')} selected projects:`,
  ...PROJECTS.map(
    (project) =>
      ` ${project.index} ${pad(project.title.toLowerCase(), 20)} ${project.category.toLowerCase()}`,
  ),
]

const STACK_LINES = [
  'toolchain:',
  ...STACK.map(
    (group) =>
      ` ${pad(group.title.toLowerCase(), 13)} ${group.items
        .map((item) => item.name.toLowerCase())
        .join(' · ')}`,
  ),
]

const CONTACT_LINES = [
  'contact:',
  `  email     ${PROFILE.email}`,
  `  github    ${PROFILE.github.replace('https://', '')}`,
  `  linkedin  ${PROFILE.linkedin.replace('https://www.', '').replace(/\/$/, '')}`,
  `  location  ${PROFILE.location} · ${PROFILE.timezone}`,
]

const LINE_TONE: Record<LineKind, string> = {
  cmd: 'text-zinc-200',
  out: 'text-[#C8FF00]/90',
  dim: 'text-[#C8FF00]/55',
  err: 'text-[#FF6B5B]',
  ok: 'text-[#C8FF00]',
}

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

export interface HeroCLIProps {
  rotateX: ReturnType<typeof import('framer-motion').useTransform<number, number>>
  rotateY: ReturnType<typeof import('framer-motion').useTransform<number, number>>
  translateX: ReturnType<typeof import('framer-motion').useTransform<number, number>>
  translateY: ReturnType<typeof import('framer-motion').useTransform<number, number>>
}

export const HeroCLI: React.FC<HeroCLIProps> = ({
  rotateX,
  rotateY,
  translateX,
  translateY,
}) => {
  const [lines, setLines] = useState<Line[]>([])
  const [input, setInput] = useState('')
  const [collapsed, setCollapsed] = useState(false)
  const [busy, setBusy] = useState(false)

  const inputRef = useRef('')
  const busyRef = useRef(false)
  const lineId = useRef(0)
  const runToken = useRef(0)
  const bodyRef = useRef<HTMLDivElement>(null)

  const setPrompt = useCallback((next: string | ((prev: string) => string)) => {
    setInput((prev) => {
      const value = typeof next === 'function' ? next(prev) : next
      inputRef.current = value
      return value
    })
  }, [])

  const append = useCallback((kind: LineKind, text: string) => {
    lineId.current += 1
    const line: Line = { id: lineId.current, kind, text }
    setLines((prev) => [...prev.slice(-120), line])
  }, [])

  const execute = useCallback(
    (raw: string) => {
      append('cmd', raw)
      setPrompt('')

      const trimmed = raw.trim().toLowerCase()
      if (!trimmed) return

      const [command] = trimmed.split(/\s+/)

      switch (command) {
        case 'help':
          HELP_LINES.forEach((line) => append('out', line))
          break
        case 'whoami':
          WHOAMI_LINES.forEach((line) => append('out', line))
          break
        case 'projects':
          PROJECT_LINES.forEach((line, i) => append(i === 0 ? 'ok' : 'out', line))
          break
        case 'stack':
          STACK_LINES.forEach((line, i) => append(i === 0 ? 'ok' : 'out', line))
          break
        case 'contact':
          CONTACT_LINES.forEach((line, i) => append(i === 0 ? 'ok' : 'out', line))
          break
        case 'hire':
          append('ok', 'opening project brief...')
          window.dispatchEvent(
            new CustomEvent('lead:prefill', { detail: { what: 'Full-Stack Build' } }),
          )
          break
        case 'clear':
          setLines([])
          break
        default:
          append('err', 'command not found. type "help"')
      }
    },
    [append, setPrompt],
  )

  const typeCommand = useCallback(
    async (command: string, speed = 42) => {
      const token = runToken.current + 1
      runToken.current = token
      busyRef.current = true
      setBusy(true)
      setPrompt('')

      for (let i = 1; i <= command.length; i += 1) {
        if (runToken.current !== token) return
        const ch = command[i - 1]
        setPrompt(command.slice(0, i))
        emitHeroKeyPress(charKeyId(ch))
        await sleep(speed + Math.random() * 20)
      }

      await sleep(150)
      if (runToken.current !== token) return

      execute(command)
      busyRef.current = false
      setBusy(false)
    },
    [execute, setPrompt],
  )

  useEffect(() => {
    let triggered = false
    const startAuto = () => {
      if (triggered) return
      triggered = true
      window.setTimeout(() => {
        void typeCommand('whoami', 38)
      }, 360)
    }

    window.addEventListener('portfolio:ready', startAuto, { once: true })
    const fallback = window.setTimeout(startAuto, 1500)

    return () => {
      window.removeEventListener('portfolio:ready', startAuto)
      window.clearTimeout(fallback)
      runToken.current += 1
    }
  }, [typeCommand])

  useEffect(
    () =>
      onHeroInput((event: HeroInput) => {
        if (busyRef.current) return
        if (event.kind === 'char') {
          setPrompt((prev) => (prev + event.value).slice(0, 44))
          return
        }
        if (event.kind === 'backspace') {
          setPrompt((prev) => prev.slice(0, -1))
          return
        }
        execute(inputRef.current)
      }),
    [execute, setPrompt],
  )

  useEffect(() => {
    const body = bodyRef.current
    if (body) body.scrollTop = body.scrollHeight
  }, [lines, input])

  const runQuickCommand = useCallback(
    (command: QuickCommand) => {
      unlockHeroAudio()
      if (busyRef.current) return
      if (command === 'clear') {
        setLines([])
        setPrompt('')
        return
      }
      void typeCommand(command, 22)
    },
    [setPrompt, typeCommand],
  )

  return (
    <div className="pointer-events-none relative z-40 mx-auto mt-1 w-full max-w-[440px] px-1 sm:absolute sm:top-[6%] sm:right-[9%] sm:mx-0 sm:mt-0 sm:w-[308px] sm:max-w-none sm:px-0 md:w-[340px] lg:top-[7%] lg:right-[26%] lg:w-[324px] xl:right-[19%] xl:w-[356px] 2xl:right-[13%] 2xl:w-[376px]">
      <motion.div
        style={{
          rotateX,
          rotateY,
          x: translateX,
          y: translateY,
          transformPerspective: 1100,
        }}
      >
        <div className="cli-card cli-float">
          <div
            aria-label="BASEER command line"
            data-cursor="TYPE"
            className="pointer-events-auto relative overflow-hidden rounded-[22px] border border-white/[0.15] bg-[#080B08]/95 shadow-[0_26px_70px_rgba(0,0,0,0.85),0_0_24px_rgba(200,255,0,0.08)] backdrop-blur-[10px]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(115% 90% at 100% 8%, rgba(200,255,0,0.16) 0%, rgba(96,140,0,0.06) 38%, rgba(8,10,8,0) 72%)',
              }}
            />

            <div className="relative flex items-center justify-between border-b border-white/[0.08] px-3.5 py-2">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C8FF00] shadow-[0_0_9px_#C8FF00]" />
                <span className="font-mono text-[11px] leading-none tracking-widest text-[#C8FF00]">
                  BASEER // CLI
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCollapsed((prev) => !prev)}
                aria-expanded={!collapsed}
                aria-label={collapsed ? 'Expand terminal' : 'Collapse terminal'}
                className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[10px] leading-none text-zinc-400 transition-colors hover:border-[#C8FF00]/60 hover:text-[#C8FF00]"
              >
                <span
                  className="block transition-transform duration-300"
                  style={{ transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)' }}
                >
                  ^
                </span>
              </button>
            </div>

            <div
              className="relative grid transition-[grid-template-rows] duration-300 ease-out"
              style={{ gridTemplateRows: collapsed ? '0fr' : '1fr' }}
            >
              <div className="min-h-0 overflow-hidden">
                <div
                  ref={bodyRef}
                  role="log"
                  aria-live="polite"
                  data-lenis-prevent=""
                  className="h-[172px] overflow-y-auto px-3 py-2 font-mono text-[9.5px] leading-[1.6] sm:h-[192px] sm:leading-[1.7]"
                >
                  <p className="mb-1 text-zinc-500 select-none">
                    type &quot;help&quot;, &quot;hire&quot; or press keys on the keyboard
                  </p>

                  {lines.map((line) => (
                    <div key={line.id} className="whitespace-pre-wrap break-words">
                      {line.kind === 'cmd' ? (
                        <>
                          <span className="text-zinc-100">baseer@dev:~$ </span>
                          <span className="text-[#C8FF00]">{line.text}</span>
                        </>
                      ) : (
                        <span className={LINE_TONE[line.kind]}>{line.text}</span>
                      )}
                    </div>
                  ))}

                  <div className="whitespace-pre-wrap break-words">
                    <span className="text-[#C8FF00]">baseer@dev:~$ </span>
                    <span className="text-[#C8FF00]">{input}</span>
                    <span
                      aria-hidden="true"
                      className={`ml-[1px] inline-block h-[0.92em] w-[0.52em] translate-y-[0.1em] bg-[#C8FF00] align-middle shadow-[0_0_9px_#C8FF00] ${
                        busy ? '' : 'animate-cursor-blink'
                      }`}
                    >
                      &#8203;
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative grid grid-cols-4 gap-1 border-t border-white/[0.08] px-2.5 py-2 sm:flex sm:flex-wrap sm:items-stretch">
              {QUICK_COMMANDS.map((command) => (
                <button
                  key={command}
                  type="button"
                  onClick={() => runQuickCommand(command)}
                  className={`cursor-pointer rounded-full border px-2 py-1 text-center font-mono text-[7.5px] font-semibold tracking-[0.04em] uppercase transition-all duration-150 sm:min-w-[42px] sm:flex-1 sm:text-[8px] ${
                    command === 'hire'
                      ? 'border-[#C8FF00]/55 bg-[#C8FF00]/16 text-[#C8FF00] hover:bg-[#C8FF00] hover:text-[#090B09]'
                      : 'border-white/[0.12] bg-white/[0.03] text-zinc-400 hover:border-[#C8FF00]/70 hover:bg-[#C8FF00]/12 hover:text-[#C8FF00]'
                  }`}
                >
                  {command}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
