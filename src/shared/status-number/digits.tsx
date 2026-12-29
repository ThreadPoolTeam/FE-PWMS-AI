import type { ReactNode, SVGProps } from 'react'

/** Digit widths of Be Vietnam Pro Bold when digits are 100 units tall. */
const DIGIT_WIDTHS = [93.3, 57.5, 88.5, 90.7, 96, 90.9, 93.3, 79.7, 89, 93.3]

export type Digits = {
  width: number
  left: (index: number) => number
  center: (index: number) => number
  one: (index: number, props?: SVGProps<SVGTextElement>) => ReactNode
  all: (className?: string) => ReactNode
}

export type Scene = (digits: Digits, id: string) => ReactNode

export function layOut(status: number): Digits {
  const digits = String(status).split('')
  const edges = [0]
  digits.forEach((digit, index) => {
    edges.push((edges[index] ?? 0) + (DIGIT_WIDTHS[Number(digit)] ?? 90) - 2)
  })
  const left = (index: number) => edges[index] ?? 0
  const one: Digits['one'] = (index, props) => (
    <text key={index} x={left(index)} y="100" {...props}>
      {digits[index]}
    </text>
  )

  return {
    width: left(digits.length),
    left,
    center: (index) => (left(index) + left(index + 1)) / 2,
    one,
    all: (className) => digits.map((_, index) => one(index, { className })),
  }
}
