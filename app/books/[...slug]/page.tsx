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
    fontStyle,
    body: { code },
  } = post

  return (
    <article className="w-full max-w-[75%] flex flex-col justify-start gap-8 relative m-auto mt-10 mb-10 text-center xl:pl-8 xl:pr-8 overflow-y-scroll lg:pr-10 lg:pl-10 outline-0">
      <div className="hidden lg:flex bg-gradient-to-b dark:from-neutral-950 from-neutral-100 to-transparent w-full p-8 sticky top-0 left-0 right-0 m-auto items-center justify-center"></div>

      <div className="font-pacifico flex flex-col gap-4 text-neutral-600 dark:text-neutral-200">
        <h2 className="text-3xl md:text-4xl">{title}</h2>
        {description && <h3 className="text-xl md:text-2xl">{description}</h3>}
        {author && (
          <strong className="text-md md:text-xl font-normal">{`Por: ${author}`}</strong>
        )}
      </div>

      <ul className="flex flex-col items-center text-neutral-600 dark:text-neutral-200">
        {date && (
          <li className="flex gap-2">
            <strong>Data:</strong>
            <span className="text-base">{date}</span>
          </li>
        )}
      </ul>

      <div
        className={`text-sm lg:text-base leading-relaxed ident-4 space-y-4 [&_h2]:font-pacifico [&_h3]:font-pacifico [&_h2]:text-2xl [&_h3]:text-xl [&_h2]:mt-10 [&_h2]:mb-10 [&_h2]:text-neutral-600 dark:[&_h2]:text-neutral-200 [&_h3]:text-neutral-600 dark:[&_h3]:text-neutral-200 [&_ol]:list-decimal [&_ol]:inline-flex [&_ol]:flex-col [&_ol]:items-center [&_ol]:ml-6 [&_ol]:text-left [&_ol]:leading-loose [&_blockquote]:border [&_blockquote]:text-left md:[&_blockquote]:text-center [&_blockquote]:text-sm [&_blockquote]:p-4 md:[&_blockquote]:p-8 [&_blockquote]:mb-16 [&_code]:font-bold [&_code]:text-sm dark:[&_p]:text-neutral-200 ${fontStyle && fontStyle === 'mono' && 'font-roboto-mono'}`}
      >
        <Mdx code={code} />
      </div>

      <div className="hidden lg:flex bg-gradient-to-t dark:from-neutral-950 from-neutral-100 to-transparent w-full p-8 sticky bottom-0 left-0 right-0 m-auto items-center justify-center"></div>
    </article>
  )
}
