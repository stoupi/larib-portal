"use client"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { useAction } from "next-safe-action/hooks"
import { toast } from "sonner"
import { Plus, Send } from "lucide-react"
import { useRouter } from "@/app/i18n/navigation"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { FileUpload } from "@/components/ui/file-upload"
import { ACTIVE_APPLICATIONS, type ActiveApplication } from "@/lib/permissions"
import { FormSection, SelectedCountBadge } from "@/app/[locale]/components/user-invite/form-section"
import { InviteDialogBanner } from "@/app/[locale]/components/user-invite/invite-dialog-banner"
import { WelcomeEmailPreview } from "@/app/[locale]/components/user-invite/welcome-email-preview"
import { inviteMemberAction } from "./actions"
import { ApplicationChecklist } from "./application-checklist"
import { knownUserManagementError } from "./action-error"
import { LeaveDaysField, parseLeaveDays } from "./leave-days-field"
import { PositionField } from "./position-field"

const InviteFormSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  email: z.string().trim().email(),
  position: z.string(),
  arrivalDate: z.string().min(1),
  departureDate: z.string().min(1),
  locale: z.enum(["en", "fr"]),
  applications: z.array(z.enum(ACTIVE_APPLICATIONS)),
  leaveDays: z.string(),
  profilePhoto: z.string().nullable(),
}).refine((values) => !values.applications.includes("CONGES") || parseLeaveDays(values.leaveDays) !== null, {
  path: ["leaveDays"],
})

type InviteFormValues = z.infer<typeof InviteFormSchema>

const fieldLabelClass = "block text-sm font-medium text-text-primary mb-1.5"

export function InviteMemberDialog({
  grantable,
  positions,
  locale,
}: {
  grantable: ActiveApplication[]
  positions: string[]
  locale: "en" | "fr"
}) {
  const t = useTranslations("userManagement")
  const tAdmin = useTranslations("admin")
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const defaultValues: InviteFormValues = {
    firstName: "",
    lastName: "",
    email: "",
    position: "",
    arrivalDate: "",
    departureDate: "",
    locale,
    applications: [],
    leaveDays: "",
    profilePhoto: null,
  }
  const { register, handleSubmit, watch, setValue, reset, formState } = useForm<InviteFormValues>({
    resolver: zodResolver(InviteFormSchema),
    defaultValues,
  })

  const { execute, isExecuting } = useAction(inviteMemberAction, {
    onSuccess() {
      toast.success(t("inviteSuccess"))
      setOpen(false)
      reset(defaultValues)
      router.refresh()
    },
    onError({ error }) {
      const known = knownUserManagementError(error.serverError)
      toast.error(known ? t(`errors.${known}`) : t("errors.generic"))
    },
  })

  const selectedApplications = watch("applications")
  const opensLeaveManagement = selectedApplications.includes("CONGES")

  const onSubmit = handleSubmit(({ leaveDays, profilePhoto, ...values }) => execute({
    ...values,
    position: values.position || null,
    profilePhoto: profilePhoto || null,
    leaveDays: values.applications.includes("CONGES") ? parseLeaveDays(leaveDays) : null,
  }))

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><Plus className="size-4" />{t("inviteButton")}</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl p-0 gap-0 max-h-[90vh] overflow-hidden flex flex-col">
        <form className="flex flex-1 min-h-0 flex-col" onSubmit={onSubmit}>
          <InviteDialogBanner title={t("inviteTitle")} subtitle={t("inviteDescription")} />

          <div className="flex-1 overflow-y-auto bg-bg-app px-6 py-5 space-y-4">
            <FormSection title={tAdmin("sectionIdentity")}>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="invite-first-name" className={fieldLabelClass}>{t("firstName")}</label>
                  <Input id="invite-first-name" {...register("firstName")} aria-invalid={Boolean(formState.errors.firstName)} />
                </div>
                <div>
                  <label htmlFor="invite-last-name" className={fieldLabelClass}>{t("lastName")}</label>
                  <Input id="invite-last-name" {...register("lastName")} aria-invalid={Boolean(formState.errors.lastName)} />
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="invite-email" className={fieldLabelClass}>{t("email")}</label>
                  <Input id="invite-email" type="email" {...register("email")} aria-invalid={Boolean(formState.errors.email)} />
                </div>
              </div>
            </FormSection>

            <FormSection title={t("sectionPositionSchedule")}>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <PositionField
                    positions={positions}
                    value={watch("position")}
                    onChange={(next) => setValue("position", next)}
                  />
                </div>
                <div>
                  <label htmlFor="invite-arrival-date" className={fieldLabelClass}>{t("arrivalDate")}</label>
                  <Input id="invite-arrival-date" type="date" {...register("arrivalDate")} aria-invalid={Boolean(formState.errors.arrivalDate)} />
                </div>
                <div>
                  <label htmlFor="invite-departure-date" className={fieldLabelClass}>{t("departureDate")}</label>
                  <Input id="invite-departure-date" type="date" {...register("departureDate")} aria-invalid={Boolean(formState.errors.departureDate)} />
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="invite-locale" className={fieldLabelClass}>{t("emailLanguage")}</label>
                  <Select id="invite-locale" {...register("locale")}>
                    <option value="fr">Français</option>
                    <option value="en">English</option>
                  </Select>
                </div>
              </div>
            </FormSection>

            <FormSection title={tAdmin("sectionProfilePhoto")}>
              <FileUpload
                accept="image/*"
                maxSize={5 * 1024 * 1024}
                valueUrl={watch("profilePhoto")}
                onUploaded={({ url }) => setValue("profilePhoto", url)}
                onDeleted={() => setValue("profilePhoto", null)}
                labels={{ select: tAdmin("selectImage"), helper: tAdmin("profilePhotoHelp") }}
              />
            </FormSection>

            <FormSection
              title={tAdmin("sectionAllowedApps")}
              badge={<SelectedCountBadge label={`${selectedApplications.length} / ${grantable.length} ${tAdmin("applicationsSelected")}`} />}
            >
              <p className="mb-3 text-xs text-text-secondary">{t("memberOnlyHint")}</p>
              <ApplicationChecklist
                options={grantable}
                selected={selectedApplications}
                onChange={(next) => setValue("applications", next)}
              />
              {opensLeaveManagement && (
                <div className="mt-4">
                  <LeaveDaysField
                    value={watch("leaveDays")}
                    onChange={(next) => setValue("leaveDays", next, { shouldValidate: formState.isSubmitted })}
                    invalid={Boolean(formState.errors.leaveDays)}
                  />
                </div>
              )}
            </FormSection>

            <WelcomeEmailPreview
              preview={{
                email: watch("email"),
                locale: watch("locale"),
                firstName: watch("firstName"),
                lastName: watch("lastName"),
                position: watch("position"),
                departureDate: watch("departureDate"),
              }}
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-line bg-bg-surface px-6 py-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t("cancel")}</Button>
            <Button type="submit" disabled={isExecuting}>
              <Send className="size-4" />
              {isExecuting ? t("sending") : t("sendInvite")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
