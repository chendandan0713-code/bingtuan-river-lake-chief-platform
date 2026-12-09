export const BINGTUAN_CORPS = '新疆生产建设兵团'

export interface AdministrativeDivision {
  corps: string
  division: string
  regiment: string
  company: string
}

export interface AdministrativeDivisionFilter {
  division: string
  regiment: string
  company: string
}

export const emptyAdministrativeDivisionFilter = (): AdministrativeDivisionFilter => ({
  division: '',
  regiment: '',
  company: '',
})

const divisionPattern = /第[一二三四五六七八九十]+师/
const regimentPattern = /\d+团/
const companyPattern = /\d+连/

export const parseAdministrativeDivision = (value: string): AdministrativeDivision => {
  const normalized = value.replaceAll('／', '/').trim()
  const segments = normalized
    .split('/')
    .map((segment) => segment.trim())
    .filter(Boolean)

  if (segments[0] === '兵团' || segments[0] === BINGTUAN_CORPS) segments.shift()

  const division =
    segments.find((segment) => divisionPattern.test(segment)) ??
    normalized.match(divisionPattern)?.[0] ??
    (normalized.includes('兵团直属') ? '兵团直属' : '')
  const regiment =
    (segments.length >= 2 ? segments[1] : '') || normalized.match(regimentPattern)?.[0] || ''
  const company =
    (segments.length >= 3 ? segments[2] : '') || normalized.match(companyPattern)?.[0] || ''

  return {
    corps: BINGTUAN_CORPS,
    division,
    regiment,
    company,
  }
}

export const formatAdministrativeDivision = (value: string) => {
  const parsed = parseAdministrativeDivision(value)
  if (!parsed.division) return value
  if (parsed.division === '兵团直属') return parsed.division
  return ['兵团', parsed.division, parsed.regiment, parsed.company].filter(Boolean).join(' / ')
}

export const matchesAdministrativeDivision = (
  value: string,
  filter: AdministrativeDivisionFilter,
) => {
  if (!filter.division && !filter.regiment && !filter.company) return true
  const parsed = parseAdministrativeDivision(value)
  if (filter.division && parsed.division !== filter.division) return false
  if (filter.regiment && parsed.regiment !== filter.regiment) return false
  if (filter.company && parsed.company !== filter.company) return false
  return true
}
