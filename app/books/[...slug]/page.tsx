import { notFound } from 'next/navigation'
import { allPosts } from 'contentlayer/generated'

import { Metadata } from 'next'
import { Mdx } from '@/components/mdx-components'

interface PostProps {
  params: {
    slug: string[]
  }
}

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

export default async function PostPage({ params }: PostProps) {
  const post = await getPostFromParams(params)

  if (!post) {
    notFound()
  }

  const {
    title,
    description,
    author,
    date,
    body: { code },
  } = post

  return (
    <article className="w-full max-w-[75%] 4xl:max-w-[50%] flex flex-col justify-start gap-8 relative m-auto mt-16 mb-16 text-center xl:pl-8 xl:pr-8 overflow-y-scroll lg:pr-10 lg:pl-10 outline-0">
      <div className="hidden lg:flex bg-gradient-to-b from-neutral-950 to-transparent w-full p-8 pt-0 sticky top-0 left-0 right-0 m-auto items-center justify-center"></div>

      <div className="font-berkshire flex flex-col gap-4">
        <h2 className="text-3xl md:text-4xl">{title}</h2>
        {description && <h3 className="text-xl md:text-2xl">{description}</h3>}
        {author && (
          <strong className="text-md md:text-xl font-normal">{`Por: ${author}`}</strong>
        )}
      </div>

      <ul className="flex flex-col items-center">
        {date && (
          <li className="flex gap-2">
            <strong>Data:</strong>
            <span className="text-base">{date}</span>
          </li>
        )}
      </ul>

      <div className="text-base lg:text-lg leading-relaxed ident-4 space-y-4 [&_h2]:font-berkshire [&_h3]:font-berkshire [&_h2]:text-2xl [&_h3]:text-xl [&_h2]:mt-10 [&_h2]:mb-10 [&_ol]:list-decimal [&_ol]:inline-flex [&_ol]:flex-col [&_ol]:items-center [&_ol]:ml-6 [&_ol]:text-left [&_ol]:leading-loose [&_blockquote]:border [&_blockquote]:text-left md:[&_blockquote]:text-center [&_blockquote]:text-sm [&_blockquote]:p-4 md:[&_blockquote]:p-8 [&_blockquote]:mb-16 [&_.quote]:max-w-2xl [&_.quote]:mx-auto [&_.quote>blockquote]:font-quote [&_.quote>blockquote]:mb-0 [&_.quote>blockquote]:italic [&_.quote>blockquote]:text-xl [&_.quote>blockquote]:border-0 [&_code]:font-bold [&_code]:text-sm [&_small]:text-xs [&_small]:opacity-70 [&_hr]:my-12 [&_hr]:opacity-20">
        <Mdx code={code} />
      </div>

      <div className="hidden lg:flex bg-gradient-to-t from-neutral-950 to-transparent w-full p-8 pb-0 sticky bottom-0 left-0 right-0 m-auto items-center justify-center"></div>
    </article>
  )
}
