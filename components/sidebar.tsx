'use client'

import { QR_CODE_URL } from '@/app/utils/constants'
import Image from 'next/image'
import { useTheme } from 'next-themes'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'

import qrCode from '../public/qrcode.svg'
import logo from '../public/logo.svg'
import logoColorfull from '../public/logo-colorful.svg'
import { Navbar } from './navbar'
import { RiBug2Line, RiHome2Line, RiInformation2Line } from 'react-icons/ri'
import { ModeToggle } from './mode-toggle'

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

      <small className="font-mono text-[10px] uppercase inline-block">
        Apoie a 3&ordf; temporada!
      </small>
    </div>
  )
}

const LogoAcervo = () => {
  const { theme, systemTheme } = useTheme()
  const currentTheme = theme === 'system' ? systemTheme : theme
  const logoImg =
    !currentTheme || currentTheme === 'dark' ? logo : logoColorfull

  return <Image src={logoImg} alt="Logo Acervo Arkanis" width={240} />
}

export function Sidebar() {
  const { push } = useRouter()
  const pathname = usePathname()

  const links = [
    {
      id: 'home',
      icon: (
        <RiHome2Line
          size={24}
          className="text-neutral-900 dark:text-neutral-200"
        />
      ),
      path: '/',
      label: 'Início',
    },
    {
      id: 'info',
      icon: (
        <RiInformation2Line
          size={24}
          className="text-neutral-900 dark:text-neutral-200"
        />
      ),
      path: '/sobre',
      label: 'Sobre',
    },

    {
      id: 'report',
      icon: (
        <RiBug2Line
          size={24}
          className="text-neutral-900 dark:text-neutral-200"
        />
      ),
      path: '/reportar',
      label: 'Reportar',
    },
  ]

  return (
    <div
      className={`${pathname === '/' ? 'flex' : 'lg:flex'} w-full xl:max-w-[30%] xl:min-w-xl p-6 pt-0 flex-col justify-between items-center`}
    >
      <Navbar />

      <aside
        className={`${pathname !== '/' ? 'max-xl:hidden' : ''} flex flex-1 flex-col items-center justify-center gap-6 max-xl:mt-8 transition-all text-neutral-600 dark:text-neutral-200`}
      >
        <Link href="/" className="max-xl:max-w-40">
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

        <div className="flex gap-2">
          {links.map((link) => {
            return (
              <button
                key={link.id}
                className="flex align-middle justify-center p-2 cursor-pointer border-b-2 border-transparent dark:hover:border-neutral-200 hover:border-neutral-800 transition-all"
                onClick={() => push(link.path)}
                aria-label={link.label}
              >
                {link.icon}
              </button>
            )
          })}

          <ModeToggle />
        </div>

        <button
          type="button"
          className="mt-6 hover:opacity-75 cursor-pointer"
          onClick={() => push('/contribuir')}
        >
          <strong className="text-bold underline transition-all duration-300">
            Quero contribuir para a biblioteca
          </strong>
        </button>

        <Qrcode />
      </aside>
    </div>
  )
}
