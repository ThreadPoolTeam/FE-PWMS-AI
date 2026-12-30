const CHANNEL = 'pwms-session-renewed'

export function announceRenewal(): void {
  const channel = new BroadcastChannel(CHANNEL)
  channel.postMessage(null)
  channel.close()
}

export function onRenewal(run: () => void): () => void {
  const channel = new BroadcastChannel(CHANNEL)
  channel.onmessage = run
  return () => channel.close()
}
