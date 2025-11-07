import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { allPages } from 'contentlayer/generated'

import { Mdx } from '@/components/mdx-components'
import { Changelog } from '@/components/changelog'

interface PageProps {
  params: {
    slug: string[]
  }
}

async function getPageFromParams(params: PageProps['params']) {
  const slug = params?.slug?.join('/')
  const page = allPages.find((page) => page.slugAsParams === slug)

  if (!page) return null

  return page
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const page = await getPageFromParams(params)

  if (!page) {
    return {}
  }

  return {
    title: page.title,
    description: page.description,
  }
}

export async function generateStaticParams(): Promise<PageProps['params'][]> {
  return allPages.map((page) => ({
    slug: page.slugAsParams.split('/'),
  }))
}

const Corners = () => {
  return (
    <>
      <div className="absolute top-0 left-0">
        <div className="w-10 h-[1px] bg-neutral-400 dark:bg-neutral-50"></div>
        <div className="w-[1px] h-10 bg-neutral-400 dark:bg-neutral-50"></div>
      </div>
      <div className="absolute right-0 bottom-0 rotate-180">
        <div className="w-10 h-[1px] bg-neutral-400 dark:bg-neutral-50"></div>
        <div className="w-[1px] h-10 bg-neutral-400 dark:bg-neutral-50"></div>
      </div>
    </>
  )
}

export default async function PagePage({ params }: PageProps) {
  const page = await getPageFromParams(params)

  if (!page) {
    notFound()
  }

  if (page.slugAsParams === 'changelog') {
    return (
      <Changelog page={page} />
    )
  }

  return (
    <article className="w-full h-fit max-xl:p-8 flex justify-center m-auto">
      <div className="w-[600px] h-auto text-center p-8 xl:p-16 z-10 relative flex flex-col gap-12">
        <Corners />
        <h2 className="text-3xl text-neutral-700 dark:text-neutral-50 font-bold underline underline-offset-4 font-berkshire">
          {page.title}
        </h2>
        <Mdx code={page.body.code} />
      </div>
    </article>
  )
}
