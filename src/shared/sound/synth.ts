/** Low, soft notes made in the browser, so no audio file has to be downloaded. */

let context: AudioContext | undefined
let output: GainNode | undefined

function getOutput(): { audio: AudioContext; output: GainNode } {
  if (!context || !output) {
    context = new AudioContext()
    output = context.createGain()
    // Loud enough for laptop speakers. Any two sounds together still stay below 1, where they would crackle.
    output.gain.value = 1.8
    // Anything above 1500 Hz sounds sharp on small speakers.
    const soften = new BiquadFilterNode(context, { type: 'lowpass', frequency: 1500, Q: 0.4 })
    output.connect(soften).connect(context.destination)
  }
  if (context.state === 'suspended') void context.resume()
  return { audio: context, output }
}

export type Note = {
  /** Start and end frequency in Hz. */
  from: number
  to?: number
  at?: number
  length: number
  volume: number
  attack?: number
}

export function playNote({ from, to = from, at = 0, length, volume, attack = 0.007 }: Note) {
  const { audio, output } = getOutput()
  const start = audio.currentTime + at
  const tone = new OscillatorNode(audio, { type: 'sine', frequency: from })
  const envelope = new GainNode(audio, { gain: 0 })
  tone.frequency.setValueAtTime(from, start)
  if (to !== from) tone.frequency.exponentialRampToValueAtTime(to, start + length * 0.6)
  envelope.gain.setValueAtTime(0, start)
  envelope.gain.linearRampToValueAtTime(volume, start + attack)
  envelope.gain.setTargetAtTime(0, start + attack, length / 4.5)
  tone.connect(envelope).connect(output)
  tone.start(start)
  tone.stop(start + length + 0.08)
}

export type Knock = { frequency: number; at?: number; length: number; volume: number }

/** A short muffled noise, like a fingertip touching wood. */
export function playKnock({ frequency, at = 0, length, volume }: Knock) {
  const { audio, output } = getOutput()
  const size = Math.ceil(audio.sampleRate * length)
  const buffer = audio.createBuffer(1, size, audio.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < size; i++) {
    const fadeIn = Math.sin((Math.PI * Math.min(1, (i / size) * 4 + 0.02)) / 2)
    samples[i] = (Math.random() * 2 - 1) * fadeIn * (1 - i / size) ** 2
  }
  const noise = new AudioBufferSourceNode(audio, { buffer })
  const muffle = new BiquadFilterNode(audio, { type: 'lowpass', frequency, Q: 0.3 })
  noise
    .connect(muffle)
    .connect(new GainNode(audio, { gain: volume }))
    .connect(output)
  noise.start(audio.currentTime + at)
}
