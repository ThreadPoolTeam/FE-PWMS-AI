export type Device = { browser?: string; system?: string; kind: 'computer' | 'tablet' | 'phone' }

// Most browsers also claim to be Chrome or Safari, so the more specific names come first.
const BROWSERS: [RegExp, string][] = [
  [/coc_coc_browser/i, 'Cốc Cốc'],
  [/Edg(e|A|iOS)?\//, 'Edge'],
  [/OPR\/|Opera/, 'Opera'],
  [/SamsungBrowser\//, 'Samsung Internet'],
  [/(Firefox|FxiOS)\//, 'Firefox'],
  [/(Chrome|CriOS)\//, 'Chrome'],
  [/Safari\//, 'Safari'],
]

// Phones also mention Linux or Mac OS X.
const SYSTEMS: [RegExp, string][] = [
  [/iPhone/, 'iPhone'],
  [/iPad/, 'iPad'],
  [/Android/, 'Android'],
  [/Windows/, 'Windows'],
  [/CrOS/, 'ChromeOS'],
  [/Mac OS X/, 'macOS'],
  [/Linux/, 'Linux'],
]

const nameIn = (names: [RegExp, string][], text: string) =>
  names.find(([pattern]) => pattern.test(text))?.[1]

/** Reads what the browser said about itself, good enough to recognise one's own device. */
export function readDevice(userAgent: string | null): Device {
  const text = userAgent ?? ''
  const system = nameIn(SYSTEMS, text)
  const isTablet = system === 'iPad' || (system === 'Android' && !text.includes('Mobile'))
  const isPhone = system === 'iPhone' || system === 'Android'
  return {
    browser: nameIn(BROWSERS, text),
    system,
    kind: isTablet ? 'tablet' : isPhone ? 'phone' : 'computer',
  }
}
