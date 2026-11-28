import { ChevronRight, Clock, EyeOff, Pencil, RotateCcw } from 'lucide-react'
import { Sheet } from '../components/Sheet'
import type { ResolvedRegular } from '../types'

interface RegularActionSheetProps {
  regular: ResolvedRegular
  onClose: () => void
  onSkip: () => void
  onRestore: () => void
  onResetOverride: () => void
  onEditTime: () => void
  onEditRegular: () => void
}

function ActionRow({
  icon,
  label,
  hint,
  onClick,
  danger = false,
}: {
  icon: React.ReactNode
  label: string
  hint?: string
  onClick: () => void
  danger?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[56px] w-full items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-left transition active:scale-[0.99] active:bg-paper"
    >
      <span className={danger ? 'text-[#c0362c]' : 'text-muted'}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-medium text-ink">{label}</span>
        {hint && <span className="mt-0.5 block text-[10px] text-muted">{hint}</span>}
      </span>
      <ChevronRight size={15} className="shrink-0 text-line" />
    </button>
  )
}

export function RegularActionSheet({
  regular,
  onClose,
  onSkip,
  onRestore,
  onResetOverride,
  onEditTime,
  onEditRegular,
}: RegularActionSheetProps) {
  return (
    <Sheet
      title={regular.title}
      subtitle={`${regular.start}–${regular.end} · 今日だけの扱いを選べます。元の設定は変わりません。`}
      onClose={onClose}
    >
      <div className="space-y-2">
        {regular.skipped ? (
          <ActionRow
            icon={<RotateCcw size={18} />}
            label="今日のスキップを解除"
            hint="予定を今日のダイヤルに戻します"
            onClick={onRestore}
          />
        ) : (
          <ActionRow
            icon={<EyeOff size={18} />}
            label="今日だけスキップ"
            hint="今日の分だけ予定を外します"
            onClick={onSkip}
          />
        )}

        {!regular.skipped && (
          <ActionRow
            icon={<Clock size={18} />}
            label="今日だけ時間を変更"
            hint={regular.overridden ? '変更後の時間になっています' : 'この日だけ開始・終了をずらす'}
            onClick={onEditTime}
          />
        )}

        <ActionRow
          icon={<Pencil size={18} />}
          label="レギュラー予定を編集"
          hint="毎週の設定そのものを変更します"
          onClick={onEditRegular}
        />

        {regular.overridden && !regular.skipped && (
          <button
            type="button"
            onClick={onResetOverride}
            className="flex h-11 w-full items-center justify-center gap-1.5 text-[11px] text-muted"
          >
            <RotateCcw size={12} />
            今日の時間変更を解除
          </button>
        )}
      </div>
    </Sheet>
  )
}
