'use client'

import Image from 'next/image'
import {
  RiArrowLeftWideLine,
  RiBug2Line,
  RiInformation2Line,
  RiSearch2Line,
} from 'react-icons/ri'

import { usePathname, useRouter } from 'next/navigation'
import { ModeToggle } from './mode-toggle'

import maskFilled from '../public/mask-filled.svg'

export function Navbar() {
  const { push } = useRouter()
  const pathname = usePathname()
  const isHome = pathname === '/'

  const links = [
    {
      id: 'search',
      icon: (
        <RiSearch2Line
          size={24}
          className="text-neutral-900 dark:text-neutral-100"
        />
      ),
      path: '',
    },
    {
      id: 'info',
      icon: (
        <RiInformation2Line
          size={24}
          className="text-neutral-900 dark:text-neutral-100"
        />
      ),
      path: '/sobre',
    },

    {
      id: 'report',
      icon: (
        <RiBug2Line
          size={24}
          className="text-neutral-900 dark:text-neutral-100"
        />
      ),
      path: '/reportar',
    },
  ]

  return (
    <header className="w-full flex items-center justify-between z-10 p-4 md:p-8 relative">
      <div className="flex gap-2 md:gap-8">
        <a
          onClick={() => push('/')}
          className="p-2 cursor-pointer transition-all hover:scale-105 hover:-rotate-6"
        >
          <Image
            src={maskFilled}
            alt="Máscara em formato de pixel art na cor branca."
          />
        </a>

        {!isHome && (
          <a
            onClick={() => push('/')}
            className="items-center text-neutral-600 dark:text-neutral-100 hidden md:flex gap-1 transition-all underline-offset-6 cursor-pointer hover:underline"
          >
            <RiArrowLeftWideLine size={16} />
            Voltar para o início
          </a>
        )}
      </div>

      <div className="flex align-middle gap-0.5 md:gap-4">
        {links.map((link) => {
          return (
            <button
              key={link.id}
              className="flex align-middle justify-center p-2 dark:border-neutral-100 cursor-pointer hover:border-b-2 transition-all"
              onClick={() => push(link.path)}
            >
              {link.icon}
            </button>
          )
        })}

        <ModeToggle />
      </div>
    </header>
  )
}
