import type { Page } from '@/.contentlayer/generated'
import { Mdx } from './mdx-components'

interface IChangelog {
  page: Page
}

export const Changelog = ({ page }: IChangelog) => {
  const { title, body } = page
  return (
    <div className="h-full overflow-y-scroll max-xs:overflow-hidden p-16 max-xs:p-8">
      <h2 className="font-berkshire text-3xl">{title}</h2>

      <div className="text-base leading-relaxed ident-4 space-y-4 [&_h2]:font-berkshire [&_h3]:font-berkshire [&_h2]:text-2xl [&_h3]:text-xl [&_h2]:mt-10 [&_h2]:mb-4 [&_ul]:list-disc [&_li]:mt-2 [&_li>ul]:ml-8 [&_li>ul]:list-[circle] [&_a]:underline [&_a]:underline-offset-2 [&_a]:hover:opacity-80 transition-all">
        <Mdx code={body.code} />
      </div>
    </div>
  )
}
