'use client'

import Link from 'next/link'
import { LogoArkanis } from '@/components/home/logo-arkanis'
import { BookBackground } from '@/components/home/background'

import { allPosts } from '@/.contentlayer/generated'
import { useWidth } from './hooks/use-width'
import { FakeBooks } from '@/components/fake-books'
import { generateFakeBook } from './utils/generate-fake-book'
import { getGridSize } from './utils/get-grid-size'

export default function Home() {
  const windowWidth = useWidth()
  const isDesktop = windowWidth >= 1280
  const gridSizeIsOdd = windowWidth >= 1478 && windowWidth < 1784

  const oddGridDisplacedIndexes = Array.from(
    { length: allPosts.length },
    (_, i) => {
      const multiple = gridSizeIsOdd ? 3 : 2
      return 1 + i * multiple
    },
  )

  const posts = allPosts
    .sort((a, b) => a.title.localeCompare(b.title))
    .filter((post) => post.available)

  const gridSize = getGridSize(windowWidth)

  if (isDesktop && posts.length % gridSize !== 0) {
    const numberMissing = gridSize - (posts.length % gridSize)

    const fakeBooks = Array.from({ length: numberMissing }).map((_, index) =>
      generateFakeBook(index),
    )

    fakeBooks.map((fakeBook) => posts.push(fakeBook))
  }

  if (isDesktop) {
    return (
      <div className="flex flex-wrap gap-4 justify-center overflow-y-scroll">
        <FakeBooks position="top" />

        {posts.map((post, index) => {
          const {
            title,
            _id,
            description,
            author,
            slug,
            availableFromNavigation,
          } = post
          const authorLabel = `Por: ${author}`

          const isDisplaced = oddGridDisplacedIndexes.includes(index)

          return (
            <div
              key={_id}
              className={`relative flex! w-[290px] h-[400px] p-10 transition-all hover:bg-current/5 text-neutral-600 dark:text-neutral-200 ${isDisplaced ? 'displaced' : 'not-displaced'} ${!availableFromNavigation ? 'opacity-20' : 'opacity-100'}`}
            >
              <BookBackground />

              <Link
                onClick={(e) => {
                  if (!availableFromNavigation) e.preventDefault()
                }}
                href={slug}
                className="flex flex-col items-center justify-center flex-1"
              >
                <LogoArkanis />

                <div className="flex-1 flex items-center justify-center flex-col gap-8 p-1">
                  <strong className="font-pacifico text-2xl text-center font-medium">
                    {title}
                  </strong>
                  <span className="font-pacifico text-lg text-center">
                    {description}
                  </span>
                </div>

                <small className="font-pacifico text-base text-center">
                  {author && authorLabel}
                </small>
              </Link>
            </div>
          )
        })}

        <FakeBooks position="bottom" />
      </div>
    )
  }

  return (
    <div className="h-fit flex gap-4 pl-4 pr-4 md:pr-8 md:pl-8">
      {posts.map((post) => {
        const {
          title,
          _id,
          description,
          author,
          slug,
          availableFromNavigation,
        } = post
        const authorLabel = `Por: ${author}`

        return (
          <div
            key={_id}
            className={`relative flex! w-[290px] h-[400px] p-10 transition-all hover:bg-current/5 text-neutral-600 dark:text-neutral-200 ${!availableFromNavigation ? 'opacity-20' : 'opacity-100'}`}
          >
            <BookBackground />

            <Link
              onClick={(e) => {
                if (!availableFromNavigation) e.preventDefault()
              }}
              href={slug}
              className="flex flex-col items-center justify-center flex-1"
            >
              <LogoArkanis />

              <div className="flex-1 flex items-center justify-center flex-col gap-8 p-1">
                <strong className="font-pacifico text-2xl text-center font-medium">
                  {title}
                </strong>
                <span className="font-pacifico text-lg text-center">
                  {description}
                </span>
              </div>

              <small className="font-pacifico text-base text-center">
                {author && authorLabel}
              </small>
            </Link>
          </div>
        )
      })}
    </div>
  )
}
