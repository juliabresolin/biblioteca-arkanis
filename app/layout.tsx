/* eslint-disable @next/next/no-page-custom-font */
import './globals.css'
import {
  Pacifico,
  Roboto_Slab as RobotoSlab,
  Roboto_Mono as RobotoMono,
} from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import { Analytics } from '@/components/analytics'
import { Background } from '@/components/background'
import { Navbar } from '@/components/navbar'
import { Sidebar } from '@/components/sidebar'
import { TWITTER_URL } from './utils/constants'

const roboto = RobotoSlab({ subsets: ['latin'] })
const robotoMono = RobotoMono({
  subsets: ['latin'],
  variable: '--font-roboto-mono',
})
const pacifico = Pacifico({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-pacifico-sans',
})

export const metadata = {
  title: 'Acervo Arkanis',
  description:
    'O Acervo Arkanis nasceu da admiração e do carinho por Arkanis e toda sua lore. Um presente de fã para fã!',
}

interface RootLayoutProps {
  children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body
        className={`scroll-smooth flex flex-col antialiased leading-relaxed h-screen bg-neutral-100 dark:bg-neutral-950 text-slate-900 dark:text-slate-50 ${roboto.className} ${pacifico.variable} ${robotoMono.variable}`}
      >
        <ThemeProvider attribute="class" defaultTheme="system">
          <Background />
          <Navbar />

          <div className="lg:overflow-hidden lg:max-h-screen relative z-10 flex flex-1 flex-col lg:flex-row justify-between align-middle">
            <Sidebar />

            <div className="w-full flex flex-1 h-auto items-center overflow-hidden">
              {children}
            </div>
          </div>

          <footer className="w-full flex p-8 justify-center lg:justify-start">
            <small className="text-[12px] text-center text-neutral-600 dark:text-neutral-50 opacity-60">
              {new Date().getFullYear()} | Criado, desenhado e construído com
              muito amor por
              <a href={TWITTER_URL} target="_blank" className="ml-1">
                <strong>@omgitsxulia.</strong>
              </a>
            </small>
          </footer>

          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  )
}
