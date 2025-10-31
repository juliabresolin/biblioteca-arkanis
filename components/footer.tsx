import { TWITTER_URL } from '@/app/utils/constants'
import React from 'react'

export const Footer = () => {
  return (
    <footer className="w-full flex p-8 pt-2 justify-center lg:justify-start xl:fixed xl:bottom-0 max-xl:mt-8">
      <small className="text-[12px] text-center text-neutral-600 dark:text-neutral-50 opacity-60">
        {new Date().getFullYear()} | Criado, desenhado e construído com muito
        amor por
        <a href={TWITTER_URL} target="_blank" className="ml-1">
          <strong>@omgitsxulia.</strong>
        </a>
      </small>
    </footer>
  )
}
