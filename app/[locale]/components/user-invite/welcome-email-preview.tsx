'use client'
import { useTranslations } from 'next-intl'
import { renderWelcomeEmail } from '@/lib/email/welcome-template'
import { FormSection } from './form-section'

export type WelcomeEmailPreviewInput = {
  email: string
  locale: 'en' | 'fr'
  firstName: string
  lastName: string
  position: string
  departureDate: string
}

export function WelcomeEmailPreview({ preview }: { preview: WelcomeEmailPreviewInput }) {
  const t = useTranslations('admin')
  const recipient = preview.email || 'user@example.com'
  const content = renderWelcomeEmail({
    to: recipient,
    locale: preview.locale,
    firstName: preview.firstName || undefined,
    lastName: preview.lastName || undefined,
    position: preview.position || null,
    setupLink: 'https://larib-portal.app/welcome/set-up-your-account',
    accessEndDate: preview.departureDate ? new Date(preview.departureDate) : null,
  })

  return (
    <FormSection title={t('welcomeEmailPreview')}>
      <div className="rounded-lg border border-line overflow-hidden">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-line bg-bg-app px-4 py-2.5 text-xs">
          <span className="text-text-muted">{t('emailTo')}</span>
          <span className="text-text-primary font-medium">{recipient}</span>
          <span className="text-line">·</span>
          <span className="text-text-muted">{t('emailSubjectLabel')}</span>
          <span className="text-text-primary font-medium truncate">{content.subject}</span>
        </div>
        <iframe
          title={t('welcomeEmailPreview')}
          srcDoc={content.html}
          className="block w-full h-[520px] bg-white"
        />
      </div>
    </FormSection>
  )
}
