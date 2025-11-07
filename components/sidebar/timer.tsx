import Countdown from 'react-countdown'
export const Timer = () => {
  return (
    <div className="w-full flex flex-col justify-center items-center text-center">
      <span className="uppercase text-xs 4xl:text-sm">
        A era de Rubranya começa em
      </span>
      <Countdown date={new Date('2025-11-25T19:00')} onComplete={() => {}} />
    </div>
  )
}
