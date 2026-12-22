import { useSyncExternalStore } from 'react'

let now = Date.now()
const listeners = new Set<() => void>()
let timer: number | null = null

function emit() {
  now = Date.now()
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (timer == null) {
    now = Date.now()
    timer = window.setInterval(emit, 1000)
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0 && timer != null) {
      window.clearInterval(timer)
      timer = null
    }
  }
}

function getNow() {
  return now
}

/** Reloj compartido de 1 s para los contadores de En el Top. */
export function useBoostNow() {
  return useSyncExternalStore(subscribe, getNow, getNow)
}
