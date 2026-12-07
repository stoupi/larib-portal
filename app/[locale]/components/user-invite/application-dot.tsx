import type { ActiveApplication } from '@/lib/permissions'

export const APPLICATION_DOT_COLOR: Record<ActiveApplication, string> = {
  BESTOF_LARIB: '#ec3b68',
  CONGES: '#6366f1',
  PUBLICATIONS: '#0d9488',
  CORELAB: '#122f54',
}

export function ApplicationDot({ application }: { application: ActiveApplication }) {
  return (
    <span
      className="inline-block h-2 w-2 rounded-full mr-2"
      style={{ backgroundColor: APPLICATION_DOT_COLOR[application] }}
    />
  )
}
