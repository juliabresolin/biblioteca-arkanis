/* eslint-disable @next/next/no-page-custom-font */
import {
  Berkshire_Swash as Berkshire,
  Lato as DefaultFont,
  Playfair_Display as QuoteFont,
} from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import { Analytics } from '@/components/analytics'
import { Background } from '@/components/background'
import { Sidebar } from '@/components/sidebar'
import { Footer } from '@/components/sidebar/footer'

import './globals.css'
// import 'react-cmdk/dist/cmdk.css'

const font = DefaultFont({ subsets: ['latin'], weight: '400' })

const berkshire = Berkshire({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-berkshire-variable',
})

const quote = QuoteFont({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-quote-variable',
})

export const metadata = {
  title: 'Biblioteca Arkanis',
  description:
    'Um santuário de conhecimento onde cada livro guarda sergedos, mitos esquecidos e a história viva do mundo de Arkanis.',
}

interface RootLayoutProps {
  children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body
        className={`${font.className} ${quote.variable} ${berkshire.variable} bg-neutral-950 antialiased scroll-smooth`}
      >
        <ThemeProvider attribute="class" defaultTheme="system">
          <Background />

          <div className="w-full h-screen max-xs:h-fit flex max-xs:flex-col items-center text-zinc-300 underline-offset-2 max-xs:overflow-y-hidden">
            <Sidebar />

            <div className="flex-1 flex h-full overflow-y-scroll w-full">
              {children}
            </div>

            <Footer className="hidden max-xs:flex my-8" />
          </div>

          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  )
}
