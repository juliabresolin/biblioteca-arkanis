export const getGridSize = (windowWidth: number) => {
  // mobile
  if (windowWidth < 902) return 2
  if (windowWidth < 1208) return 3

  if (windowWidth >= 1280 && windowWidth < 1478) return 2
  if (windowWidth >= 1280 && windowWidth < 1784) return 3

  return 4
}
