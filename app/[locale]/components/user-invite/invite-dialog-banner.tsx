import { UserPlus } from 'lucide-react'
import { DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

export function InviteDialogBanner({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="relative bg-bg-surface px-6 py-4">
      <span className="absolute left-0 top-0 h-full w-1 rounded-l-lg bg-coral-500" />
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-coral-50 p-2.5 text-coral-600">
          <UserPlus className="h-5 w-5" />
        </div>
        <DialogHeader className="gap-0.5">
          <DialogTitle className="text-lg font-bold">{title}</DialogTitle>
          <DialogDescription className="text-sm text-text-secondary">{subtitle}</DialogDescription>
        </DialogHeader>
      </div>
    </div>
  )
}
