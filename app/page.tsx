'use client'

import { LogoArkanis } from '@/components/home/logo-arkanis'
import { BookBackground } from '@/components/home/background'

import { allPosts } from '@/.contentlayer/generated'
import Link from 'next/link'

export default function Home() {
  const posts = allPosts
    .sort((a, b) => a.title.localeCompare(b.title))
    .filter((post) => post.available)

  console.log(posts)

  // const unavailablePosts = allPosts.filter((post) => !post.available)
  // console.log('unavailablePosts:', unavailablePosts)

  return (
    <div className="w-full! h-full flex flex-wrap gap-4 justify-center-safe overflow-y-scroll pr-4 [&::-webkit-scrollbar]:w-0">
      {posts.map((post) => {
        const { title, _id, description, author, slug } = post
        const authorLabel = `Por: ${author}`

        return (
          <div
            key={_id}
            className="relative flex! w-[290px] h-[400px] p-10 transition-all hover:bg-current/5 text-neutral-600 dark:text-neutral-200"
          >
            <BookBackground />

            <Link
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
