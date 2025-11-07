'use client'

import { useRef } from 'react'
import { useAnimationFrame } from 'motion/react'
import { Stars } from './stars'
import { Planets } from './planets'

export function Background() {
  const ref = useRef<HTMLDivElement>(null)

  useAnimationFrame((t) => {
    if (!ref.current) return

    const translate = (1 + Math.sin(t / 1000)) * -30

    ref.current.style.transform = `translateY(${translate}px) translateX(${translate}px)`
  })

  return (
    <div className="-z-1 fixed w-full flex flex-col justify-between h-full overflow-hidden">
      <Stars />
      <Planets />
    </div>
  )
}
