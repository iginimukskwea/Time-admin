import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

interface SheetProps {
  title: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}

export function Sheet({ title, subtitle, onClose, children, footer }: SheetProps) {
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRef.current()
    }
    window.addEventListener('keydown', handleKey)

    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', handleKey)
    }
  }, [])

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="animate-fade-in absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
      />
      <div className="animate-sheet-in relative mx-auto w-full max-w-[520px]">
        <div className="flex max-h-[92dvh] flex-col overflow-hidden rounded-t-[28px] border border-b-0 border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-24px_60px_-30px_rgba(23,33,29,0.55)]">
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4 pt-3">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-[18px] font-semibold tracking-tight text-ink">{title}</h2>
                {subtitle && <p className="mt-1 text-[12px] leading-5 text-muted">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="閉じる"
                className="-mr-1 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-paper active:scale-95"
              >
                <X size={19} />
              </button>
            </div>
            {children}
          </div>
          {footer && (
            <div className="shrink-0 border-t border-line bg-surface px-5 py-3">{footer}</div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
