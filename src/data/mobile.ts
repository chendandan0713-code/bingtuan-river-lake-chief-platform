import { reactive } from 'vue'

export interface MobileAnnouncement {
  id: string
  title: string
  summary: string
  date: string
  category: '通知公告' | '巡河提醒' | '系统消息'
  unread: boolean
}

export const mobileAnnouncements = reactive<MobileAnnouncement[]>([
  {
    id: 'announcement-001',
    title: '关于开展冬季河湖岸线专项巡查的通知',
    summary: '重点关注冰面安全、岸线乱堆和入河排口异常情况，12月20日前完成首轮巡查。',
    date: '12-10',
    category: '通知公告',
    unread: true,
  },
  {
    id: 'announcement-002',
    title: '玛纳斯河石河子段巡河任务已下发',
    summary: '任务周期为12月10日至12月12日，请责任河长及时签收并反馈。',
    date: '12-10',
    category: '巡河提醒',
    unread: true,
  },
  {
    id: 'announcement-003',
    title: '本月河湖长制工作报送提醒',
    summary: '12月工作进展与问题处置情况请于12月25日前完成填报。',
    date: '12-09',
    category: '系统消息',
    unread: false,
  },
])

export interface MobileMaterialAttachment {
  id: string
  title: string
  description: string
  fileName: string
  fileType: string
  fileSize: string
  updatedAt: string
  category: string
}

export const mobileMaterialAttachments: MobileMaterialAttachment[] = [
  {
    id: 'material-001',
    title: '冬季河湖岸线专项巡查工作资料',
    description: '包含巡查范围、冰面安全、岸线乱堆和入河排口异常情况检查要求，以及首轮巡查记录表。',
    fileName: '冬季河湖岸线专项巡查工作资料.pdf',
    fileType: 'PDF',
    fileSize: '2.4 MB',
    updatedAt: '2026-12-10',
    category: '巡查资料',
  },
  {
    id: 'material-002',
    title: '河湖长巡河问题分类与上报指引',
    description: '用于现场问题分类、附件拍摄和事件上报，明确乱占、乱采、乱堆、乱建等问题记录口径。',
    fileName: '河湖长巡河问题分类与上报指引.pdf',
    fileType: 'PDF',
    fileSize: '1.8 MB',
    updatedAt: '2026-12-09',
    category: '业务指引',
  },
]

export interface PatrolSummary {
  label: string
  value: string
  unit: string
  trend: string
  tone: 'teal' | 'green' | 'orange' | 'blue'
}

export const patrolSummary: PatrolSummary[] = [
  { label: '累计巡河', value: '18', unit: '次', trend: '较上月 +3', tone: 'teal' },
  { label: '发现问题', value: '6', unit: '项', trend: '较上月 -2', tone: 'orange' },
  { label: '已办结', value: '5', unit: '项', trend: '办结率 83%', tone: 'green' },
  { label: '覆盖河段', value: '9', unit: '段', trend: '覆盖率 75%', tone: 'blue' },
]

export const patrolBars = {
  month: [
    { label: '11.11', value: 42 },
    { label: '11.18', value: 68 },
    { label: '11.25', value: 51 },
    { label: '12.02', value: 82 },
    { label: '12.09', value: 64 },
    { label: '本周', value: 36 },
  ],
  quarter: [
    { label: '10月', value: 58 },
    { label: '11月', value: 74 },
    { label: '12月', value: 46 },
  ],
  year: [
    { label: 'Q1', value: 62 },
    { label: 'Q2', value: 78 },
    { label: 'Q3', value: 54 },
    { label: 'Q4', value: 69 },
  ],
}

export const patrolRecords = [
  {
    id: 'patrol-001',
    river: '玛纳斯河 · 石河子段',
    time: '今天 09:42',
    length: '3.8 km',
    issue: '发现岸线杂物 1 处',
    status: '已办结',
    tone: 'success',
  },
  {
    id: 'patrol-002',
    river: '博斯腾湖 · 大湖片区',
    time: '12月08日 15:20',
    length: '5.2 km',
    issue: '入湖口漂浮物待清理',
    status: '处理中',
    tone: 'warning',
  },
  {
    id: 'patrol-003',
    river: '孔雀河 · 库尔勒垦区段',
    time: '12月06日 10:15',
    length: '4.1 km',
    issue: '未发现异常',
    status: '已完成',
    tone: 'neutral',
  },
]
