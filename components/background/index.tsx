'use client'

import { useRef } from 'react'
import { useAnimationFrame } from 'motion/react'
import { Stars } from './components/stars'

export function Background() {
  const ref = useRef<HTMLDivElement>(null)

  useAnimationFrame((t) => {
    if (!ref.current) return

    const rotate = Math.sin(t / 10000) * 50
    const y = (1 + Math.sin(t / 1000)) * -30
    ref.current.style.transform = `translateY(${y}px) rotateX(${rotate}deg) rotateY(${rotate}deg)`
  })

  return (
    <div className="-z-0 fixed w-full flex flex-col justify-between h-full overflow-hidden">
      <div
        ref={ref}
        className="w-[500px] h-[500px] bg-pink-500 rounded-full -mt-80 -ml-40 opacity-80 dark:opacity-40"
        style={{ filter: 'blur(100px)' }}
      ></div>
      <div
        ref={ref}
        className="w-[500px] h-[500px] bg-cyan-300 dark:bg-cyan-400 rounded-full -mb-200 dark:-mb-300 -ml-40 opacity-90 dark:opacity-40"
        style={{ filter: 'blur(100px)' }}
      ></div>

      <div
        // ref={ref}
        className="w-[10px] h-[10px] bg-transparent dark:bg-red-500 rounded-full ml-150 mt-80 dark:opacity-90"
        style={{ filter: 'blur(8px)' }}
      ></div>

      <Stars />

      {/* <MatrixRainingCode /> */}
    </div>
  )
}
