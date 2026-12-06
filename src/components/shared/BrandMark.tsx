import { cn } from '#/lib/utils'

interface BrandMarkProps {
  className?: string
  size?: number
  monochrome?: boolean
}

/**
 * Cantilever AR geometric monogram (viewBox 0 0 100 100).
 * Pure vector paths from assets-src/01-svg/ar-monogram-dark.svg.
 */
export function BrandMark({
  className,
  size = 20,
  monochrome = false,
}: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <path
        d="M 8 86 L 45 14 L 55 14 L 55 86 L 45 86 L 45 35.88 L 19.24 86 Z"
        fill="currentColor"
      />
      <path
        d="M 55 14 L 70 14 A 19 19 0 0 1 70 52 L 55 52 Z M 55 24 L 55 42 L 70 42 A 9 9 0 0 0 70 24 Z"
        fill="currentColor"
        fillRule="evenodd"
      />
      <path
        d="M 60.23 48 L 71.47 48 L 91 86 L 79.76 86 Z"
        fill="currentColor"
      />
      <path
        d="M 31.95 57 L 41 57 L 41 66 L 27.32 66 Z"
        fill={monochrome ? 'currentColor' : '#F18A50'}
      />
    </svg>
  )
}

