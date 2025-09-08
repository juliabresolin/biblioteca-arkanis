import { IconBaseProps } from 'react-icons'

declare module 'react-icons/lib/index' {
  export type IconType = (props: IconBaseProps) => JSX.Element
}
