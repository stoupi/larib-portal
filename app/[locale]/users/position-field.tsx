"use client"
import { useState } from "react"
import { useTranslations } from "next-intl"
import { useAction } from "next-safe-action/hooks"
import { toast } from "sonner"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { createMemberPositionAction } from "./actions"

export function PositionField({
  positions,
  value,
  onChange,
}: {
  positions: string[]
  value: string
  onChange: (next: string) => void
}) {
  const t = useTranslations("userManagement")
  const tAdmin = useTranslations("admin")
  const [knownPositions, setKnownPositions] = useState(positions)
  const [creating, setCreating] = useState(false)
  const [draftName, setDraftName] = useState("")

  const { execute, isExecuting } = useAction(createMemberPositionAction, {
    onSuccess({ data }) {
      if (!data) return
      setKnownPositions((current) => Array.from(new Set([...current, data.name])).sort((left, right) => left.localeCompare(right)))
      onChange(data.name)
      setDraftName("")
      setCreating(false)
      toast.success(tAdmin("positionCreated"))
    },
    onError() {
      toast.error(t("errors.generic"))
    },
  })

  const trimmedDraft = draftName.trim()

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label htmlFor="invite-position" className="block text-sm font-medium text-text-primary">{t("position")}</label>
        {!creating && (
          <button type="button" className="text-xs font-medium text-coral-600" onClick={() => setCreating(true)}>
            + {tAdmin("newPosition")}
          </button>
        )}
      </div>
      <Select id="invite-position" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{t("noPosition")}</option>
        {knownPositions.map((position) => (
          <option key={position} value={position}>{position}</option>
        ))}
      </Select>
      {creating && (
        <div className="mt-2 flex gap-2">
          <Input
            autoFocus
            value={draftName}
            placeholder={tAdmin("newPositionPlaceholder")}
            aria-label={tAdmin("newPosition")}
            onChange={(event) => setDraftName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return
              event.preventDefault()
              if (trimmedDraft) execute({ name: trimmedDraft })
            }}
          />
          <Button
            type="button"
            size="sm"
            disabled={!trimmedDraft || isExecuting}
            onClick={() => execute({ name: trimmedDraft })}
          >
            <Plus className="size-4" />
            {tAdmin("createPositionCta")}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => { setCreating(false); setDraftName("") }}>
            {t("cancel")}
          </Button>
        </div>
      )}
    </div>
  )
}
