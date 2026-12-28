/**
 * heroBus — the tiny event bridge that wires the hero keyboard to the hero CLI.
 *
 * Two independent channels so neither side needs to know about the other:
 *  - `onHeroKeyPress`  → visual / audio feedback on the 3D keycaps
 *  - `onHeroInput`     → keystrokes + clicks that mutate the CLI prompt
 *
 * Framework-free on purpose: keystrokes should never wait on a React render.
 */

export type HeroKeyPressKind = 'down' | 'up'

export type HeroInput =
  | { kind: 'char'; value: string }
  | { kind: 'backspace' }
  | { kind: 'enter' }

type PressListener = (keyId: string, kind: HeroKeyPressKind) => void
type InputListener = (input: HeroInput) => void

const pressListeners = new Set<PressListener>()
const inputListeners = new Set<InputListener>()

export function onHeroKeyPress(listener: PressListener): () => void {
  pressListeners.add(listener)
  return () => {
    pressListeners.delete(listener)
  }
}

export function emitHeroKeyPress(keyId: string | null, kind: HeroKeyPressKind = 'down'): void {
  if (!keyId) return
  pressListeners.forEach((listener) => listener(keyId, kind))
}

export function onHeroInput(listener: InputListener): () => void {
  inputListeners.add(listener)
  return () => {
    inputListeners.delete(listener)
  }
}

export function emitHeroInput(input: HeroInput): void {
  inputListeners.forEach((listener) => listener(input))
}

/** Punctuation keycap labels have no printable id, so they get a stable slug. */
const PUNCT_SLUGS: Record<string, string> = {
  ';': 'semicolon',
  ',': 'comma',
  '.': 'period',
  '/': 'slash',
  '\\': 'backslash',
  "'": 'quote',
  '-': 'minus',
  '=': 'equal',
  '[': 'lbracket',
  ']': 'rbracket',
  '`': 'backtick',
}

/**
 * Maps a printable character to the id of the matching on-screen keycap.
 * Must stay in sync with the ids generated in HalftoneCenterpiece.
 */
export function charKeyId(char: string): string | null {
  if (!char) return null
  const c = char.toLowerCase()
  if (/^[a-z0-9]$/.test(c)) return `key-${c}`
  if (c === ' ') return 'key-space'
  if (c === '\n') return 'key-enter'
  const slug = PUNCT_SLUGS[c]
  return slug ? `key-${slug}` : null
}
