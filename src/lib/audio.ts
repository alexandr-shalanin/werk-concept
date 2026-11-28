/**
 * WERK switch acoustics.
 *
 * Pure Web Audio synthesis — no samples, no network requests. Every click is
 * assembled from short filtered-noise bursts and pitch-swept oscillators so the
 * three profiles stay clearly distinguishable. Powers the Switch Lab.
 */

export type SwitchAudioProfile = 'linear' | 'tactile' | 'silent'

type AudioContextConstructor = new () => AudioContext

/** Organic per-press drift so a rapid series never sounds like one sample. */
const VARIATION = 0.04
const NOISE_SECONDS = 1

let audioContext: AudioContext | null = null
let noiseBuffer: AudioBuffer | null = null
let masterGain: GainNode | null = null
let analyser: AnalyserNode | null = null
let masterVolume = 0.8

interface AudioBus {
  output: GainNode
  analyser: AnalyserNode
}

/**
 * Single shared output path for every synthesized sound:
 * source → masterGain → analyser → destination.
 */
function ensureAudioBus(ctx: AudioContext): AudioBus {
  let output = masterGain
  let scope = analyser

  if (!output || !scope || output.context !== ctx) {
    output = ctx.createGain()
    output.gain.value = masterVolume

    scope = ctx.createAnalyser()
    scope.fftSize = 1024
    scope.smoothingTimeConstant = 0.72

    output.connect(scope)
    scope.connect(ctx.destination)

    masterGain = output
    analyser = scope
  }

  return { output, analyser: scope }
}

function getAudioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null

  const candidate =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: AudioContextConstructor })
      .webkitAudioContext

  return typeof candidate === 'function' ? candidate : null
}

/**
 * Lazily creates the singleton AudioContext. Call only from a user gesture so
 * autoplay policies are satisfied. Returns null when Web Audio is unavailable.
 */
export function getAudioContext(): AudioContext | null {
  const Constructor = getAudioContextConstructor()
  if (!Constructor) return null

  if (!audioContext || audioContext.state === 'closed') {
    try {
      audioContext = new Constructor()
      noiseBuffer = null
      masterGain = null
      analyser = null
    } catch {
      return null
    }
  }

  ensureAudioBus(audioContext)

  if (audioContext.state === 'suspended') {
    void audioContext.resume().catch(() => {
      /* resume can reject when the gesture token is already gone */
    })
  }

  return audioContext
}

/**
 * Smoothly sets the shared bus gain. Safe to call before the first sound: the
 * requested level is stored and applied when the AudioContext is created.
 */
export function setMasterVolume(value: number): void {
  if (!Number.isFinite(value)) return
  masterVolume = Math.min(1, Math.max(0, value))

  if (!audioContext || audioContext.state === 'closed') return
  if (!masterGain) {
    ensureAudioBus(audioContext)
  }
  if (!masterGain) return

  const now = audioContext.currentTime
  masterGain.gain.setTargetAtTime(masterVolume, now, 0.02)
}

/** Returns the live analyser without creating an AudioContext on its own. */
export function getAudioAnalyser(): AnalyserNode | null {
  if (!audioContext || audioContext.state === 'closed') return null
  if (!analyser) {
    ensureAudioBus(audioContext)
  }
  return analyser
}

function vary(value: number): number {
  return value * (1 + (Math.random() * 2 - 1) * VARIATION)
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer
  }

  const length = Math.max(1, Math.floor(ctx.sampleRate * NOISE_SECONDS))
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)

  for (let index = 0; index < length; index += 1) {
    data[index] = Math.random() * 2 - 1
  }

  noiseBuffer = buffer
  return buffer
}

interface NoiseBurstOptions {
  type: BiquadFilterType
  frequency: number
  q?: number
  gain: number
  duration: number
  delay?: number
}

/** Short filtered noise transient with an exponential decay. */
function noiseBurst(
  ctx: AudioContext,
  startTime: number,
  {
    type,
    frequency,
    q = 0.9,
    gain,
    duration,
    delay = 0,
  }: NoiseBurstOptions,
): void {
  const when = startTime + delay
  const source = ctx.createBufferSource()
  source.buffer = getNoiseBuffer(ctx)
  source.playbackRate.value = vary(1)

  const filter = ctx.createBiquadFilter()
  filter.type = type
  filter.frequency.setValueAtTime(Math.max(20, vary(frequency)), when)
  filter.Q.setValueAtTime(q, when)

  const amp = ctx.createGain()
  const peak = Math.max(0.0001, vary(gain))
  const attack = Math.min(0.003, duration * 0.3)

  amp.gain.setValueAtTime(0.0001, when)
  amp.gain.exponentialRampToValueAtTime(peak, when + attack)
  amp.gain.exponentialRampToValueAtTime(0.0001, when + duration)

  source.connect(filter)
  filter.connect(amp)
  amp.connect(ensureAudioBus(ctx).output)

  source.start(when, Math.random() * 0.5)
  source.stop(when + duration + 0.02)
}

/** Tiny detent click for the rotary encoder, routed through the shared bus. */
export function playEncoderTick(): void {
  const ctx = getAudioContext()
  if (!ctx) return

  noiseBurst(ctx, ctx.currentTime + 0.001, {
    type: 'bandpass',
    frequency: 1800,
    q: 1.6,
    gain: 0.18,
    duration: 0.008,
  })
}

interface ToneSweepOptions {
  type: OscillatorType
  from: number
  to: number
  gain: number
  duration: number
  delay?: number
}

/** Low body tone with a fast downward pitch sweep. */
function toneSweep(
  ctx: AudioContext,
  startTime: number,
  { type, from, to, gain, duration, delay = 0 }: ToneSweepOptions,
): void {
  const when = startTime + delay
  const oscillator = ctx.createOscillator()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(Math.max(20, vary(from)), when)
  oscillator.frequency.exponentialRampToValueAtTime(
    Math.max(20, vary(to)),
    when + duration,
  )

  const amp = ctx.createGain()
  const peak = Math.max(0.0001, vary(gain))

  amp.gain.setValueAtTime(0.0001, when)
  amp.gain.exponentialRampToValueAtTime(peak, when + 0.003)
  amp.gain.exponentialRampToValueAtTime(0.0001, when + duration)

  oscillator.connect(amp)
  amp.connect(ensureAudioBus(ctx).output)

  oscillator.start(when)
  oscillator.stop(when + duration + 0.02)
}

/** Key-down: one distinct mechanical recipe per profile. */
export function playSwitchDown(profile: SwitchAudioProfile): void {
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime + 0.001

  if (profile === 'linear') {
    // Dense, low "thock": filtered noise over a dropping body tone.
    noiseBurst(ctx, now, {
      type: 'lowpass',
      frequency: 1100,
      q: 0.8,
      gain: 0.2,
      duration: 0.028,
    })
    toneSweep(ctx, now, {
      type: 'triangle',
      from: 210,
      to: 75,
      gain: 0.26,
      duration: 0.045,
    })
    return
  }

  if (profile === 'tactile') {
    // Sharp tactile snap, then a heavier bottom-out 10 ms later.
    noiseBurst(ctx, now, {
      type: 'bandpass',
      frequency: 2800,
      q: 1.2,
      gain: 0.24,
      duration: 0.012,
    })
    noiseBurst(ctx, now, {
      type: 'lowpass',
      frequency: 1500,
      q: 0.9,
      gain: 0.18,
      duration: 0.026,
      delay: 0.01,
    })
    toneSweep(ctx, now, {
      type: 'sine',
      from: 260,
      to: 95,
      gain: 0.22,
      duration: 0.04,
      delay: 0.01,
    })
    return
  }

  // Silent: dampened, low-passed thud at roughly a third of the usual gain.
  noiseBurst(ctx, now, {
    type: 'lowpass',
    frequency: 480,
    q: 0.7,
    gain: 0.07,
    duration: 0.024,
  })
  toneSweep(ctx, now, {
    type: 'sine',
    from: 140,
    to: 65,
    gain: 0.13,
    duration: 0.035,
  })
}

/** Key-up: the lighter stem-return click at ~40% of key-down loudness. */
export function playSwitchUp(profile: SwitchAudioProfile): void {
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime + 0.001

  if (profile === 'silent') {
    noiseBurst(ctx, now, {
      type: 'lowpass',
      frequency: 520,
      q: 0.6,
      gain: 0.018,
      duration: 0.012,
    })
    toneSweep(ctx, now, {
      type: 'sine',
      from: 190,
      to: 120,
      gain: 0.02,
      duration: 0.018,
    })
    return
  }

  if (profile === 'tactile') {
    noiseBurst(ctx, now, {
      type: 'bandpass',
      frequency: 3200,
      q: 1.2,
      gain: 0.085,
      duration: 0.016,
    })
    toneSweep(ctx, now, {
      type: 'sine',
      from: 420,
      to: 210,
      gain: 0.055,
      duration: 0.022,
    })
    return
  }

  noiseBurst(ctx, now, {
    type: 'bandpass',
    frequency: 2200,
    q: 1,
    gain: 0.075,
    duration: 0.018,
  })
  toneSweep(ctx, now, {
    type: 'sine',
    from: 340,
    to: 180,
    gain: 0.045,
    duration: 0.02,
  })
}
