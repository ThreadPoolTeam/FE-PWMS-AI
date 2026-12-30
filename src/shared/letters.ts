const segmenter = new Intl.Segmenter('vi')

/** Splits text into what people see as one character. `slice` and `charAt` cut an emoji in half. */
export function letters(text: string): string[] {
  return Array.from(segmenter.segment(text), ({ segment }) => segment)
}
