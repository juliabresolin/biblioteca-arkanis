'use client'

import Link from 'next/link'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Mousewheel } from 'swiper/modules'

import { allPosts } from '@/.contentlayer/generated'

import 'swiper/css'
import 'swiper/css/pagination'
import { useState } from 'react'
import { LogoArkanis } from '@/components/home/logo-arkanis'
import { BookBackground } from '@/components/home/background'

export default function Home() {
  const [wasScrolled, setWasScrolled] = useState(false)
  const posts = allPosts.sort((a, b) => a.title.localeCompare(b.title))

  return (
    <div className="w-full! flex flex-col gap-8 pl-8">
      <Swiper
        className="w-full"
        modules={[Mousewheel]}
        slidesPerView={'auto'}
        spaceBetween={32}
        mousewheel
        onSlideChange={() => {
          if (wasScrolled) setWasScrolled(false)
        }}
        onReachEnd={() => {
          setWasScrolled(true)
        }}
      >
        {posts.map((post) => {
          const { title, _id, description, author, slug } = post
          const authorLabel = `Por: ${author}`

          return (
            <SwiperSlide
              key={_id}
              className="relative flex! max-w-[260px] min-h-[360px] p-10 transition-all hover:bg-current/5"
            >
              <BookBackground />

              <Link
                href={slug}
                className="flex flex-col items-center justify-center flex-1"
              >
                <LogoArkanis />

                <div className="flex-1 flex items-center justify-center flex-col gap-8">
                  <strong className="font-pacifico text-2xl text-center text-neutral-600 dark:text-neutral-50">
                    {title}
                  </strong>
                  <span className="font-pacifico text-lg text-neutral-600 dark:text-neutral-50">
                    {description}
                  </span>
                </div>

                <small className="font-pacifico text-base text-neutral-600 dark:text-neutral-50">
                  {author && authorLabel}
                </small>
              </Link>
            </SwiperSlide>
          )
        })}
      </Swiper>
      <small
        className={`italic m-auto lg:ml-[36%] opacity-40 animate-bounce transition-all ${wasScrolled ? 'invisible' : 'visible'}`}
      >
        <span className="hidden lg:block">
          Utilize o scroll para visualizar mais ⇢
        </span>
        <span className="block lg:hidden">Arraste para visualizar mais ⇢</span>
      </small>
    </div>
  )
}
