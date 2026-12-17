import { useSettings } from '../store/useSettings'

let audioCtx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  try {
    if (!audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return null
      audioCtx = new Ctx()
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {})
    }
    return audioCtx
  } catch {
    return null
  }
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.06,
  delay = 0,
  freqEnd?: number,
) {
  if (!useSettings.getState().display.soundFx) return
  const ctx = getCtx()
  if (!ctx) return
  try {
    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration)
    }
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  } catch {
    // Ignore audio errors on restricted devices
  }
}

/** Soft chime when saving/removing a game in Wishlist */
export function playHeartSound(added: boolean) {
  if (added) {
    playTone(523.25, 0.14, 'sine', 0.06, 0, 659.25)
    playTone(783.99, 0.18, 'triangle', 0.045, 0.06)
  } else {
    playTone(392.0, 0.14, 'sine', 0.05, 0, 261.63)
  }
}

/** Subtle dual-note sparkle when switching Color Theme */
export function playThemeSound() {
  playTone(440, 0.14, 'triangle', 0.05, 0, 554.37)
  playTone(659.25, 0.2, 'sine', 0.055, 0.05, 880)
}

/** Very light click for UI toggles */
export function playToggleSound(on: boolean) {
  playTone(on ? 587.33 : 392.0, 0.08, 'sine', 0.04)
}
