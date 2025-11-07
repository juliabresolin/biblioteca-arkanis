'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Post } from '@/.contentlayer/generated'
import { FakeBooks } from '../fake-books'
import { BookFrame } from './book-frame'
import logoArkanis from '../../public/logo-arkanis.svg'

interface IListBooksDesktop {
  posts: Post[]
  gridSize: number
}

export const ListBooksDesktop = ({ posts, gridSize }: IListBooksDesktop) => {
  const getNthChildElements = () => {
    if (gridSize === 5)
      return 'nth-[5n+2]:translate-y-[80px] nth-[5n+4]:translate-y-[80px] nth-[5n+6]:translate-y-[80px]'
    if (gridSize === 3)
      return 'nth-[3n+1]:translate-y-[80px] nth-[3n+2]:translate-y-[80px]'
    return 'nth-[2n]:translate-y-[80px]'
  }

  return (
    <div className="max-w-[2120px] flex flex-wrap gap-4 justify-center overflow-y-scroll">
      <FakeBooks position="top" />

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
            className={`relative flex! w-[290px] h-[400px] p-10 transition-all hover:bg-current/5 text-zinc-200 ${getNthChildElements()}  ${!availableFromNavigation ? 'opacity-20' : 'opacity-100'}`}
          >
            <BookFrame />

            <Link
              onClick={(e) => {
                if (!availableFromNavigation) e.preventDefault()
              }}
              href={slug}
              className="flex flex-col items-center justify-center flex-1"
            >
              <Image src={logoArkanis} alt="Logo Arkanis" width={48} />

              <div className="flex-1 flex items-center justify-center flex-col gap-8 p-1">
                <strong className="font-berkshire text-2xl text-center">
                  {title}
                </strong>
                <span className="font-berkshire text-lg text-center">
                  {description}
                </span>
              </div>

              <small className="font-berkshire text-base text-center">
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
