interface ToastProps {
  message: string | null
}

export function Toast({ message }: ToastProps) {
  return (
    <div
      id="toast"
      className={message ? 'show' : undefined}
      role="status"
      aria-live="polite"
    >
      {message ?? ''}
    </div>
  )
}
