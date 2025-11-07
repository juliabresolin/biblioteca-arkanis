import { QR_CODE_URL } from '@/app/utils/constants'
import qrCode from '../../public/qrcode.svg'
import Image from 'next/image'
import { useGrid } from '@/app/hooks/use-grid'

export const Qrcode = () => {
  const { isDesktop } = useGrid()

  if (isDesktop) {
    return (
      <div>
        <a
          href={QR_CODE_URL}
          target="_blank"
          className="flex flex-col items-center justify-center mt-16 hover:scale-105 transition-all duration-300"
        >
          <Image
            src={qrCode}
            alt="Qrcode Orelo"
            className="w-16 h-16 4xl:w-24 4xl:h-24 rounded-sm"
          />
        </a>

        <small className="text-[10px] 4xl:text-xs uppercase inline-block">
          Apoie a 3&ordf; temporada!
        </small>
      </div>
    )
  }

  return (
    <div className="absolute top-4 right-4 flex flex-row-reverse gap-2">
      <a
        href={QR_CODE_URL}
        target="_blank"
        className="flex flex-col items-center justify-center"
      >
        <Image
          src={qrCode}
          alt="Qrcode Orelo"
          className="w-12 h-12 rounded-sm"
        />
      </a>

      <small className="text-[10px] leading-3 mt-2 text-right uppercase inline-block">
        Apoie a <br /> 3&ordf; temporada!
      </small>
    </div>
  )
}
