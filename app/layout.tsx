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
import { Sidebar } from '@/components/sidebar'
import { Footer } from '@/components/footer'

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
  title: 'Biblioteca Arkanis',
  description:
    'A Biblioteca Arkanis nasceu da admiração e do carinho por Arkanis e toda sua lore. Um presente de fã para fã!',
}

interface RootLayoutProps {
  children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body
        className={`relative scroll-smooth flex flex-col antialiased leading-relaxed h-screen bg-neutral-100 dark:bg-neutral-950 text-slate-900 dark:text-slate-50 ${roboto.className} ${pacifico.variable} ${robotoMono.variable}`}
      >
        <ThemeProvider attribute="class" defaultTheme="system">
          <Background />

          <div className="xl:overflow-hidden xl:max-h-screen max-xl:min-h-fit relative xl:absolute inset-0 z-10 flex flex-1 flex-col xl:flex-row justify-between align-middle">
            {/* <div> */}
            <Sidebar />

            <div className="flex flex-1 h-full xl:z-10 xl:max-w-[1210px] mr-auto ml-auto overflow-x-scroll max-xl:max-w-screen max-xl:items-center max-xl:min-h-[400px]">
              {children}
            </div>
          </div>

          <Footer />

          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  )
}
