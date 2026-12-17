import { cn } from '@/lib/shared/utils'

/** A rail row: 32px, 13.5px, on the chrome ground; the active row lifts onto the sheet colour with a hairline. */
export function railControlClass(isActive = false) {
  return cn(
    'admin-rail-control min-h-8 rounded-field text-[13.5px]/[1.42857] text-chrome-rail-text',
    'hover:bg-chrome-hover focus-visible:outline-chrome-focus',
    '[&>svg]:size-[17px]',
    isActive &&
      'bg-chrome-active font-medium text-chrome-active-text shadow-chrome-active [&>svg]:text-chrome-active-icon'
  )
}
