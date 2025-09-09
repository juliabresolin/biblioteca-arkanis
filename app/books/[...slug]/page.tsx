import { notFound } from 'next/navigation'
import { allPosts } from 'contentlayer/generated'

import { Metadata } from 'next'
import { Mdx } from '@/components/mdx-components'
import { Pacifico } from 'next/font/google'

interface PostProps {
  params: {
    slug: string[]
  }
}

const pacifico = Pacifico({
  subsets: ['latin'],
  weight: '400',
})

async function getPostFromParams(params: PostProps['params']) {
  const slug = params?.slug?.join('/')
  const post = allPosts.find((post) => post.slugAsParams === slug)

  if (!post) return null

  return post
}

export async function generateMetadata({
  params,
}: PostProps): Promise<Metadata> {
  const post = await getPostFromParams(params)

  if (!post) {
    return {}
  }

  return {
    title: post.title,
    description: post.description,
  }
}

export async function generateStaticParams(): Promise<PostProps['params'][]> {
  return allPosts.map((post) => ({
    slug: post.slugAsParams.split('/'),
  }))
}

const Gradient = () => {
  return (
    <div className="hidden lg:flex bg-gradient-to-t dark:from-neutral-950 from-neutral-100 to-transparent w-full p-8 sticky bottom-0 left-0 right-0 m-auto items-center justify-center"></div>
  )
}

export default async function PostPage({ params }: PostProps) {
  const post = await getPostFromParams(params)

  if (!post) {
    notFound()
  }

  const {
    title,
    description,
    author,
    body: { code },
  } = post

  return (
    <article className=" flex flex-col justify-start gap-8 relative max-w-[700px] m-auto mt-10 mb-10 h-full overflow-hidden lg:overflow-y-scroll pr-10 pl-10 [&::-webkit-scrollbar]:w-0">
      <div
        className={`text-center ${pacifico.className} flex flex-col gap-4 text-neutral-600 dark:text-neutral-50`}
      >
        <h2 className="text-4xl">{title}</h2>
        {description && <h3 className="text-2xl">{description}</h3>}
        {author && <strong>{`Por: ${author}`}</strong>}
      </div>

      <div className="flex-1 text-center leading-relaxed ident-4 space-y-4">
        <Mdx code={code} />
      </div>

      <Gradient />
    </article>
  )
}
