import Link from 'next/link'

interface IFooter {
  className?: string
}

export const Footer = ({ className = '' }: IFooter) => {
  return (
    <footer
      className={`text-xs text-center opacity-60 flex flex-col gap-2 ${className}`}
    >
      <div className="flex gap-2 justify-center underline items-center cursor-pointer transition-all">
        <Link
          href="https://multiarkanis.com"
          target="_blank"
          className="hover:opacity-80"
        >
          multiarkanis.com
        </Link>
        <hr className="w-[1px] h-[12px] bg-zinc-200" />
        <Link
          href="https://arkanis.com.br"
          target="_blank"
          className="hover:opacity-80"
        >
          arkanis.com.br
        </Link>
        <hr className="w-[1px] h-[12px] bg-zinc-200" />
        <Link href="/changelog" className="hover:opacity-80">
          changelog
        </Link>
      </div>
      <div className="inline">
        2025 | Criado, desenhado e construído com muito amor por
        <Link
          className=" underline ml-1"
          href="https://bento.me/xulia"
          target="_blank"
        >
          @omgitsxulia.
        </Link>
      </div>
    </footer>
  )
}
