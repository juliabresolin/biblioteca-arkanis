'use client'

import { allPosts, Post } from '@/.contentlayer/generated'
import { generateFakeBook } from './utils/generate-fake-book'
import { useCallback, useEffect } from 'react'
import { ListBooksDesktop } from '@/components/home/list-books-desktop'
import { ListBooksMobile } from '@/components/home/list-books-mobile'
import { useGrid } from './hooks/use-grid'
import { printLog } from './utils/print-log'
// import { Search } from '@/components/search'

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

  useEffect(() => {
    printLog()
  }, [])

  if (isDesktop) {
    return (
      <div className="relative h-full flex flex-col">
        {/* <Search posts={posts} /> */}
        <ListBooksDesktop posts={posts} gridSize={gridSize} />
      </div>
    )
  }

  return <ListBooksMobile posts={posts} />
}
