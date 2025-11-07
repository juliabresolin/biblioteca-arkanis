/* eslint-disable react-hooks/rules-of-hooks */
import { useEffect, useState } from 'react'

export const useWidth = () => {
  if (process.browser) {
    const [width, setWidth] = useState(window.innerWidth)

    const handleResize = () => setWidth(window.innerWidth)

    useEffect(() => {
      window.addEventListener('resize', handleResize)
      return () => window.removeEventListener('resize', handleResize)
    }, [width, handleResize])
    return width
  }

  return 0
}
