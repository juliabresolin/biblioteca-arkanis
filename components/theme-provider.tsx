'use client'

import * as React from 'react'
import { ThemeProvider as NextThemesProvider } from 'next-themes'
import type { ThemeProviderProps } from 'next-themes/dist/types'

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null // Or a placeholder for initial render
  }

  return (
    <NextThemesProvider
      defaultTheme="dark"
      storageKey="@acervoarkanis-theme-v2"
      {...props}
    >
      {children}
    </NextThemesProvider>
  )
}
