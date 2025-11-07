'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Post } from '@/.contentlayer/generated'
import { BookFrame } from './book-frame'
import logoArkanis from '../../public/logo-arkanis.svg'

interface IListBooksMobile {
  posts: Post[]
}

export const ListBooksMobile = ({ posts }: IListBooksMobile) => {
  return (
    <div className="h-fit flex gap-4 pl-4 pr-4 md:pr-8 md:pl-8 max-xs:mt-8">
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
            className="relative flex! w-[290px] h-[400px] p-10 transition-all hover:bg-current/5"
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
                <strong className="font-berkshire text-2xl text-center font-medium">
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
    </div>
  )
}
