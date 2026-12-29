import { playSound, type SoundName } from './sound'

/** Things picked from a list or a group make a lighter sound than buttons. */
const PICKS = [
  '.ant-select-item-option',
  '.ant-dropdown-menu-item',
  '.ant-picker-cell',
  '.ant-pagination-item',
  '.ant-tabs-tab',
  '.ant-segmented-item',
].join()

/** Exported for the test: which sound a press on this element makes, if any. */
export function soundForPress(target: Element): SoundName | undefined {
  const pick = target.closest(PICKS)
  if (pick) return /-disabled/.test(pick.className) ? undefined : 'tick'

  const control = target.closest('button, a[href], [role=button], .ant-select')
  if (!control || control.matches(':disabled, [aria-disabled=true], .ant-select-disabled')) return
  if (control.matches('[role=switch]')) {
    return control.getAttribute('aria-checked') === 'true' ? 'switchOff' : 'switchOn'
  }
  return 'tap'
}

function soundForInput(target: EventTarget | null): SoundName | undefined {
  if (target instanceof HTMLTextAreaElement) return 'key'
  if (!(target instanceof HTMLInputElement) || target.closest('.ant-segmented')) return
  if (target.type === 'checkbox' || target.type === 'radio') return target.checked ? 'on' : 'off'
  return target.type === 'file' || target.type === 'range' ? undefined : 'key'
}

/** One place that gives every control its sound, so components do not have to. */
export function installControlSounds() {
  const play = (name: SoundName | undefined) => name && playSound(name)
  const press = (event: Event) => {
    if (event.target instanceof Element) play(soundForPress(event.target))
  }

  document.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button === 0) press(event)
    },
    true,
  )
  // Enter and Space send a click without a pointer, recognizable by detail 0.
  document.addEventListener(
    'click',
    (event) => {
      if (event.isTrusted && event.detail === 0) press(event)
    },
    true,
  )
  document.addEventListener(
    'input',
    (event) => {
      if (event.isTrusted) play(soundForInput(event.target))
    },
    true,
  )
}
