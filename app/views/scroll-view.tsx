'use client'

import Link from 'next/link'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Mousewheel } from 'swiper/modules'
import { useState } from 'react'
import { LogoArkanis } from '@/components/home/logo-arkanis'
import { BookBackground } from '@/components/home/book-frame'
import { RiArrowLeftLine, RiArrowRightLine } from 'react-icons/ri'

import { allPosts } from '@/.contentlayer/generated'

import 'swiper/css'
import 'swiper/css/pagination'

export default function Home() {
  const [isEnd, setIsEnd] = useState(false)
  const [isBegin, setIsBegin] = useState(true)

  const posts = allPosts
    .sort((a, b) => a.title.localeCompare(b.title))
    .filter((post) => post.available)

  console.log(posts)

  // const unavailablePosts = allPosts.filter((post) => !post.available)
  // console.log('unavailablePosts:', unavailablePosts)

  return (
    <div className="w-full! flex flex-col gap-8 pl-8 pr-8">
      <Swiper
        className="w-full"
        modules={[Mousewheel]}
        slidesPerView={'auto'}
        spaceBetween={32}
        mousewheel
        allowTouchMove
        freeMode
        speed={300}
        onSlideChange={() => {
          if (isEnd) setIsEnd(false)
          if (isBegin) setIsBegin(false)
        }}
        onReachEnd={() => {
          setIsEnd(true)
        }}
        onReachBeginning={() => {
          setIsBegin(true)
        }}
      >
        {posts.map((post) => {
          const { title, _id, description, author, slug } = post
          const authorLabel = `Por: ${author}`

          return (
            <SwiperSlide
              key={_id}
              className="relative flex! max-w-[260px] min-h-[360px] p-10 transition-all hover:bg-current/5 text-neutral-600 dark:text-neutral-200"
            >
              <BookBackground />

              <Link
                href={slug}
                className="flex flex-col items-center justify-center flex-1"
              >
                <LogoArkanis />

                <div className="flex-1 flex items-center justify-center flex-col gap-8">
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
            </SwiperSlide>
          )
        })}
      </Swiper>
      <small
        className={`italic m-auto lg:ml-[36%] opacity-60 animate-bounce transition-all`}
      >
        <div className="flex items-center gap-4">
          <RiArrowLeftLine
            className={`${isEnd || !isBegin ? 'visible' : 'invisible'}`}
          />

          <span className="hidden lg:inline-flex">
            Utilize o scroll para visualizar mais
          </span>
          <span className="block lg:hidden">Arraste para visualizar mais</span>

          <RiArrowRightLine
            className={`${isBegin || !isEnd ? 'visible' : 'invisible'}`}
          />
        </div>
      </small>
    </div>
  )
}
