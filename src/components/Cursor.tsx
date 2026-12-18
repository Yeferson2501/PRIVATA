import { useEffect, useState } from 'react'
import { useFinePointer, useReducedMotion } from '../lib/motion'

const HOT = 'a, button, input, select, textarea, summary, [role="button"]'

export function Cursor() {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const enabled = fine && !reduce
  const [on, setOn] = useState(false)
  const [hot, setHot] = useState(false)
  const [down, setDown] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('has-cursor', enabled)
    return () => document.documentElement.classList.remove('has-cursor')
  }, [enabled])

  useEffect(() => {
    if (!enabled) return
    const node = document.querySelector<HTMLElement>('.cursor')
    const move = (event: PointerEvent) => {
      if (!node) return
      node.style.left = `${event.clientX}px`
      node.style.top = `${event.clientY}px`
      setOn(true)
      const target = event.target
      setHot(target instanceof Element && Boolean(target.closest(HOT)))
    }
    const leave = (event: MouseEvent) => {
      if (!event.relatedTarget) setOn(false)
    }
    const press = (event: PointerEvent) => {
      if (event.button === 0) setDown(true)
    }
    const release = () => setDown(false)
    window.addEventListener('pointermove', move)
    document.addEventListener('mouseout', leave)
    window.addEventListener('pointerdown', press)
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('mouseout', leave)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
    }
  }, [enabled])

  if (!enabled) return null
  const className = ['cursor', on ? 'is-on' : '', hot ? 'is-hot' : '', down ? 'is-down' : ''].filter(Boolean).join(' ')
  return <div className={className} aria-hidden="true" />
}
