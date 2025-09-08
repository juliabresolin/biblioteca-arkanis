'use client'

import { BINARY_01, BINARY_02 } from '@/app/utils/constants'

export function Binary() {
  return (
    <div className="absolute  inset-0 w-full hidden lg:flex">
      <span className="flex max-w-[400px] text-xl  text-neutral-600 dark:text-white dark:opacity-[.03] opacity-[.05] mt-40 ml-[30%] text-center font-mono">
        {BINARY_01}
      </span>

      <span className="flex max-w-[500px] text-xl text-neutral-600 dark:text-white dark:opacity-[.03] opacity-[.05] ml-auto mt-auto mb-4 mr-4 text-right font-mono">
        {BINARY_02}
      </span>
    </div>
  )
}
