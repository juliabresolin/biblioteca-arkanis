export const getGridSize = (windowWidth: number) => {
  if (windowWidth < 1289) return 2
  if (windowWidth < 1726) return 3
  if (windowWidth < 2163) return 4
  if (windowWidth < 2600) return 5

  return 6
}
