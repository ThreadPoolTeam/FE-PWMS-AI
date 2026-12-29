import { theme as antdTheme } from 'antd'
import { expect, it } from 'vitest'
import { palette, theme } from './theme'

const token = antdTheme.getDesignToken(theme)

it('keeps the approved colors instead of generated shades', () => {
  const approved = {
    colorPrimary: palette.red,
    colorPrimaryHover: palette.redHover,
    colorText: palette.ink,
    colorBgLayout: palette.page,
    colorSuccess: palette.success,
    colorWarning: palette.warning,
    colorInfo: palette.info,
  }

  // Ant Design lowercases seed colors.
  const lower = (colors: Record<string, string>) =>
    Object.fromEntries(Object.entries(colors).map(([name, value]) => [name, value.toLowerCase()]))
  const actual = Object.fromEntries(
    Object.keys(approved).map((name) => [name, token[name as keyof typeof approved]]),
  )

  expect(lower(actual)).toEqual(lower(approved))
})

it('marks selected items with ink, never with the primary red', () => {
  const { Checkbox, Radio, Switch, Pagination, Menu, Tabs } = theme.components ?? {}

  expect(Checkbox?.colorPrimary).toBe(palette.ink)
  expect(Radio?.colorPrimary).toBe(palette.ink)
  expect(Switch?.colorPrimary).toBe(palette.ink)
  expect(Pagination?.itemActiveBg).toBe(palette.ink)
  expect(Menu?.itemSelectedBg).toBe(palette.ink)
  expect(Tabs?.inkBarColor).toBe(palette.ink)
  expect(token.controlItemBgActive).toBe(palette.soft)
})

it('uses the approved type and sizes', () => {
  expect(token.fontFamily).toContain('Be Vietnam Pro')
  expect(token).toMatchObject({ fontSize: 14, controlHeight: 40, borderRadius: 12 })
})
