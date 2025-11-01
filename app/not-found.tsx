import Image from 'next/image'
import React from 'react'

import bahImg from '../public/bah.jpg'
import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex items-center justify-center w-full h-full flex-col gap-8 xl:mr-24">
      <Image src={bahImg} alt="bah" className="rounded-xl w-48 h-48" />
      <h2 className="text-2xl font-bold">Que situ...</h2>
      <span className="text-center">
        Parece que a Arka em que você estava <br />
        acabou colidindo com outro objeto na viagem!
      </span>
      <Link href="/" className="underline transition-all hover:opacity-75">
        Voltar para casa
      </Link>
    </div>
  )
}
