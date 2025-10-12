'use client'

import { QR_CODE_URL } from '@/app/utils/constants'
import Image from 'next/image'
import { useTheme } from 'next-themes'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'

import qrCode from '../public/qrcode.svg'
import logo from '../public/logo.svg'
import logoColorfull from '../public/logo-colorful.svg'

const Qrcode = () => {
  return (
    <div className="mb-8">
      <a
        href={QR_CODE_URL}
        target="_blank"
        className="flex flex-col items-center justify-center lg:mt-16 hover:scale-105 transition-all duration-300"
      >
        <Image
          src={qrCode}
          alt="Qrcode Orelo"
          className="w-24 h-24 rounded-sm"
        />
      </a>

      <small className="font-mono text-[10px] uppercase">
        Apoie o projeto!
      </small>
    </div>
  )
}

const LogoAcervo = () => {
  const { theme, systemTheme } = useTheme()
  const currentTheme = theme === 'system' ? systemTheme : theme
  const logoImg =
    !currentTheme || currentTheme === 'dark' ? logo : logoColorfull

  return <Image src={logoImg} alt="Logo Acervo Arkanis" />
}

export function Sidebar() {
  const { push } = useRouter()
  const pathname = usePathname()

  const asideShowingClass = pathname === '/' ? 'flex' : 'hidden lg:flex'

  return (
    <div
      className={`${asideShowingClass} w-full lg:max-w-[40%] p-6 pt-0 flex-col justify-between items-center`}
    >
      <aside className="flex flex-1 flex-col items-center justify-center gap-6 transition-all text-neutral-600 dark:text-neutral-200">
        <Link href="/">
          <LogoAcervo />
        </Link>

        <span className="flex flex-col italic max-w-[500px] text-center text-sm lg:text-base transition-all">
          &quot;Se o amor é a única constante que atravessa mundos e dobra o
          tecido das realidades, então que cada escolha nossa seja um farol;
          capaz de iluminar não apenas o caminho que trilhamos, mas também os
          infinitos universos onde ainda existimos, amamos e nos
          reconhecemos.&quot;
          <strong>- Bia Raux</strong>
        </span>

        <button
          type="button"
          className="mt-6 hover:opacity-75 cursor-pointer"
          onClick={() => push('/contribuir')}
        >
          <strong className="text-bold underline transition-all duration-300">
            Quero contribuir para o acervo
          </strong>
        </button>

        <Qrcode />
      </aside>
    </div>
  )
}
