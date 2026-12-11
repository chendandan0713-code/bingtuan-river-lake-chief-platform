import { reactive } from 'vue'

export const mobileIssueTypes = ['乱占', '乱采', '乱堆', '乱建', '其他'] as const

export type MobileIssueType = (typeof mobileIssueTypes)[number]

export const mobileIssueStatusOptions = [
  { value: 'pending-submit', label: '待提交' },
  { value: 'pending-confirm', label: '待确认' },
  { value: 'confirmed-issue', label: '确认是问题' },
  { value: 'confirmed-not-issue', label: '确认不是问题' },
] as const

export type MobileIssueStatus = (typeof mobileIssueStatusOptions)[number]['value']

export interface MobilePatrolIssue {
  id: number
  workOrderNo: string
  issueNo: string
  type: MobileIssueType | ''
  description: string
  address: string
  coordinates: string
  riverName: string
  riverCode: string
  patrolTime: string
  patrolPerson: string
  photoCount: number
  hasVoice: boolean
  hasVideo: boolean
  status: MobileIssueStatus
}

export const mobilePatrolIssues = reactive<MobilePatrolIssue[]>([
  {
    id: 1,
    workOrderNo: 'XH-20261211-001',
    issueNo: 'WT-20261211-001',
    type: '乱占',
    description: '岸线巡查发现临时占压问题，已现场记录。',
    address: '新疆维吾尔自治区石河子市 · 143团3连沿岸',
    coordinates: '86.0411°E, 44.3058°N',
    riverName: '玛纳斯河 · 石河子段',
    riverCode: 'BT-RS-659001-01',
    patrolTime: '2026-12-11 16:06',
    patrolPerson: '陈志远',
    photoCount: 0,
    hasVoice: false,
    hasVideo: false,
    status: 'pending-submit',
  },
])
