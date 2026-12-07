import { describe, expect, it } from 'vitest'
import {
  accessWindowOpen,
  accessibleApplications,
  canAccessApp,
  canAdminApp,
  canManageUsers,
  grantableApplications,
  ungrantableApplications,
  effectiveApplications,
  filterActiveAppAdmins,
  filterActiveAppMembers,
} from './permissions'

const NOW = new Date('2026-09-02T10:00:00.000Z')

describe('accessWindowOpen', () => {
  it('is open when no period exists for the application', () => {
    expect(accessWindowOpen([], 'CORELAB', NOW)).toBe(true)
  })
  it('is closed before startsAt', () => {
    const periods = [{ application: 'CORELAB' as const, startsAt: new Date('2026-09-15T00:00:00.000Z'), endsAt: null }]
    expect(accessWindowOpen(periods, 'CORELAB', NOW)).toBe(false)
  })
  it('is closed after endsAt', () => {
    const periods = [{ application: 'CORELAB' as const, startsAt: null, endsAt: new Date('2026-01-31T23:59:59.999Z') }]
    expect(accessWindowOpen(periods, 'CORELAB', NOW)).toBe(false)
  })
  it('is open inside the window and ignores other applications', () => {
    const periods = [
      { application: 'CORELAB' as const, startsAt: new Date('2026-01-01T00:00:00.000Z'), endsAt: new Date('2026-12-31T23:59:59.999Z') },
      { application: 'CONGES' as const, startsAt: null, endsAt: new Date('2020-01-01T00:00:00.000Z') },
    ]
    expect(accessWindowOpen(periods, 'CORELAB', NOW)).toBe(true)
  })
})

describe('canAccessApp / canAdminApp', () => {
  const expired = { application: 'CORELAB' as const, startsAt: null, endsAt: new Date('2026-01-31T23:59:59.999Z') }
  it('denies a member whose window is closed', () => {
    const user = { role: 'USER' as const, applications: ['CORELAB' as const], adminApplications: [], accessPeriods: [expired] }
    expect(canAccessApp(user, 'CORELAB', NOW)).toBe(false)
  })
  it('denies an app admin whose window is closed', () => {
    const user = { role: 'USER' as const, applications: [], adminApplications: ['CORELAB' as const], accessPeriods: [expired] }
    expect(canAdminApp(user, 'CORELAB', NOW)).toBe(false)
    expect(canAccessApp(user, 'CORELAB', NOW)).toBe(false)
  })
  it('still lets a super-admin through', () => {
    const user = { role: 'ADMIN' as const, applications: [], adminApplications: [], accessPeriods: [expired] }
    expect(canAccessApp(user, 'CORELAB', NOW)).toBe(true)
  })
  it('grants a member without period', () => {
    const user = { role: 'USER' as const, applications: ['CORELAB' as const], adminApplications: [], accessPeriods: [] }
    expect(canAccessApp(user, 'CORELAB', NOW)).toBe(true)
  })
})

describe('accessibleApplications / effectiveApplications', () => {
  it('drops applications whose window is closed', () => {
    const user = {
      applications: ['CONGES' as const, 'CORELAB' as const],
      adminApplications: ['PUBLICATIONS' as const],
      accessPeriods: [{ application: 'CORELAB' as const, startsAt: null, endsAt: new Date('2026-01-31T23:59:59.999Z') }],
    }
    expect(accessibleApplications(user, NOW)).toEqual(['CONGES', 'PUBLICATIONS'])
    expect(effectiveApplications(user, NOW)).toEqual({ applications: ['CONGES'], adminApplications: ['PUBLICATIONS'] })
  })
})

describe('active application candidates', () => {
  const expired = {
    application: 'PUBLICATIONS' as const,
    startsAt: null,
    endsAt: new Date('2026-01-31T23:59:59.999Z'),
  }
  const future = {
    application: 'PUBLICATIONS' as const,
    startsAt: new Date('2026-10-01T00:00:00.000Z'),
    endsAt: null,
  }

  it('keeps permanent and open members while excluding expired and future members', () => {
    const candidates = [
      { email: 'permanent@example.test', applications: ['PUBLICATIONS' as const], adminApplications: [], accessPeriods: [] },
      {
        email: 'open@example.test',
        applications: ['PUBLICATIONS' as const],
        adminApplications: [],
        accessPeriods: [{ application: 'PUBLICATIONS' as const, startsAt: null, endsAt: new Date('2026-12-31T23:59:59.999Z') }],
      },
      { email: 'expired@example.test', applications: ['PUBLICATIONS' as const], adminApplications: [], accessPeriods: [expired] },
      { email: 'future@example.test', applications: ['PUBLICATIONS' as const], adminApplications: [], accessPeriods: [future] },
    ]

    expect(filterActiveAppMembers(candidates, 'PUBLICATIONS', NOW).map((candidate) => candidate.email)).toEqual([
      'permanent@example.test',
      'open@example.test',
    ])
  })

  it('keeps permanent app admins and super-admins while excluding an expired app admin', () => {
    const candidates = [
      { email: 'permanent@example.test', role: 'USER' as const, adminApplications: ['PUBLICATIONS' as const], accessPeriods: [] },
      { email: 'expired@example.test', role: 'USER' as const, adminApplications: ['PUBLICATIONS' as const], accessPeriods: [expired] },
      { email: 'super@example.test', role: 'ADMIN' as const, adminApplications: [], accessPeriods: [expired] },
    ]

    expect(filterActiveAppAdmins(candidates, 'PUBLICATIONS', NOW).map((candidate) => candidate.email)).toEqual([
      'permanent@example.test',
      'super@example.test',
    ])
  })
})

describe('user managers', () => {
  const manager = {
    role: 'USER' as const,
    canManageUsers: true,
    applications: ['CONGES' as const, 'PUBLICATIONS' as const],
    adminApplications: ['BESTOF_LARIB' as const],
    accessPeriods: [{ application: 'PUBLICATIONS' as const, startsAt: null, endsAt: new Date('2026-01-01T00:00:00.000Z') }],
  }

  it('only lets the super admin and flagged accounts manage users', () => {
    expect(canManageUsers({ role: 'ADMIN' })).toBe(true)
    expect(canManageUsers(manager)).toBe(true)
    expect(canManageUsers({ ...manager, canManageUsers: false })).toBe(false)
  })

  it('lets a manager grant the applications they can open themselves, plus Training Best-of', () => {
    expect(grantableApplications(manager, NOW).sort()).toEqual(['BESTOF_LARIB', 'CONGES'])
    const publicationsManager = { role: 'USER' as const, canManageUsers: true, applications: ['CONGES' as const], adminApplications: ['PUBLICATIONS' as const], accessPeriods: [] }
    expect(grantableApplications(publicationsManager, NOW).sort()).toEqual(['BESTOF_LARIB', 'CONGES', 'PUBLICATIONS'])
    expect(ungrantableApplications(publicationsManager, ['BESTOF_LARIB', 'CORELAB'], NOW)).toEqual(['CORELAB'])
    expect(grantableApplications({ ...manager, canManageUsers: false }, NOW)).toEqual([])
    expect(grantableApplications({ role: 'ADMIN' }, NOW)).toEqual(['BESTOF_LARIB', 'CONGES', 'PUBLICATIONS', 'CORELAB'])
  })

  it('names every requested application the manager may not grant', () => {
    expect(ungrantableApplications(manager, ['CONGES', 'CORELAB', 'PUBLICATIONS'], NOW)).toEqual(['CORELAB', 'PUBLICATIONS'])
    expect(ungrantableApplications(manager, ['CONGES'], NOW)).toEqual([])
  })
})
