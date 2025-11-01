'use client'

import { useTheme } from 'next-themes'
import { RiMoonClearLine, RiSunLine } from 'react-icons/ri'

export function ModeToggle() {
  const { setTheme, theme } = useTheme()

  return (
    <button
      aria-label="Mudar o tema"
      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      className="flex items-center justify-center p-2 border-b-2 border-transparent hover:border-neutral-800 hover:dark:border-neutral-100 cursor-pointer transition-all"
    >
      {theme !== 'dark' ? (
        <RiSunLine size={24} />
      ) : (
        <RiMoonClearLine size={24} />
      )}
    </button>
  )
}
