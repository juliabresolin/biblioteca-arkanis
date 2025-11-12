'use client'

import { allPosts, Post } from '@/.contentlayer/generated'
import { generateFakeBook } from './utils/generate-fake-book'
import { useCallback } from 'react'
import { ListBooksDesktop } from '@/components/home/list-books-desktop'
import { ListBooksMobile } from '@/components/home/list-books-mobile'
import { useGrid } from './hooks/use-grid'

export default function Home() {
  const { gridSize, isDesktop } = useGrid()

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

  console.log(
    '%c 01001110 01001111 01010011 00100000 01010110 01000101 01001101 01001111 01010011 00100000 01001110 01001111 00100000 01010000 01001111 01001110 01010100 01001111',
    'background: #19d60f; color: #181818',
  )

  if (isDesktop) {
    return <ListBooksDesktop posts={posts} gridSize={gridSize} />
  }

  return <ListBooksMobile posts={posts} />
}
