'use client'

import { useRef } from 'react'
import { useAnimationFrame } from 'motion/react'

export function Planets() {
  const rubranyaRef = useRef<HTMLDivElement>(null)
  const arkanyaRef = useRef<HTMLDivElement>(null)
  const essysRef = useRef<HTMLDivElement>(null)

  const createRubranyaPlanets = (t: number) => {
    if (!rubranyaRef.current) return

    const translate = (1 + Math.sin(t / 1000)) * -30

    rubranyaRef.current.style.transform = `translateY(${translate}px) translateX(${translate}px)`
  }

  const createArkanyaPlanets = (t: number) => {
    if (!arkanyaRef.current) return

    const translateY = (1 + Math.sin(t / 1000)) * -20
    const translateX = (1 + Math.sin(t / 1000)) * -10

    arkanyaRef.current.style.transform = `translateY(${translateY}px) translateX(${translateX}px)`
  }

  const createEssysPlanets = (t: number) => {
    if (!essysRef.current) return

    const translateY = (1 + Math.sin(t / 1000)) * -10
    const translateX = (1 + Math.sin(t / 1000)) * -20

    essysRef.current.style.transform = `translateY(${translateY}px) translateX(${translateX}px)`
  }

  useAnimationFrame((t) => {
    createRubranyaPlanets(t)
    createArkanyaPlanets(t)
    createEssysPlanets(t)
  })

  return (
    <div className="fixed inset-0 flex flex-col justify-between">
      <div
        ref={rubranyaRef}
        className="w-[500px] h-[500px] bg-red-500 rounded-full -mt-64 md:-mt-48 lg:-mt-32 -ml-64 md:-ml-48 lg:-ml-32 opacity-80 dark:opacity-40"
        style={{ filter: 'blur(80px)' }}
      ></div>
      <div
        ref={rubranyaRef}
        className="w-[500px] h-[500px] bg-red-500 rounded-full -mb-80 md:-mb-64 lg:-mb-56 -ml-80 md:-ml-64 lg:-ml-56  opacity-80 dark:opacity-40"
        style={{ filter: 'blur(80px)' }}
      ></div>

      <div
        ref={arkanyaRef}
        className="w-[24px] h-[24px] bg-pink-500 rounded-full fixed top-[40%] left-[30%] hidden lg:block"
        style={{ filter: 'blur(24px)' }}
      ></div>
      <div
        ref={essysRef}
        className="w-[24px] h-[24px] bg-cyan-500 rounded-full fixed top-[60%] left-[20%] hidden lg:block"
        style={{ filter: 'blur(24px)' }}
      ></div>
    </div>
  )
}
