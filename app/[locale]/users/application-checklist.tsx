"use client"
import { useTranslations } from "next-intl"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ApplicationDot } from "@/app/[locale]/components/user-invite/application-dot"
import type { ActiveApplication } from "@/lib/permissions"

export function ApplicationChecklist({
  options,
  selected,
  onChange,
}: {
  options: ActiveApplication[]
  selected: ActiveApplication[]
  onChange: (next: ActiveApplication[]) => void
}) {
  const tAdmin = useTranslations("admin")

  function toggle(application: ActiveApplication, checked: boolean) {
    onChange(checked ? [...selected, application] : selected.filter((entry) => entry !== application))
  }

  return (
    <div className="rounded-lg border border-line overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-xs uppercase tracking-wide text-text-secondary">{tAdmin("appColApp")}</TableHead>
            <TableHead className="w-28 text-center text-xs uppercase tracking-wide text-text-secondary">{tAdmin("appColUser")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {options.map((application) => {
            const isSelected = selected.includes(application)
            const applicationLabel = tAdmin(`app_${application}`)
            return (
              <TableRow key={application} className={isSelected ? "bg-coral-50/60" : undefined}>
                <TableCell className="text-sm font-medium text-text-primary">
                  <ApplicationDot application={application} />
                  {applicationLabel}
                </TableCell>
                <TableCell className="text-center">
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={(checked) => toggle(application, checked === true)}
                    aria-label={applicationLabel}
                  />
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
