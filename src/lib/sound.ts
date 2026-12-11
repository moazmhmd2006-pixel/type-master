let ctx: AudioContext | null = null

export function beep(kind: 'ok' | 'bad' | 'done') {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    ctx = ctx ?? new AC()
    if (ctx.state === 'suspended') void ctx.resume()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    const t = ctx.currentTime
    const freq = kind === 'ok' ? 720 : kind === 'bad' ? 190 : 880
    const dur = kind === 'done' ? 0.25 : 0.04
    o.type = kind === 'bad' ? 'square' : 'sine'
    o.frequency.value = freq
    g.gain.setValueAtTime(0.05, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g)
    g.connect(ctx.destination)
    o.start(t)
    o.stop(t + dur)
  } catch {
    /* audio is optional */
  }
}
