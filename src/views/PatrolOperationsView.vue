<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  AddIcon,
  CalendarIcon,
  ChartBarIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  CloseIcon,
  DeleteIcon,
  Edit1Icon,
  ErrorCircleIcon,
  FileIcon,
  ImageIcon,
  LocationIcon,
  PlayCircleIcon,
  SearchIcon,
  SoundIcon,
  TaskIcon,
  UserIcon,
  VideoIcon,
} from 'tdesign-icons-vue-next'
import { chiefEntries, type ChiefEntry } from '@/data/platform'
import issuePhotoPreview from '@/assets/rivers/river-manas.jpg'

type PatrolModule = 'stats' | 'completion' | 'plans' | 'issues'
type MetricTone = 'teal' | 'green' | 'amber' | 'red'
type MetricIcon = 'chart' | 'check' | 'task' | 'issue'
type PlanTaskType = '日常检查' | '定期检查' | '专项检查'
type PatrolFrequency = '每天' | '每周' | '每10天' | '每半个月' | '每月' | '每季度' | '每半年' | '每年'
type PlanStatus = '执行中' | '待执行' | '已生效' | '草稿'
type WorkOrderStatus = '已执行' | '待执行'
type WorkOrderFilter = '全部' | WorkOrderStatus
type ProblemCategory = '乱占' | '乱采' | '乱堆' | '乱建' | '其他'
type IssueStatus = '待确认' | '确认是问题' | '确认不是问题'

interface MetricCard {
  label: string
  value: string
  unit: string
  note: string
  tone: MetricTone
  icon: MetricIcon
}

interface PatrolPlan {
  id: string
  name: string
  target: string
  owner: string
  type: PlanTaskType
  chiefIds: string[]
  chiefName: string
  startDate: string
  endDate: string
  frequency: PatrolFrequency
  status: PlanStatus
  description: string
  createdBy: string
  createdAt: string
  workOrders: PatrolWorkOrder[]
}

interface PatrolWorkOrder {
  id: string
  planId: string
  name: string
  type: PlanTaskType
  chiefName: string
  target: string
  scheduledDate: string
  status: WorkOrderStatus
}

interface PatrolIssue {
  id: string
  name: string
  category: ProblemCategory
  target: string
  reporter: string
  foundAt: string
  severity: '一般' | '较重' | '紧急'
  status: IssueStatus
  description: string
  attachments?: IssueAttachment[]
}

interface IssueAttachment {
  id: string
  type: 'image' | 'video' | 'audio'
  name: string
  meta: string
  duration?: string
  preview?: string
}

interface DetailField {
  label: string
  value: string
}

interface SelectedDetail {
  issueId: string
  title: string
  status: string
  fields: DetailField[]
  attachments?: IssueAttachment[]
}

interface PlanDraft {
  id: string
  name: string
  type: PlanTaskType
  chiefIds: string[]
  startDate: string
  endDate: string
  frequency: PatrolFrequency
  status: PlanStatus
  description: string
  createdBy: string
  createdAt: string
}

interface PlanForm {
  name: string
  type: PlanTaskType
  chiefIds: string[]
  startDate: string
  endDate: string
  frequency: PatrolFrequency
  description: string
}

interface AdminDivisionOption {
  id: string
  name: string
  path: string[]
  level: ChiefEntry['level']
  depth: number
}

const planTaskTypes: PlanTaskType[] = ['日常检查', '定期检查', '专项检查']
const patrolFrequencies: PatrolFrequency[] = [
  '每天',
  '每周',
  '每10天',
  '每半个月',
  '每月',
  '每季度',
  '每半年',
  '每年',
]
const workOrderFilters: WorkOrderFilter[] = ['全部', '已执行', '待执行']
const currentUserName = '陈志远'
const chiefLevelRank: Record<ChiefEntry['level'], number> = {
  兵团级: 1,
  师级: 2,
  团级: 3,
  连级: 4,
}

const adminDivisionOptions: AdminDivisionOption[] = (() => {
  const options = new Map<string, AdminDivisionOption>()
  chiefEntries.forEach((chief) => {
    const path = chief.region.split(' / ').map((item) => item.trim())
    path.forEach((name, index) => {
      const currentPath = path.slice(0, index + 1)
      const id = currentPath.join('/')
      if (options.has(id)) return
      const level: ChiefEntry['level'] =
        currentPath[0] === '兵团直属'
          ? '兵团级'
          : index === 0
            ? '师级'
            : index === 1
              ? '团级'
              : '连级'
      options.set(id, {
        id,
        name,
        path: currentPath,
        level,
        depth: index,
      })
    })
  })
  return Array.from(options.values())
})()
const issueCategories: ProblemCategory[] = ['乱占', '乱采', '乱堆', '乱建', '其他']
const audioWaveform = [8, 15, 11, 20, 14, 24, 17, 10, 22, 13, 18, 9, 16, 23, 12, 19]
const issueAttachments: IssueAttachment[] = [
  {
    id: 'attachment-image-01',
    type: 'image',
    name: '玛纳斯河岸坡垃圾现场.jpg',
    meta: '1.8 MB',
    preview: issuePhotoPreview,
  },
  {
    id: 'attachment-video-01',
    type: 'video',
    name: '现场巡查记录.mp4',
    meta: '8.6 MB',
    duration: '00:32',
    preview: issuePhotoPreview,
  },
  {
    id: 'attachment-audio-01',
    type: 'audio',
    name: '巡查语音说明.mp3',
    meta: '1.2 MB',
    duration: '00:18',
  },
]

const parseDate = (value: string) => new Date(`${value}T00:00:00`)

const formatDateValue = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const addMonthsClamped = (date: Date, months: number) => {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  target.setDate(Math.min(date.getDate(), lastDay))
  return target
}

const advanceScheduleDate = (date: Date, frequency: PatrolFrequency) => {
  if (frequency === '每天') return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
  if (frequency === '每周') return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 7)
  if (frequency === '每10天') return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 10)
  if (frequency === '每半个月') return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 15)
  if (frequency === '每月') return addMonthsClamped(date, 1)
  if (frequency === '每季度') return addMonthsClamped(date, 3)
  if (frequency === '每半年') return addMonthsClamped(date, 6)
  return addMonthsClamped(date, 12)
}

const generateScheduleDates = (
  startDate: string,
  endDate: string,
  frequency: PatrolFrequency,
) => {
  if (!startDate || !endDate) return []
  const start = parseDate(startDate)
  const end = parseDate(endDate)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return []

  const dates: string[] = []
  let current = start
  while (current <= end && dates.length < 366) {
    dates.push(formatDateValue(current))
    current = advanceScheduleDate(current, frequency)
  }
  return dates
}

const getScheduledStatus = (scheduledDate: string): WorkOrderStatus => {
  const today = new Date()
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return parseDate(scheduledDate) < todayStart ? '已执行' : '待执行'
}

const buildPlanWorkOrders = (
  planId: string,
  draft: PlanDraft,
  chiefs: ChiefEntry[],
) => {
  const scheduleDates = generateScheduleDates(draft.startDate, draft.endDate, draft.frequency)
  return scheduleDates.flatMap((scheduledDate, dateIndex) =>
    chiefs.map((chief, chiefIndex) => ({
      id: `XH-${planId.replace('JH-', '')}-${String(dateIndex + 1).padStart(2, '0')}-${String(chiefIndex + 1).padStart(2, '0')}`,
      planId,
      name: `${draft.name}（${chief.name}·第 ${dateIndex + 1} 次）`,
      type: draft.type,
      chiefName: chief.name,
      target: chief.managedSections,
      scheduledDate,
      status: getScheduledStatus(scheduledDate),
    })),
  )
}

const createPlanFromDraft = (draft: PlanDraft): PatrolPlan => {
  const selectedChiefs = draft.chiefIds
    .map((chiefId) => chiefEntries.find((entry) => entry.id === chiefId))
    .filter((chief): chief is ChiefEntry => Boolean(chief))
  const chiefs = selectedChiefs.length ? selectedChiefs : [chiefEntries[0]]
  const target = Array.from(new Set(chiefs.map((chief) => chief.managedSections))).join('、')
  const owner = Array.from(new Set(chiefs.map((chief) => chief.region))).join('、')
  return {
    id: draft.id,
    name: draft.name,
    target,
    owner,
    type: draft.type,
    chiefIds: chiefs.map((chief) => chief.id),
    chiefName: chiefs.map((chief) => chief.name).join('、'),
    startDate: draft.startDate,
    endDate: draft.endDate,
    frequency: draft.frequency,
    status: draft.status,
    description: draft.description,
    createdBy: draft.createdBy,
    createdAt: draft.createdAt,
    workOrders:
      draft.status === '草稿'
        ? []
        : buildPlanWorkOrders(draft.id, draft, chiefs),
  }
}

const route = useRoute()
const searchText = ref('')
const statusFilter = ref('全部状态')
const categoryFilter = ref<ProblemCategory | '全部类型'>('全部类型')
const selectedDetail = ref<SelectedDetail | null>(null)
const planCreatorOpen = ref(false)
const editingPlanId = ref<string | null>(null)
const planFormError = ref('')
const chiefSelectorOpen = ref(false)
const selectedChiefDivisionId = ref('')
const chiefDraftIds = ref<string[]>([])
const deletingPlan = ref<PatrolPlan | null>(null)
const workOrderPlan = ref<PatrolPlan | null>(null)
const workOrderStatusFilter = ref<WorkOrderFilter>('全部')
const toastText = ref('')
let toastTimer: number | undefined

const createPlanForm = (): PlanForm => ({
  name: '',
  type: '日常检查',
  chiefIds: chiefEntries[0] ? [chiefEntries[0].id] : [],
  startDate: '2026-12-10',
  endDate: '2026-12-31',
  frequency: '每周',
  description: '',
})

const planForm = ref<PlanForm>(createPlanForm())

const module = computed<PatrolModule>(() => {
  const current = String(route.meta.patrolModule ?? 'stats')
  return ['stats', 'completion', 'plans', 'issues'].includes(current)
    ? (current as PatrolModule)
    : 'stats'
})

const pageConfig = computed(() => {
  const configs: Record<PatrolModule, { title: string; note: string; exportLabel: string }> = {
    stats: {
      title: '巡河（湖）统计',
      note: '巡查执行、问题发现与区域完成情况',
      exportLabel: '导出统计',
    },
    completion: {
      title: '巡河（湖）情况',
      note: '工单办结进度与按期完成情况',
      exportLabel: '导出报表',
    },
    plans: {
      title: '巡河（湖）计划',
      note: '巡查对象、执行频次与责任单位编排',
      exportLabel: '导出计划',
    },
    issues: {
      title: '巡河（湖）问题',
      note: '问题登记、核实确认与分类管理',
      exportLabel: '导出问题',
    },
  }
  return configs[module.value]
})

const metricsByModule: Record<PatrolModule, MetricCard[]> = {
  stats: [
    { label: '本月计划', value: '42', unit: '项', note: '较上月 +6 项', tone: 'teal', icon: 'task' },
    { label: '已完成', value: '35', unit: '项', note: '较上月 +4 项', tone: 'green', icon: 'check' },
    { label: '计划完成率', value: '83.3', unit: '%', note: '目标值 80%', tone: 'teal', icon: 'chart' },
    { label: '问题闭环率', value: '85.7', unit: '%', note: '待处置 3 项', tone: 'amber', icon: 'issue' },
  ],
  completion: [
    { label: '已完成工单', value: '35', unit: '项', note: '本月累计', tone: 'green', icon: 'check' },
    { label: '按期完成', value: '32', unit: '项', note: '按期率 91.4%', tone: 'teal', icon: 'chart' },
    { label: '逾期办结', value: '3', unit: '项', note: '较上月减少 2 项', tone: 'amber', icon: 'task' },
    { label: '平均办结时长', value: '2.4', unit: '天', note: '较上月缩短 0.3 天', tone: 'teal', icon: 'issue' },
  ],
  plans: [
    { label: '计划总数', value: '12', unit: '项', note: '覆盖 5 个师', tone: 'teal', icon: 'task' },
    { label: '执行中', value: '4', unit: '项', note: '本月进行中', tone: 'amber', icon: 'chart' },
    { label: '已生效', value: '8', unit: '项', note: '持续执行中', tone: 'green', icon: 'check' },
    { label: '河湖覆盖率', value: '76', unit: '%', note: '重点河湖 38 个', tone: 'teal', icon: 'issue' },
  ],
  issues: [
    { label: '问题总数', value: '18', unit: '项', note: '本月累计', tone: 'teal', icon: 'issue' },
    { label: '待确认', value: '3', unit: '项', note: '待属地核实', tone: 'red', icon: 'task' },
    { label: '确认是问题', value: '5', unit: '项', note: '已纳入问题台账', tone: 'amber', icon: 'chart' },
    { label: '确认不是问题', value: '10', unit: '项', note: '核实后排除', tone: 'green', icon: 'check' },
  ],
}

const monthTrend = [
  { month: '07月', value: 54, count: 24 },
  { month: '08月', value: 68, count: 29 },
  { month: '09月', value: 63, count: 27 },
  { month: '10月', value: 78, count: 33 },
  { month: '11月', value: 84, count: 36 },
  { month: '12月', value: 83, count: 35 },
]

const patrolDistribution = [
  { label: '河道巡查', count: 26, rate: 74, tone: 'teal' },
  { label: '湖泊巡查', count: 9, rate: 26, tone: 'green' },
  { label: '问题复核', count: 7, rate: 39, tone: 'amber' },
]

const divisionRanking = [
  { division: '第八师', plan: 12, completed: 11, rate: 91.7, issues: 2 },
  { division: '第一师', plan: 9, completed: 8, rate: 88.9, issues: 1 },
  { division: '第二师', plan: 8, completed: 7, rate: 87.5, issues: 2 },
  { division: '第五师', plan: 7, completed: 5, rate: 71.4, issues: 1 },
  { division: '兵团直属', plan: 6, completed: 4, rate: 66.7, issues: 1 },
]

const completionSummary = {
  total: 42,
  completed: 35,
  onTime: 32,
  overdue: 3,
  rate: 83.3,
  onTimeRate: 91.4,
}

const completionDivisions = [
  { division: '第八师', completed: 11, total: 12, rate: 91.7 },
  { division: '第一师', completed: 8, total: 9, rate: 88.9 },
  { division: '第二师', completed: 7, total: 8, rate: 87.5 },
  { division: '第五师', completed: 5, total: 7, rate: 71.4 },
  { division: '兵团直属', completed: 4, total: 6, rate: 66.7 },
]

const recentCompleted = [
  {
    id: 'XH-2026-004',
    name: '孔雀河岸线问题复核',
    division: '第二师 / 29团 / 5连',
    executor: '王海涛',
    closedAt: '2026-12-07 15:42',
    duration: '2天 4小时',
  },
  {
    id: 'XH-2026-002',
    name: '金沟河支渠闸口巡查',
    division: '第八师 / 142团 / 6连',
    executor: '周立强',
    closedAt: '2026-12-06 16:18',
    duration: '1天 2小时',
  },
  {
    id: 'XH-2026-001',
    name: '塔里木河上游岸线巡查',
    division: '第一师 / 12团 / 8连',
    executor: '李建军',
    closedAt: '2026-12-05 18:06',
    duration: '2天 6小时',
  },
  {
    id: 'XH-2026-003',
    name: '博斯腾湖冬季水域巡查',
    division: '第二师 / 27团 / 1连',
    executor: '王海涛',
    closedAt: '2026-12-05 11:30',
    duration: '1天 5小时',
  },
]

const initialPlanDrafts: PlanDraft[] = [
  {
    id: 'JH-2026-012',
    name: '玛纳斯河冬季岸线巡查',
    type: '专项检查',
    chiefIds: ['chief-001'],
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    frequency: '每半个月',
    status: '执行中',
    description: '重点检查岸线、取排水口和临河设施，发现问题即时登记并形成工单。',
    createdBy: '陈志远',
    createdAt: '2026-11-28 10:20',
  },
  {
    id: 'JH-2026-011',
    name: '博斯腾湖入湖口生态巡查',
    type: '定期检查',
    chiefIds: ['chief-003'],
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    frequency: '每周',
    status: '已生效',
    description: '检查入湖口水域、岸线及生态保护设施，核验前期问题整改保持情况。',
    createdBy: '陈志远',
    createdAt: '2026-11-26 16:40',
  },
  {
    id: 'JH-2026-010',
    name: '塔里木河阿拉尔段日常巡河',
    type: '日常检查',
    chiefIds: ['chief-002'],
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    frequency: '每周',
    status: '执行中',
    description: '检查行洪通道、沿河警示标识和重点取水口，关注管理范围内堆弃物。',
    createdBy: '李建军',
    createdAt: '2026-11-25 09:15',
  },
  {
    id: 'JH-2026-009',
    name: '孔雀河岸线环境专项巡查',
    type: '专项检查',
    chiefIds: ['chief-003'],
    startDate: '2026-12-05',
    endDate: '2026-12-25',
    frequency: '每月',
    status: '待执行',
    description: '复核岸线垃圾、违规堆放和水域秩序问题，完成后上传整改前后照片。',
    createdBy: '王海涛',
    createdAt: '2026-11-24 14:10',
  },
  {
    id: 'JH-2026-008',
    name: '艾比湖东岸冰情巡查',
    type: '定期检查',
    chiefIds: ['chief-004'],
    startDate: '2026-12-01',
    endDate: '2027-02-28',
    frequency: '每周',
    status: '已生效',
    description: '巡查近岸结冰、安全警示和人员活动情况，异常情况及时上报。',
    createdBy: '张晓明',
    createdAt: '2026-11-23 11:30',
  },
  {
    id: 'JH-2026-007',
    name: '金沟河支渠闸口巡查',
    type: '日常检查',
    chiefIds: ['chief-005'],
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    frequency: '每半个月',
    status: '草稿',
    description: '检查闸口、渠道及计量设施运行情况，核实是否存在违规取水。',
    createdBy: '周立强',
    createdAt: '2026-11-22 17:05',
  },
]

const plans = ref<PatrolPlan[]>(initialPlanDrafts.map(createPlanFromDraft))

const planMetrics = computed<MetricCard[]>(() => {
  const workOrders = plans.value.flatMap((plan) => plan.workOrders)
  return [
    {
      label: '计划总数',
      value: String(plans.value.length),
      unit: '项',
      note: `覆盖 ${new Set(plans.value.flatMap((plan) => plan.chiefIds)).size} 名河湖长`,
      tone: 'teal',
      icon: 'task',
    },
    {
      label: '执行中',
      value: String(plans.value.filter((plan) => plan.status === '执行中').length),
      unit: '项',
      note: '按计划持续生成工单',
      tone: 'amber',
      icon: 'chart',
    },
    {
      label: '已生成工单',
      value: String(workOrders.length),
      unit: '个',
      note: `已执行 ${workOrders.filter((order) => order.status === '已执行').length} 个`,
      tone: 'green',
      icon: 'check',
    },
    {
      label: '待执行工单',
      value: String(workOrders.filter((order) => order.status === '待执行').length),
      unit: '个',
      note: '按计划日期自动排期',
      tone: 'teal',
      icon: 'issue',
    },
  ]
})

const metrics = computed(() =>
  module.value === 'plans' ? planMetrics.value : metricsByModule[module.value],
)

const issues = ref<PatrolIssue[]>([
  {
    id: 'GD-2026-018',
    name: '玛纳斯河石河子段岸坡垃圾',
    category: '乱堆',
    target: '玛纳斯河 / 石河子段',
    reporter: '陈志远',
    foundAt: '2026-12-09 10:20',
    severity: '一般',
    status: '确认是问题',
    description: '重点岸段发现一处岸坡生活垃圾，经属地核实属于河道管理范围内乱堆问题。',
    attachments: issueAttachments,
  },
  {
    id: 'GD-2026-017',
    name: '特克斯河责任片区违规采砂',
    category: '乱采',
    target: '特克斯河 / 责任片区',
    reporter: '李建军',
    foundAt: '2026-12-08 16:35',
    severity: '一般',
    status: '待确认',
    description: '巡查发现河道管理范围内有采砂设备和作业痕迹，待属地核查采砂许可及作业范围。',
  },
  {
    id: 'GD-2026-016',
    name: '博斯腾湖入湖口违规圈占水域',
    category: '乱占',
    target: '博斯腾湖 / 主湖片',
    reporter: '王海涛',
    foundAt: '2026-12-08 11:12',
    severity: '较重',
    status: '确认是问题',
    description: '入湖口局部水域设置围网圈占水面，经核实未取得相关审批手续。',
  },
  {
    id: 'GD-2026-015',
    name: '塔里木河阿拉尔段临河临时看护房',
    category: '乱建',
    target: '塔里木河 / 阿拉尔段',
    reporter: '李建军',
    foundAt: '2026-12-07 15:48',
    severity: '较重',
    status: '确认不是问题',
    description: '现场核查为已备案的临时看护设施，位于河道管理范围外，不属于乱建问题。',
  },
  {
    id: 'GD-2026-014',
    name: '团结排碱沟闸口渗漏',
    category: '其他',
    target: '团结排碱沟 / 下游段',
    reporter: '赵刚',
    foundAt: '2026-12-06 09:26',
    severity: '紧急',
    status: '待确认',
    description: '闸口侧墙存在渗水痕迹，尚需判断是否为结构性渗漏，待管理单位现场复核。',
  },
])

const filteredPlans = computed(() => {
  const keyword = searchText.value.trim().toLowerCase()
  return plans.value.filter((plan) => {
    const matchesKeyword =
      !keyword ||
      [
        plan.id,
        plan.name,
        plan.target,
        plan.owner,
        plan.type,
        plan.chiefName,
        plan.startDate,
        plan.endDate,
      ].some((value) =>
        value.toLowerCase().includes(keyword),
      )
    const matchesStatus = statusFilter.value === '全部状态' || plan.status === statusFilter.value
    return matchesKeyword && matchesStatus
  })
})

const selectedPlanChiefs = computed(() =>
  planForm.value.chiefIds
    .map((chiefId) => chiefEntries.find((chief) => chief.id === chiefId))
    .filter((chief): chief is ChiefEntry => Boolean(chief)),
)

const selectedChiefDivision = computed(
  () =>
    adminDivisionOptions.find((option) => option.id === selectedChiefDivisionId.value) ??
    adminDivisionOptions[0],
)

const availablePlanChiefs = computed(() => {
  const division = selectedChiefDivision.value
  if (!division) return chiefEntries
  return chiefEntries.filter((chief) => {
    const chiefPath = chief.region.split(' / ').map((item) => item.trim())
    const matchesDivision =
      division.path[0] === '兵团直属'
        ? chief.region === '兵团直属'
        : division.path.every((segment, index) => chiefPath[index] === segment)
    return matchesDivision && chiefLevelRank[chief.level] >= chiefLevelRank[division.level]
  })
})

const chiefDraftEntries = computed(() =>
  chiefDraftIds.value
    .map((chiefId) => chiefEntries.find((chief) => chief.id === chiefId))
    .filter((chief): chief is ChiefEntry => Boolean(chief)),
)

const planCreatorTitle = computed(() => (editingPlanId.value ? '编辑巡河计划' : '新增巡河计划'))

const previewScheduleDates = computed(() =>
  generateScheduleDates(
    planForm.value.startDate,
    planForm.value.endDate,
    planForm.value.frequency,
  ),
)

const previewExecutedCount = computed(
  () =>
    previewScheduleDates.value.filter((scheduledDate) => getScheduledStatus(scheduledDate) === '已执行')
      .length * selectedPlanChiefs.value.length,
)

const previewWorkOrderCount = computed(
  () => previewScheduleDates.value.length * selectedPlanChiefs.value.length,
)

const nextPlanId = computed(() => {
  const maxSequence = plans.value.reduce((max, plan) => {
    const sequence = Number(plan.id.split('-').at(-1))
    return Number.isFinite(sequence) ? Math.max(max, sequence) : max
  }, 0)
  return `JH-2026-${String(maxSequence + 1).padStart(3, '0')}`
})

const visibleWorkOrders = computed(() => {
  if (!workOrderPlan.value) return []
  if (workOrderStatusFilter.value === '全部') return workOrderPlan.value.workOrders
  return workOrderPlan.value.workOrders.filter(
    (workOrder) => workOrder.status === workOrderStatusFilter.value,
  )
})

const planWorkOrderCount = (plan: PatrolPlan, status: WorkOrderFilter = '全部') =>
  status === '全部'
    ? plan.workOrders.length
    : plan.workOrders.filter((workOrder) => workOrder.status === status).length

const planStatusFromDates = (startDate: string, endDate: string): PlanStatus => {
  const today = new Date()
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  if (parseDate(startDate) > todayStart) return '待执行'
  if (parseDate(endDate) < todayStart) return '已生效'
  return '执行中'
}

const formatCreatedAt = () => {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hour = String(now.getHours()).padStart(2, '0')
  const minute = String(now.getMinutes()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day} ${hour}:${minute}`
}

const openPlanCreator = () => {
  editingPlanId.value = null
  planForm.value = createPlanForm()
  planFormError.value = ''
  planCreatorOpen.value = true
}

const openPlanEditor = (plan: PatrolPlan) => {
  if (plan.createdBy !== currentUserName) return
  editingPlanId.value = plan.id
  planForm.value = {
    name: plan.name,
    type: plan.type,
    chiefIds: [...plan.chiefIds],
    startDate: plan.startDate,
    endDate: plan.endDate,
    frequency: plan.frequency,
    description: plan.description,
  }
  planFormError.value = ''
  planCreatorOpen.value = true
}

const closePlanCreator = () => {
  planCreatorOpen.value = false
  chiefSelectorOpen.value = false
  planFormError.value = ''
  editingPlanId.value = null
}

const openChiefSelector = () => {
  chiefDraftIds.value = [...planForm.value.chiefIds]
  const firstChief = chiefEntries.find((chief) => chief.id === planForm.value.chiefIds[0])
  const firstDivision = firstChief?.region.split(' / ')[0] ?? adminDivisionOptions[0]?.id ?? ''
  selectedChiefDivisionId.value =
    adminDivisionOptions.find((option) => option.id === firstDivision)?.id ??
    adminDivisionOptions[0]?.id ??
    ''
  chiefSelectorOpen.value = true
}

const closeChiefSelector = () => {
  chiefSelectorOpen.value = false
}

const toggleChiefDraft = (chiefId: string) => {
  chiefDraftIds.value = chiefDraftIds.value.includes(chiefId)
    ? chiefDraftIds.value.filter((id) => id !== chiefId)
    : [...chiefDraftIds.value, chiefId]
}

const confirmChiefSelector = () => {
  planForm.value.chiefIds = [...chiefDraftIds.value]
  chiefSelectorOpen.value = false
}

const canManagePlan = (plan: PatrolPlan) => plan.createdBy === currentUserName

const requestDeletePlan = (plan: PatrolPlan) => {
  if (canManagePlan(plan)) deletingPlan.value = plan
}

const confirmDeletePlan = () => {
  if (!deletingPlan.value) return
  plans.value = plans.value.filter((plan) => plan.id !== deletingPlan.value?.id)
  const deletedName = deletingPlan.value.name
  deletingPlan.value = null
  showToast(`计划“${deletedName}”已删除`)
}

const submitPlan = () => {
  const name = planForm.value.name.trim()
  if (!name) {
    planFormError.value = '请填写巡河任务名称'
    return
  }
  if (!planForm.value.chiefIds.length) {
    planFormError.value = '请至少选择一名河湖长'
    return
  }
  if (!planForm.value.startDate || !planForm.value.endDate) {
    planFormError.value = '请选择巡河（湖）日期范围'
    return
  }
  if (parseDate(planForm.value.startDate) > parseDate(planForm.value.endDate)) {
    planFormError.value = '结束日期不能早于开始日期'
    return
  }
  if (!previewScheduleDates.value.length) {
    planFormError.value = '当前日期范围和频率无法生成工单'
    return
  }

  const existingPlan = editingPlanId.value
    ? plans.value.find((plan) => plan.id === editingPlanId.value)
    : undefined
  const draft: PlanDraft = {
    id: existingPlan?.id ?? nextPlanId.value,
    name,
    type: planForm.value.type,
    chiefIds: [...planForm.value.chiefIds],
    startDate: planForm.value.startDate,
    endDate: planForm.value.endDate,
    frequency: planForm.value.frequency,
    status: planStatusFromDates(planForm.value.startDate, planForm.value.endDate),
    description: planForm.value.description.trim() || '按计划开展巡河（湖）检查，发现问题及时登记处置。',
    createdBy: existingPlan?.createdBy ?? currentUserName,
    createdAt: existingPlan?.createdAt ?? formatCreatedAt(),
  }
  const plan = createPlanFromDraft(draft)
  if (existingPlan) {
    plans.value = plans.value.map((item) => (item.id === plan.id ? plan : item))
    showToast(`计划已更新，重新生成 ${plan.workOrders.length} 个工单`)
  } else {
    plans.value = [plan, ...plans.value]
    showToast(`计划已创建，自动生成 ${plan.workOrders.length} 个工单`)
  }
  closePlanCreator()
}

const openWorkOrders = (plan: PatrolPlan, status: WorkOrderFilter = '全部') => {
  workOrderPlan.value = plan
  workOrderStatusFilter.value = status
}

const filteredIssues = computed(() => {
  const keyword = searchText.value.trim().toLowerCase()
  return issues.value.filter((issue) => {
    const matchesKeyword =
      !keyword ||
      [issue.id, issue.name, issue.category, issue.target, issue.reporter].some((value) =>
        value.toLowerCase().includes(keyword),
      )
    const matchesStatus = statusFilter.value === '全部状态' || issue.status === statusFilter.value
    const matchesCategory =
      categoryFilter.value === '全部类型' || issue.category === categoryFilter.value
    return matchesKeyword && matchesStatus && matchesCategory
  })
})

const completionDonutStyle = computed(() => {
  const degree = completionSummary.rate * 3.6
  return {
    background: `conic-gradient(var(--water-primary) 0deg ${degree}deg, #e3edef ${degree}deg 360deg)`,
  }
})

const statusTone = (status: string) => {
  if (['已完成', '已执行', '已办结', '已生效', '已闭环', '确认不是问题'].includes(status)) {
    return 'good'
  }
  if (['待执行', '待确认', '草稿'].includes(status)) return 'warn'
  if (['已逾期', '逾期办结', '紧急', '确认是问题'].includes(status)) return 'danger'
  if (['执行中', '较重'].includes(status)) return 'active'
  return 'neutral'
}

const resetFilters = () => {
  searchText.value = ''
  statusFilter.value = '全部状态'
  categoryFilter.value = '全部类型'
}

const openIssue = (issue: PatrolIssue) => {
  selectedDetail.value = {
    issueId: issue.id,
    title: issue.name,
    status: issue.status,
    fields: [
      { label: '问题类型', value: issue.category },
      { label: '问题等级', value: issue.severity },
      { label: '所在河湖', value: issue.target },
      { label: '上报人员', value: issue.reporter },
      { label: '发现时间', value: issue.foundAt },
      { label: '问题描述', value: issue.description },
    ],
    attachments: issue.attachments ?? [],
  }
}

const updateIssueStatus = (status: IssueStatus) => {
  if (!selectedDetail.value) return
  const issue = issues.value.find((item) => item.id === selectedDetail.value?.issueId)
  if (!issue) return
  issue.status = status
  selectedDetail.value.status = status
  showToast(`${issue.name}已${status}`)
}

const showToast = (message: string) => {
  toastText.value = message
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    toastText.value = ''
  }, 2200)
}

const previewIssueAttachment = (attachment: IssueAttachment) => {
  const typeLabel =
    attachment.type === 'image' ? '图片预览' : attachment.type === 'video' ? '视频播放' : '音频播放'
  showToast(`${attachment.name} · ${typeLabel}`)
}

const exportCurrentModule = () => {
  showToast(`${pageConfig.value.exportLabel}任务已创建`)
}

onBeforeUnmount(() => {
  window.clearTimeout(toastTimer)
})
</script>

<template>
  <section class="patrol-ops-page">
    <header class="page-head">
      <div>
        <span class="eyebrow">巡河巡湖 / {{ pageConfig.title }}</span>
        <div class="title-line">
          <h1>{{ pageConfig.title }}</h1>
          <span class="title-note">{{ pageConfig.note }}</span>
        </div>
      </div>
      <div class="head-actions">
        <button type="button" class="date-range">
          <CalendarIcon />
          2026-12-01 至 2026-12-31
        </button>
        <button type="button" class="primary-action" @click="exportCurrentModule">
          <FileIcon />
          {{ pageConfig.exportLabel }}
        </button>
      </div>
    </header>

    <div v-if="module !== 'issues'" class="metric-grid">
      <article
        v-for="metric in metrics"
        :key="metric.label"
        class="metric-card"
        :class="`tone-${metric.tone}`"
      >
        <span class="metric-icon">
          <ChartBarIcon v-if="metric.icon === 'chart'" />
          <CheckCircleIcon v-else-if="metric.icon === 'check'" />
          <TaskIcon v-else-if="metric.icon === 'task'" />
          <ErrorCircleIcon v-else />
        </span>
        <span class="metric-copy">
          <small>{{ metric.label }}</small>
          <strong>{{ metric.value }}<i>{{ metric.unit }}</i></strong>
        </span>
        <span class="metric-note">{{ metric.note }}</span>
      </article>
    </div>

    <template v-if="module === 'stats'">
      <div class="ops-grid">
        <article class="ops-panel trend-panel">
          <header class="panel-head">
            <div>
              <strong>巡查完成趋势</strong>
              <small>近 6 个月计划完成率</small>
            </div>
            <span class="panel-meta">单位：%</span>
          </header>
          <div class="bar-chart">
            <div v-for="item in monthTrend" :key="item.month" class="bar-item">
              <span class="bar-value">{{ item.count }}</span>
              <div class="bar-track">
                <span class="bar-fill" :style="{ height: `${item.value}%` }"></span>
              </div>
              <small>{{ item.month }}</small>
            </div>
          </div>
          <footer class="chart-foot">
            <span><i class="legend-dot primary"></i>完成任务</span>
            <span>柱顶数字为当月完成工单数</span>
          </footer>
        </article>

        <article class="ops-panel">
          <header class="panel-head">
            <div>
              <strong>巡查类型分布</strong>
              <small>本月工单构成</small>
            </div>
            <span class="panel-total">42 项</span>
          </header>
          <div class="distribution-list">
            <div v-for="item in patrolDistribution" :key="item.label" class="distribution-row">
              <span class="distribution-dot" :class="item.tone"></span>
              <span class="distribution-name">{{ item.label }}</span>
              <div class="distribution-track">
                <span :class="item.tone" :style="{ width: `${item.rate}%` }"></span>
              </div>
              <strong>{{ item.count }}</strong>
            </div>
          </div>
          <div class="distribution-summary">
            <div>
              <strong>65%</strong>
              <span>问题工单来自日常巡河</span>
            </div>
            <div>
              <strong>2.4 天</strong>
              <span>平均办结时长</span>
            </div>
          </div>
        </article>
      </div>

      <article class="ops-panel ranking-panel">
        <header class="panel-head">
          <div>
            <strong>地区完成排行</strong>
            <small>按本月计划完成率排序</small>
          </div>
          <span class="panel-meta">共 5 个地区</span>
        </header>
        <div class="table-wrap">
          <table class="ops-table ranking-table">
            <thead>
              <tr>
                <th>排名</th>
                <th>行政区划</th>
                <th>计划数</th>
                <th>已完成</th>
                <th>完成率</th>
                <th>发现问题</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in divisionRanking" :key="row.division">
                <td><span class="rank-number">{{ String(index + 1).padStart(2, '0') }}</span></td>
                <td><strong class="division-name">{{ row.division }}</strong></td>
                <td>{{ row.plan }} 项</td>
                <td>{{ row.completed }} 项</td>
                <td>
                  <div class="table-progress">
                    <span><i :style="{ width: `${row.rate}%` }"></i></span>
                    <strong>{{ row.rate }}%</strong>
                  </div>
                </td>
                <td>{{ row.issues }} 项</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </template>

    <template v-else-if="module === 'completion'">
      <div class="ops-grid completion-grid">
        <article class="ops-panel">
          <header class="panel-head">
            <div>
              <strong>各师完成情况</strong>
              <small>本月已完成工单 / 计划工单</small>
            </div>
            <span class="panel-meta">完成率 {{ completionSummary.rate }}%</span>
          </header>
          <div class="division-progress-list">
            <div v-for="item in completionDivisions" :key="item.division" class="division-progress-row">
              <div class="division-progress-copy">
                <strong>{{ item.division }}</strong>
                <span>{{ item.completed }} / {{ item.total }} 项</span>
              </div>
              <div class="wide-progress">
                <span :style="{ width: `${item.rate}%` }"></span>
              </div>
              <strong class="division-rate">{{ item.rate }}%</strong>
            </div>
          </div>
        </article>

        <article class="ops-panel completion-rate-panel">
          <header class="panel-head">
            <div>
              <strong>按期完成率</strong>
              <small>本月已办结工单</small>
            </div>
          </header>
          <div class="completion-rate-body">
            <div class="rate-donut" :style="completionDonutStyle">
              <div>
                <strong>{{ completionSummary.onTimeRate }}%</strong>
                <span>按期完成</span>
              </div>
            </div>
            <div class="rate-legend">
              <span><i class="good"></i>按期完成 <strong>{{ completionSummary.onTime }}</strong></span>
              <span><i class="warn"></i>逾期办结 <strong>{{ completionSummary.overdue }}</strong></span>
              <span><i class="pending"></i>计划未完成 <strong>{{ completionSummary.total - completionSummary.completed }}</strong></span>
            </div>
          </div>
        </article>
      </div>

      <article class="ops-panel">
        <header class="panel-head">
          <div>
            <strong>近期办结工单</strong>
            <small>按办结时间倒序</small>
          </div>
          <span class="panel-meta">近 7 日 8 项</span>
        </header>
        <div class="table-wrap">
          <table class="ops-table completion-table">
            <thead>
              <tr>
                <th>工单编号</th>
                <th>工单名称</th>
                <th>行政区划</th>
                <th>执行人</th>
                <th>办结时间</th>
                <th>办理时长</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in recentCompleted" :key="row.id">
                <td><span class="mono">{{ row.id }}</span></td>
                <td><strong class="table-primary">{{ row.name }}</strong></td>
                <td>{{ row.division }}</td>
                <td>{{ row.executor }}</td>
                <td>{{ row.closedAt }}</td>
                <td>{{ row.duration }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </template>

    <article v-else-if="module === 'plans'" class="ops-panel">
      <div class="list-toolbar">
        <div class="list-title">
          <span><CalendarIcon /></span>
          <div>
            <strong>巡查计划台账</strong>
            <small>当前展示 {{ filteredPlans.length }} / {{ plans.length }} 项计划</small>
          </div>
        </div>
        <div class="list-actions">
          <button type="button" class="create-plan-action" @click="openPlanCreator">
            <AddIcon />
            新增巡河计划
          </button>
          <label class="list-search">
            <SearchIcon />
            <input v-model="searchText" type="search" placeholder="搜索计划名称、河湖长或任务类型" />
          </label>
          <select v-model="statusFilter" aria-label="按计划状态筛选">
            <option>全部状态</option>
            <option>执行中</option>
            <option>待执行</option>
            <option>已生效</option>
            <option>草稿</option>
          </select>
          <button type="button" class="reset-action" @click="resetFilters">重置</button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="ops-table plan-table">
          <thead>
            <tr>
              <th>序号</th>
              <th>计划编号</th>
              <th>计划名称</th>
              <th>任务类型</th>
              <th>河湖长</th>
              <th>巡查日期</th>
              <th>频率</th>
              <th>工单数量</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(plan, index) in filteredPlans" :key="plan.id">
              <td class="index-cell">{{ String(index + 1).padStart(2, '0') }}</td>
              <td><span class="mono">{{ plan.id }}</span></td>
              <td>
                <span class="plan-name-copy">
                  <strong>{{ plan.name }}</strong>
                  <small>{{ plan.description }}</small>
                </span>
              </td>
              <td><span class="task-type-tag">{{ plan.type }}</span></td>
              <td>
                <span class="table-stack">
                  <strong>{{ plan.chiefName }}</strong>
                  <small>{{ plan.owner }}</small>
                  <small class="submitter-line">提交人：{{ plan.createdBy }}</small>
                </span>
              </td>
              <td>
                <span class="plan-date-range">
                  <CalendarIcon />
                  {{ plan.startDate }} 至 {{ plan.endDate }}
                </span>
              </td>
              <td>{{ plan.frequency }}</td>
              <td>
                <div class="work-order-counts">
                  <button type="button" @click="openWorkOrders(plan, '全部')">
                    全部 <strong>{{ planWorkOrderCount(plan) }}</strong>
                  </button>
                  <button type="button" class="executed" @click="openWorkOrders(plan, '已执行')">
                    已执行 <strong>{{ planWorkOrderCount(plan, '已执行') }}</strong>
                  </button>
                  <button type="button" class="pending" @click="openWorkOrders(plan, '待执行')">
                    待执行 <strong>{{ planWorkOrderCount(plan, '待执行') }}</strong>
                  </button>
                </div>
              </td>
              <td>
                <span class="status-tag" :class="`tone-${statusTone(plan.status)}`">
                  {{ plan.status }}
                </span>
              </td>
              <td>
                <div v-if="canManagePlan(plan)" class="row-action-group">
                  <button type="button" class="row-action" @click="openPlanEditor(plan)">
                    <Edit1Icon />
                    编辑
                  </button>
                  <button
                    type="button"
                    class="row-action row-action-danger"
                    @click="requestDeletePlan(plan)"
                  >
                    <DeleteIcon />
                    删除
                  </button>
                </div>
                <span v-else class="action-locked" title="仅计划提交人可操作">—</span>
              </td>
            </tr>
            <tr v-if="!filteredPlans.length">
              <td colspan="10" class="empty-cell">未找到匹配的巡查计划</td>
            </tr>
          </tbody>
        </table>
      </div>
      <footer class="list-footer">
        <span>工单生成规则：按巡河（湖）频率和日期范围自动排期</span>
        <span>计划创建后自动生成工单并跟踪执行状态</span>
      </footer>
    </article>

    <article v-else class="ops-panel">
      <div class="list-toolbar">
        <div class="list-title">
          <span><ErrorCircleIcon /></span>
          <div>
            <strong>问题确认台账</strong>
            <small>当前展示 {{ filteredIssues.length }} / {{ issues.length }} 项问题</small>
          </div>
        </div>
        <div class="list-actions">
          <label class="list-search">
            <SearchIcon />
            <input v-model="searchText" type="search" placeholder="搜索工单、问题类型、河湖或上报人" />
          </label>
          <select v-model="categoryFilter" aria-label="按问题类型筛选">
            <option>全部类型</option>
            <option v-for="category in issueCategories" :key="category">{{ category }}</option>
          </select>
          <select v-model="statusFilter" aria-label="按问题状态筛选">
            <option>全部状态</option>
            <option>待确认</option>
            <option>确认是问题</option>
            <option>确认不是问题</option>
          </select>
          <button type="button" class="reset-action" @click="resetFilters">重置</button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="ops-table issue-table">
          <thead>
            <tr>
              <th>序号</th>
              <th>工单编号</th>
              <th>问题名称</th>
              <th>问题类型</th>
              <th>所在河湖</th>
              <th>上报人员</th>
              <th>发现时间</th>
              <th>等级</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(issue, index) in filteredIssues" :key="issue.id">
              <td class="index-cell">{{ String(index + 1).padStart(2, '0') }}</td>
              <td><span class="mono">{{ issue.id }}</span></td>
              <td>
                <button type="button" class="table-link" @click="openIssue(issue)">
                  {{ issue.name }}
                </button>
              </td>
              <td>{{ issue.category }}</td>
              <td>{{ issue.target }}</td>
              <td>{{ issue.reporter }}</td>
              <td>{{ issue.foundAt }}</td>
              <td>
                <span class="status-tag" :class="`tone-${statusTone(issue.severity)}`">
                  {{ issue.severity }}
                </span>
              </td>
              <td>
                <span class="status-tag" :class="`tone-${statusTone(issue.status)}`">
                  {{ issue.status }}
                </span>
              </td>
              <td>
                <button type="button" class="row-action" @click="openIssue(issue)">
                  查看
                  <ChevronRightIcon />
                </button>
              </td>
            </tr>
            <tr v-if="!filteredIssues.length">
              <td colspan="10" class="empty-cell">未找到匹配的巡河（湖）问题</td>
            </tr>
          </tbody>
        </table>
      </div>
      <footer class="list-footer">
        <span>确认流程：登记 / 待确认 / 确认结果 / 归档</span>
        <span>数据更新时间：2026-12-09 14:20</span>
      </footer>
    </article>

    <div v-if="planCreatorOpen" class="dialog-backdrop" @click.self="closePlanCreator">
      <div
        class="detail-dialog plan-dialog app-dialog"
        role="dialog"
        aria-modal="true"
        :aria-label="planCreatorTitle"
      >
        <header class="detail-head">
          <div>
            <span>{{ editingPlanId ?? nextPlanId }}</span>
            <h2>{{ planCreatorTitle }}</h2>
          </div>
          <button type="button" aria-label="关闭" @click="closePlanCreator">
            <CloseIcon />
          </button>
        </header>

        <form class="plan-form" @submit.prevent="submitPlan">
          <label class="plan-field full-field">
            <span>巡河任务名称 <b>*</b></span>
            <input v-model="planForm.name" type="text" placeholder="请输入巡河任务名称" />
          </label>

          <fieldset class="plan-field full-field">
            <legend>任务类型 <b>*</b></legend>
            <div class="choice-group">
              <label
                v-for="taskType in planTaskTypes"
                :key="taskType"
                class="choice-pill"
                :class="{ active: planForm.type === taskType }"
              >
                <input v-model="planForm.type" type="radio" name="plan-task-type" :value="taskType" />
                <span>{{ taskType }}</span>
              </label>
            </div>
          </fieldset>

          <div class="plan-field full-field">
            <span>选择河湖长 <b>*</b></span>
            <button type="button" class="chief-select-trigger" @click="openChiefSelector">
              <span v-if="!selectedPlanChiefs.length" class="chief-select-placeholder">
                请选择河湖长
              </span>
              <span v-else class="chief-select-tags">
                <span v-for="chief in selectedPlanChiefs" :key="chief.id" class="chief-select-tag">
                  {{ chief.name }}
                  <small>{{ chief.level }}</small>
                </span>
              </span>
              <span class="chief-select-count">已选 {{ selectedPlanChiefs.length }} 人</span>
            </button>
          </div>

          <div v-if="selectedPlanChiefs.length" class="chief-preview-list full-field">
            <div v-for="chief in selectedPlanChiefs" :key="chief.id" class="chief-preview">
              <span class="chief-avatar">{{ chief.name.slice(0, 1) }}</span>
              <div>
                <strong>{{ chief.name }} · {{ chief.level }}{{ chief.type }}</strong>
                <small>{{ chief.managedSections }}</small>
              </div>
            </div>
          </div>

          <label class="plan-field full-field">
            <span>巡河（湖）日期范围 <b>*</b></span>
            <div class="date-range-inputs">
              <input v-model="planForm.startDate" type="date" />
              <span>至</span>
              <input v-model="planForm.endDate" type="date" />
            </div>
          </label>

          <fieldset class="plan-field full-field">
            <legend>巡河（湖）频率 <b>*</b></legend>
            <div class="frequency-group">
              <label
                v-for="frequency in patrolFrequencies"
                :key="frequency"
                class="frequency-pill"
                :class="{ active: planForm.frequency === frequency }"
              >
                <input
                  v-model="planForm.frequency"
                  type="radio"
                  name="patrol-frequency"
                  :value="frequency"
                />
                <span>{{ frequency }}</span>
              </label>
            </div>
          </fieldset>

          <label class="plan-field full-field">
            <span>任务描述</span>
            <textarea
              v-model="planForm.description"
              rows="4"
              placeholder="填写巡查重点、问题处置要求或现场注意事项"
            ></textarea>
          </label>

          <div class="generation-preview full-field">
            <div class="generation-icon"><TaskIcon /></div>
            <div>
              <strong>预计自动生成 {{ previewWorkOrderCount }} 个工单</strong>
              <span>
                已执行 {{ previewExecutedCount }} 个 · 待执行
                {{ previewWorkOrderCount - previewExecutedCount }} 个
              </span>
            </div>
            <span class="generation-rule">
              {{ planForm.startDate || '开始日期' }} 至 {{ planForm.endDate || '结束日期' }} /
              {{ planForm.frequency }}
            </span>
          </div>

          <p v-if="planFormError" class="plan-form-error">{{ planFormError }}</p>

          <footer class="plan-form-foot full-field">
            <button type="button" class="secondary-action" @click="closePlanCreator">取消</button>
            <button type="submit" class="primary-action">
              <CheckCircleIcon />
              保存计划
            </button>
          </footer>
        </form>
      </div>
    </div>

    <div
      v-if="chiefSelectorOpen"
      class="dialog-backdrop chief-selector-backdrop"
      @click.self="closeChiefSelector"
    >
      <div class="detail-dialog chief-selector-dialog app-dialog" role="dialog" aria-modal="true">
        <header class="detail-head">
          <div>
            <span>计划责任人配置</span>
            <h2>选择河湖长</h2>
          </div>
          <button type="button" aria-label="关闭" @click="closeChiefSelector">
            <CloseIcon />
          </button>
        </header>

        <div class="chief-selector-body">
          <aside class="division-selector">
            <div class="division-selector-head">
              <strong>行政区划</strong>
              <small>{{ adminDivisionOptions.length }} 个节点</small>
            </div>
            <div class="division-tree">
              <button
                v-for="option in adminDivisionOptions"
                :key="option.id"
                type="button"
                :class="{ active: selectedChiefDivisionId === option.id }"
                :style="{ paddingLeft: `${12 + option.depth * 18}px` }"
                @click="selectedChiefDivisionId = option.id"
              >
                <span>{{ option.name }}</span>
                <small>{{ option.level }}</small>
              </button>
            </div>
          </aside>

          <section class="chief-option-panel">
            <header>
              <div>
                <strong>{{ selectedChiefDivision?.name }}</strong>
                <small>本级及下级河湖长</small>
              </div>
              <span>可选 {{ availablePlanChiefs.length }} 人</span>
            </header>
            <div class="chief-option-list">
              <label
                v-for="chief in availablePlanChiefs"
                :key="chief.id"
                class="chief-option"
                :class="{ selected: chiefDraftIds.includes(chief.id) }"
              >
                <input
                  type="checkbox"
                  :checked="chiefDraftIds.includes(chief.id)"
                  @change="toggleChiefDraft(chief.id)"
                />
                <span class="chief-avatar">{{ chief.name.slice(0, 1) }}</span>
                <span class="chief-option-copy">
                  <strong>{{ chief.name }}</strong>
                  <small>{{ chief.region }} / {{ chief.managedSections }}</small>
                </span>
                <span class="chief-level-tag">{{ chief.level }}{{ chief.type }}</span>
              </label>
              <div v-if="!availablePlanChiefs.length" class="chief-option-empty">
                当前行政区划暂无可选河湖长
              </div>
            </div>
          </section>
        </div>

        <footer class="detail-foot chief-selector-foot">
          <span>
            <UserIcon />
            已选 {{ chiefDraftEntries.length }} 人
            <template v-if="chiefDraftEntries.length">
              ：{{ chiefDraftEntries.map((chief) => chief.name).join('、') }}
            </template>
          </span>
          <div>
            <button type="button" class="secondary-action" @click="closeChiefSelector">取消</button>
            <button type="button" class="primary-action" @click="confirmChiefSelector">
              确定选择
            </button>
          </div>
        </footer>
      </div>
    </div>

    <div v-if="deletingPlan" class="dialog-backdrop" @click.self="deletingPlan = null">
      <div class="detail-dialog delete-plan-dialog app-dialog" role="alertdialog" aria-modal="true">
        <header class="detail-head">
          <div>
            <span>{{ deletingPlan.id }}</span>
            <h2>删除巡河计划</h2>
          </div>
          <button type="button" aria-label="关闭" @click="deletingPlan = null">
            <CloseIcon />
          </button>
        </header>
        <div class="delete-plan-body">
          <span class="delete-plan-icon"><DeleteIcon /></span>
          <div>
            <strong>确认删除该巡河计划？</strong>
            <p>{{ deletingPlan.name }}</p>
            <small>删除后，计划下已生成的 {{ deletingPlan.workOrders.length }} 个工单将同步移除。</small>
          </div>
        </div>
        <footer class="detail-foot">
          <span>提交人：{{ deletingPlan.createdBy }}</span>
          <div class="delete-plan-actions">
            <button type="button" class="secondary-action" @click="deletingPlan = null">取消</button>
            <button type="button" class="danger-action" @click="confirmDeletePlan">确认删除</button>
          </div>
        </footer>
      </div>
    </div>

    <div v-if="workOrderPlan" class="dialog-backdrop" @click.self="workOrderPlan = null">
      <div
        class="detail-dialog work-order-dialog app-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="计划工单"
      >
        <header class="detail-head">
          <div>
            <span>{{ workOrderPlan.id }}</span>
            <h2>{{ workOrderPlan.name }}</h2>
          </div>
          <button type="button" aria-label="关闭" @click="workOrderPlan = null">
            <CloseIcon />
          </button>
        </header>

        <div class="work-order-summary">
          <span><TaskIcon />{{ workOrderPlan.frequency }}</span>
          <span>{{ workOrderPlan.startDate }} 至 {{ workOrderPlan.endDate }}</span>
          <span>{{ workOrderPlan.chiefName }} / {{ workOrderPlan.target }}</span>
        </div>

        <div class="work-order-toolbar">
          <div class="work-order-tabs">
            <button
              v-for="filter in workOrderFilters"
              :key="filter"
              type="button"
              :class="{ active: workOrderStatusFilter === filter }"
              @click="workOrderStatusFilter = filter"
            >
              {{ filter }}
              <strong>{{ planWorkOrderCount(workOrderPlan, filter) }}</strong>
            </button>
          </div>
          <span>共 {{ visibleWorkOrders.length }} 个工单</span>
        </div>

        <div class="table-wrap work-order-table-wrap">
          <table class="ops-table work-order-table">
            <thead>
              <tr>
                <th>序号</th>
                <th>工单编号</th>
                <th>工单名称</th>
                <th>任务类型</th>
                <th>河湖长</th>
                <th>巡查日期</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(workOrder, index) in visibleWorkOrders" :key="workOrder.id">
                <td class="index-cell">{{ String(index + 1).padStart(2, '0') }}</td>
                <td><span class="mono">{{ workOrder.id }}</span></td>
                <td><strong class="table-primary">{{ workOrder.name }}</strong></td>
                <td><span class="task-type-tag">{{ workOrder.type }}</span></td>
                <td>{{ workOrder.chiefName }}</td>
                <td>{{ workOrder.scheduledDate }}</td>
                <td>
                  <span class="status-tag" :class="`tone-${statusTone(workOrder.status)}`">
                    {{ workOrder.status }}
                  </span>
                </td>
              </tr>
              <tr v-if="!visibleWorkOrders.length">
                <td colspan="7" class="empty-cell">当前状态下暂无工单</td>
              </tr>
            </tbody>
          </table>
        </div>

        <footer class="detail-foot">
          <span><CalendarIcon />工单按计划频率与日期范围自动生成</span>
          <button type="button" class="secondary-action" @click="workOrderPlan = null">关闭</button>
        </footer>
      </div>
    </div>

    <div v-if="selectedDetail" class="dialog-backdrop" @click.self="selectedDetail = null">
      <div
        class="detail-dialog issue-detail-dialog"
        role="dialog"
        aria-modal="true"
        :aria-label="selectedDetail.title"
      >
        <header class="detail-head">
          <div class="detail-heading">
            <div class="detail-title-line">
              <h2>{{ selectedDetail.title }}</h2>
              <span class="status-tag" :class="`tone-${statusTone(selectedDetail.status)}`">
                {{ selectedDetail.status }}
              </span>
            </div>
            <span class="detail-context"><LocationIcon />巡河巡湖业务台账</span>
          </div>
          <button type="button" aria-label="关闭" @click="selectedDetail = null">
            <CloseIcon />
          </button>
        </header>
        <dl class="detail-grid">
          <div v-for="field in selectedDetail.fields" :key="field.label">
            <dt>{{ field.label }}</dt>
            <dd>{{ field.value }}</dd>
          </div>
        </dl>
        <section v-if="selectedDetail.attachments?.length" class="issue-attachments">
          <header class="attachment-head">
            <div>
              <strong>现场附件</strong>
              <small>图片、视频与音频资料</small>
            </div>
            <span>共 {{ selectedDetail.attachments.length }} 个</span>
          </header>
          <div class="attachment-grid">
            <button
              v-for="attachment in selectedDetail.attachments"
              :key="attachment.id"
              type="button"
              class="attachment-card"
              :class="`attachment-${attachment.type}`"
              :aria-label="`预览${attachment.name}`"
              @click="previewIssueAttachment(attachment)"
            >
              <span v-if="attachment.type !== 'audio'" class="attachment-preview">
                <img :src="attachment.preview ?? issuePhotoPreview" :alt="attachment.name" />
                <span class="attachment-kind">
                  <ImageIcon v-if="attachment.type === 'image'" />
                  <VideoIcon v-else />
                  {{ attachment.type === 'image' ? '图片' : '视频' }}
                </span>
                <span v-if="attachment.duration" class="attachment-duration">
                  {{ attachment.duration }}
                </span>
                <span v-if="attachment.type === 'video'" class="attachment-play">
                  <PlayCircleIcon />
                </span>
              </span>
              <span v-else class="attachment-preview attachment-audio-preview">
                <span class="attachment-kind">
                  <SoundIcon />
                  音频
                </span>
                <span class="audio-disc"><SoundIcon /></span>
                <span class="audio-waveform" aria-hidden="true">
                  <i
                    v-for="(height, index) in audioWaveform"
                    :key="index"
                    :style="{ height: `${height}px` }"
                  ></i>
                </span>
                <span class="attachment-duration">{{ attachment.duration }}</span>
                <span class="attachment-play">
                  <PlayCircleIcon />
                </span>
              </span>
              <span class="attachment-body">
                <span class="attachment-file-icon">
                  <ImageIcon v-if="attachment.type === 'image'" />
                  <VideoIcon v-else-if="attachment.type === 'video'" />
                  <SoundIcon v-else />
                </span>
                <span class="attachment-copy">
                  <strong>{{ attachment.name }}</strong>
                  <small>
                    {{
                      attachment.type === 'audio'
                        ? 'MP3'
                        : attachment.type === 'video'
                          ? 'MP4'
                          : 'JPG'
                    }}
                    · {{ attachment.meta }}
                  </small>
                </span>
                <ChevronRightIcon />
              </span>
            </button>
          </div>
        </section>
        <footer class="detail-foot">
          <span><UserIcon />兵团河湖长制综合管理信息平台</span>
          <div class="issue-decision-actions">
            <button type="button" class="secondary-action" @click="selectedDetail = null">
              关闭
            </button>
            <button
              type="button"
              class="issue-confirm-action confirm-not-problem"
              :class="{ active: selectedDetail.status === '确认不是问题' }"
              :disabled="selectedDetail.status === '确认不是问题'"
              @click="updateIssueStatus('确认不是问题')"
            >
              <CheckCircleIcon />
              确认不是问题
            </button>
            <button
              type="button"
              class="issue-confirm-action confirm-problem"
              :class="{ active: selectedDetail.status === '确认是问题' }"
              :disabled="selectedDetail.status === '确认是问题'"
              @click="updateIssueStatus('确认是问题')"
            >
              <ErrorCircleIcon />
              确认是问题
            </button>
          </div>
        </footer>
      </div>
    </div>

    <div v-if="toastText" class="toast-message">{{ toastText }}</div>
  </section>
</template>

<style scoped>
.patrol-ops-page {
  position: relative;
  min-height: 100%;
  padding: 18px 20px 22px;
  background:
    linear-gradient(90deg, rgba(0, 103, 125, 0.018) 1px, transparent 1px),
    linear-gradient(rgba(0, 103, 125, 0.018) 1px, transparent 1px),
    #eaf1f4;
  background-size: 22px 22px;
}

.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 13px;
}

.eyebrow {
  display: block;
  color: var(--water-primary);
  font-size: 10px;
  font-weight: 600;
}

.title-line {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-top: 3px;
}

.title-line h1 {
  margin: 0;
  color: #17343c;
  font-size: 20px;
  font-weight: 650;
  letter-spacing: 0;
}

.title-note {
  color: #728188;
  font-size: 10px;
}

.head-actions,
.list-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.list-actions {
  min-width: 0;
  flex: 1;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.list-actions .create-plan-action,
.list-actions .reset-action,
.list-actions select,
.list-actions .list-search input {
  font-size: 14px;
}

.date-range,
.primary-action,
.reset-action,
.secondary-action,
.create-plan-action {
  display: inline-flex;
  height: 34px;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 11px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.date-range,
.secondary-action {
  border: 1px solid #c8d9de;
  color: #536970;
  background: rgba(255, 255, 255, 0.82);
}

.date-range svg,
.secondary-action svg {
  color: var(--water-primary);
  font-size: 14px;
}

.primary-action {
  border: 1px solid var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.primary-action:hover,
.create-plan-action:hover {
  border-color: var(--water-primary-hover);
  background: var(--water-primary-hover);
}

.create-plan-action {
  border: 1px solid var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.create-plan-action svg {
  font-size: 14px;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 9px;
  margin-bottom: 12px;
}

.metric-card {
  position: relative;
  display: grid;
  grid-template-columns: 38px minmax(0, 1fr);
  min-height: 76px;
  align-items: center;
  gap: 10px;
  padding: 10px 12px 11px;
  overflow: hidden;
  border: 1px solid #c9dbe0;
  border-radius: 4px;
  background: #fff;
}

.metric-card::before {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  height: 3px;
  content: "";
  background: var(--water-primary);
}

.metric-card.tone-green::before {
  background: var(--water-green);
}

.metric-card.tone-amber::before {
  background: #b88927;
}

.metric-card.tone-red::before {
  background: #c34a3d;
}

.metric-icon {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  border-radius: 4px;
  color: var(--water-primary);
  background: #e9f5f7;
  font-size: 18px;
}

.tone-green .metric-icon {
  color: var(--water-green);
  background: #eaf7f0;
}

.tone-amber .metric-icon {
  color: #9b711c;
  background: #fbf4e5;
}

.tone-red .metric-icon {
  color: #b14438;
  background: #fbeeec;
}

.metric-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.metric-copy small {
  color: #64777e;
  font-size: 10px;
}

.metric-copy strong {
  color: #17353d;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 22px;
  line-height: 1.05;
}

.metric-copy i {
  margin-left: 4px;
  color: #6f7e84;
  font-family: "Microsoft YaHei", sans-serif;
  font-size: 9px;
  font-style: normal;
  font-weight: 500;
}

.metric-note {
  position: absolute;
  right: 11px;
  bottom: 9px;
  color: #879399;
  font-size: 8px;
}

.ops-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(310px, 0.85fr);
  gap: 12px;
  margin-bottom: 12px;
}

.ops-panel {
  overflow: hidden;
  border: 1px solid #c6d9df;
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 7px 20px rgba(20, 55, 67, 0.045);
}

.panel-head {
  display: flex;
  min-height: 54px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 14px;
  border-bottom: 1px solid #d8e6ea;
  background: #fcfefe;
}

.panel-head > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.panel-head strong {
  color: #263f47;
  font-size: 13px;
}

.panel-head small,
.panel-meta {
  color: #819096;
  font-size: 9px;
}

.panel-total {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 11px;
  font-weight: 700;
}

.bar-chart {
  display: grid;
  height: 218px;
  grid-template-columns: repeat(6, minmax(34px, 1fr));
  align-items: end;
  gap: 18px;
  padding: 22px 22px 18px;
  background:
    repeating-linear-gradient(to top, transparent 0 43px, rgba(0, 103, 125, 0.08) 44px),
    #fff;
}

.bar-item {
  display: grid;
  height: 100%;
  grid-template-rows: 18px minmax(0, 1fr) 15px;
  align-items: end;
  justify-items: center;
  gap: 5px;
}

.bar-value {
  color: #58727a;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
}

.bar-track {
  position: relative;
  width: min(44px, 70%);
  height: 100%;
  overflow: hidden;
  border-radius: 3px 3px 0 0;
  background: #edf4f6;
}

.bar-fill {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  border-radius: 3px 3px 0 0;
  background: linear-gradient(180deg, #2f9fb6, var(--water-primary));
}

.bar-item:nth-child(5) .bar-fill {
  background: linear-gradient(180deg, #49b98c, #268d62);
}

.bar-item small {
  color: #7c8c92;
  font-size: 9px;
}

.chart-foot {
  display: flex;
  min-height: 38px;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 14px;
  border-top: 1px solid #e3ecef;
  color: #7e8d93;
  background: #f9fcfc;
  font-size: 9px;
}

.chart-foot span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.legend-dot {
  width: 7px;
  height: 7px;
  border-radius: 2px;
  background: var(--water-primary);
}

.distribution-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 24px 16px 21px;
}

.distribution-row {
  display: grid;
  grid-template-columns: 8px 72px minmax(0, 1fr) 24px;
  align-items: center;
  gap: 9px;
}

.distribution-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--water-primary);
}

.distribution-dot.green,
.distribution-track .green {
  background: var(--water-green);
}

.distribution-dot.amber,
.distribution-track .amber {
  background: #b88927;
}

.distribution-name {
  color: #51666d;
  font-size: 10px;
}

.distribution-track {
  height: 7px;
  overflow: hidden;
  border-radius: 8px;
  background: #e8eff1;
}

.distribution-track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--water-primary);
}

.distribution-row strong {
  color: #334a52;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 11px;
  text-align: right;
}

.distribution-summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-top: 1px solid #e2ebee;
  background: #f8fbfc;
}

.distribution-summary div {
  display: flex;
  min-height: 78px;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  padding: 10px 16px;
}

.distribution-summary div + div {
  border-left: 1px solid #e2ebee;
}

.distribution-summary strong {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 17px;
}

.distribution-summary span {
  color: #7c8b91;
  font-size: 8px;
}

.ranking-panel {
  margin-top: 0;
}

.table-wrap {
  width: 100%;
  overflow-x: auto;
}

.ops-table {
  width: 100%;
  min-width: 860px;
  border-collapse: collapse;
  table-layout: fixed;
}

.ops-table th {
  height: 43px;
  padding: 0 9px;
  border-bottom: 1px solid #cfe0e5;
  color: #52666d;
  background: #eaf5f8;
  font-size: 10px;
  font-weight: 600;
  text-align: left;
  white-space: nowrap;
}

.ops-table td {
  height: 49px;
  padding: 6px 9px;
  border-bottom: 1px solid #dfe9ec;
  color: #3b5058;
  background: #fff;
  font-size: 10px;
  vertical-align: middle;
}

.ops-table tbody tr:hover td {
  background: #f6fbfc;
}

.ranking-table th:first-child,
.ranking-table td:first-child {
  width: 64px;
  text-align: center;
}

.rank-number {
  color: #6c7e85;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10px;
}

.rank-number::before {
  color: var(--water-primary);
  content: "#";
}

.division-name,
.table-primary {
  color: #243f48;
  font-weight: 600;
}

.table-progress {
  display: flex;
  align-items: center;
  gap: 8px;
}

.table-progress > span {
  width: 130px;
  height: 6px;
  overflow: hidden;
  border-radius: 8px;
  background: #e3ecef;
}

.table-progress i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--water-primary);
}

.table-progress strong {
  color: #315761;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
}

.completion-grid {
  grid-template-columns: minmax(0, 1.35fr) minmax(320px, 0.75fr);
}

.division-progress-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px 16px;
}

.division-progress-row {
  display: grid;
  grid-template-columns: 118px minmax(0, 1fr) 48px;
  align-items: center;
  gap: 12px;
}

.division-progress-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.division-progress-copy strong {
  color: #40575f;
  font-size: 10px;
}

.division-progress-copy span {
  color: #89979c;
  font-size: 8px;
}

.wide-progress {
  height: 8px;
  overflow: hidden;
  border-radius: 8px;
  background: #e5edef;
}

.wide-progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #2b9cb5, var(--water-primary));
}

.division-rate {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10px;
  text-align: right;
}

.completion-rate-body {
  display: flex;
  min-height: 266px;
  align-items: center;
  justify-content: center;
  gap: 26px;
  padding: 20px 16px;
}

.rate-donut {
  display: grid;
  flex: 0 0 132px;
  width: 132px;
  height: 132px;
  place-items: center;
  border-radius: 50%;
}

.rate-donut > div {
  display: flex;
  width: 92px;
  height: 92px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #fff;
}

.rate-donut strong {
  color: #17353d;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 22px;
}

.rate-donut span {
  color: #77878d;
  font-size: 8px;
}

.rate-legend {
  display: flex;
  min-width: 120px;
  flex-direction: column;
  gap: 12px;
}

.rate-legend span {
  display: grid;
  grid-template-columns: 7px minmax(0, 1fr) auto;
  align-items: center;
  gap: 7px;
  color: #66787f;
  font-size: 9px;
}

.rate-legend i {
  width: 7px;
  height: 7px;
  border-radius: 2px;
}

.rate-legend i.good {
  background: var(--water-primary);
}

.rate-legend i.warn {
  background: #b88927;
}

.rate-legend i.pending {
  background: #d4dfe2;
}

.rate-legend strong {
  color: #314850;
  font-family: "Cascadia Mono", "Consolas", monospace;
}

.completion-table th:nth-child(2) {
  width: 26%;
}

.mono {
  color: #536b73;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
}

.list-toolbar {
  display: flex;
  min-height: 62px;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 10px 14px;
  border-bottom: 1px solid #d8e6ea;
  background: #fcfefe;
}

.list-title {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 9px;
}

.list-title > span {
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  border: 1px solid #c7e0e6;
  border-radius: 4px;
  color: var(--water-primary);
  background: #eef8fa;
  font-size: 16px;
}

.list-title > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.list-title strong {
  color: #263f47;
  font-size: 14px;
}

.list-title small {
  color: #819096;
  font-size: 12px;
}

.list-search {
  display: flex;
  width: 300px;
  height: 34px;
  align-items: center;
  gap: 6px;
  padding: 0 9px;
  border: 1px solid #c4d7dd;
  border-radius: 4px;
  color: #71838a;
  background: #f7fbfc;
}

.list-search svg {
  flex: 0 0 15px;
  font-size: 15px;
}

.list-search input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  color: #344b53;
  background: transparent;
  font-size: 14px;
}

.list-actions select {
  height: 34px;
  padding: 0 9px;
  border: 1px solid #c4d7dd;
  border-radius: 4px;
  outline: 0;
  color: #4e6269;
  background: #f7fbfc;
  font-size: 14px;
}

.reset-action {
  border: 1px solid #c8d9de;
  color: #5f737a;
  background: #f7fbfc;
}

.plan-table {
  min-width: 1280px;
}

.plan-table th,
.plan-table td {
  font-size: 14px;
}

.plan-table td {
  height: 66px;
}

.plan-table th:first-child,
.plan-table td:first-child,
.issue-table th:first-child,
.issue-table td:first-child {
  width: 54px;
  text-align: center;
}

.plan-table th:first-child,
.plan-table td:first-child {
  width: 48px;
}

.plan-table th:nth-child(2) {
  width: 110px;
}

.plan-table th:nth-child(3) {
  width: 220px;
}

.plan-table th:nth-child(4) {
  width: 84px;
}

.plan-table th:nth-child(5) {
  width: 130px;
}

.plan-table th:nth-child(6) {
  width: 200px;
}

.plan-table th:nth-child(7) {
  width: 72px;
}

.plan-table th:nth-child(8) {
  width: 210px;
}

.plan-table th:nth-child(9) {
  width: 60px;
}

.plan-table th:nth-child(10) {
  width: 140px;
}

.issue-table th:nth-child(3) {
  width: 190px;
}

.issue-table {
  min-width: 990px;
}

.issue-table th {
  height: 50px;
  font-size: 14px;
}

.issue-table td {
  height: 58px;
  padding: 9px 8px;
  font-size: 14px;
  line-height: 1.45;
}

.issue-table th:nth-child(1) {
  width: 48px;
}

.issue-table th:nth-child(2) {
  width: 112px;
}

.issue-table th:nth-child(4) {
  width: 70px;
}

.issue-table th:nth-child(5) {
  width: 140px;
}

.issue-table th:nth-child(6) {
  width: 72px;
}

.issue-table th:nth-child(7) {
  width: 120px;
}

.issue-table th:nth-child(8) {
  width: 58px;
}

.issue-table th:nth-child(9) {
  width: 104px;
}

.issue-table th:nth-child(10) {
  width: 58px;
}

.issue-table .mono,
.issue-table .index-cell,
.issue-table .table-link,
.issue-table .row-action {
  font-size: 14px;
}

.issue-table .table-link {
  overflow: visible;
  line-height: 1.45;
  text-overflow: clip;
  white-space: normal;
}

.issue-table .status-tag {
  height: 28px;
  padding: 0 9px;
  font-size: 13px;
  font-weight: 600;
}

.issue-table td:nth-child(8) .status-tag {
  min-width: 58px;
}

.issue-table td:nth-child(9) .status-tag {
  min-width: 100px;
}

.index-cell {
  color: #849298 !important;
  font-family: "Cascadia Mono", "Consolas", monospace;
}

.table-link {
  max-width: 100%;
  padding: 0;
  overflow: hidden;
  border: 0;
  color: #284650;
  background: transparent;
  font-size: 10px;
  font-weight: 600;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.table-link:hover {
  color: var(--water-primary);
}

.plan-name-copy,
.table-stack {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
  white-space: normal;
}

.plan-name-copy strong,
.plan-name-copy small,
.table-stack strong,
.table-stack small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plan-name-copy strong,
.table-stack strong {
  color: #29454d;
  font-size: 14px;
  font-weight: 600;
}

.plan-name-copy small,
.table-stack small {
  color: #87959a;
  font-size: 12px;
  font-weight: 400;
}

.plan-table .mono {
  font-size: 14px;
}

.submitter-line {
  color: #5d7b84 !important;
}

.task-type-tag {
  display: inline-flex;
  height: 25px;
  align-items: center;
  padding: 0 7px;
  border: 1px solid #c7dfe4;
  border-radius: 3px;
  color: #376771;
  background: #eef7f8;
  font-size: 12px;
  white-space: nowrap;
}

.plan-date-range {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #5c7178;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 13px;
  white-space: nowrap;
}

.plan-table td:nth-child(4),
.plan-table td:nth-child(6),
.plan-table td:nth-child(7),
.plan-table td:nth-child(9) {
  white-space: nowrap;
}

.plan-date-range svg {
  flex: 0 0 12px;
  color: var(--water-primary);
  font-size: 12px;
}

.work-order-counts {
  display: flex;
  align-items: center;
  gap: 3px;
  white-space: nowrap;
}

.work-order-counts button {
  display: inline-flex;
  height: 23px;
  align-items: center;
  gap: 3px;
  padding: 0 5px;
  border: 1px solid #bedce2;
  border-radius: 3px;
  color: #356b75;
  background: #f1f9fa;
  font-size: 12px;
}

.work-order-counts button:hover {
  border-color: var(--water-primary);
  background: #e7f5f7;
}

.work-order-counts button.executed {
  border-color: #c7e4d6;
  color: #25784f;
  background: #eff9f3;
}

.work-order-counts button.pending {
  border-color: #ead9b7;
  color: #946919;
  background: #fcf7eb;
}

.work-order-counts strong {
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 14px;
}

.status-tag {
  display: inline-flex;
  min-width: 48px;
  height: 21px;
  align-items: center;
  justify-content: center;
  padding: 0 7px;
  border: 1px solid #cdd9dd;
  border-radius: 11px;
  color: #66787f;
  background: #f2f6f7;
  font-size: 8px;
  white-space: nowrap;
}

.status-tag.tone-good {
  border-color: #c7e4d6;
  color: #25784f;
  background: #edf8f2;
}

.status-tag.tone-warn {
  border-color: #ead9b7;
  color: #946919;
  background: #fbf6e9;
}

.status-tag.tone-danger {
  border-color: #efcbc5;
  color: #b04438;
  background: #fcf0ee;
}

.status-tag.tone-active {
  border-color: #bcdde3;
  color: var(--water-primary);
  background: #edf7f9;
}

.row-action {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 0;
  border: 0;
  color: var(--water-primary);
  background: transparent;
  font-size: 14px;
  font-weight: 600;
}

.row-action svg {
  font-size: 14px;
}

.row-action:hover {
  color: var(--water-primary-hover);
}

.row-action-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.row-action-danger {
  color: #b4493e;
}

.row-action-danger:hover {
  color: #8f3028;
}

.action-locked {
  color: #9aa5a9;
  font-size: 14px;
}

.plan-table .status-tag,
.work-order-table .status-tag {
  min-width: 56px;
  height: 25px;
  font-size: 12px;
}

.empty-cell {
  height: 120px !important;
  color: #87959a !important;
  text-align: center;
}

.list-footer {
  display: flex;
  min-height: 35px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 13px;
  border-top: 1px solid #dce7ea;
  color: #7d8b91;
  background: #f7fafb;
  font-size: 8px;
}

.dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  padding: 18px;
  background: rgba(14, 32, 38, 0.42);
}

.detail-dialog {
  width: min(620px, 100%);
  overflow: hidden;
  border: 1px solid var(--water-line);
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 22px 60px rgba(9, 33, 42, 0.24);
}

.detail-head {
  display: flex;
  flex: 0 0 auto;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  padding: 17px 18px;
  border-bottom: 1px solid #dce8eb;
  background: #f6fbfc;
}

.detail-head span {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  font-weight: 600;
}

.detail-head h2 {
  margin: 4px 0 0;
  color: #1c3942;
  font-size: 17px;
  font-weight: 650;
}

.detail-head button {
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border: 1px solid #cfdee2;
  border-radius: 4px;
  color: #61747b;
  background: #fff;
}

.detail-summary {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 18px 0;
  color: #718289;
  font-size: 9px;
}

.detail-summary > span:last-child {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 9px;
  margin: 0;
  padding: 15px 18px 18px;
}

.detail-grid > div {
  display: flex;
  min-height: 60px;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  padding: 9px 11px;
  border: 1px solid #d7e4e7;
  border-radius: 4px;
  background: #f8fbfc;
}

.detail-grid > div:nth-last-child(-n + 2) {
  grid-column: 1 / -1;
}

.detail-grid dt {
  color: #809096;
  font-size: 9px;
}

.detail-grid dd {
  margin: 0;
  color: #2d444c;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.6;
}

.issue-detail-dialog {
  width: min(720px, 100%);
  max-height: calc(100vh - 36px);
  overflow-y: auto;
}

.issue-detail-dialog .detail-grid dt,
.issue-detail-dialog .detail-grid dd,
.issue-detail-dialog .detail-foot > span,
.issue-detail-dialog .secondary-action {
  font-size: 14px;
}

.issue-detail-dialog .detail-head {
  align-items: center;
}

.detail-heading {
  min-width: 0;
}

.detail-title-line {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.issue-detail-dialog .detail-title-line h2 {
  margin: 0;
  font-size: 20px;
  line-height: 1.35;
}

.issue-detail-dialog .detail-title-line .status-tag {
  height: 26px;
  padding: 0 9px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
}

.issue-detail-dialog .detail-context {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 6px;
  color: #72858c;
  font-family: inherit;
  font-size: 14px;
  font-weight: 400;
}

.issue-detail-dialog .detail-context svg {
  color: var(--water-primary);
  font-size: 14px;
}

.issue-detail-dialog .detail-grid > div {
  min-height: 68px;
}

.issue-attachments {
  padding: 0 18px 18px;
}

.attachment-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 9px;
}

.attachment-head > div {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.attachment-head strong {
  color: #29434b;
  font-size: 14px;
  font-weight: 650;
}

.attachment-head small,
.attachment-head > span {
  color: #7d8f95;
  font-size: 12px;
}

.attachment-head > span {
  padding: 3px 8px;
  border: 1px solid #d3e2e6;
  border-radius: 10px;
  background: #f4f9fa;
}

.attachment-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.attachment-card {
  min-width: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid #d3e1e5;
  border-radius: 6px;
  color: inherit;
  background: #fff;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    box-shadow 0.18s ease,
    transform 0.18s ease;
}

.attachment-card:hover {
  border-color: #8fc4ce;
  box-shadow: 0 7px 18px rgba(18, 73, 86, 0.12);
  transform: translateY(-1px);
}

.attachment-preview {
  position: relative;
  display: block;
  height: 100px;
  overflow: hidden;
  background: #dcebed;
}

.attachment-preview::after {
  position: absolute;
  inset: 0;
  content: "";
  pointer-events: none;
  background: linear-gradient(180deg, rgba(8, 29, 35, 0.06), rgba(8, 29, 35, 0.34));
}

.attachment-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.25s ease;
}

.attachment-card:hover .attachment-preview img {
  transform: scale(1.035);
}

.attachment-kind,
.attachment-duration,
.attachment-play {
  position: absolute;
  z-index: 1;
}

.attachment-kind {
  top: 8px;
  left: 8px;
  display: inline-flex;
  height: 22px;
  align-items: center;
  gap: 4px;
  padding: 0 6px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  color: #fff;
  background: rgba(13, 47, 57, 0.7);
  font-size: 11px;
  backdrop-filter: blur(3px);
}

.attachment-kind svg {
  font-size: 13px;
}

.attachment-duration {
  right: 7px;
  bottom: 7px;
  padding: 2px 5px;
  border-radius: 3px;
  color: #fff;
  background: rgba(11, 34, 41, 0.72);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10px;
  line-height: 1.4;
}

.attachment-play {
  top: 50%;
  left: 50%;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 34px;
  filter: drop-shadow(0 2px 6px rgba(4, 25, 31, 0.38));
  transform: translate(-50%, -50%);
}

.attachment-audio-preview {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 18px 12px 12px;
  background:
    radial-gradient(circle at 20% 32%, rgba(255, 255, 255, 0.2), transparent 30%),
    linear-gradient(135deg, #153f4a, #2d7885);
}

.attachment-audio-preview::after {
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.04), transparent 55%);
}

.audio-disc {
  display: grid;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 50%;
  color: #d8f5f8;
  background: rgba(255, 255, 255, 0.1);
  font-size: 17px;
}

.audio-waveform {
  display: flex;
  height: 36px;
  min-width: 0;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 3px;
  overflow: hidden;
}

.audio-waveform i {
  width: 3px;
  flex: 0 0 3px;
  border-radius: 3px;
  background: rgba(208, 245, 248, 0.84);
}

.attachment-audio-preview .attachment-play {
  top: 50%;
  right: 30px;
  left: auto;
  color: #e6fbfd;
  font-size: 22px;
  transform: translateY(-50%);
}

.attachment-audio-preview .attachment-duration {
  right: 7px;
  bottom: 7px;
  background: rgba(9, 40, 48, 0.44);
}

.attachment-body {
  display: grid;
  min-width: 0;
  grid-template-columns: 28px minmax(0, 1fr) 14px;
  align-items: center;
  gap: 8px;
  padding: 9px 10px 10px;
}

.attachment-file-icon {
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border: 1px solid #cbe0e5;
  border-radius: 4px;
  color: var(--water-primary);
  background: #eef7f9;
  font-size: 15px;
}

.attachment-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.attachment-copy strong,
.attachment-copy small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.attachment-copy strong {
  color: #304950;
  font-size: 14px;
  font-weight: 600;
}

.attachment-copy small {
  color: #819096;
  font-size: 12px;
}

.attachment-body > svg {
  color: #9babb0;
  font-size: 13px;
}

.detail-foot {
  display: flex;
  flex: 0 0 auto;
  min-height: 58px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 18px;
  border-top: 1px solid #dce8eb;
  background: #f6fafb;
}

.detail-foot > span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #839198;
  font-size: 14px;
}

.issue-decision-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex-wrap: wrap;
}

.issue-confirm-action {
  display: inline-flex;
  height: 36px;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 0 11px;
  border: 1px solid;
  border-radius: 4px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  transition:
    color 0.18s ease,
    border-color 0.18s ease,
    background 0.18s ease,
    box-shadow 0.18s ease;
}

.issue-confirm-action svg {
  font-size: 16px;
}

.confirm-not-problem {
  border-color: #b9ddca;
  color: #26764f;
  background: #f1faf5;
}

.confirm-not-problem:hover,
.confirm-not-problem.active {
  border-color: #4b9b71;
  color: #fff;
  background: #3e9165;
}

.confirm-problem {
  border-color: #e7c0ba;
  color: #aa4137;
  background: #fff5f3;
}

.confirm-problem:hover,
.confirm-problem.active {
  border-color: #b94e43;
  color: #fff;
  background: #b94e43;
}

.issue-confirm-action:disabled {
  cursor: default;
  opacity: 0.5;
}

.issue-confirm-action.active:disabled {
  opacity: 1;
  box-shadow: 0 3px 9px rgba(35, 74, 84, 0.16);
}

.plan-dialog,
.work-order-dialog {
  display: flex;
  width: min(900px, calc(100vw - 36px));
  max-height: calc(100vh - 36px);
  flex-direction: column;
}

.plan-dialog,
.chief-selector-dialog,
.delete-plan-dialog {
  font-size: 14px;
}

.plan-form {
  display: grid;
  min-height: 0;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 16px;
  padding: 16px 18px 18px;
  overflow-y: auto;
}

.full-field {
  grid-column: 1 / -1;
}

.plan-field {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 7px;
  margin: 0;
  padding: 0;
  border: 0;
}

.plan-field > span,
.plan-field legend {
  padding: 0;
  color: #52676f;
  font-size: 14px;
  font-weight: 600;
}

.plan-field b {
  color: #bd4437;
}

.plan-field input,
.plan-field select,
.plan-field textarea {
  width: 100%;
  border: 1px solid #c8d8dd;
  border-radius: 4px;
  outline: 0;
  color: #263b43;
  background: #f8fbfc;
  font-family: inherit;
  font-size: 14px;
}

.plan-field input,
.plan-field select {
  height: 36px;
  padding: 0 10px;
}

.plan-field textarea {
  min-height: 88px;
  padding: 9px 10px;
  line-height: 1.6;
  resize: vertical;
}

.plan-field input:focus,
.plan-field select:focus,
.plan-field textarea:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
}

.choice-group,
.frequency-group {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.choice-pill,
.frequency-pill {
  position: relative;
  display: inline-flex;
  height: 32px;
  align-items: center;
  justify-content: center;
  padding: 0 13px;
  border: 1px solid #c9dade;
  border-radius: 4px;
  color: #5b7077;
  background: #f8fbfc;
  font-size: 14px;
  cursor: pointer;
}

.choice-pill input,
.frequency-pill input {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}

.choice-pill:hover,
.frequency-pill:hover {
  border-color: #8dbfc9;
  color: #24616c;
}

.choice-pill.active,
.frequency-pill.active {
  border-color: var(--water-primary);
  color: var(--water-primary);
  background: #eaf6f8;
  box-shadow: inset 0 0 0 1px rgba(0, 103, 125, 0.08);
  font-weight: 600;
}

.chief-select-trigger {
  position: relative;
  display: flex;
  width: 100%;
  min-height: 42px;
  align-items: center;
  gap: 10px;
  padding: 5px 38px 5px 10px;
  overflow: hidden;
  border: 1px solid #c8d8dd;
  border-radius: 4px;
  color: #4d636a;
  background: #f8fbfc;
  font-size: 14px;
  text-align: left;
}

.chief-select-trigger::after {
  position: absolute;
  top: 50%;
  right: 15px;
  width: 7px;
  height: 7px;
  border-right: 1px solid #60757c;
  border-bottom: 1px solid #60757c;
  content: "";
  transform: translateY(-70%) rotate(45deg);
}

.chief-select-trigger:hover {
  border-color: #8dbfc9;
  background: #f4fafb;
}

.chief-select-placeholder {
  color: #91a0a5;
}

.chief-select-tags {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-wrap: wrap;
  gap: 5px;
}

.chief-select-tag {
  display: inline-flex;
  height: 26px;
  align-items: center;
  gap: 4px;
  padding: 0 8px;
  border: 1px solid #bedde2;
  border-radius: 3px;
  color: #315f68;
  background: #eaf6f8;
  font-size: 14px;
  white-space: nowrap;
}

.chief-select-tag small {
  color: #71868c;
}

.chief-select-count {
  margin-left: auto;
  color: #7a8b91;
  font-size: 14px;
  white-space: nowrap;
}

.chief-preview-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.chief-preview {
  display: flex;
  min-height: 60px;
  align-items: center;
  gap: 10px;
  padding: 8px 11px;
  border: 1px solid #d3e3e6;
  border-radius: 4px;
  background: #f7fbfc;
}

.chief-avatar {
  display: grid;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  place-items: center;
  border-radius: 50%;
  color: #fff;
  background: var(--water-primary);
  font-size: 12px;
  font-weight: 600;
}

.chief-preview > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.chief-preview strong {
  color: #2b454d;
  font-size: 14px;
}

.chief-preview small {
  overflow: hidden;
  color: #7c8c92;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.date-range-inputs {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 9px;
}

.date-range-inputs > span {
  color: #819096;
  font-size: 14px;
}

.generation-preview {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  padding: 11px 12px;
  border: 1px solid #bfdde2;
  border-radius: 4px;
  background:
    linear-gradient(90deg, rgba(0, 103, 125, 0.045), transparent 55%),
    #f6fbfc;
}

.generation-icon {
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  border-radius: 4px;
  color: var(--water-primary);
  background: #e5f3f6;
  font-size: 16px;
}

.generation-preview > div:nth-child(2) {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.generation-preview strong {
  color: #24424a;
  font-size: 14px;
}

.generation-preview span {
  color: #74858b;
  font-size: 12px;
}

.generation-rule {
  color: #547078 !important;
  font-family: "Cascadia Mono", "Consolas", monospace;
  white-space: nowrap;
}

.plan-form-error {
  grid-column: 1 / -1;
  margin: -5px 0 0;
  padding: 8px 10px;
  border: 1px solid #efcbc5;
  border-radius: 4px;
  color: #ac3f34;
  background: #fcf1ef;
  font-size: 14px;
}

.plan-form-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 2px;
}

.chief-selector-backdrop {
  z-index: 110;
}

.chief-selector-dialog {
  display: flex;
  width: min(860px, calc(100vw - 36px));
  max-height: calc(100vh - 36px);
  flex-direction: column;
}

.chief-selector-body {
  display: grid;
  min-height: 0;
  flex: 1;
  grid-template-columns: 230px minmax(0, 1fr);
  overflow: hidden;
}

.division-selector {
  display: flex;
  min-height: 0;
  flex-direction: column;
  border-right: 1px solid #dce8eb;
  background: #f7fafb;
}

.division-selector-head {
  display: flex;
  min-height: 48px;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 13px;
  border-bottom: 1px solid #dce8eb;
}

.division-selector-head strong {
  color: #2d464e;
  font-size: 14px;
}

.division-selector-head small {
  color: #89979c;
  font-size: 12px;
}

.division-tree {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  padding: 8px;
  overflow-y: auto;
}

.division-tree button {
  display: flex;
  min-height: 34px;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border: 1px solid transparent;
  border-radius: 4px;
  color: #50666d;
  background: transparent;
  font-size: 14px;
  text-align: left;
}

.division-tree button:hover {
  background: #edf6f8;
}

.division-tree button.active {
  border-color: #b9dbe1;
  color: var(--water-primary);
  background: #e7f4f6;
  font-weight: 600;
}

.division-tree button small {
  color: #8c999e;
  font-size: 12px;
  white-space: nowrap;
}

.chief-option-panel {
  display: flex;
  min-width: 0;
  min-height: 0;
  flex-direction: column;
}

.chief-option-panel > header {
  display: flex;
  min-height: 48px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 14px;
  border-bottom: 1px solid #dce8eb;
}

.chief-option-panel > header > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.chief-option-panel > header strong {
  color: #29434b;
  font-size: 14px;
}

.chief-option-panel > header small,
.chief-option-panel > header > span {
  color: #819096;
  font-size: 12px;
}

.chief-option-list {
  display: flex;
  min-height: 260px;
  max-height: min(56vh, 460px);
  flex: 1;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  overflow-y: auto;
}

.chief-option {
  display: grid;
  grid-template-columns: 18px 36px minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid #d6e3e6;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
}

.chief-option:hover {
  border-color: #a9cdd4;
  background: #f8fcfc;
}

.chief-option.selected {
  border-color: #8fc3cd;
  background: #eff9fa;
  box-shadow: inset 3px 0 0 var(--water-primary);
}

.chief-option input {
  width: 16px;
  height: 16px;
  accent-color: var(--water-primary);
}

.chief-option-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.chief-option-copy strong {
  color: #29434b;
  font-size: 14px;
}

.chief-option-copy small {
  overflow: hidden;
  color: #7b8d93;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chief-level-tag {
  display: inline-flex;
  height: 26px;
  align-items: center;
  padding: 0 8px;
  border: 1px solid #c7dfe4;
  border-radius: 3px;
  color: #376771;
  background: #eef7f8;
  font-size: 13px;
  white-space: nowrap;
}

.chief-option-empty {
  display: grid;
  min-height: 220px;
  place-items: center;
  color: #89979c;
}

.chief-selector-foot > div,
.delete-plan-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.delete-plan-dialog {
  width: min(480px, calc(100vw - 36px));
}

.delete-plan-body {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 20px 18px;
}

.delete-plan-icon {
  display: grid;
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  place-items: center;
  border-radius: 50%;
  color: #b4493e;
  background: #fcf0ee;
  font-size: 19px;
}

.delete-plan-body > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
}

.delete-plan-body strong {
  color: #314850;
  font-size: 14px;
}

.delete-plan-body p {
  margin: 0;
  color: #284650;
  font-weight: 600;
}

.delete-plan-body small {
  color: #7d8d93;
  line-height: 1.6;
}

.danger-action {
  display: inline-flex;
  height: 34px;
  align-items: center;
  justify-content: center;
  padding: 0 12px;
  border: 1px solid #b4493e;
  border-radius: 4px;
  color: #fff;
  background: #b4493e;
  font-weight: 600;
}

.danger-action:hover {
  border-color: #96362d;
  background: #96362d;
}

.work-order-summary {
  display: flex;
  flex: 0 0 auto;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 18px;
  padding: 11px 18px;
  border-bottom: 1px solid #dce8eb;
  color: #6d8087;
  background: #fbfdfe;
  font-size: 9px;
}

.work-order-summary span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.work-order-summary svg {
  color: var(--water-primary);
  font-size: 13px;
}

.work-order-toolbar {
  display: flex;
  flex: 0 0 auto;
  min-height: 52px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 18px;
  border-bottom: 1px solid #dce8eb;
  background: #fff;
}

.work-order-tabs {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.work-order-tabs button {
  display: inline-flex;
  height: 28px;
  align-items: center;
  gap: 5px;
  padding: 0 9px;
  border: 1px solid transparent;
  border-radius: 4px;
  color: #61767d;
  background: transparent;
  font-size: 9px;
}

.work-order-tabs button strong {
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
}

.work-order-tabs button:hover {
  background: #f0f7f8;
}

.work-order-tabs button.active {
  border-color: #bcdde3;
  color: var(--water-primary);
  background: #eaf6f8;
  font-weight: 600;
}

.work-order-toolbar > span {
  color: #819096;
  font-size: 9px;
}

.work-order-table-wrap {
  min-height: 0;
  max-height: min(58vh, 560px);
  overflow: auto;
  border-bottom: 1px solid #dce8eb;
}

.work-order-table {
  min-width: 780px;
}

.work-order-table th {
  position: sticky;
  top: 0;
  z-index: 1;
}

.work-order-table th:first-child,
.work-order-table td:first-child {
  width: 48px;
  text-align: center;
}

.work-order-table th:nth-child(2) {
  width: 112px;
}

.work-order-table th:nth-child(3) {
  width: 30%;
}

.work-order-table th:nth-child(4) {
  width: 78px;
}

.work-order-table th:nth-child(5) {
  width: 85px;
}

.work-order-table th:nth-child(6) {
  width: 104px;
}

.work-order-table th:nth-child(7) {
  width: 66px;
}

.toast-message {
  position: fixed;
  top: 78px;
  left: 50%;
  z-index: 120;
  padding: 10px 16px;
  border: 1px solid #acd3da;
  border-radius: 4px;
  color: #174851;
  background: #effafc;
  box-shadow: 0 10px 26px rgba(20, 55, 67, 0.15);
  font-size: 11px;
  transform: translateX(-50%);
}

@media (max-width: 1180px) {
  .metric-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .ops-grid,
  .completion-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .patrol-ops-page {
    padding: 14px 12px 18px;
  }

  .page-head,
  .list-toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .head-actions,
  .list-actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .list-actions {
    justify-content: flex-start;
  }

  .list-search {
    width: 100%;
  }

  .metric-grid {
    grid-template-columns: 1fr;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .detail-grid > div:nth-last-child(-n + 2) {
    grid-column: auto;
  }

  .issue-detail-dialog {
    width: 100%;
    max-height: calc(100vh - 24px);
  }

  .issue-detail-dialog .detail-foot {
    align-items: flex-start;
    flex-direction: column;
  }

  .issue-decision-actions {
    width: 100%;
    justify-content: flex-start;
  }

  .issue-confirm-action {
    flex: 1;
  }

  .attachment-grid {
    grid-template-columns: 1fr;
  }

  .plan-dialog,
  .work-order-dialog {
    width: 100%;
    max-height: calc(100vh - 24px);
  }

  .plan-form {
    grid-template-columns: 1fr;
    padding: 14px;
  }

  .full-field,
  .plan-form-error {
    grid-column: auto;
  }

  .date-range-inputs {
    grid-template-columns: 1fr;
  }

  .date-range-inputs > span {
    text-align: center;
  }

  .generation-preview {
    grid-template-columns: 34px minmax(0, 1fr);
  }

  .generation-rule {
    grid-column: 1 / -1;
    white-space: normal;
  }

  .chief-preview-list {
    grid-template-columns: 1fr;
  }

  .chief-selector-dialog {
    width: 100%;
  }

  .chief-selector-body {
    grid-template-columns: 1fr;
    overflow-y: auto;
  }

  .division-selector {
    max-height: 230px;
    border-right: 0;
    border-bottom: 1px solid #dce8eb;
  }

  .chief-option-list {
    max-height: none;
  }

  .chief-option {
    grid-template-columns: 18px 36px minmax(0, 1fr);
  }

  .chief-level-tag {
    grid-column: 2 / -1;
    justify-self: start;
  }

  .work-order-toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .work-order-tabs {
    width: 100%;
  }

  .work-order-tabs button {
    flex: 1;
    justify-content: center;
  }

  .completion-rate-body {
    flex-direction: column;
  }
}
</style>
