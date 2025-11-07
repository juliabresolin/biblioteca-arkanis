import { getGridSize } from '../utils/get-grid-size'
import { useWidth } from './use-width'

interface IUseGrid {
  isDesktop: boolean
  gridSize: number
}

export const useGrid = (): IUseGrid => {
  const windowWidth = useWidth()
  const isDesktop = windowWidth >= 896
  const gridSize = getGridSize(windowWidth)

  return {
    isDesktop,
    gridSize,
  }
}
