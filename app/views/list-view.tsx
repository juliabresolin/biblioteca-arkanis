'use client'
import { allPosts } from '@/.contentlayer/generated'

import 'swiper/css'
import 'swiper/css/pagination'
import Link from 'next/link'
import { sections } from '../utils/sections'

export default function Home() {
  const orderedBooks = allPosts
    .sort((a, b) => a.title.localeCompare(b.title))
    .filter((post) => post.available)

  const orderedSections = sections.sort((a, b) =>
    a.title.localeCompare(b.title),
  )

  const getBooksBySection = (section: string) => {
    if (section === 'general')
      return orderedBooks.filter((post) => !post.section)

    return orderedBooks.filter((post) => post.section === section)
  }

  // const unavailablePosts = allPosts.filter((post) => !post.available)
  // console.log('unavailablePosts:', unavailablePosts)

  return (
    <div className="w-full! flex flex-col gap-8 pl-8 pr-8 h-full border-l border-neutral-300 dark:border-neutral-600 overflow-auto [&::-webkit-scrollbar]:w-0">
      {orderedSections.map((section) => {
        const books = getBooksBySection(section.id)

        return (
          <div key={section.id}>
            <h2 className="font-pacifico text-2xl text-neutral-600 dark:text-neutral-200">
              {section.title}
            </h2>

            <ul className="m-4 mb-12 flex flex-col gap-2">
              {books.map((book) => {
                const { _id, title, description, author, slug } = book
                return (
                  <li key={_id}>
                    <Link href={slug} className="flex items-center group">
                      <div className="h-[1px] mr-2 bg-neutral-800 dark:bg-neutral-200 w-full max-w-2 transition-all transition-discrete group-hover:max-w-5"></div>
                      <div className="transition-all group-hover:translate-x-2.5">
                        <span>{title}</span>
                        {description && <span>{` — ${description}`}</span>}
                        {author && <span>{` — Por: ${author}`}</span>}
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </div>
  )
}
