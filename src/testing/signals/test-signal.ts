import { signal, type Signal } from '@preact/signals-react'

export function testSignal<Value>(value: Value): Signal<Value> {
  return signal(value)
}
