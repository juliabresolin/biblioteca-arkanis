'use client'

import { usePathname, useRouter } from 'next/navigation'
import logo from '../../public/logo-rubranya.svg'
import Image from 'next/image'
import { Timer } from './timer'
import { Qrcode } from './qrcode'
import { Footer } from './footer'
import { useGrid } from '@/app/hooks/use-grid'
import { RiArrowLeftSLine } from 'react-icons/ri'
import Link from 'next/link'

export function Sidebar() {
  const { push } = useRouter()
  const { isDesktop } = useGrid()
  const pathname = usePathname()

  const links = [
    {
      id: 'info',
      path: '/sobre',
      label: 'Sobre o projeto',
    },
    {
      id: 'contribute',
      path: '/contribuir',
      label: 'Como contribuir',
    },
    {
      id: 'report',
      path: '/reportar',
      label: 'Reportar problema',
    },
  ]

  return (
    <div className="w-full max-xs:max-w-full max-w-[30%] min-w-[300px] h-full flex flex-col pl-2 pr-2 pt-4 pb-4 gap-8 max-xs:mt-20">
      {pathname !== '/' && (
        <Link
          href="/"
          className="flex flex-row absolute top-4 left-4 text-xs uppercase items-center hover:underline"
        >
          <RiArrowLeftSLine size={24} />
          Início
        </Link>
      )}

      <Timer />

      <div className="flex-1 flex flex-col justify-center items-center">
        <Image
          src={logo}
          alt="Biblioteca Arkanis"
          onClick={() => push('/')}
          className="w-52 4xl:w-70 cursor-pointer transition-all hover:scale-101"
        />

        <p className="mt-8 text-center text-sm max-xs:text-base 4xl:text-base italic">
          Ela chama. Ela susurra. <br />
          Ela brilha como um espelho quebrado <br />
          tentando refletir o impossível.
        </p>

        <div className="flex flex-col max-xs:flex-row items-center gap-1 mt-8">
          {links.map((link) => {
            return (
              <button
                className="group text-xs max-xs:text-sm 4xl:text-sm uppercase flex items-center cursor-pointer p-2 max-xs:p-0 gap-1 max-xs:gap-0"
                onClick={() => push(link.path)}
                key={link.id}
              >
                <div className="w-2 max-xs:w-[1px] h-[1px] max-xs:h-6 max-xs:group-first-of-type:hidden max-xs:mx-2 group-hover:w-6 bg-zinc-200 transition-all"></div>
                {link.label}
              </button>
            )
          })}
        </div>

        <Qrcode />
      </div>

      {isDesktop && <Footer />}
    </div>
  )
}
