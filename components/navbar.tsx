'use client'

import Image from 'next/image'
import { RiArrowLeftWideLine } from 'react-icons/ri'

import { usePathname, useRouter } from 'next/navigation'

import maskFilled from '../public/mask-filled.svg'

export function Navbar() {
  const { push } = useRouter()
  const pathname = usePathname()
  const isHome = pathname === '/'

  return (
    <header className="w-full flex items-center justify-between z-20 pt-4 pb-4 md:pt-8 md:pb-8 relative">
      <div className="flex gap-2">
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
            className="items-center text-neutral-600 dark:text-neutral-200 hidden md:flex gap-1 transition-all underline-offset-6 cursor-pointer hover:underline"
          >
            <RiArrowLeftWideLine size={16} />
            Voltar para o início
          </a>
        )}
      </div>
    </header>
  )
}
