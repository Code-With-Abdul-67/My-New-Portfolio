/**
 * Synthesised mechanical switch click — no audio files, one lazily created
 * AudioContext that stays locked until the first real user gesture.
 */

let ctx: AudioContext | null = null
let master: GainNode | null = null
let noise: AudioBuffer | null = null

type AudioCtor = typeof AudioContext

export function unlockHeroAudio(): void {
  if (typeof window === 'undefined') return
  const Ctor: AudioCtor | undefined =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext
  if (!Ctor) return

  if (!ctx) {
    try {
      ctx = new Ctor()
    } catch {
      return
    }
    master = ctx.createGain()
    master.gain.value = 0.42
    master.connect(ctx.destination)

    const frames = Math.floor(ctx.sampleRate * 0.2)
    noise = ctx.createBuffer(1, frames, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < frames; i += 1) data[i] = Math.random() * 2 - 1
  }

  if (ctx.state === 'suspended') void ctx.resume()
}

/** Short, dry, tactile "thock". `down` is the press, `up` the release. */
export function playKeyClick(kind: 'down' | 'up' = 'down', velocity = 1): void {
  if (!ctx || !master || !noise || ctx.state !== 'running') return

  const t = ctx.currentTime
  const v = kind === 'down' ? velocity : velocity * 0.55

  // 1. Transient: filtered white noise = the plastic "slap" of the cap.
  const transient = ctx.createBufferSource()
  transient.buffer = noise
  transient.playbackRate.value = kind === 'down' ? 1 : 1.35

  const band = ctx.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = kind === 'down' ? 2300 + Math.random() * 900 : 3400
  band.Q.value = 1.15

  const tGain = ctx.createGain()
  const tPeak = 0.5 * v
  const tDecay = kind === 'down' ? 0.05 : 0.028
  tGain.gain.setValueAtTime(0.0001, t)
  tGain.gain.exponentialRampToValueAtTime(Math.max(tPeak, 0.0002), t + 0.0018)
  tGain.gain.exponentialRampToValueAtTime(0.0001, t + tDecay)

  transient.connect(band)
  band.connect(tGain)
  tGain.connect(master)
  transient.start(t)
  transient.stop(t + tDecay + 0.02)

  // 2. Body: a fast pitch-dropping triangle = the hollow switch housing.
  const body = ctx.createOscillator()
  body.type = 'triangle'
  body.frequency.setValueAtTime(kind === 'down' ? 172 + Math.random() * 26 : 118, t)
  body.frequency.exponentialRampToValueAtTime(68, t + 0.07)

  const bGain = ctx.createGain()
  const bPeak = 0.2 * v
  bGain.gain.setValueAtTime(0.0001, t)
  bGain.gain.exponentialRampToValueAtTime(Math.max(bPeak, 0.0002), t + 0.003)
  bGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.085)

  body.connect(bGain)
  bGain.connect(master)
  body.start(t)
  body.stop(t + 0.11)
}
