'use client'

import { Post } from '@/.contentlayer/generated'
import React from 'react'
import { FakeBooks } from '../fake-books'
import { BookBackground } from './background'
import Link from 'next/link'
import { LogoArkanis } from './logo-arkanis'

interface IListBooksDesktop {
  posts: Post[]
  oddGridDisplacedIndexes: number[]
}

export const ListBooksDesktop = ({
  posts,
  oddGridDisplacedIndexes,
}: IListBooksDesktop) => {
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
