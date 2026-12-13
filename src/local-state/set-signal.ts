import type { Signal } from '@preact/signals-react'

export function setSignal<Value>(target: Signal<Value>, value: Value): void {
  target.value = value
}
