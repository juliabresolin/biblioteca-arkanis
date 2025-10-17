'use client'

import React from 'react'
import { BookBackground } from './home/background'
import { useWidth } from '@/app/hooks/use-width'
import { getGridSize } from '@/app/utils/get-grid-size'

interface IFakeBooks {
  position: 'top' | 'bottom'
}

export const FakeBooks = ({ position = 'top' }: IFakeBooks): JSX.Element => {
  const windowWidth = useWidth()
  const length = getGridSize(windowWidth)

  return (
    <div
      className={`w-full! max-w-[1840px] flex justify-center gap-4  ${position === 'top' ? '-mt-80' : 'mt-0'} ${position === 'bottom' ? 'h-48 overflow-hidden' : ''}`}
    >
      {Array.from({ length }).map((_, index) => {
        return (
          <div
            key={index + 1}
            className={`opacity-20 relative overflow-hidden flex! w-[290px] h-[400px] p-10 transition-all text-neutral-600 dark:text-neutral-200 ${position === 'top' ? 'even:translate-y-[80px]' : 'even:translate-y-[80px]'}`}
          >
            <BookBackground />
          </div>
        )
      })}
    </div>
  )
}
