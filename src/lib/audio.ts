/**
 * Tiny synthesized sound engine. No audio files are shipped: the typewriter
 * clicks, UI ticks and the enter thud are generated with the Web Audio API.
 *
 * Browsers refuse to start audio until the user interacts with the page, so
 * callers should call `unlockAudio()` from a click or key handler first.
 */

export type SoundName = 'key' | 'tick' | 'enter' | 'hover' | 'open' | 'close'

const STORAGE_KEY = 'ap-sound'
const MASTER_GAIN = 0.55

let context: AudioContext | null = null
let master: GainNode | null = null
let noiseBuffer: AudioBuffer | null = null
let lastHover = 0

function readMuted(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'off'
  } catch {
    return false
  }
}

let muted = readMuted()

function createNoiseBuffer(audio: AudioContext) {
  const length = Math.max(1, Math.floor(audio.sampleRate * 0.05))
  const buffer = audio.createBuffer(1, length, audio.sampleRate)
  const data = buffer.getChannelData(0)
  for (let index = 0; index < length; index += 1) {
    const falloff = 1 - index / length
    data[index] = (Math.random() * 2 - 1) * falloff * falloff
  }
  return buffer
}

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null

  if (!context) {
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtor) return null

    context = new AudioCtor()
    master = context.createGain()
    master.gain.value = muted ? 0 : MASTER_GAIN
    master.connect(context.destination)
    noiseBuffer = createNoiseBuffer(context)
  }

  if (context.state === 'suspended') {
    void context.resume()
  }

  return context
}

/** Call from the first real user gesture so the browser allows sound. */
export function unlockAudio() {
  const audio = ensureContext()
  if (audio && audio.state === 'suspended') {
    void audio.resume()
  }
}

export function isMuted() {
  return muted
}

export function setMuted(next: boolean) {
  muted = next
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? 'off' : 'on')
  } catch {
    /* storage can be unavailable in private mode */
  }

  if (next) {
    master?.gain.setTargetAtTime(0, context?.currentTime ?? 0, 0.02)
  } else {
    const audio = ensureContext()
    if (audio && master) {
      master.gain.setTargetAtTime(MASTER_GAIN, audio.currentTime, 0.02)
    }
  }
}

function noiseClick(audio: AudioContext, at: number, gain: number, cutoff: number) {
  if (!noiseBuffer || !master) return

  const source = audio.createBufferSource()
  source.buffer = noiseBuffer

  const filter = audio.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.value = cutoff

  const envelope = audio.createGain()
  envelope.gain.setValueAtTime(0.0001, at)
  envelope.gain.exponentialRampToValueAtTime(gain, at + 0.002)
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + 0.05)

  source.connect(filter)
  filter.connect(envelope)
  envelope.connect(master)
  source.start(at)
  source.stop(at + 0.06)
}

function tone(
  audio: AudioContext,
  at: number,
  type: OscillatorType,
  from: number,
  to: number,
  gain: number,
  duration: number,
) {
  if (!master) return

  const oscillator = audio.createOscillator()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(from, at)
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, to), at + duration)

  const envelope = audio.createGain()
  envelope.gain.setValueAtTime(0.0001, at)
  envelope.gain.exponentialRampToValueAtTime(gain, at + 0.004)
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration)

  oscillator.connect(envelope)
  envelope.connect(master)
  oscillator.start(at)
  oscillator.stop(at + duration + 0.02)
}

/** Fire one of the small synthesized sounds. Silently no-ops when muted. */
export function playSound(name: SoundName) {
  if (muted) return

  const audio = ensureContext()
  if (!audio || !master) return

  const now = audio.currentTime

  switch (name) {
    case 'key': {
      noiseClick(audio, now, 0.13 + Math.random() * 0.05, 1400 + Math.random() * 900)
      tone(audio, now, 'triangle', 190 + Math.random() * 30, 90, 0.05, 0.045)
      break
    }
    case 'tick': {
      tone(audio, now, 'sine', 1180, 900, 0.035, 0.035)
      break
    }
    case 'enter': {
      noiseClick(audio, now, 0.16, 900)
      tone(audio, now, 'sine', 150, 64, 0.16, 0.22)
      break
    }
    case 'hover': {
      const stamp = performance.now()
      if (stamp - lastHover < 55) return
      lastHover = stamp
      tone(audio, now, 'sine', 1500, 1300, 0.02, 0.025)
      break
    }
    case 'open': {
      tone(audio, now, 'sine', 620, 960, 0.05, 0.16)
      break
    }
    case 'close': {
      tone(audio, now, 'sine', 720, 380, 0.045, 0.16)
      break
    }
    default:
      break
  }
}
