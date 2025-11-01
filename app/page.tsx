'use client'

import { allPosts, Post } from '@/.contentlayer/generated'
import { useWidth } from './hooks/use-width'
import { generateFakeBook } from './utils/generate-fake-book'
import { getGridSize } from './utils/get-grid-size'
import { ListBooksDesktop } from '@/components/home/list-books-desktop'
import { ListBooksMobile } from '@/components/home/list-books-mobile'
import { useCallback } from 'react'

export default function Home() {
  const windowWidth = useWidth()
  const isDesktop = windowWidth >= 1280
  const gridSize = getGridSize(windowWidth)

  const oddGridDisplacedIndexes = Array.from(
    { length: allPosts.length },
    (_, index) => {
      const gridSizeIsOdd = windowWidth >= 1478 && windowWidth < 1784
      const multiple = gridSizeIsOdd ? 3 : 2
      return 1 + index * multiple
    },
  )

  const processingFakeBooks = useCallback(
    (posts: Post[]) => {
      if (isDesktop && posts.length % gridSize !== 0) {
        const numberMissing = gridSize - (posts.length % gridSize)

        const fakeBooks = Array.from({ length: numberMissing }).map(
          (_, index) => generateFakeBook(index),
        )

        fakeBooks.map((fakeBook) => posts.push(fakeBook))

        return posts
      }

      return posts
    },
    [gridSize, isDesktop],
  )

  const posts = processingFakeBooks(
    allPosts
      .sort((a, b) => a.title.localeCompare(b.title))
      .filter((post) => post.available),
  )

  if (isDesktop) {
    return (
      <ListBooksDesktop
        posts={posts}
        oddGridDisplacedIndexes={oddGridDisplacedIndexes}
      />
    )
  }

  return <ListBooksMobile posts={posts} />
}
