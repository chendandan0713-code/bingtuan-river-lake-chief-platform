<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  AddIcon,
  CalendarIcon,
  ChartBarIcon,
  CheckCircleIcon,
  CloseIcon,
  DeleteIcon,
  Edit1Icon,
  ErrorCircleIcon,
  FileIcon,
  ImageIcon,
  MapIcon,
  SearchIcon,
  SoundIcon,
  TaskIcon,
  UserIcon,
  VideoIcon,
} from 'tdesign-icons-vue-next'
import AdministrativeDivisionTreeSelect from '@/components/AdministrativeDivisionTreeSelect.vue'
import TablePagination from '@/components/TablePagination.vue'
import { useTablePagination } from '@/composables/useTablePagination'
import {
  chiefEntries,
  chiefLevels,
  lakeEntries,
  riverEntries,
  type ChiefEntry,
  type ChiefLevel,
} from '@/data/platform'
import {
  BINGTUAN_CORPS,
  emptyAdministrativeDivisionFilter,
  formatAdministrativeDivision,
  matchesAdministrativeDivision,
  parseAdministrativeDivision,
  type AdministrativeDivision,
  type AdministrativeDivisionFilter,
} from '@/utils/administrativeDivision'
import issuePhotoPreview from '@/assets/rivers/river-manas.jpg'

type PatrolModule = 'stats' | 'completion' | 'plans' | 'issues'
type MetricTone = 'teal' | 'green' | 'amber' | 'red'
type MetricIcon = 'chart' | 'check' | 'task' | 'issue'
type PlanTaskType = '日常检查' | '临时检查'
type PatrolFrequency = '每天' | '每周' | '每月' | '每季度' | '每半年' | '每年'
type PlanStatus = '待执行' | '执行中' | '已完成' | '生效中'
type WorkOrderStatus = '已执行' | '待执行'
type WorkOrderFilter = '全部' | WorkOrderStatus
type ProblemCategory = '乱占' | '乱采' | '乱堆' | '乱建' | '其他'
type IssueStatus =
  | '待提交'
  | '待确认'
  | '待河湖长复核'
  | '确认是问题'
  | '处置中'
  | '已完成'
  | '非问题办结'

interface MetricCard {
  label: string
  value: string
  unit: string
  note: string
  tone: MetricTone
  icon: MetricIcon
}

interface PatrolSituationMetric {
  label: string
  value: string
  unit: string
  note: string
  tone: 'blue' | 'green' | 'orange' | 'violet' | 'rose'
  icon: 'calendar' | 'task' | 'chart' | 'check' | 'people' | 'map'
}

interface PatrolSituationGroup {
  title: string
  caption: string
  tone: 'blue' | 'green'
  metrics: PatrolSituationMetric[]
}

interface RegionPatrolStat {
  name: string
  path: string[]
  value: number
  peopleCount: number
  duration: number
  distance: number
  color: string
  children: RegionPatrolStat[]
}

type PatrolAnalyticsStatus = '待执行' | '执行中' | '已完成' | '已逾期'
type PatrolAnalyticsMethod =
  | '日常工单'
  | '自主巡河(湖)'
  | '临时工单(紧急突发情况)'
  | '其他工单'

interface PatrolStatsWorkOrder {
  id: string
  name: string
  target: string
  division: string
  executor: string
  patrolMethod: PatrolAnalyticsMethod
  patrolTime: string
  duration: number
  distance: number
  status: PatrolAnalyticsStatus
}

interface IssueCategoryStat {
  label: ProblemCategory
  total: number
  handled: number
  pending: number
  handledPercent: number
  color: string
}

interface PatrolPlan {
  id: string
  name: string
  target: string
  owner: string
  type: PlanTaskType
  chiefLevel?: ChiefLevel
  chiefIds: string[]
  chiefName: string
  startDate: string
  endDate: string
  frequency: PatrolFrequency
  scheduleDay?: number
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

interface PlanWorkUnit {
  key: string
  chiefId: string
  chiefName: string
  target: string
  division: string
  orderLabel: string
}

interface PatrolIssue {
  id: string
  issueNo: string
  workOrderNo: string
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

interface SelectedDetail {
  issueId: string
  title: string
  status: string
  issueNo: string
  category: string
  workOrderNo: string
  patrolTime: string
  patrolPerson: string
  riverName: string
  description: string
  attachments?: IssueAttachment[]
}

type IssueWorkflowState = 'complete' | 'current' | 'pending'

interface IssueWorkflowMeta {
  label: string
  value: string
}

interface IssueWorkflowStep {
  key: string
  title: string
  state: IssueWorkflowState
  metas: IssueWorkflowMeta[]
}

interface IssueWorkflowView {
  label: string
  tone: 'problem' | 'non-problem' | 'pending'
  steps: IssueWorkflowStep[]
}

interface IssueAttachmentGroup {
  type: IssueAttachment['type']
  label: string
  items: IssueAttachment[]
}

interface IssueForm {
  name: string
  category: ProblemCategory
  target: string
  reporter: string
  foundAt: string
  severity: PatrolIssue['severity']
  description: string
}

interface PlanDraft {
  id: string
  name: string
  type: PlanTaskType
  chiefLevel?: ChiefLevel
  chiefIds: string[]
  startDate: string
  endDate: string
  frequency: PatrolFrequency
  scheduleDay?: number
  status: PlanStatus
  description: string
  createdBy: string
  createdAt: string
}

interface PlanForm {
  name: string
  type: PlanTaskType
  chiefLevel: ChiefLevel
  chiefIds: string[]
  startDate: string
  endDate: string
  frequency: PatrolFrequency
  scheduleDay: number
  description: string
}

interface PatrolCompletionRecord {
  id: string
  year: string
  quarter: number
  person: string
  division: string
  target: string
  completed: boolean
}

interface CompletionQuarterStat {
  completed: number
  incomplete: number
}

interface CompletionStatRow {
  id: string
  level: '合计' | '兵团' | '师' | '团' | '连'
  label: string
  quarters: CompletionQuarterStat[]
}

const planTaskTypes: PlanTaskType[] = ['日常检查', '临时检查']
const patrolFrequencies: PatrolFrequency[] = [
  '每天',
  '每周',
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

const resolveChiefWaterUnits = (chief: ChiefEntry): PlanWorkUnit[] => {
  const waterUnits = chief.managedWaterIds.flatMap((waterId) => {
    const water =
      riverEntries.find((entry) => entry.id === waterId) ??
      lakeEntries.find((entry) => entry.id === waterId)
    if (!water) return []
    const sectionName =
      water.sectionName ?? (water.type === '河流' ? '重点河段' : '主体湖区')
    return [{
      key: `water:${water.id}`,
      chiefId: chief.id,
      chiefName: chief.name,
      target: `${water.name} / ${sectionName}`,
      division: water.division,
      orderLabel: water.name,
    }]
  })

  if (waterUnits.length) return waterUnits
  return [{
    key: `chief:${chief.id}`,
    chiefId: chief.id,
    chiefName: chief.name,
    target: chief.managedSections,
    division: chief.region,
    orderLabel: chief.managedSections.split('、')[0] || chief.name,
  }]
}

const resolvePlanChiefs = (
  plan: Pick<PlanDraft, 'type' | 'chiefLevel' | 'chiefIds'>,
): ChiefEntry[] => {
  const manualChiefs = plan.chiefIds
    .map((chiefId) => chiefEntries.find((entry) => entry.id === chiefId))
    .filter((chief): chief is ChiefEntry => Boolean(chief))

  if (plan.type !== '日常检查') return manualChiefs
  const level = plan.chiefLevel ?? manualChiefs[0]?.level
  return level ? chiefEntries.filter((chief) => chief.level === level) : []
}

const resolvePlanWorkUnits = (
  plan: Pick<PlanDraft, 'type' | 'chiefLevel' | 'chiefIds'>,
): PlanWorkUnit[] => {
  const chiefs = resolvePlanChiefs(plan)
  if (plan.type === '日常检查') {
    const units = new Map<string, PlanWorkUnit>()
    chiefs.flatMap(resolveChiefWaterUnits).forEach((unit) => {
      if (!units.has(unit.key)) units.set(unit.key, unit)
    })
    return Array.from(units.values())
  }

  return chiefs.map((chief) => ({
    key: `chief:${chief.id}`,
    chiefId: chief.id,
    chiefName: chief.name,
    target: chief.managedSections,
    division: chief.region,
    orderLabel: chief.name,
  }))
}

const chiefRegions = Array.from(new Set(chiefEntries.map((chief) => chief.region)))
const issueCategories: ProblemCategory[] = ['乱占', '乱采', '乱堆', '乱建', '其他']
const createIssueAttachments = (key: string): IssueAttachment[] => [
  {
    id: `${key}-image-01`,
    type: 'image',
    name: '现场照片01.jpg',
    meta: '1.8 MB',
    preview: issuePhotoPreview,
  },
  {
    id: `${key}-image-02`,
    type: 'image',
    name: '现场照片02.jpg',
    meta: '1.6 MB',
    preview: issuePhotoPreview,
  },
  {
    id: `${key}-image-03`,
    type: 'image',
    name: '现场照片03.jpg',
    meta: '2.1 MB',
    preview: issuePhotoPreview,
  },
  {
    id: `${key}-video-01`,
    type: 'video',
    name: '巡查录像01.mp4',
    meta: '8.6 MB',
    duration: '00:32',
    preview: issuePhotoPreview,
  },
  {
    id: `${key}-audio-01`,
    type: 'audio',
    name: '现场录音01.mp3',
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

const getDefaultScheduleDay = (frequency: PatrolFrequency, dateValue: string) => {
  const date = parseDate(dateValue)
  if (Number.isNaN(date.getTime())) return 1
  if (frequency === '每周') return date.getDay() === 0 ? 7 : date.getDay()
  if (frequency === '每月') return Math.min(date.getDate(), 30)
  return 1
}

const alignScheduleStart = (
  date: Date,
  frequency: PatrolFrequency,
  scheduleDay?: number,
) => {
  if (frequency === '每周' && scheduleDay) {
    const currentDay = date.getDay() === 0 ? 7 : date.getDay()
    const offset = (scheduleDay - currentDay + 7) % 7
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset)
  }
  if (frequency === '每月' && scheduleDay) {
    const targetDay = Math.min(
      scheduleDay,
      new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate(),
    )
    if (date.getDate() <= targetDay) {
      return new Date(date.getFullYear(), date.getMonth(), targetDay)
    }
    return new Date(
      date.getFullYear(),
      date.getMonth() + 1,
      Math.min(scheduleDay, new Date(date.getFullYear(), date.getMonth() + 2, 0).getDate()),
    )
  }
  return date
}

const advanceScheduleDate = (
  date: Date,
  frequency: PatrolFrequency,
  scheduleDay?: number,
) => {
  if (frequency === '每天') return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
  if (frequency === '每周') return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 7)
  if (frequency === '每月') {
    if (!scheduleDay) return addMonthsClamped(date, 1)
    const nextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 1)
    const targetDay = Math.min(
      scheduleDay,
      new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate(),
    )
    return new Date(nextMonth.getFullYear(), nextMonth.getMonth(), targetDay)
  }
  if (frequency === '每季度') return addMonthsClamped(date, 3)
  if (frequency === '每半年') return addMonthsClamped(date, 6)
  return addMonthsClamped(date, 12)
}

const generateScheduleDates = (
  startDate: string,
  endDate: string,
  frequency: PatrolFrequency,
  scheduleDay?: number,
) => {
  if (!startDate || !endDate) return []
  const start = parseDate(startDate)
  const end = parseDate(endDate)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return []

  const dates: string[] = []
  let current = alignScheduleStart(start, frequency, scheduleDay)
  while (current <= end && dates.length < 366) {
    dates.push(formatDateValue(current))
    current = advanceScheduleDate(current, frequency, scheduleDay)
  }
  return dates
}

const getScheduledStatus = (scheduledDate: string): WorkOrderStatus => {
  const today = new Date()
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return parseDate(scheduledDate) < todayStart ? '已执行' : '待执行'
}

const resolvePlanStatus = (
  workOrders: PatrolWorkOrder[],
  emptyStatus: PlanStatus = '生效中',
): PlanStatus => {
  if (!workOrders.length) return emptyStatus
  const executedCount = workOrders.filter((order) => order.status === '已执行').length
  if (executedCount === workOrders.length) return '已完成'
  if (executedCount === 0) return '生效中'
  return '执行中'
}

const buildPlanWorkOrders = (
  planId: string,
  draft: PlanDraft,
  statusMode: 'scheduled' | 'pending' = 'scheduled',
) => {
  const scheduleDates = generateScheduleDates(
    draft.startDate,
    draft.endDate,
    draft.frequency,
    draft.scheduleDay,
  )
  const workUnits = resolvePlanWorkUnits(draft)
  return scheduleDates.flatMap((scheduledDate, dateIndex) =>
    workUnits.map((unit, unitIndex) => ({
      id: `XH-${planId.replace('JH-', '')}-${scheduledDate.replaceAll('-', '')}-${String(unitIndex + 1).padStart(2, '0')}`,
      planId,
      name: `${draft.name}（${unit.orderLabel}·第 ${dateIndex + 1} 次）`,
      type: draft.type,
      chiefName: unit.chiefName,
      target: unit.target,
      scheduledDate,
      status:
        statusMode === 'pending'
          ? '待执行'
          : getScheduledStatus(scheduledDate),
    })),
  )
}

const createPlanFromDraft = (
  draft: PlanDraft,
  statusMode: 'scheduled' | 'pending' = 'scheduled',
): PatrolPlan => {
  const chiefs = resolvePlanChiefs(draft)
  const workUnits = resolvePlanWorkUnits(draft)
  const target = Array.from(new Set(workUnits.map((unit) => unit.target))).join('、')
  const owner = Array.from(new Set(workUnits.map((unit) => unit.division))).join('、')
  const workOrders =
    draft.status === '待执行'
      ? []
      : buildPlanWorkOrders(draft.id, draft, statusMode)
  return {
    id: draft.id,
    name: draft.name,
    target,
    owner,
    type: draft.type,
    chiefLevel: draft.chiefLevel,
    chiefIds: chiefs.map((chief) => chief.id),
    chiefName:
      draft.type === '日常检查' && draft.chiefLevel
        ? `${draft.chiefLevel}自动匹配`
        : chiefs.map((chief) => chief.name).join('、'),
    startDate: draft.startDate,
    endDate: draft.endDate,
    frequency: draft.frequency,
    scheduleDay: draft.scheduleDay,
    status:
      draft.status === '待执行'
        ? '待执行'
        : resolvePlanStatus(workOrders),
    description: draft.description,
    createdBy: draft.createdBy,
    createdAt: draft.createdAt,
    workOrders,
  }
}

const route = useRoute()
const searchText = ref('')
const statusFilter = ref('全部状态')
const planTypeFilter = ref<PlanTaskType | '全部任务类型'>('全部任务类型')
const categoryFilter = ref<ProblemCategory | '全部类型'>('全部类型')
const appliedSearchText = ref('')
const appliedStatusFilter = ref('全部状态')
const appliedPlanTypeFilter = ref<PlanTaskType | '全部任务类型'>('全部任务类型')
const appliedCategoryFilter = ref<ProblemCategory | '全部类型'>('全部类型')
const selectedDetail = ref<SelectedDetail | null>(null)
const planCreatorOpen = ref(false)
const editingPlanId = ref<string | null>(null)
const planFormError = ref('')
const chiefSelectorOpen = ref(false)
const chiefDivisionFilter = ref<AdministrativeDivision>({
  corps: BINGTUAN_CORPS,
  ...emptyAdministrativeDivisionFilter(),
})
const chiefSearchText = ref('')
const chiefLevelFilter = ref<ChiefLevel | '全部级别'>('全部级别')
const chiefDraftIds = ref<string[]>([])
const deletingPlan = ref<PatrolPlan | null>(null)
const workOrderPlan = ref<PatrolPlan | null>(null)
const workOrderStatusFilter = ref<WorkOrderFilter>('全部')
const issueEditorOpen = ref(false)
const editingIssueId = ref('')
const issueEditorError = ref('')
const toastText = ref('')
let toastTimer: number | undefined

const issueForm = reactive<IssueForm>({
  name: '',
  category: '其他',
  target: '',
  reporter: '',
  foundAt: '',
  severity: '一般',
  description: '',
})

const createPlanForm = (): PlanForm => ({
  name: '',
  type: '日常检查',
  chiefLevel: '兵团级',
  chiefIds: chiefEntries[0] ? [chiefEntries[0].id] : [],
  startDate: '2026-12-10',
  endDate: '2026-12-31',
  frequency: '每周',
  scheduleDay: getDefaultScheduleDay('每周', '2026-12-10'),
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
      note: '按兵团、师、团、连四级汇总巡查完成情况',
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
    { label: '生效中', value: '8', unit: '项', note: '持续执行中', tone: 'green', icon: 'check' },
    { label: '河湖覆盖率', value: '76', unit: '%', note: '重点河湖 38 个', tone: 'teal', icon: 'issue' },
  ],
  issues: [
    { label: '问题总数', value: '18', unit: '项', note: '本月累计', tone: 'teal', icon: 'issue' },
    { label: '待确认', value: '3', unit: '项', note: '待属地核实', tone: 'red', icon: 'task' },
    { label: '待河湖长复核', value: '5', unit: '项', note: '等待河湖长复核', tone: 'amber', icon: 'chart' },
    { label: '处置中', value: '7', unit: '项', note: '进入问题处置流程', tone: 'green', icon: 'check' },
  ],
}


const statsPatrolWorkOrders: PatrolStatsWorkOrder[] = [
  {
    id: 'XH-2026-021',
    name: '玛纳斯河冬季岸线巡查',
    target: '玛纳斯河 / 石河子段',
    division: '第八师 / 143团 / 3连',
    executor: '陈志远',
    patrolMethod: '日常工单',
    patrolTime: '2026-12-15 08:35',
    duration: 1.2,
    distance: 4.8,
    status: '已完成',
  },
  {
    id: 'XH-2026-020',
    name: '塔里木河阿拉尔段日常巡河',
    target: '塔里木河干流 / 阿拉尔段',
    division: '第一师 / 12团 / 8连',
    executor: '李建军',
    patrolMethod: '自主巡河(湖)',
    patrolTime: '2026-12-15 09:10',
    duration: 1.25,
    distance: 3.9,
    status: '执行中',
  },
  {
    id: 'XH-2026-019',
    name: '孔雀河岸线问题复核',
    target: '孔雀河 / 库尔勒垦区段',
    division: '第二师 / 29团 / 5连',
    executor: '王海涛',
    patrolMethod: '日常工单',
    patrolTime: '2026-12-15 10:00',
    duration: 1.5,
    distance: 5.2,
    status: '已完成',
  },
  {
    id: 'XH-2026-018',
    name: '艾比湖东岸冰情巡查',
    target: '艾比湖 / 东岸重点段',
    division: '第五师 / 90团 / 1连',
    executor: '张晓明',
    patrolMethod: '自主巡河(湖)',
    patrolTime: '2026-12-15 11:20',
    duration: 0.7,
    distance: 2.4,
    status: '执行中',
  },
  {
    id: 'XH-2026-017',
    name: '五家渠市滨河岸线巡查',
    target: '头屯河 / 五家渠市段',
    division: '第六师 / 102团 / 4连',
    executor: '马晓燕',
    patrolMethod: '日常工单',
    patrolTime: '2026-12-14 14:10',
    duration: 1,
    distance: 3.1,
    status: '已完成',
  },
  {
    id: 'XH-2026-016',
    name: '乌伦古湖冬季水环境巡查',
    target: '乌伦古湖 / 主体',
    division: '第十师 / 188团 / 2连',
    executor: '赵刚',
    patrolMethod: '临时工单(紧急突发情况)',
    patrolTime: '2026-12-14 15:00',
    duration: 1.08,
    distance: 1.6,
    status: '已完成',
  },
  {
    id: 'XH-2026-015',
    name: '金沟河支渠闸口巡查',
    target: '金沟河支渠 / 安集海段',
    division: '第八师 / 142团 / 6连',
    executor: '周立强',
    patrolMethod: '自主巡河(湖)',
    patrolTime: '2026-12-13 09:20',
    duration: 1.17,
    distance: 4.1,
    status: '已完成',
  },
  {
    id: 'XH-2026-014',
    name: '塔里木河源头段岸线巡查',
    target: '塔里木河 / 1团段',
    division: '第一师 / 1团 / 1连',
    executor: '王丽',
    patrolMethod: '日常工单',
    patrolTime: '2026-12-13 13:35',
    duration: 0.8,
    distance: 2.8,
    status: '已完成',
  },
  {
    id: 'XH-2026-013',
    name: '台特玛湖岸线环境巡查',
    target: '台特玛湖 / 22团段',
    division: '第二师 / 22团 / 11连',
    executor: '阿依古丽',
    patrolMethod: '日常工单',
    patrolTime: '2026-12-12 10:05',
    duration: 0.9,
    distance: 3.5,
    status: '已完成',
  },
  {
    id: 'XH-2026-012',
    name: '双河市生态岸线巡查',
    target: '博尔塔拉河 / 双河市段',
    division: '第五师 / 81团 / 2连',
    executor: '孙丽',
    patrolMethod: '自主巡河(湖)',
    patrolTime: '2026-12-12 16:15',
    duration: 1.1,
    distance: 3,
    status: '已完成',
  },
  {
    id: 'XH-2026-011',
    name: '玛纳斯河灌区渠首巡查',
    target: '玛纳斯河 / 144团段',
    division: '第八师 / 144团 / 4连',
    executor: '何强',
    patrolMethod: '临时工单(紧急突发情况)',
    patrolTime: '2026-12-11 11:10',
    duration: 0.65,
    distance: 2.2,
    status: '已完成',
  },
  {
    id: 'XH-2026-010',
    name: '猛进水库岸线巡查',
    target: '猛进水库 / 主坝段',
    division: '第六师 / 101团 / 2连',
    executor: '沈睿斌',
    patrolMethod: '日常工单',
    patrolTime: '2026-12-10 09:45',
    duration: 1.2,
    distance: 4,
    status: '已完成',
  },
  {
    id: 'XH-2026-009',
    name: '石河子市城区河段巡查',
    target: '玛纳斯河 / 石河子市城区段',
    division: '第八师 / 石河子市 / 东城街道',
    executor: '张玉杰',
    patrolMethod: '自主巡河(湖)',
    patrolTime: '2026-12-09 10:23',
    duration: 0.95,
    distance: 3.7,
    status: '已完成',
  },
  {
    id: 'XH-2026-008',
    name: '乌伦古湖入湖口巡查',
    target: '乌伦古湖 / 入湖口',
    division: '第十师 / 188团 / 2连',
    executor: '张建',
    patrolMethod: '日常工单',
    patrolTime: '2026-12-08 08:50',
    duration: 0.7,
    distance: 1.9,
    status: '已完成',
  },
  {
    id: 'XH-2026-007',
    name: '塔里木河阿拉尔灌区巡查',
    target: '塔里木河 / 阿拉尔灌区段',
    division: '第一师 / 12团 / 8连',
    executor: '刘新',
    patrolMethod: '自主巡河(湖)',
    patrolTime: '2026-12-07 13:10',
    duration: 1.3,
    distance: 4.4,
    status: '已完成',
  },
  {
    id: 'XH-2026-006',
    name: '金沟河支渠日常巡查',
    target: '金沟河支渠 / 142团段',
    division: '第八师 / 142团 / 6连',
    executor: '周立强',
    patrolMethod: '日常工单',
    patrolTime: '2026-12-06 14:20',
    duration: 1.05,
    distance: 3.6,
    status: '执行中',
  },
  {
    id: 'XH-2026-005',
    name: '博斯腾湖入湖口生态巡查',
    target: '博斯腾湖 / 主湖片',
    division: '第二师 / 27团 / 1连',
    executor: '王海涛',
    patrolMethod: '临时工单(紧急突发情况)',
    patrolTime: '2026-12-05 09:30',
    duration: 1.4,
    distance: 4.6,
    status: '已完成',
  },
  {
    id: 'XH-2026-004',
    name: '玛纳斯河月度岸线巡查',
    target: '玛纳斯河 / 北湖段',
    division: '第八师 / 143团 / 3连',
    executor: '陈志远',
    patrolMethod: '其他工单',
    patrolTime: '2026-11-28 15:20',
    duration: 1.15,
    distance: 4.2,
    status: '已完成',
  },
  {
    id: 'XH-2026-003',
    name: '阿拉尔市生态廊道巡查',
    target: '塔里木河 / 阿拉尔市段',
    division: '第一师 / 12团 / 8连',
    executor: '李建军',
    patrolMethod: '日常工单',
    patrolTime: '2026-11-15 10:40',
    duration: 1.35,
    distance: 4.7,
    status: '已完成',
  },
  {
    id: 'XH-2026-002',
    name: '双河市秋季岸线巡查',
    target: '博尔塔拉河 / 双河市段',
    division: '第五师 / 81团 / 2连',
    executor: '孙丽',
    patrolMethod: '自主巡河(湖)',
    patrolTime: '2026-10-03 09:15',
    duration: 1,
    distance: 3.3,
    status: '已完成',
  },
  {
    id: 'XH-2026-001',
    name: '孔雀河秋季巡查',
    target: '孔雀河 / 库尔勒垦区段',
    division: '第二师 / 29团 / 5连',
    executor: '王海涛',
    patrolMethod: '日常工单',
    patrolTime: '2026-09-12 14:00',
    duration: 1.1,
    distance: 3.8,
    status: '已完成',
  },
  {
    id: 'XH-2026-022',
    name: '石河子市冬季岸线临时巡查',
    target: '玛纳斯河 / 石河子市段',
    division: '第八师 / 石河子市 / 东城街道',
    executor: '张玉杰',
    patrolMethod: '临时工单(紧急突发情况)',
    patrolTime: '',
    duration: 0,
    distance: 0,
    status: '待执行',
  },
  {
    id: 'XH-2026-023',
    name: '乌伦古湖冰面设施复核',
    target: '乌伦古湖 / 西岸',
    division: '第十师 / 188团 / 2连',
    executor: '赵刚',
    patrolMethod: '日常工单',
    patrolTime: '2026-12-13 16:30',
    duration: 0.4,
    distance: 1.1,
    status: '已逾期',
  },
]

type StatsRangePreset = 'week' | 'month' | 'quarter' | 'half-year' | 'year' | 'custom'

const statsRangePresets: { key: StatsRangePreset; label: string }[] = [
  { key: 'week', label: '本周' },
  { key: 'month', label: '本月' },
  { key: 'quarter', label: '本季度' },
  { key: 'half-year', label: '半年' },
  { key: 'year', label: '本年度' },
]

const resolveStatsPresetStart = (preset: StatsRangePreset, end: Date) => {
  const start = new Date(end)
  start.setHours(0, 0, 0, 0)
  if (preset === 'week') {
    const mondayOffset = (start.getDay() + 6) % 7
    start.setDate(start.getDate() - mondayOffset)
  }
  if (preset === 'month') start.setDate(1)
  if (preset === 'quarter') {
    start.setMonth(Math.floor(start.getMonth() / 3) * 3, 1)
  }
  if (preset === 'half-year') {
    start.setMonth(start.getMonth() < 6 ? 0 : 6, 1)
  }
  if (preset === 'year') start.setMonth(0, 1)
  return start
}

const statsRangePreset = ref<StatsRangePreset>('week')
const statsStartDate = ref(formatDateValue(resolveStatsPresetStart('week', new Date())))
const statsEndDate = ref(formatDateValue(new Date()))

const applyStatsRangePreset = (preset: StatsRangePreset) => {
  const end = new Date()
  const start = resolveStatsPresetStart(preset, end)
  statsRangePreset.value = preset
  statsStartDate.value = formatDateValue(start)
  statsEndDate.value = formatDateValue(end)
}

const parseDateTime = (value: string) => new Date(value.replace(' ', 'T'))

const filteredStatsWorkOrders = computed(() => {
  const start = parseDate(statsStartDate.value)
  const end = parseDate(statsEndDate.value)
  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    start > end
  ) {
    return []
  }
  const endExclusive = new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1)
  return statsPatrolWorkOrders.filter((order) => {
    if (!order.patrolTime) return false
    const patrolDate = parseDateTime(order.patrolTime)
    return (
      !Number.isNaN(patrolDate.getTime()) &&
      patrolDate >= start &&
      patrolDate < endExclusive
    )
  })
})

const conductedStatsWorkOrders = computed(() =>
  filteredStatsWorkOrders.value.filter(
    (order) => order.status === '执行中' || order.status === '已完成',
  ),
)

const regionPatrolPalette = [
  '#22b8cf',
  '#51cf66',
  '#4dabf7',
  '#ffa94d',
  '#ff6b6b',
  '#9775fa',
  '#20c997',
  '#f783ac',
]

const buildRegionPatrolStats = (
  orders: PatrolStatsWorkOrder[],
  parentPath: string[] = [],
  inheritedColor = '',
): RegionPatrolStat[] => {
  const depth = parentPath.length
  const groups = new Map<string, PatrolStatsWorkOrder[]>()

  orders.forEach((order) => {
    const path = order.division.split(' / ').map((item) => item.trim())
    const segment = path[depth]
    if (!segment) return
    const current = groups.get(segment) ?? []
    current.push(order)
    groups.set(segment, current)
  })

  return Array.from(groups.entries())
    .map(([name, childOrders], index) => {
      const path = [...parentPath, name]
      const color =
        inheritedColor || regionPatrolPalette[index % regionPatrolPalette.length]
      const hasChildren = childOrders.some(
        (order) => order.division.split(' / ').length > path.length,
      )
      return {
        name,
        path,
        value: childOrders.length,
        peopleCount: new Set(childOrders.map((order) => order.executor)).size,
        duration: childOrders.reduce((total, order) => total + order.duration, 0),
        distance: childOrders.reduce((total, order) => total + order.distance, 0),
        color,
        children: hasChildren
          ? buildRegionPatrolStats(childOrders, path, color)
          : [],
      }
    })
    .sort((left, right) => right.value - left.value)
}

const regionPatrolStats = computed(() =>
  buildRegionPatrolStats(conductedStatsWorkOrders.value),
)
const selectedPatrolRegionPath = ref<string[]>(['第八师'])
const regionDetail = ref<RegionPatrolStat | null>(null)

const findPatrolRegionByPath = (
  regions: RegionPatrolStat[],
  path: string[],
): RegionPatrolStat | undefined => {
  if (!path.length) return undefined
  for (const region of regions) {
    if (region.path.join('/') === path.join('/')) return region
    const matchedChild = findPatrolRegionByPath(region.children, path)
    if (matchedChild) return matchedChild
  }
  return undefined
}

const patrolRegionTotal = computed(() =>
  regionPatrolStats.value.reduce((total, region) => total + region.value, 0),
)
const selectedPatrolRegion = computed<RegionPatrolStat | undefined>(() => {
  const matched = findPatrolRegionByPath(
    regionPatrolStats.value,
    selectedPatrolRegionPath.value,
  )
  return matched ?? regionPatrolStats.value[0]
})
const selectedPatrolRegionChildren = computed(
  () => selectedPatrolRegion.value?.children ?? [],
)
const selectedPatrolRegionMax = computed(() =>
  Math.max(...selectedPatrolRegionChildren.value.map((child) => child.value), 1),
)
const patrolRegionDonutSegments = computed(() => {
  let offset = 0
  const total = patrolRegionTotal.value || 1
  return regionPatrolStats.value.map((region) => {
    const percent = (region.value / total) * 100
    const segment = {
      ...region,
      percent,
      offset,
    }
    offset += percent
    return segment
  })
})

const selectPatrolRegion = (region: RegionPatrolStat) => {
  selectedPatrolRegionPath.value = [...region.path]
  regionDetail.value = region
}

const drillIntoPatrolRegion = (region: RegionPatrolStat) => {
  selectedPatrolRegionPath.value = [...region.path]
  regionDetail.value = region
}

const goToParentPatrolRegion = () => {
  if (selectedPatrolRegionPath.value.length <= 1) return
  selectedPatrolRegionPath.value = selectedPatrolRegionPath.value.slice(0, -1)
}

const closeRegionDetail = () => {
  regionDetail.value = null
}

const issueCategoryColors: Record<ProblemCategory, string> = {
  乱占: '#ff6b6b',
  乱采: '#51cf66',
  乱堆: '#ffa94d',
  乱建: '#4dabf7',
  其他: '#9775fa',
}
const issueCategoryStats = computed<IssueCategoryStat[]>(() =>
  issueCategories.map((label) => {
    const categoryIssues = issues.value.filter((issue) => issue.category === label)
    const handled = categoryIssues.filter(
      (issue) => issue.status === '已完成' || issue.status === '非问题办结',
    ).length
    return {
      label,
      total: categoryIssues.length,
      handled,
      pending: categoryIssues.length - handled,
      handledPercent: categoryIssues.length
        ? (handled / categoryIssues.length) * 100
        : 0,
      color: issueCategoryColors[label],
    }
  }),
)
const issueCategoryTotal = computed(() => issues.value.length)

const completionPersonSeeds = [
  { name: '陈志远', division: '兵团直属', target: '玛纳斯河' },
  { name: '陈晓东', division: '兵团直属', target: '博斯腾湖' },
  { name: '李建军', division: '第一师 / 1团 / 1连', target: '塔里木河干流' },
  { name: '张建', division: '第一师 / 12团 / 8连', target: '塔里木河干流' },
  { name: '王丽', division: '第一师 / 1团 / 1连', target: '塔里木河干流' },
  { name: '王海涛', division: '第二师 / 29团 / 5连', target: '孔雀河' },
  { name: '刘新', division: '第二师 / 29团 / 5连', target: '孔雀河' },
  { name: '赵刚', division: '第二师 / 22团 / 11连', target: '台特玛湖' },
  { name: '阿依古丽', division: '第二师 / 22团 / 11连', target: '台特玛湖' },
  { name: '张晓明', division: '第五师 / 90团 / 1连', target: '艾比湖' },
  { name: '马晓燕', division: '第五师 / 90团 / 1连', target: '老龙河' },
  { name: '孙丽', division: '第五师 / 90团 / 1连', target: '艾比湖' },
  { name: '周立强', division: '第八师 / 142团 / 6连', target: '金沟河支渠' },
  { name: '张玉杰', division: '第八师 / 142团 / 6连', target: '金沟河支渠' },
  { name: '沈睿斌', division: '第八师 / 143团 / 3连', target: '玛纳斯河' },
  { name: '何强', division: '第八师 / 143团 / 3连', target: '玛纳斯河' },
]

const completionRecords: PatrolCompletionRecord[] = ['2026', '2025'].flatMap(
  (year, yearIndex) =>
    completionPersonSeeds.flatMap((person, personIndex) =>
      [1, 2, 3, 4].map((quarter) => ({
        id: `completion-${year}-${personIndex}-${quarter}`,
        year,
        quarter,
        person: person.name,
        division: person.division,
        target: person.target,
        completed:
          (personIndex * 3 + quarter * 2 + yearIndex * 5) %
            (year === '2026' ? 10 : 9) <
          7 + (quarter % 2),
      })),
    ),
)

const completionYearOptions = [...new Set(completionRecords.map((record) => record.year))]
const completionPersonOptions = [
  '全部人员',
  ...new Set(completionRecords.map((record) => record.person)),
]
const completionTargetOptions = [
  '全部巡河对象',
  ...new Set(completionRecords.map((record) => record.target)),
]
const completionRegions = [...new Set(completionRecords.map((record) => record.division))]
const createCompletionDivision = (): AdministrativeDivision => ({
  corps: BINGTUAN_CORPS,
  division: '',
  regiment: '',
  company: '',
})
const createCompletionDivisionFilter = (): AdministrativeDivisionFilter =>
  emptyAdministrativeDivisionFilter()

const completionYearFilter = ref('2026')
const completionPersonFilter = ref('全部人员')
const completionTargetFilter = ref('全部巡河对象')
const completionDivisionFilter = ref<AdministrativeDivision>(createCompletionDivision())
const appliedCompletionYear = ref('2026')
const appliedCompletionPerson = ref('全部人员')
const appliedCompletionTarget = ref('全部巡河对象')
const appliedCompletionDivision = ref<AdministrativeDivisionFilter>(
  createCompletionDivisionFilter(),
)

const initialPlanDrafts: PlanDraft[] = [
  {
    id: 'JH-2026-012',
    name: '玛纳斯河冬季岸线巡查',
    type: '临时检查',
    chiefIds: ['chief-001'],
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    frequency: '每月',
    status: '执行中',
    description: '重点检查岸线、取排水口和临河设施，发现问题即时登记并形成工单。',
    createdBy: '陈志远',
    createdAt: '2026-11-28 10:20',
  },
  {
    id: 'JH-2026-011',
    name: '博斯腾湖入湖口生态巡查',
    type: '临时检查',
    chiefIds: ['chief-003'],
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    frequency: '每周',
    status: '生效中',
    description: '检查入湖口水域、岸线及生态保护设施，核验前期问题整改保持情况。',
    createdBy: '陈志远',
    createdAt: '2026-11-26 16:40',
  },
  {
    id: 'JH-2026-010',
    name: '塔里木河阿拉尔段日常巡河',
    type: '日常检查',
    chiefLevel: '师级',
    chiefIds: [],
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
    type: '临时检查',
    chiefIds: ['chief-003'],
    startDate: '2026-12-05',
    endDate: '2026-12-25',
    frequency: '每月',
    status: '生效中',
    description: '复核岸线垃圾、违规堆放和水域秩序问题，完成后上传整改前后照片。',
    createdBy: '王海涛',
    createdAt: '2026-11-24 14:10',
  },
  {
    id: 'JH-2026-008',
    name: '艾比湖东岸冰情巡查',
    type: '临时检查',
    chiefIds: ['chief-004'],
    startDate: '2026-12-01',
    endDate: '2027-02-28',
    frequency: '每周',
    status: '生效中',
    description: '巡查近岸结冰、安全警示和人员活动情况，异常情况及时上报。',
    createdBy: '张晓明',
    createdAt: '2026-11-23 11:30',
  },
  {
    id: 'JH-2026-007',
    name: '金沟河支渠闸口巡查',
    type: '日常检查',
    chiefLevel: '团级',
    chiefIds: [],
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    frequency: '每月',
    status: '待执行',
    description: '检查闸口、渠道及计量设施运行情况，核实是否存在违规取水。',
    createdBy: '周立强',
    createdAt: '2026-11-22 17:05',
  },
]

const plans = ref<PatrolPlan[]>(
  initialPlanDrafts.map((draft) => createPlanFromDraft(draft)),
)

const statsPlanWorkOrders = computed(() => {
  const start = parseDate(statsStartDate.value)
  const end = parseDate(statsEndDate.value)
  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    start > end
  ) {
    return []
  }
  const endExclusive = new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1)
  return plans.value.flatMap((plan) =>
    plan.workOrders.filter((workOrder) => {
      const scheduledDate = parseDate(workOrder.scheduledDate)
      return (
        !Number.isNaN(scheduledDate.getTime()) &&
        scheduledDate >= start &&
        scheduledDate < endExclusive
      )
    }),
  )
})

const completedStatsPlanWorkOrders = computed(() =>
  statsPlanWorkOrders.value.filter((workOrder) => workOrder.status === '已执行'),
)

const completedStatsDistance = computed(() =>
  filteredStatsWorkOrders.value
    .filter((order) => order.status === '已完成')
    .reduce((total, order) => total + order.distance, 0),
)

const patrolSituationGroups = computed<PatrolSituationGroup[]>(() => {
  const completionRate = statsPlanWorkOrders.value.length
    ? (completedStatsPlanWorkOrders.value.length / statsPlanWorkOrders.value.length) * 100
    : 0
  return [
    {
      tone: 'blue',
      title: '计划执行',
      caption: '计划任务与完成率',
      metrics: [
        {
          label: '计划数',
          value: String(
            new Set(statsPlanWorkOrders.value.map((workOrder) => workOrder.planId)).size,
          ),
          unit: '项',
          note: '统计周期内执行计划',
          tone: 'blue',
          icon: 'calendar',
        },
        {
          label: '待巡河任务',
          value: String(
            statsPlanWorkOrders.value.filter(
              (workOrder) => workOrder.status === '待执行',
            ).length,
          ),
          unit: '个',
          note: '已排期待执行任务',
          tone: 'green',
          icon: 'task',
        },
        {
          label: '计划完成率',
          value: completionRate.toFixed(1),
          unit: '%',
          note: '已完成 / 计划任务',
          tone: 'rose',
          icon: 'chart',
        },
      ],
    },
    {
      tone: 'green',
      title: '巡河成效',
      caption: '次数、人次与里程',
      metrics: [
        {
          label: '已巡河次数',
          value: String(completedStatsPlanWorkOrders.value.length),
          unit: '次',
          note: '已完成计划任务',
          tone: 'green',
          icon: 'check',
        },
        {
          label: '已巡河人次',
          value: String(conductedStatsWorkOrders.value.length),
          unit: '人次',
          note: '当前周期巡河执行人次',
          tone: 'orange',
          icon: 'people',
        },
        {
          label: '已巡河公里数',
          value: completedStatsDistance.value.toFixed(1),
          unit: 'km',
          note: '已完成工单累计里程',
          tone: 'violet',
          icon: 'map',
        },
      ],
    },
  ]
})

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

const statsPlanMetrics = computed<MetricCard[]>(() => {
  const currentMonth = formatDateValue(new Date()).slice(0, 7)
  const monthlyWorkOrders = plans.value.flatMap((plan) =>
    plan.workOrders.filter((workOrder) =>
      workOrder.scheduledDate.startsWith(currentMonth),
    ),
  )
  const completedCount = monthlyWorkOrders.filter(
    (workOrder) => workOrder.status === '已执行',
  ).length
  const completionRate = monthlyWorkOrders.length
    ? (completedCount / monthlyWorkOrders.length) * 100
    : 0
  return [
    {
      label: '本月计划',
      value: String(monthlyWorkOrders.length),
      unit: '项',
      note: '巡河计划下发工单数',
      tone: 'teal',
      icon: 'task',
    },
    {
      label: '已完成',
      value: String(completedCount),
      unit: '项',
      note: '计划工单已完成数',
      tone: 'green',
      icon: 'check',
    },
    {
      label: '计划完成率',
      value: completionRate.toFixed(1),
      unit: '%',
      note: '已完成 / 本月计划',
      tone: 'teal',
      icon: 'chart',
    },
  ]
})

const metrics = computed(() => {
  if (module.value === 'plans') return planMetrics.value
  if (module.value === 'stats') return statsPlanMetrics.value
  return metricsByModule[module.value]
})

const issues = ref<PatrolIssue[]>([
  {
    id: 'GD-2026-018',
    issueNo: 'WT-20261209-001',
    workOrderNo: 'XH-20261209-001',
    name: '玛纳斯河石河子段岸坡垃圾',
    category: '乱堆',
    target: '玛纳斯河 / 石河子段',
    reporter: '陈志远',
    foundAt: '2026-12-09 10:20',
    severity: '一般',
    status: '确认是问题',
    description: '重点岸段发现一处岸坡生活垃圾，经属地核实属于河道管理范围内乱堆问题。',
  },
  {
    id: 'GD-2026-017',
    issueNo: 'WT-20261208-002',
    workOrderNo: 'XH-20261208-002',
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
    issueNo: 'WT-20261208-003',
    workOrderNo: 'XH-20261208-003',
    name: '博斯腾湖入湖口违规圈占水域',
    category: '乱占',
    target: '博斯腾湖 / 主湖片',
    reporter: '王海涛',
    foundAt: '2026-12-08 11:12',
    severity: '较重',
    status: '待河湖长复核',
    description: '入湖口局部水域设置围网圈占水面，经核实未取得相关审批手续。',
  },
  {
    id: 'GD-2026-015',
    issueNo: 'WT-20261207-004',
    workOrderNo: 'XH-20261207-004',
    name: '塔里木河阿拉尔段临河临时看护房',
    category: '乱建',
    target: '塔里木河 / 阿拉尔段',
    reporter: '李建军',
    foundAt: '2026-12-07 15:48',
    severity: '较重',
    status: '非问题办结',
    description: '现场核查为已备案的临时看护设施，位于河道管理范围外，不属于乱建问题。',
  },
  {
    id: 'GD-2026-014',
    issueNo: 'WT-20261206-005',
    workOrderNo: 'XH-20261206-005',
    name: '团结排碱沟闸口渗漏',
    category: '其他',
    target: '团结排碱沟 / 下游段',
    reporter: '赵刚',
    foundAt: '2026-12-06 09:26',
    severity: '紧急',
    status: '待提交',
    description: '闸口侧墙存在渗水痕迹，尚需判断是否为结构性渗漏，待管理单位现场复核。',
  },
  {
    id: 'GD-2026-013',
    issueNo: 'WT-20261205-006',
    workOrderNo: 'XH-20261205-006',
    name: '孔雀河库尔勒垦区段岸线垃圾清理',
    category: '乱堆',
    target: '孔雀河 / 库尔勒垦区段',
    reporter: '王海涛',
    foundAt: '2026-12-05 11:40',
    severity: '一般',
    status: '已完成',
    description: '岸线生活垃圾已清理完毕，属地河长完成现场复核并上传整改结果。',
  },
  {
    id: 'GD-2026-012',
    issueNo: 'WT-20261204-007',
    workOrderNo: 'XH-20261204-007',
    name: '艾比湖东岸临时牧道侵占管理范围',
    category: '乱占',
    target: '艾比湖 / 东岸重点段',
    reporter: '张晓明',
    foundAt: '2026-12-04 14:15',
    severity: '较重',
    status: '处置中',
    description: '已确认属于管理范围内乱占问题，现由属地单位组织清理并跟踪整改。',
  },
])
issues.value.forEach((issue) => {
  issue.attachments = createIssueAttachments(issue.id)
})

const filteredPlans = computed(() => {
  const keyword = appliedSearchText.value.trim().toLowerCase()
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
    const matchesStatus =
      appliedStatusFilter.value === '全部状态' || plan.status === appliedStatusFilter.value
    const matchesPlanType =
      appliedPlanTypeFilter.value === '全部任务类型' ||
      plan.type === appliedPlanTypeFilter.value
    return matchesKeyword && matchesStatus && matchesPlanType
  })
})

const planPageSize = 6
const {
  page: planPage,
  pageRows: planPageRows,
  resetPage: resetPlanPage,
} = useTablePagination(filteredPlans, planPageSize)

const selectedPlanChiefs = computed(() =>
  planForm.value.chiefIds
    .map((chiefId) => chiefEntries.find((chief) => chief.id === chiefId))
    .filter((chief): chief is ChiefEntry => Boolean(chief)),
)
const isDailyPlan = computed(() => planForm.value.type === '日常检查')
const dailyMatchedChiefs = computed(() => resolvePlanChiefs(planForm.value))
const previewPlanUnits = computed(() => resolvePlanWorkUnits(planForm.value))

const availablePlanChiefs = computed(() => {
  const division = chiefDivisionFilter.value
  const keyword = chiefSearchText.value.trim().toLowerCase()
  const selectedLevel: ChiefEntry['level'] =
    !division.division || division.division === '兵团直属'
      ? '兵团级'
      : !division.regiment
        ? '师级'
        : !division.company
          ? '团级'
          : '连级'

  return chiefEntries.filter((chief) => {
    const chiefDivision = parseAdministrativeDivision(chief.region)
    const matchesDivision =
      !division.division ||
      (division.division === '兵团直属'
        ? chiefDivision.division === '兵团直属'
        : chiefDivision.division === division.division &&
          (!division.regiment || chiefDivision.regiment === division.regiment) &&
          (!division.company || chiefDivision.company === division.company))
    const matchesLevel =
      chiefLevelFilter.value === '全部级别' || chief.level === chiefLevelFilter.value
    const matchesKeyword = !keyword || chief.name.toLowerCase().includes(keyword)
    return (
      matchesDivision &&
      matchesLevel &&
      matchesKeyword &&
      chiefLevelRank[chief.level] >= chiefLevelRank[selectedLevel]
    )
  })
})

const chiefDraftEntries = computed(() =>
  chiefDraftIds.value
    .map((chiefId) => chiefEntries.find((chief) => chief.id === chiefId))
    .filter((chief): chief is ChiefEntry => Boolean(chief)),
)

const planCreatorTitle = computed(() => (editingPlanId.value ? '编辑巡河计划' : '新增巡河计划'))
const isEditingPlan = computed(() => Boolean(editingPlanId.value))

const previewScheduleDates = computed(() =>
  generateScheduleDates(
    planForm.value.startDate,
    planForm.value.endDate,
    planForm.value.frequency,
    planForm.value.scheduleDay,
  ),
)

const scheduleDayOptions = computed(() => {
  if (planForm.value.frequency === '每周') {
    return [
      { value: 1, label: '周一' },
      { value: 2, label: '周二' },
      { value: 3, label: '周三' },
      { value: 4, label: '周四' },
      { value: 5, label: '周五' },
      { value: 6, label: '周六' },
      { value: 7, label: '周日' },
    ]
  }
  if (planForm.value.frequency === '每月') {
    return Array.from({ length: 30 }, (_, index) => ({
      value: index + 1,
      label: `${index + 1}号`,
    }))
  }
  return []
})

const scheduleDayFieldLabel = computed(() =>
  planForm.value.frequency === '每周' ? '选择星期' : '选择日期',
)

const handlePlanFrequencyChange = (frequency: PatrolFrequency) => {
  planForm.value.scheduleDay = getDefaultScheduleDay(frequency, planForm.value.startDate)
}

const formatPlanFrequency = (plan: PatrolPlan) => {
  const weekdayLabels = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  if (plan.frequency === '每周' && plan.scheduleDay) {
    return `每周（${weekdayLabels[plan.scheduleDay % 7]}）`
  }
  if (plan.frequency === '每月' && plan.scheduleDay) {
    return `每月（${plan.scheduleDay}号）`
  }
  return plan.frequency
}

const editingPlan = computed(
  () => plans.value.find((plan) => plan.id === editingPlanId.value),
)

const editingPlanHasExecutedWorkOrders = computed(() =>
  Boolean(editingPlan.value?.workOrders.some((order) => order.status === '已执行')),
)

const previewPreservedWorkOrders = computed(() => {
  if (!editingPlan.value || !editingPlanHasExecutedWorkOrders.value) return []
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return editingPlan.value.workOrders.filter(
    (order) =>
      order.status === '已执行' ||
      parseDate(order.scheduledDate) <= todayStart,
  )
})

const previewEditableScheduleDates = computed(() => {
  if (!editingPlanHasExecutedWorkOrders.value) return previewScheduleDates.value
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return previewScheduleDates.value.filter(
    (scheduledDate) => parseDate(scheduledDate) > todayStart,
  )
})

const previewGeneratedWorkOrderCount = computed(
  () => previewEditableScheduleDates.value.length * previewPlanUnits.value.length,
)

const previewWorkOrderCount = computed(
  () => previewPreservedWorkOrders.value.length + previewGeneratedWorkOrderCount.value,
)

const previewPreservedExecutedCount = computed(
  () =>
    previewPreservedWorkOrders.value.filter((order) => order.status === '已执行')
      .length,
)

const previewPendingWorkOrderCount = computed(
  () =>
    previewPreservedWorkOrders.value.filter((order) => order.status === '待执行')
      .length + previewGeneratedWorkOrderCount.value,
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

const workOrderPageSize = 8
const {
  page: workOrderPage,
  pageRows: workOrderPageRows,
  resetPage: resetWorkOrderPage,
} = useTablePagination(visibleWorkOrders, workOrderPageSize)

const planWorkOrderCount = (plan: PatrolPlan, status: WorkOrderFilter = '全部') =>
  status === '全部'
    ? plan.workOrders.length
    : plan.workOrders.filter((workOrder) => workOrder.status === status).length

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
  if (!canManagePlan(plan)) return
  const firstPlanChief = chiefEntries.find((chief) => chief.id === plan.chiefIds[0])
  editingPlanId.value = plan.id
  planForm.value = {
    name: plan.name,
    type: plan.type,
    chiefLevel: plan.chiefLevel ?? firstPlanChief?.level ?? '兵团级',
    chiefIds: [...plan.chiefIds],
    startDate: plan.startDate,
    endDate: plan.endDate,
    frequency: plan.frequency,
    scheduleDay: plan.scheduleDay ?? getDefaultScheduleDay(plan.frequency, plan.startDate),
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
  chiefDivisionFilter.value = parseAdministrativeDivision(
    firstChief?.region ?? chiefEntries[0]?.region ?? '',
  )
  chiefSearchText.value = ''
  chiefLevelFilter.value = '全部级别'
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

const canManagePlan = (plan: PatrolPlan) => (
  plan.createdBy === currentUserName ||
  plan.status === '待执行' ||
  plan.status === '已完成'
)

const requestDeletePlan = (plan: PatrolPlan) => {
  if (canManagePlan(plan)) deletingPlan.value = plan
}

const confirmDeletePlan = () => {
  if (!deletingPlan.value) return
  const deletedWorkOrderCount = deletingPlan.value.workOrders.length
  plans.value = plans.value.filter((plan) => plan.id !== deletingPlan.value?.id)
  const deletedName = deletingPlan.value.name
  deletingPlan.value = null
  showToast(`计划“${deletedName}”及 ${deletedWorkOrderCount} 个关联工单已删除`)
}

const submitPlan = () => {
  const name = planForm.value.name.trim()
  if (!name) {
    planFormError.value = '请填写巡河任务名称'
    return
  }
  if (isDailyPlan.value && !dailyMatchedChiefs.value.length) {
    planFormError.value = '当前河湖长级别未匹配到责任河湖长'
    return
  }
  if (isDailyPlan.value && !previewPlanUnits.value.length) {
    planFormError.value = '当前河湖长级别未查询到关联河湖'
    return
  }
  if (!isDailyPlan.value && !planForm.value.chiefIds.length) {
    planFormError.value = '请至少选择一名河湖长'
    return
  }
  if (!planForm.value.startDate || !planForm.value.endDate) {
    planFormError.value = '请选择计划周期'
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
  const effectiveChiefIds = isDailyPlan.value
    ? dailyMatchedChiefs.value.map((chief) => chief.id)
    : planForm.value.chiefIds
  const draft: PlanDraft = {
    id: existingPlan?.id ?? nextPlanId.value,
    name,
    type: planForm.value.type,
    chiefLevel: isDailyPlan.value ? planForm.value.chiefLevel : undefined,
    chiefIds: [...effectiveChiefIds],
    startDate: planForm.value.startDate,
    endDate: planForm.value.endDate,
    frequency: planForm.value.frequency,
    scheduleDay: planForm.value.scheduleDay,
    status: '生效中',
    description: planForm.value.description.trim() || '按计划开展巡河（湖）检查，发现问题及时登记处置。',
    createdBy: existingPlan?.createdBy ?? currentUserName,
    createdAt: existingPlan?.createdAt ?? formatCreatedAt(),
  }
  const rebuiltPlan = createPlanFromDraft(draft, 'pending')
  let plan = rebuiltPlan
  let adjustedFutureCount = rebuiltPlan.workOrders.length
  if (existingPlan) {
    if (editingPlanHasExecutedWorkOrders.value) {
      const now = new Date()
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const preservedWorkOrders = existingPlan.workOrders.filter(
        (order) =>
          order.status === '已执行' ||
          parseDate(order.scheduledDate) <= todayStart,
      )
      const futureWorkOrders = rebuiltPlan.workOrders.filter(
        (order) => parseDate(order.scheduledDate) > todayStart,
      )
      const mergedWorkOrders = [...preservedWorkOrders, ...futureWorkOrders]
      adjustedFutureCount = futureWorkOrders.length
      plan = {
        ...rebuiltPlan,
        workOrders: mergedWorkOrders,
        status: resolvePlanStatus(mergedWorkOrders),
      }
    }
    plans.value = plans.value.map((item) => (item.id === plan.id ? plan : item))
    showToast(
      editingPlanHasExecutedWorkOrders.value
        ? `计划已更新，保留已发生工单并调整 ${adjustedFutureCount} 个未来工单`
        : `计划已更新，重新生成 ${plan.workOrders.length} 个待执行工单`,
    )
  } else {
    plans.value = [plan, ...plans.value]
    showToast(`计划已创建，自动生成 ${plan.workOrders.length} 个待执行工单`)
  }
  closePlanCreator()
}

const openWorkOrders = (plan: PatrolPlan, status: WorkOrderFilter = '全部') => {
  workOrderPlan.value = plan
  workOrderStatusFilter.value = status
  resetWorkOrderPage()
}

const selectWorkOrderFilter = (filter: WorkOrderFilter) => {
  workOrderStatusFilter.value = filter
  resetWorkOrderPage()
}

const filteredIssues = computed(() => {
  const keyword = appliedSearchText.value.trim().toLowerCase()
  return issues.value.filter((issue) => {
    if (issue.status === '待提交') return false
    const matchesKeyword =
      !keyword ||
      [issue.id, issue.name, issue.category, issue.target, issue.reporter].some((value) =>
        value.toLowerCase().includes(keyword),
      )
    const matchesStatus =
      appliedStatusFilter.value === '全部状态' || issue.status === appliedStatusFilter.value
    const matchesCategory =
      appliedCategoryFilter.value === '全部类型' ||
      issue.category === appliedCategoryFilter.value
    return matchesKeyword && matchesStatus && matchesCategory
  })
})

const issuePageSize = 5
const {
  page: issuePage,
  pageRows: issuePageRows,
  resetPage: resetIssuePage,
} = useTablePagination(filteredIssues, issuePageSize)

const completionQuarterLabels = ['第一季度', '第二季度', '第三季度', '第四季度']
const completionFilteredRecords = computed(() =>
  completionRecords.filter((record) => {
    const matchesYear = record.year === appliedCompletionYear.value
    const matchesPerson =
      appliedCompletionPerson.value === '全部人员' ||
      record.person === appliedCompletionPerson.value
    const matchesTarget =
      appliedCompletionTarget.value === '全部巡河对象' ||
      record.target === appliedCompletionTarget.value
    const matchesDivision = matchesAdministrativeDivision(
      record.division,
      appliedCompletionDivision.value,
    )
    return matchesYear && matchesPerson && matchesTarget && matchesDivision
  }),
)

const createCompletionQuarters = (): CompletionQuarterStat[] =>
  Array.from({ length: 4 }, () => ({ completed: 0, incomplete: 0 }))

const completionStatRows = computed<CompletionStatRow[]>(() => {
  const total = {
    id: 'total',
    level: '合计' as const,
    label: '合计',
    quarters: createCompletionQuarters(),
  }
  const corps = {
    id: 'corps',
    level: '兵团' as const,
    label: BINGTUAN_CORPS,
    quarters: createCompletionQuarters(),
  }
  const divisionRows = new Map<string, CompletionStatRow>()
  const regimentRows = new Map<string, CompletionStatRow>()
  const companyRows = new Map<string, CompletionStatRow>()

  const getOrCreateRow = (
    rowsMap: Map<string, CompletionStatRow>,
    key: string,
    level: CompletionStatRow['level'],
    label: string,
  ) => {
    if (!rowsMap.has(key)) {
      rowsMap.set(key, {
        id: `${level}-${key}`,
        level,
        label,
        quarters: createCompletionQuarters(),
      })
    }
    return rowsMap.get(key)!
  }

  const addRecord = (row: CompletionStatRow, record: PatrolCompletionRecord) => {
    const quarter = row.quarters[record.quarter - 1]
    if (!quarter) return
    if (record.completed) quarter.completed += 1
    else quarter.incomplete += 1
  }

  completionFilteredRecords.value.forEach((record) => {
    addRecord(total, record)
    addRecord(corps, record)

    const parsed = parseAdministrativeDivision(record.division)
    if (!parsed.division || parsed.division === '兵团直属') return

    const divisionRow = getOrCreateRow(
      divisionRows,
      parsed.division,
      '师',
      parsed.division,
    )
    addRecord(divisionRow, record)
    if (!parsed.regiment) return

    const regimentKey = `${parsed.division}/${parsed.regiment}`
    const regimentRow = getOrCreateRow(
      regimentRows,
      regimentKey,
      '团',
      `${parsed.division} / ${parsed.regiment}`,
    )
    addRecord(regimentRow, record)
    if (!parsed.company) return

    const companyKey = `${regimentKey}/${parsed.company}`
    const companyRow = getOrCreateRow(
      companyRows,
      companyKey,
      '连',
      formatAdministrativeDivision(record.division),
    )
    addRecord(companyRow, record)
  })

  const sortRows = (rows: CompletionStatRow[]) =>
    rows.sort((left, right) =>
      left.label.localeCompare(right.label, 'zh-CN', { numeric: true }),
    )

  return [
    total,
    corps,
    ...sortRows([...divisionRows.values()]),
    ...sortRows([...regimentRows.values()]),
    ...sortRows([...companyRows.values()]),
  ]
})

const completionPageSize = 10
const {
  page: completionPage,
  pageRows: completionPageRows,
  resetPage: resetCompletionPage,
} = useTablePagination(completionStatRows, completionPageSize)

const completionFilteredPeopleCount = computed(
  () => new Set(completionFilteredRecords.value.map((record) => record.person)).size,
)

const applyCompletionFilters = () => {
  appliedCompletionYear.value = completionYearFilter.value
  appliedCompletionPerson.value = completionPersonFilter.value
  appliedCompletionTarget.value = completionTargetFilter.value
  appliedCompletionDivision.value = {
    division: completionDivisionFilter.value.division,
    regiment: completionDivisionFilter.value.regiment,
    company: completionDivisionFilter.value.company,
  }
  resetCompletionPage()
}

const resetCompletionFilters = () => {
  completionYearFilter.value = '2026'
  completionPersonFilter.value = '全部人员'
  completionTargetFilter.value = '全部巡河对象'
  completionDivisionFilter.value = createCompletionDivision()
  applyCompletionFilters()
}

const statusTone = (status: string) => {
  if (
    ['已完成', '已执行', '已办结', '生效中', '已闭环', '非问题办结'].includes(
      status,
    )
  ) {
    return 'good'
  }
  if (['待提交', '待执行', '待确认', '待河湖长复核'].includes(status)) return 'warn'
  if (['已逾期', '逾期办结', '紧急', '确认是问题'].includes(status)) return 'danger'
  if (['执行中', '处置中', '较重'].includes(status)) return 'active'
  return 'neutral'
}

const applyFilters = () => {
  appliedSearchText.value = searchText.value.trim()
  appliedStatusFilter.value = statusFilter.value
  appliedPlanTypeFilter.value = planTypeFilter.value
  appliedCategoryFilter.value = categoryFilter.value
  resetPlanPage()
  resetIssuePage()
}

const resetFilters = () => {
  searchText.value = ''
  statusFilter.value = '全部状态'
  planTypeFilter.value = '全部任务类型'
  categoryFilter.value = '全部类型'
  applyFilters()
}

const offsetWorkflowTime = (value: string, minutes: number) => {
  const date = new Date(value.replace(' ', 'T'))
  if (Number.isNaN(date.getTime())) return value
  date.setMinutes(date.getMinutes() + minutes)
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  return `${formatDateValue(date)} ${hour}:${minute}`
}

const issueWorkflow = computed<IssueWorkflowView | null>(() => {
  const detail = selectedDetail.value
  if (!detail) return null

  const submittedAt = detail.patrolTime
  const confirmedAt = offsetWorkflowTime(submittedAt, 48)
  const reviewedAt = offsetWorkflowTime(submittedAt, 180)
  const disposedAt = offsetWorkflowTime(submittedAt, 300)
  const completedAt = offsetWorkflowTime(submittedAt, 420)
  const reviewPerson = ['乱占', '乱建'].includes(detail.category) ? '王海涛' : '李建军'
  const disposalPerson = detail.category === '其他' ? '赵刚' : '李建军'

  const submissionStep = (state: IssueWorkflowState): IssueWorkflowStep => ({
    key: 'submit',
    title: '提交',
    state,
    metas: [
      { label: '提交人', value: detail.patrolPerson },
      { label: '提交时间', value: state === 'current' ? '—' : submittedAt },
    ],
  })
  const confirmationStep = (
    title: string,
    state: IssueWorkflowState,
  ): IssueWorkflowStep => ({
    key: title,
    title,
    state,
    metas: [
      { label: '操作人', value: currentUserName },
      { label: '操作时间', value: state === 'pending' ? '—' : confirmedAt },
    ],
  })
  const reviewStep = (state: IssueWorkflowState): IssueWorkflowStep => ({
    key: 'review',
    title: '河湖长复核',
    state,
    metas: [
      { label: '复核人', value: reviewPerson },
      { label: '复核时间', value: state === 'pending' ? '—' : reviewedAt },
    ],
  })
  const closeStep = (
    title: string,
    state: IssueWorkflowState,
    result: string,
  ): IssueWorkflowStep => ({
    key: title,
    title,
    state,
    metas: [{ label: '办理结果', value: result }],
  })
  const disposalStep = (state: IssueWorkflowState): IssueWorkflowStep => ({
    key: 'disposal',
    title: '问题处置',
    state,
    metas: [
      { label: '处置人', value: disposalPerson },
      { label: '处置时间', value: state === 'pending' ? '—' : disposedAt },
      ...(state === 'current'
        ? [{ label: '处置状态', value: '整改处置中' }]
        : []),
    ],
  })

  if (detail.status === '待提交') {
    return {
      label: '问题提交流程',
      tone: 'pending',
      steps: [submissionStep('current')],
    }
  }

  if (detail.status === '待确认') {
    return {
      label: '问题确认流程',
      tone: 'pending',
      steps: [
        submissionStep('complete'),
        confirmationStep('确认是问题', 'current'),
      ],
    }
  }

  if (detail.status === '待河湖长复核') {
    return {
      label: '确认不是问题流程',
      tone: 'non-problem',
      steps: [
        submissionStep('complete'),
        confirmationStep('确认不是问题', 'complete'),
        reviewStep('current'),
        closeStep('非问题办结', 'pending', '待河湖长复核后办结'),
      ],
    }
  }

  if (detail.status === '非问题办结') {
    return {
      label: '确认不是问题流程',
      tone: 'non-problem',
      steps: [
        submissionStep('complete'),
        confirmationStep('确认不是问题', 'complete'),
        reviewStep('complete'),
        closeStep('非问题办结', 'complete', '已完成'),
      ],
    }
  }

  if (detail.status === '已完成') {
    return {
      label: '确认是问题流程',
      tone: 'problem',
      steps: [
        submissionStep('complete'),
        confirmationStep('确认是问题', 'complete'),
        {
          ...disposalStep('complete'),
          metas: [
            { label: '处置人', value: disposalPerson },
            { label: '处置时间', value: disposedAt },
            { label: '完成时间', value: completedAt },
          ],
        },
        closeStep('已完成', 'complete', '问题已处置完成并闭环'),
      ],
    }
  }

  return {
    label: '确认是问题流程',
    tone: 'problem',
    steps: [
      submissionStep('complete'),
      confirmationStep('确认是问题', 'complete'),
      disposalStep('current'),
      closeStep('已完成', 'pending', '待处置完成后闭环'),
    ],
  }
})

const issueWorkflowStateLabel = (state: IssueWorkflowState) =>
  state === 'complete' ? '已完成' : state === 'current' ? '处理中' : '待处理'

const issueAttachmentGroups = computed<IssueAttachmentGroup[]>(() => {
  const attachments = selectedDetail.value?.attachments ?? []
  return ([
    { type: 'image', label: '现场图片' },
    { type: 'video', label: '现场视频' },
    { type: 'audio', label: '现场音频' },
  ] as const)
    .map((group) => ({
      ...group,
      items: attachments.filter((attachment) => attachment.type === group.type),
    }))
    .filter((group) => group.items.length > 0)
})

const openIssue = (issue: PatrolIssue) => {
  selectedDetail.value = {
    issueId: issue.id,
    title: issue.name,
    status: issue.status,
    issueNo: issue.issueNo,
    category: issue.category,
    workOrderNo: issue.workOrderNo,
    patrolTime: issue.foundAt,
    patrolPerson: issue.reporter,
    riverName: issue.target.replace(/\s*\/\s*/g, ' · '),
    description: issue.description,
    attachments: issue.attachments ?? [],
  }
}

const openIssueEditor = (issue: PatrolIssue) => {
  if (issue.status !== '待提交') return
  editingIssueId.value = issue.id
  issueForm.name = issue.name
  issueForm.category = issue.category
  issueForm.target = issue.target
  issueForm.reporter = issue.reporter
  issueForm.foundAt = issue.foundAt
  issueForm.severity = issue.severity
  issueForm.description = issue.description
  issueEditorError.value = ''
  issueEditorOpen.value = true
}

const closeIssueEditor = () => {
  issueEditorOpen.value = false
  editingIssueId.value = ''
  issueEditorError.value = ''
}

const saveIssueEditor = () => {
  const issue = issues.value.find((item) => item.id === editingIssueId.value)
  if (!issue) return
  if (!issueForm.name.trim() || !issueForm.target.trim() || !issueForm.reporter.trim()) {
    issueEditorError.value = '请完整填写问题名称、所在河湖和上报人员'
    return
  }
  if (!issueForm.foundAt.trim()) {
    issueEditorError.value = '请填写发现时间'
    return
  }
  issue.name = issueForm.name.trim()
  issue.category = issueForm.category
  issue.target = issueForm.target.trim()
  issue.reporter = issueForm.reporter.trim()
  issue.foundAt = issueForm.foundAt.trim()
  issue.severity = issueForm.severity
  issue.description = issueForm.description.trim()
  closeIssueEditor()
  showToast(`问题“${issue.name}”已保存`)
}

const updateIssueStatus = (status: IssueStatus) => {
  if (!selectedDetail.value) return
  const issue = issues.value.find((item) => item.id === selectedDetail.value?.issueId)
  if (!issue) return
  const canTransition =
    (['待确认', '待河湖长复核'].includes(selectedDetail.value.status) &&
      status === '确认是问题') ||
    (selectedDetail.value.status === '待确认' && status === '待河湖长复核') ||
    (selectedDetail.value.status === '待河湖长复核' && status === '非问题办结')
  if (!canTransition) return
  issue.status = status
  selectedDetail.value.status = status
  showToast(`${issue.name}状态已更新为“${status}”`)
}

const confirmIssueAsProblem = () => updateIssueStatus('确认是问题')

const confirmIssueAsNotProblem = () => updateIssueStatus('待河湖长复核')
const confirmIssueReview = () => updateIssueStatus('非问题办结')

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
    <header
      v-if="module !== 'stats' && module !== 'plans'"
      class="page-head page-head--actions"
    >
      <div class="head-actions">
        <button v-if="module !== 'completion'" type="button" class="date-range">
          <CalendarIcon />
          2026-12-01 至 2026-12-31
        </button>
        <button type="button" class="primary-action" @click="exportCurrentModule">
          <FileIcon />
          {{ pageConfig.exportLabel }}
        </button>
      </div>
    </header>
    <div v-if="module === 'stats'" class="stats-toolbar">
      <div class="stats-presets">
        <button
          v-for="preset in statsRangePresets"
          :key="preset.key"
          type="button"
          class="stats-range-button"
          :class="{ active: statsRangePreset === preset.key }"
          @click="applyStatsRangePreset(preset.key)"
        >
          {{ preset.label }}
        </button>
      </div>
      <div class="stats-dates">
        <label class="stats-date-field">
          <input v-model="statsStartDate" type="date" aria-label="统计开始日期" @change="statsRangePreset = 'custom'" />
        </label>
        <span class="stats-date-separator">-</span>
        <label class="stats-date-field">
          <input v-model="statsEndDate" type="date" aria-label="统计结束日期" @change="statsRangePreset = 'custom'" />
        </label>
      </div>
    </div>

    <div
      v-if="module !== 'issues' && module !== 'completion' && module !== 'stats'"
      class="metric-grid"
    >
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
      <section class="situation-section" aria-label="巡河统计概览">
        <div class="situation-group-grid">
          <article
            v-for="group in patrolSituationGroups"
            :key="group.title"
            class="situation-group"
            :class="`tone-${group.tone}`"
          >
            <header class="situation-group-head">
              <strong>{{ group.title }}</strong>
              <span>{{ group.caption }}</span>
            </header>
            <div class="situation-group-metrics">
              <div
                v-for="item in group.metrics"
                :key="item.label"
                class="situation-metric"
                :class="`tone-${item.tone}`"
              >
                <span class="situation-metric-icon" aria-hidden="true">
                  <CalendarIcon v-if="item.icon === 'calendar'" />
                  <TaskIcon v-else-if="item.icon === 'task'" />
                  <CheckCircleIcon v-else-if="item.icon === 'check'" />
                  <UserIcon v-else-if="item.icon === 'people'" />
                  <MapIcon v-else-if="item.icon === 'map'" />
                  <ChartBarIcon v-else />
                </span>
                <span class="situation-copy">
                  <small>{{ item.label }}</small>
                  <strong>{{ item.value }}<i>{{ item.unit }}</i></strong>
                  <span>{{ item.note }}</span>
                </span>
              </div>
            </div>
          </article>
        </div>
      </section>

      <div class="ops-grid patrol-analysis-grid">
        <article class="ops-panel region-analysis-panel">
          <header class="panel-head">
            <div>
              <strong>行政区巡河（湖）次数</strong>
            </div>
          </header>
          <div class="region-analysis-body">
            <div class="region-overview">
              <div class="region-donut" role="img" :aria-label="`巡河湖总次数 ${patrolRegionTotal}`">
                <svg class="region-donut-ring" viewBox="0 0 42 42" aria-hidden="true">
                  <circle
                    v-for="region in patrolRegionDonutSegments"
                    :key="region.name"
                    class="region-donut-segment"
                    :class="{ active: selectedPatrolRegion?.name === region.name }"
                    cx="21"
                    cy="21"
                    r="15.9155"
                    pathLength="100"
                    :stroke="region.color"
                    :stroke-dasharray="`${region.percent} ${100 - region.percent}`"
                    :stroke-dashoffset="-region.offset"
                    @click="selectPatrolRegion(region)"
                  >
                    <title>{{ region.name }}：{{ region.value }} 次</title>
                  </circle>
                </svg>
                <div>
                  <strong>{{ patrolRegionTotal }}</strong>
                  <span>巡河湖总次数</span>
                </div>
              </div>
              <div class="region-legend">
                <button
                  v-for="region in regionPatrolStats"
                  :key="region.name"
                  type="button"
                  :class="{ active: selectedPatrolRegion?.name === region.name }"
                  :aria-pressed="selectedPatrolRegion?.name === region.name"
                  @click="selectPatrolRegion(region)"
                >
                  <i :style="{ backgroundColor: region.color }"></i>
                  <span>{{ region.name }}</span>
                  <strong>{{ region.value }}</strong>
                </button>
              </div>
            </div>

            <div class="region-drilldown">
              <div class="region-drilldown-head">
                <div>
                  <button
                    v-if="selectedPatrolRegionPath.length > 1"
                    type="button"
                    class="region-back-button"
                    @click="goToParentPatrolRegion"
                  >
                    返回上级
                  </button>
                  <strong>{{ selectedPatrolRegion?.name ?? '行政区划' }}下级行政区划</strong>
                  <small>{{ selectedPatrolRegionPath.join(' / ') }}</small>
                </div>
                <span>{{ selectedPatrolRegion?.value ?? 0 }} 次</span>
              </div>
              <div class="region-column-chart">
                <div
                  v-for="child in selectedPatrolRegionChildren"
                  :key="child.name"
                  class="region-column"
                  role="button"
                  tabindex="0"
                  @click="drillIntoPatrolRegion(child)"
                  @keydown.enter="drillIntoPatrolRegion(child)"
                  @keydown.space.prevent="drillIntoPatrolRegion(child)"
                >
                  <strong>{{ child.value }}</strong>
                  <div class="region-column-track">
                    <span
                      :style="{
                        height: `${(child.value / selectedPatrolRegionMax) * 100}%`,
                        background: child.color || selectedPatrolRegion?.color,
                      }"
                    ></span>
                  </div>
                  <small>{{ child.name }}</small>
                </div>
                <div v-if="!selectedPatrolRegionChildren.length" class="region-empty">
                  当前行政区划已是末级
                </div>
              </div>
            </div>
          </div>
          <Teleport to="body">
            <div
              v-if="regionDetail"
              class="region-detail-overlay"
              @click.self="closeRegionDetail"
            >
              <section class="region-detail-popover" role="dialog" aria-modal="true">
                <button
                  type="button"
                  class="region-detail-close"
                  aria-label="关闭行政区划浮窗"
                  @click="closeRegionDetail"
                >
                  <CloseIcon />
                </button>
                <div class="region-detail-grid">
                  <div>
                    <span>巡河次数</span>
                    <strong>{{ regionDetail.value }}<i>次</i></strong>
                  </div>
                  <div>
                    <span>巡河人数</span>
                    <strong>{{ regionDetail.peopleCount }}<i>人</i></strong>
                  </div>
                  <div>
                    <span>巡河时长</span>
                    <strong>{{ regionDetail.duration.toFixed(1) }}<i>h</i></strong>
                  </div>
                  <div>
                    <span>巡河距离</span>
                    <strong>{{ regionDetail.distance.toFixed(1) }}<i>km</i></strong>
                  </div>
                </div>
              </section>
            </div>
          </Teleport>
        </article>

        <article class="ops-panel issue-stats-panel">
          <header class="panel-head">
            <div>
              <strong>巡河问题统计</strong>
            </div>
            <span class="panel-total">{{ issueCategoryTotal }} 项</span>
          </header>
          <div class="issue-category-list">
            <div v-for="item in issueCategoryStats" :key="item.label" class="issue-category-row">
              <div class="issue-category-row-head">
                <span class="issue-category-name">
                  <i :style="{ backgroundColor: item.color }"></i>
                  {{ item.label }}
                </span>
                <strong class="issue-category-total">{{ item.total }} 项</strong>
              </div>
              <div
                class="issue-category-progress-line"
                :aria-label="`${item.label}已处理${item.handled}项，未处理${item.pending}项，共${item.total}项`"
              >
                <div class="issue-category-progress">
                  <span
                    class="handled"
                    :style="{ width: `${item.handledPercent}%` }"
                  ></span>
                </div>
                <span class="issue-category-counts">
                  已处理 <strong>{{ item.handled }}</strong>
                  <em>/</em>
                  未处理 <strong>{{ item.pending }}</strong>
                </span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </template>

    <template v-else-if="module === 'completion'">
      <article class="ops-panel completion-report-card">
        <header class="completion-report-head">
          <div>
            <strong>{{ appliedCompletionYear }} 年巡河（湖）完成情况</strong>
          </div>
          <span>当前覆盖 {{ completionFilteredPeopleCount }} 人</span>
        </header>

        <div class="completion-filter-bar">
          <label class="completion-filter-field">
            <span>年份</span>
            <select v-model="completionYearFilter">
              <option v-for="year in completionYearOptions" :key="year" :value="year">
                {{ year }}
              </option>
            </select>
          </label>

          <label class="completion-filter-field">
            <span>人员</span>
            <select v-model="completionPersonFilter">
              <option v-for="person in completionPersonOptions" :key="person" :value="person">
                {{ person }}
              </option>
            </select>
          </label>

          <div class="completion-filter-field completion-division-field">
            <span>行政区划</span>
            <AdministrativeDivisionTreeSelect
              v-model="completionDivisionFilter"
              :regions="completionRegions"
              placeholder="全部行政区划"
            />
          </div>

          <label class="completion-filter-field">
            <span>巡河对象</span>
            <select v-model="completionTargetFilter">
              <option v-for="target in completionTargetOptions" :key="target" :value="target">
                {{ target }}
              </option>
            </select>
          </label>

          <div class="completion-filter-actions">
            <button type="button" class="query-action" @click="applyCompletionFilters">
              <SearchIcon />
              查询
            </button>
            <button type="button" class="reset-action" @click="resetCompletionFilters">
              重置
            </button>
          </div>
        </div>

        <div class="completion-matrix-wrap">
          <table class="ops-table completion-matrix-table">
            <thead>
              <tr>
                <th rowspan="2">序号</th>
                <th rowspan="2">维度</th>
                <th rowspan="2">行政区划</th>
                <th
                  v-for="quarter in completionQuarterLabels"
                  :key="quarter"
                  colspan="2"
                >
                  {{ quarter }}
                </th>
              </tr>
              <tr>
                <template v-for="quarter in completionQuarterLabels" :key="`${quarter}-detail`">
                  <th>
                    <span class="completion-column-head is-completed">已完成（人）</span>
                  </th>
                  <th>
                    <span class="completion-column-head is-incomplete">未完成（人）</span>
                  </th>
                </template>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(row, index) in completionPageRows"
                :key="row.id"
                :class="{
                  'is-total': row.level === '合计',
                  'is-corps': row.level === '兵团',
                }"
              >
                <td>
                  <span class="rank-number">
                    {{
                      String(
                        (completionPage - 1) * completionPageSize + index + 1,
                      ).padStart(2, '0')
                    }}
                  </span>
                </td>
                <td>
                  <span
                    class="completion-level-tag"
                    :class="`is-level-${row.level === '合计' ? 'total' : row.level}`"
                  >
                    {{ row.level }}
                  </span>
                </td>
                <td><strong class="completion-region-label">{{ row.label }}</strong></td>
                <template v-for="(quarter, quarterIndex) in row.quarters" :key="quarterIndex">
                  <td class="completion-number is-completed">{{ quarter.completed }}</td>
                  <td class="completion-number is-incomplete">{{ quarter.incomplete }}</td>
                </template>
              </tr>
            </tbody>
          </table>
        </div>

        <footer class="completion-report-foot">
          <span>统计口径：按巡查责任人季度完成情况汇总，已完成与未完成人数合计为应巡人数。</span>
          <TablePagination
            v-model:page="completionPage"
            :total="completionStatRows.length"
            :page-size="completionPageSize"
            label="巡河湖情况分页"
          />
        </footer>
      </article>
    </template>

    <article v-else-if="module === 'plans'" class="ops-panel">
      <div class="list-toolbar plan-list-toolbar">
        <div class="list-title">
          <span><CalendarIcon /></span>
          <div>
            <strong>巡查计划台账</strong>
          </div>
        </div>
        <div class="list-actions">
          <button type="button" class="create-plan-action" @click="openPlanCreator">
            <AddIcon />
            新增巡河计划
          </button>
          <label class="list-search">
            <SearchIcon />
            <input v-model="searchText" type="search" placeholder="搜索计划名称、下发范围或任务类型" />
          </label>
          <select v-model="planTypeFilter" aria-label="按任务类型筛选">
            <option>全部任务类型</option>
            <option v-for="taskType in planTaskTypes" :key="taskType">{{ taskType }}</option>
          </select>
          <select v-model="statusFilter" aria-label="按计划状态筛选">
            <option>全部状态</option>
            <option>待执行</option>
            <option>执行中</option>
            <option>生效中</option>
            <option>已完成</option>
          </select>
          <button type="button" class="query-action" @click="applyFilters">查询</button>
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
              <th>下发范围</th>
              <th>计划周期</th>
              <th>频率</th>
              <th>工单数量</th>
              <th>状态</th>
              <th>下发人</th>
              <th>下发时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(plan, index) in planPageRows" :key="plan.id">
              <td class="index-cell">
                {{ String((planPage - 1) * planPageSize + index + 1).padStart(2, '0') }}
              </td>
              <td><span class="mono">{{ plan.id }}</span></td>
              <td>
                <span class="plan-name-copy">
                  <button
                    type="button"
                    class="plan-name-link"
                    title="查看该计划生成的工单及执行情况"
                    @click="openWorkOrders(plan, '全部')"
                  >
                    {{ plan.name }}
                  </button>
                </span>
              </td>
              <td><span class="task-type-tag">{{ plan.type }}</span></td>
              <td>
                <strong>
                  {{
                    plan.type === '日常检查'
                      ? plan.chiefLevel ?? '按级别'
                      : plan.chiefName
                  }}
                </strong>
              </td>
              <td>
                <span class="plan-date-range">
                  <CalendarIcon />
                  {{ plan.startDate }} 至 {{ plan.endDate }}
                </span>
              </td>
              <td>{{ formatPlanFrequency(plan) }}</td>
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
              <td>{{ plan.createdBy }}</td>
              <td>{{ plan.createdAt }}</td>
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
              <td colspan="12" class="empty-cell">未找到匹配的巡查计划</td>
            </tr>
          </tbody>
        </table>
      </div>
      <footer class="list-footer">
        <span>工单生成规则：按巡河（湖）频率和日期范围自动排期</span>
        <TablePagination
          v-model:page="planPage"
          :total="filteredPlans.length"
          :page-size="planPageSize"
          label="巡河湖计划分页"
        />
      </footer>
    </article>

    <article v-else class="ops-panel">
      <div class="list-toolbar">
        <div class="list-title">
          <span><ErrorCircleIcon /></span>
          <div>
            <strong>问题确认台账</strong>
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
            <option>待河湖长复核</option>
            <option>确认是问题</option>
            <option>处置中</option>
            <option>已完成</option>
            <option>非问题办结</option>
          </select>
          <button type="button" class="query-action" @click="applyFilters">查询</button>
          <button type="button" class="reset-action" @click="resetFilters">重置</button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="ops-table issue-table">
          <thead>
            <tr>
              <th>序号</th>
              <th>问题编号</th>
              <th>工单编号</th>
              <th>问题名称</th>
              <th>问题类型</th>
              <th>所在河湖</th>
              <th>上报人员</th>
              <th>发现时间</th>
              <th data-dev-annotation="issue-status">状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(issue, index) in issuePageRows" :key="issue.id">
              <td class="index-cell">
                {{ String((issuePage - 1) * issuePageSize + index + 1).padStart(2, '0') }}
              </td>
              <td><span class="mono">{{ issue.issueNo }}</span></td>
              <td><span class="mono">{{ issue.workOrderNo }}</span></td>
              <td>
                <button
                  type="button"
                  class="table-link"
                  @click="
                    issue.status === '待提交'
                      ? openIssueEditor(issue)
                      : openIssue(issue)
                  "
                >
                  {{ issue.name }}
                </button>
              </td>
              <td>{{ issue.category }}</td>
              <td>{{ issue.target }}</td>
              <td>{{ issue.reporter }}</td>
              <td>{{ issue.foundAt }}</td>
              <td>
                <span class="status-tag" :class="`tone-${statusTone(issue.status)}`">
                  {{ issue.status }}
                </span>
              </td>
              <td>
                <div class="row-action-group issue-row-actions">
                  <button
                    v-if="issue.status === '待提交'"
                    type="button"
                    class="row-action"
                    @click="openIssueEditor(issue)"
                  >
                    <Edit1Icon />
                    编辑
                  </button>
                  <button type="button" class="row-action" @click="openIssue(issue)">
                    详情
                  </button>
                  <button
                    v-if="issue.status === '待确认'"
                    type="button"
                    class="row-action row-action-confirm"
                    @click="openIssue(issue)"
                  >
                    处理
                  </button>
                  <button
                    v-if="issue.status === '待河湖长复核'"
                    type="button"
                    class="row-action row-action-confirm"
                    @click="openIssue(issue)"
                  >
                    确认复核
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!filteredIssues.length">
              <td colspan="10" class="empty-cell">未找到匹配的巡河（湖）问题</td>
            </tr>
          </tbody>
        </table>
      </div>
      <footer class="list-footer">
        <span>状态流转：待确认 / 待河湖长复核 / 确认是问题 / 处置中 / 已完成 / 非问题办结</span>
        <TablePagination
          v-model:page="issuePage"
          :total="filteredIssues.length"
          :page-size="issuePageSize"
          label="巡河湖问题分页"
        />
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

          <fieldset class="plan-field full-field" :disabled="isEditingPlan">
            <legend>任务类型 <b>*</b></legend>
            <div class="choice-group">
              <label
                v-for="taskType in planTaskTypes"
                :key="taskType"
                class="choice-pill"
                :class="{ active: planForm.type === taskType }"
              >
                <input
                  v-model="planForm.type"
                  type="radio"
                  name="plan-task-type"
                  :value="taskType"
                  :disabled="isEditingPlan"
                />
                <span>{{ taskType }}</span>
              </label>
            </div>
          </fieldset>

          <template v-if="isDailyPlan">
            <fieldset
              class="plan-field full-field daily-level-field"
              :disabled="isEditingPlan"
            >
              <legend>河湖长级别 <b>*</b></legend>
              <div class="choice-group">
                <label
                  v-for="level in chiefLevels"
                  :key="level"
                  class="choice-pill"
                  :class="{ active: planForm.chiefLevel === level }"
                >
                  <input
                    v-model="planForm.chiefLevel"
                    type="radio"
                    name="daily-chief-level"
                    :value="level"
                    :disabled="isEditingPlan"
                  />
                  <span>{{ level }}</span>
                </label>
              </div>
            </fieldset>

            <div class="daily-match-panel full-field">
              <div class="daily-match-head">
                <strong>{{ planForm.chiefLevel }}责任河湖匹配结果</strong>
              </div>
              <div class="daily-match-counts">
                <span><UserIcon />河湖长 <strong>{{ dailyMatchedChiefs.length }}</strong> 人</span>
                <span><LocationIcon />河湖 <strong>{{ previewPlanUnits.length }}</strong> 处</span>
              </div>
            </div>
          </template>

          <template v-else>
            <div class="plan-field full-field">
              <span>选择河湖长 <b>*</b></span>
              <button
                type="button"
                class="chief-select-trigger"
                :disabled="isEditingPlan"
                @click="openChiefSelector"
              >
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
          </template>

          <label class="plan-field full-field plan-date-range-field">
            <span>计划周期 <b>*</b></span>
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
                  @change="handlePlanFrequencyChange(frequency)"
                />
                <span>{{ frequency }}</span>
              </label>
            </div>
            <div
              v-if="planForm.frequency === '每周' || planForm.frequency === '每月'"
              class="schedule-day-field"
            >
              <span>{{ scheduleDayFieldLabel }}</span>
              <select v-model.number="planForm.scheduleDay" aria-label="选择巡河日期">
                <option
                  v-for="option in scheduleDayOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </option>
              </select>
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
              <strong>
                {{ editingPlanHasExecutedWorkOrders ? '预计调整未来' : '预计自动生成' }}
                {{ previewGeneratedWorkOrderCount }} 个工单
              </strong>
              <span v-if="!isDailyPlan && editingPlanHasExecutedWorkOrders">
                保留已发生工单 {{ previewPreservedWorkOrders.length }} 个（已执行
                {{ previewPreservedExecutedCount }} 个） · 保存后待执行
                {{ previewPendingWorkOrderCount }} 个
              </span>
              <span v-else-if="!isDailyPlan">
                保存后全部为待执行 · 共 {{ previewWorkOrderCount }} 个工单
              </span>
            </div>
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
          <section class="chief-option-panel">
            <header>
              <div>
                <strong>河湖长列表</strong>
                <small>按行政区划、名称或级别筛选</small>
              </div>
              <span>可选 {{ availablePlanChiefs.length }} 人</span>
            </header>

            <div class="chief-filter-bar">
              <div class="chief-division-filter">
                <span>行政区划</span>
                <AdministrativeDivisionTreeSelect
                  v-model="chiefDivisionFilter"
                  :regions="chiefRegions"
                  placeholder="全部行政区划"
                  compact
                />
              </div>
              <label class="chief-name-filter">
                <span>名称</span>
                <span class="chief-filter-input">
                  <SearchIcon />
                  <input
                    v-model="chiefSearchText"
                    type="search"
                    placeholder="输入河湖长名称"
                  />
                </span>
              </label>
              <label class="chief-level-filter">
                <span>级别</span>
                <select v-model="chiefLevelFilter">
                  <option>全部级别</option>
                  <option v-for="level in chiefLevels" :key="level" :value="level">
                    {{ level }}
                  </option>
                </select>
              </label>
            </div>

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
                当前筛选条件下暂无可选河湖长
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
            <h2>{{ workOrderPlan.name }}</h2>
          </div>
          <button type="button" aria-label="关闭" @click="workOrderPlan = null">
            <CloseIcon />
          </button>
        </header>

        <div class="work-order-toolbar">
          <div class="work-order-tabs">
            <button
              v-for="filter in workOrderFilters"
              :key="filter"
              type="button"
              :class="{ active: workOrderStatusFilter === filter }"
              @click="selectWorkOrderFilter(filter)"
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
                <th>巡河（湖）对象</th>
                <th>河湖长</th>
                <th>巡查日期</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(workOrder, index) in workOrderPageRows" :key="workOrder.id">
                <td class="index-cell">
                  {{
                    String(
                      (workOrderPage - 1) * workOrderPageSize + index + 1,
                    ).padStart(2, '0')
                  }}
                </td>
                <td><span class="mono">{{ workOrder.id }}</span></td>
                <td><strong class="table-primary">{{ workOrder.name }}</strong></td>
                <td><span class="task-type-tag">{{ workOrder.type }}</span></td>
                <td>{{ workOrder.target }}</td>
                <td>{{ workOrder.chiefName }}</td>
                <td>{{ workOrder.scheduledDate }}</td>
                <td>
                  <span class="status-tag" :class="`tone-${statusTone(workOrder.status)}`">
                    {{ workOrder.status }}
                  </span>
                </td>
              </tr>
              <tr v-if="!visibleWorkOrders.length">
                <td colspan="8" class="empty-cell">当前状态下暂无工单</td>
              </tr>
            </tbody>
          </table>
        </div>

        <footer class="detail-foot work-order-detail-foot">
          <div class="work-order-foot-actions">
            <TablePagination
              v-model:page="workOrderPage"
              :total="visibleWorkOrders.length"
              :page-size="workOrderPageSize"
              label="计划工单分页"
            />
            <button type="button" class="secondary-action" @click="workOrderPlan = null">关闭</button>
          </div>
        </footer>
      </div>
    </div>

    <div v-if="issueEditorOpen" class="dialog-backdrop" @click.self="closeIssueEditor">
      <div
        class="detail-dialog plan-dialog issue-editor-dialog app-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="编辑巡河湖问题"
      >
        <header class="detail-head">
          <div>
            <span>待提交问题</span>
            <h2>编辑问题</h2>
          </div>
          <button type="button" aria-label="关闭" @click="closeIssueEditor">
            <CloseIcon />
          </button>
        </header>

        <form class="plan-form issue-editor-form" @submit.prevent="saveIssueEditor">
          <label class="plan-field full-field">
            <span>问题名称 <b>*</b></span>
            <input v-model="issueForm.name" type="text" placeholder="请输入问题名称" />
          </label>

          <label class="plan-field">
            <span>问题类型</span>
            <select v-model="issueForm.category">
              <option v-for="category in issueCategories" :key="category">{{ category }}</option>
            </select>
          </label>

          <label class="plan-field">
            <span>严重程度</span>
            <select v-model="issueForm.severity">
              <option>一般</option>
              <option>较重</option>
              <option>紧急</option>
            </select>
          </label>

          <label class="plan-field full-field">
            <span>所在河湖 <b>*</b></span>
            <input v-model="issueForm.target" type="text" placeholder="请输入所在河湖及河段" />
          </label>

          <label class="plan-field">
            <span>上报人员 <b>*</b></span>
            <input v-model="issueForm.reporter" type="text" placeholder="请输入上报人员" />
          </label>

          <label class="plan-field">
            <span>发现时间 <b>*</b></span>
            <input v-model="issueForm.foundAt" type="text" placeholder="YYYY-MM-DD HH:mm" />
          </label>

          <label class="plan-field full-field">
            <span>问题描述</span>
            <textarea
              v-model="issueForm.description"
              rows="4"
              placeholder="请填写现场情况、问题位置和拟处置建议"
            ></textarea>
          </label>

          <p v-if="issueEditorError" class="plan-form-error">
            {{ issueEditorError }}
          </p>

          <footer class="plan-form-foot full-field">
            <button type="button" class="secondary-action" @click="closeIssueEditor">
              取消
            </button>
            <button type="submit" class="primary-action">
              <CheckCircleIcon />
              保存
            </button>
          </footer>
        </form>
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
            </div>
          </div>
          <button type="button" aria-label="关闭" @click="selectedDetail = null">
            <CloseIcon />
          </button>
        </header>
        <div class="issue-detail-main">
          <div class="issue-detail-left">
            <section class="issue-basic-card">
          <header class="issue-basic-head">
            <strong>问题记录</strong>
            <span class="status-tag" :class="`tone-${statusTone(selectedDetail.status)}`">
              {{ selectedDetail.status }}
            </span>
          </header>
          <dl class="issue-basic-list">
            <div>
              <dt>问题编号</dt>
              <dd>{{ selectedDetail.issueNo }}</dd>
            </div>
            <div>
              <dt>问题类型</dt>
              <dd>{{ selectedDetail.category }}</dd>
            </div>
            <div>
              <dt>巡河工单编号</dt>
              <dd>{{ selectedDetail.workOrderNo }}</dd>
            </div>
            <div>
              <dt>巡河时间</dt>
              <dd>{{ selectedDetail.patrolTime }}</dd>
            </div>
            <div>
              <dt>巡河人</dt>
              <dd>{{ selectedDetail.patrolPerson }}</dd>
            </div>
            <div>
              <dt>所属河段</dt>
              <dd>{{ selectedDetail.riverName }}</dd>
            </div>
            <div class="wide">
              <dt>问题描述</dt>
              <dd>{{ selectedDetail.description }}</dd>
            </div>
          </dl>
            </section>
            <section class="issue-attachments">
            <header class="attachment-head">
              <div>
                <strong>现场附件</strong>
                <small>图片 / 视频 / 音频</small>
              </div>
              <span>共 {{ selectedDetail.attachments?.length ?? 0 }} 个</span>
            </header>
            <div class="attachment-groups">
              <section
                v-for="group in issueAttachmentGroups"
                :key="group.type"
                class="attachment-group"
                :class="`is-${group.type}`"
              >
                <header>
                  <div>
                    <ImageIcon v-if="group.type === 'image'" />
                    <VideoIcon v-else-if="group.type === 'video'" />
                    <SoundIcon v-else />
                    <span>{{ group.label }}</span>
                  </div>
                  <span>{{ group.items.length }}</span>
                </header>
                <div class="attachment-file-list">
                  <button
                    v-for="attachment in group.items"
                    :key="attachment.id"
                    type="button"
                    class="attachment-file"
                    :aria-label="`预览${attachment.name}`"
                    @click="previewIssueAttachment(attachment)"
                  >
                    <span class="attachment-file-icon">
                      <ImageIcon v-if="attachment.type === 'image'" />
                      <VideoIcon v-else-if="attachment.type === 'video'" />
                      <SoundIcon v-else />
                    </span>
                    <span>{{ attachment.name }}</span>
                  </button>
                </div>
              </section>
              <p v-if="!issueAttachmentGroups.length" class="attachment-empty">
                暂无现场附件
              </p>
            </div>
            </section>
          </div>

          <section
            v-if="issueWorkflow"
            class="issue-workflow"
            :class="`tone-${issueWorkflow.tone}`"
          >
            <header class="issue-workflow-head">
              <div>
                <strong>业务流程</strong>
                <small>{{ issueWorkflow.label }}</small>
              </div>
            </header>
            <ol class="issue-workflow-list">
              <li
                v-for="step in issueWorkflow.steps"
                :key="step.key"
                class="issue-workflow-step"
                :class="`is-${step.state}`"
              >
                <span class="issue-workflow-node" aria-hidden="true">
                  <CheckCircleIcon v-if="step.state === 'complete'" />
                  <i v-else></i>
                </span>
                <div class="issue-workflow-content">
                  <header>
                    <strong>{{ step.title }}</strong>
                    <span>{{ issueWorkflowStateLabel(step.state) }}</span>
                  </header>
                  <dl v-if="step.metas.length" class="issue-workflow-meta">
                    <div v-for="meta in step.metas" :key="`${step.key}-${meta.label}`">
                      <dt>{{ meta.label }}</dt>
                      <dd>{{ meta.value }}</dd>
                    </div>
                  </dl>
                </div>
              </li>
            </ol>
          </section>
        </div>
        <footer class="detail-foot">
          <span><UserIcon />兵团河湖长制综合管理信息平台</span>
          <div class="issue-decision-actions">
            <button type="button" class="secondary-action" @click="selectedDetail = null">
              关闭
            </button>
            <button
              v-if="selectedDetail.status === '待确认'"
              type="button"
              class="issue-confirm-action confirm-problem"
              @click="confirmIssueAsProblem"
            >
              <ErrorCircleIcon />
              确认是问题
            </button>
            <button
              v-if="selectedDetail.status === '待确认'"
              type="button"
              class="issue-confirm-action confirm-not-problem"
              @click="confirmIssueAsNotProblem"
            >
              <CheckCircleIcon />
              确认不是问题
            </button>
            <button
              v-if="selectedDetail.status === '待河湖长复核'"
              type="button"
              class="issue-confirm-action confirm-review"
              @click="confirmIssueReview"
            >
              <CheckCircleIcon />
              确认复核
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

.page-head--actions {
  justify-content: flex-end;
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

.stats-head-actions {
  min-width: 0;
  flex: 1;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.stats-time-filter {
  display: flex;
  min-width: 0;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  flex-wrap: wrap;
}

.stats-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin: 0 0 13px;
  padding: 7px 12px;
  border: 1px solid #e2ecf0;
  border-radius: 8px;
  background: #f4f8fa;
}

.stats-presets {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.stats-dates {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stats-dates .stats-date-field input {
  width: 132px;
}
.stats-range-button {
  height: 30px;
  padding: 0 12px;
  border: 0;
  border-radius: 4px;
  color: #40565e;
  background: transparent;
  font-family: inherit;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}

.stats-range-button:hover {
  color: var(--water-primary);
  background: #eaf6f8;
}

.stats-range-button.active {
  color: #fff;
  background: #12607f;
}

.stats-date-field {
  display: inline-flex;
  height: 30px;
  align-items: center;
  padding: 0 8px;
  border: 1px solid #c8d9de;
  border-radius: 4px;
  background: #fff;
}

.stats-date-field input {
  width: 126px;
  min-width: 0;
  border: 0;
  outline: none;
  color: #3f565e;
  background: transparent;
  font-family: inherit;
  font-size: 12px;
}

.stats-date-separator {
  color: #819096;
  font-size: 12px;
}

.list-actions {
  min-width: 0;
  flex: 1;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.list-actions .create-plan-action,
.list-actions .query-action,
.list-actions .reset-action,
.list-actions select,
.list-actions .list-search input {
  font-size: 14px;
}

.date-range,
.primary-action,
.query-action,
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

.metric-grid.combined-metric-card {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 104px;
  align-content: center;
  gap: 12px 8px;
  margin-bottom: 0;
  padding: 16px 18px 20px;
  overflow: hidden;
  border: 0;
  border-radius: 0;
  background: #fff;
}

.combined-metric-card .metric-card {
  min-height: 0;
  padding: 10px 12px;
  border: 0;
  border-radius: 0;
  background: transparent;
}

.combined-metric-card .metric-card::before {
  display: none;
}

.combined-metric-card .metric-icon {
  width: 44px;
  height: 44px;
  border-radius: 8px;
  font-size: 20px;
}

.combined-metric-card .metric-copy {
  gap: 3px;
}

.combined-metric-card .metric-note {
  position: static;
  margin-top: 1px;
  color: #8b989d;
  font-size: 9px;
}

.plan-summary-head {
  min-height: 50px;
  padding: 10px 16px;
  background: #fff;
}

.plan-summary-head strong {
  display: flex;
  align-items: center;
  gap: 8px;
}

.plan-summary-head strong::before {
  width: 3px;
  height: 14px;
  border-radius: 2px;
  background: #4dabf7;
  content: "";
}

.metric-icon {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  border-radius: 4px;
  color: #0ea5b7;
  background: #e6fbfd;
  font-size: 18px;
}

.tone-green .metric-icon {
  color: #2fb344;
  background: #eafbea;
}

.tone-amber .metric-icon {
  color: #f08c00;
  background: #fff4e0;
}

.tone-red .metric-icon {
  color: #f03e3e;
  background: #ffe8e8;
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

.situation-section {
  margin-bottom: 12px;
}

.situation-group-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.situation-group {
  overflow: hidden;
  border: 1px solid transparent;
  border-radius: 8px;
  box-shadow: 0 8px 20px rgba(27, 67, 91, 0.055);
}

.situation-group.tone-blue {
  border-color: #dce9fa;
  background: linear-gradient(105deg, #f6faff 0%, #fbfdff 62%, #f0f7ff 100%);
}

.situation-group.tone-green {
  border-color: #dcefe5;
  background: linear-gradient(105deg, #f6fcf9 0%, #fbfefc 62%, #f0faf5 100%);
}

.situation-group-head {
  display: flex;
  min-height: 39px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 14px 8px;
  border-bottom: 1px solid rgba(89, 119, 129, 0.12);
}

.situation-group-head strong {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #29454d;
  font-size: 12px;
}

.situation-group-head strong::before {
  width: 3px;
  height: 14px;
  border-radius: 2px;
  background: #4dabf7;
  content: "";
}

.situation-group.tone-green .situation-group-head strong::before {
  background: #51cf66;
}

.situation-group-head > span {
  color: #859499;
  font-size: 9px;
}

.situation-group-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.situation-metric {
  position: relative;
  display: flex;
  min-width: 0;
  min-height: 76px;
  align-items: center;
  gap: 9px;
  padding: 10px 12px;
}

.situation-metric + .situation-metric {
  border-left: 1px dashed rgba(91, 120, 130, 0.18);
}

.situation-metric-icon {
  display: grid;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  place-items: center;
  border-radius: 7px;
  background: rgba(77, 171, 247, 0.1);
}

.situation-metric-icon svg {
  width: 18px;
  height: 18px;
}

.situation-metric.tone-blue .situation-metric-icon {
  color: #2f6ed8;
  background: rgba(77, 131, 224, 0.1);
}

.situation-metric.tone-green .situation-metric-icon {
  color: #26855f;
  background: rgba(57, 166, 117, 0.11);
}

.situation-metric.tone-orange .situation-metric-icon {
  color: #e47b15;
  background: rgba(240, 140, 0, 0.1);
}

.situation-metric.tone-violet .situation-metric-icon {
  color: #7054d8;
  background: rgba(112, 84, 216, 0.1);
}

.situation-metric.tone-rose .situation-metric-icon {
  color: #df4c63;
  background: rgba(223, 76, 99, 0.1);
}

.situation-copy {
  position: relative;
  z-index: 1;
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.situation-copy > small {
  font-size: 10px;
  font-weight: 700;
  line-height: 1.2;
}

.situation-metric.tone-blue .situation-copy > small,
.situation-metric.tone-blue .situation-copy > strong,
.situation-metric.tone-blue .situation-copy > strong i {
  color: #2f6ed8;
}

.situation-metric.tone-green .situation-copy > small,
.situation-metric.tone-green .situation-copy > strong,
.situation-metric.tone-green .situation-copy > strong i {
  color: #26855f;
}

.situation-metric.tone-orange .situation-copy > small,
.situation-metric.tone-orange .situation-copy > strong,
.situation-metric.tone-orange .situation-copy > strong i {
  color: #e47b15;
}

.situation-metric.tone-violet .situation-copy > small,
.situation-metric.tone-violet .situation-copy > strong,
.situation-metric.tone-violet .situation-copy > strong i {
  color: #7054d8;
}

.situation-metric.tone-rose .situation-copy > small,
.situation-metric.tone-rose .situation-copy > strong,
.situation-metric.tone-rose .situation-copy > strong i {
  color: #df4c63;
}

.situation-copy > strong {
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 23px;
  line-height: 1;
}

.situation-copy > strong i {
  margin-left: 4px;
  font-family: "Microsoft YaHei", sans-serif;
  font-size: 10px;
  font-style: normal;
  font-weight: 600;
}

.situation-copy > span {
  color: rgba(68, 82, 92, 0.58);
  font-size: 8px;
  line-height: 1.25;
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

.stats-metric-embed {
  display: flex;
  min-width: 0;
  flex-direction: column;
  margin-bottom: 0;
}

.stats-metric-embed .combined-metric-card {
  flex: 1;
  min-height: 0;
}

.stats-metric-embed .plan-metrics-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-auto-rows: minmax(78px, 1fr);
}

.patrol-analysis-grid {
  grid-template-columns: minmax(0, 1.4fr) minmax(360px, 0.72fr);
}

.region-analysis-body {
  display: grid;
  min-height: 296px;
  grid-template-columns: minmax(220px, 0.68fr) minmax(0, 1.32fr);
}

.region-overview {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 18px 14px;
}

.region-donut {
  position: relative;
  display: grid;
  flex: 0 0 142px;
  width: 142px;
  height: 142px;
  place-items: center;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgba(23, 53, 61, 0.06);
}

.region-donut-ring {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  transform: rotate(-90deg);
}

.region-donut-segment {
  fill: none;
  stroke-width: 5.6;
  cursor: pointer;
  transition:
    opacity 160ms ease,
    stroke-width 160ms ease;
}

.region-donut-segment:hover,
.region-donut-segment.active {
  stroke-width: 7;
}

.region-donut > div {
  position: relative;
  z-index: 1;
  display: flex;
  width: 92px;
  height: 92px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 5px rgba(20, 55, 67, 0.1);
}

.region-donut strong {
  color: #17353d;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 25px;
}

.region-donut span {
  color: #7b8b91;
  font-size: 10px;
}

.region-legend {
  display: grid;
  max-height: 146px;
  width: 100%;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 5px 7px;
  overflow-y: auto;
}

.region-legend button {
  display: grid;
  min-width: 0;
  min-height: 30px;
  grid-template-columns: 8px minmax(0, 1fr) auto;
  align-items: center;
  gap: 6px;
  padding: 4px 7px;
  border: 1px solid transparent;
  border-radius: 3px;
  color: #5d7077;
  background: transparent;
  font-size: 11px;
  text-align: left;
  cursor: pointer;
}

.region-legend button:hover {
  background: #f4fafb;
}

.region-legend button.active {
  border-color: #bcd8de;
  color: #23434c;
  background: #edf7f9;
  font-weight: 600;
}

.region-legend button i {
  width: 7px;
  height: 7px;
  border-radius: 2px;
}

.region-legend button span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.region-legend button strong {
  color: #35515a;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10px;
}

.region-drilldown {
  display: flex;
  min-width: 0;
  flex-direction: column;
  padding: 16px 18px 13px;
  border-left: 1px solid #dce8eb;
  background: #fbfdfd;
}

.region-drilldown-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.region-drilldown-head > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.region-back-button {
  align-self: flex-start;
  margin-bottom: 2px;
  padding: 0;
  border: 0;
  color: var(--water-primary);
  background: transparent;
  font-family: inherit;
  font-size: 10px;
  cursor: pointer;
}

.region-back-button:hover {
  text-decoration: underline;
}

.region-drilldown-head strong {
  color: #2c4851;
  font-size: 13px;
}

.region-drilldown-head small {
  color: #839197;
  font-size: 10px;
}

.region-drilldown-head > span {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 14px;
  font-weight: 700;
}

.region-column-chart {
  display: flex;
  min-height: 215px;
  flex: 1;
  align-items: stretch;
  justify-content: space-around;
  gap: 12px;
  padding: 18px 0 0;
  background: repeating-linear-gradient(
    to top,
    transparent 0 42px,
    rgba(0, 103, 125, 0.07) 43px
  );
}

.region-column {
  display: grid;
  min-width: 0;
  flex: 1;
  max-width: 78px;
  grid-template-rows: 20px minmax(112px, 1fr) 36px;
  align-items: end;
  justify-items: center;
  gap: 4px;
  padding: 0;
  border: 0;
  outline-offset: 3px;
  background: transparent;
  font-family: inherit;
  cursor: pointer;
}

.region-column:hover .region-column-track,
.region-column:focus-visible .region-column-track {
  background: #e3eef1;
}

.region-column > strong {
  color: #5e737a;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 11px;
}

.region-column-track {
  display: flex;
  width: min(42px, 64%);
  height: 100%;
  align-items: flex-end;
  overflow: hidden;
  border-radius: 3px 3px 0 0;
  background: #edf4f6;
}

.region-column-track span {
  display: block;
  width: 100%;
  min-height: 3px;
  border-radius: 3px 3px 0 0;
}

.region-column small {
  width: 100%;
  color: #71838a;
  font-size: 10px;
  line-height: 1.35;
  text-align: center;
  overflow-wrap: anywhere;
}

.region-empty {
  display: grid;
  flex: 1;
  place-items: center;
  color: #8a999e;
  font-size: 11px;
}

.region-detail-overlay {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(17, 42, 50, 0.28);
}

.region-detail-popover {
  position: relative;
  width: min(390px, calc(100vw - 32px));
  overflow: hidden;
  border: 1px solid #c7dde2;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 22px 60px rgba(16, 49, 59, 0.2);
}

.region-detail-close {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 1;
  display: grid;
  flex: 0 0 30px;
  width: 30px;
  height: 30px;
  place-items: center;
  border: 1px solid #cadcdf;
  border-radius: 4px;
  color: #60747a;
  background: #fff;
  cursor: pointer;
}

.region-detail-close:hover {
  color: var(--water-primary);
  border-color: #8abec8;
}

.region-detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding: 50px 16px 16px;
}

.region-detail-grid > div {
  display: flex;
  min-height: 82px;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  padding: 12px 14px;
  border: 1px solid #e1ebee;
  border-radius: 4px;
  background: #fbfdfd;
}

.region-detail-grid span {
  color: #71848a;
  font-size: 11px;
}

.region-detail-grid strong {
  color: #155f73;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 24px;
  line-height: 1;
}

.region-detail-grid i {
  margin-left: 4px;
  color: #7c8d93;
  font-family: "Microsoft YaHei", sans-serif;
  font-size: 10px;
  font-style: normal;
  font-weight: 500;
}

.issue-stats-panel {
  display: flex;
  flex-direction: column;
}

.issue-category-list {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: flex-start;
  padding: 12px 16px 16px;
}

.issue-category-row {
  display: flex;
  min-height: 54px;
  flex-direction: column;
  justify-content: center;
  gap: 7px;
  padding: 7px 0;
  border-bottom: 1px solid #e5edef;
}

.issue-category-row:last-child {
  border-bottom: 0;
}

.issue-category-row-head,
.issue-category-progress-line {
  display: flex;
  align-items: center;
}

.issue-category-row-head {
  justify-content: space-between;
  gap: 10px;
}

.issue-category-name {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #3d565e;
  font-size: 12px;
  font-weight: 600;
}

.issue-category-name i {
  width: 7px;
  height: 7px;
  flex: 0 0 7px;
  border-radius: 50%;
}

.issue-category-total {
  color: #334d55;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.issue-category-progress-line {
  gap: 8px;
}

.issue-category-progress {
  display: flex;
  min-width: 0;
  height: 7px;
  flex: 1;
  overflow: hidden;
  border-radius: 7px;
  background: #dce2e4;
}

.issue-category-progress > span {
  height: 100%;
  border-radius: inherit;
  transition: width 180ms ease;
}

.issue-category-progress > span.handled {
  background: #43aa7a;
}

.issue-category-counts {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: baseline;
  gap: 3px;
  color: #7c8d93;
  font-size: 10px;
  white-space: nowrap;
}

.issue-category-counts strong {
  color: #334d55;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 11px;
}

.issue-category-counts em {
  color: #b8c2c5;
  font-style: normal;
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

.completion-report-card {
  overflow: hidden;
}

.completion-report-head {
  display: flex;
  min-height: 58px;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 15px;
  border-bottom: 1px solid #d8e6ea;
  background: #fcfefe;
}

.completion-report-head > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.completion-report-head strong {
  color: #263f47;
  font-size: 15px;
}

.completion-report-head small {
  color: #819096;
  font-size: 11px;
}

.completion-report-head > span {
  flex: 0 0 auto;
  color: var(--water-primary);
  font-size: 12px;
  font-weight: 650;
}

.completion-filter-bar {
  display: grid;
  grid-template-columns: 112px 180px minmax(240px, 1fr) 200px auto;
  align-items: end;
  gap: 10px;
  padding: 12px 15px;
  border-bottom: 1px solid #d8e6ea;
  background: #f7fbfc;
}

.completion-filter-field {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 5px;
}

.completion-filter-field > span {
  color: #60747b;
  font-size: 11px;
  font-weight: 600;
}

.completion-filter-field select {
  width: 100%;
  height: 36px;
  padding: 0 9px;
  border: 1px solid #c8d5da;
  border-radius: 4px;
  outline: 0;
  color: #314a52;
  background: #fff;
  font-size: 12px;
}

.completion-filter-field select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.08);
}

.completion-division-field :deep(.division-tree-trigger) {
  height: 36px;
  font-size: 12px;
}

.completion-filter-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.completion-filter-actions button {
  min-width: 72px;
}

.completion-filter-actions svg {
  font-size: 14px;
}

.completion-matrix-wrap {
  max-height: calc(100vh - 286px);
  min-height: 430px;
  overflow: auto;
  background: #fff;
}

.completion-matrix-table {
  width: 100%;
  min-width: 1180px;
  border-collapse: separate;
  border-spacing: 0;
}

.completion-matrix-table th,
.completion-matrix-table td {
  padding: 10px 9px;
  border-right: 1px solid #e6eef0;
  border-bottom: 1px solid #e6eef0;
  color: #455b63;
  font-size: 12px;
  text-align: center;
}

.completion-matrix-table th {
  position: sticky;
  z-index: 1;
  color: #50666e;
  background: #f0f6f8;
  font-size: 11px;
  font-weight: 650;
}

.completion-matrix-table thead tr:first-child th {
  top: 0;
  height: 42px;
}

.completion-matrix-table thead tr:nth-child(2) th {
  top: 42px;
  height: 38px;
}

.completion-matrix-table th:first-child,
.completion-matrix-table td:first-child {
  width: 58px;
}

.completion-matrix-table th:nth-child(2),
.completion-matrix-table td:nth-child(2) {
  width: 74px;
}

.completion-matrix-table th:nth-child(3),
.completion-matrix-table td:nth-child(3) {
  width: 245px;
  text-align: left;
}

.completion-matrix-table th:last-child,
.completion-matrix-table td:last-child {
  border-right: 0;
}

.completion-matrix-table tbody tr:hover td {
  background: #f8fcfd;
}

.completion-matrix-table tbody tr.is-total td {
  color: #203e47;
  background: #edf7f9;
  font-weight: 650;
}

.completion-matrix-table tbody tr.is-corps td {
  background: #f6fbfc;
  font-weight: 600;
}

.completion-column-head {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 82px;
}

.completion-column-head.is-completed {
  color: #226b56;
}

.completion-column-head.is-incomplete {
  color: #8a6a25;
}

.completion-level-tag {
  display: inline-flex;
  min-width: 38px;
  height: 22px;
  align-items: center;
  justify-content: center;
  padding: 0 7px;
  border-radius: 3px;
  color: #50666d;
  background: #edf2f4;
  font-size: 10px;
  font-weight: 650;
}

.completion-level-tag.is-level-total {
  color: #0d6474;
  background: #dceff3;
}

.completion-level-tag.is-level-兵团 {
  color: #225a78;
  background: #e5f0f7;
}

.completion-level-tag.is-level-师 {
  color: #21694f;
  background: #e4f4ec;
}

.completion-level-tag.is-level-团 {
  color: #82631f;
  background: #f8efd9;
}

.completion-level-tag.is-level-连 {
  color: #795257;
  background: #f4e8ea;
}

.completion-region-label {
  color: #304b53;
  font-size: 12px;
  font-weight: 600;
}

.completion-number {
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 12px;
}

.completion-number.is-completed {
  color: #28745b;
  background: rgba(45, 147, 106, 0.035);
}

.completion-number.is-incomplete {
  color: #8d6a26;
  background: rgba(184, 137, 39, 0.035);
}

.completion-report-foot {
  display: flex;
  min-height: 44px;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 8px 15px;
  border-top: 1px solid #d8e6ea;
  color: #7c8d93;
  background: #fbfdfd;
  font-size: 10px;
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

.query-action {
  border: 1px solid var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.query-action:hover {
  border-color: var(--water-primary-hover);
  background: var(--water-primary-hover);
}

.plan-table {
  min-width: 1500px;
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
  width: 120px;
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
  width: 100px;
}

.plan-table th:nth-child(11) {
  width: 160px;
}

.plan-table th:nth-child(12) {
  width: 140px;
}

.issue-table {
  min-width: 1120px;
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
  width: 42px;
}

.issue-table th:nth-child(2) {
  width: 126px;
}

.issue-table th:nth-child(3) {
  width: 126px;
}

.issue-table th:nth-child(4) {
  width: 150px;
}

.issue-table th:nth-child(5) {
  width: 64px;
}

.issue-table th:nth-child(6) {
  width: 118px;
}

.issue-table th:nth-child(7) {
  width: 68px;
}

.issue-table th:nth-child(8) {
  width: 100px;
}

.issue-table th:nth-child(9) {
  width: 108px;
}

.issue-table th:nth-child(10) {
  width: 210px;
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

.issue-table td:nth-child(9) .status-tag {
  min-width: 88px;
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

.plan-name-link {
  max-width: 100%;
  padding: 0;
  overflow: hidden;
  border: 0;
  color: #29454d;
  background: transparent;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

.plan-name-link:hover {
  color: var(--water-primary);
  text-decoration: underline;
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
.plan-table td:nth-child(8),
.plan-table td:nth-child(9),
.plan-table td:nth-child(11) {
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

.issue-row-actions {
  justify-content: flex-start;
  gap: 8px;
  white-space: nowrap;
}

.row-action-confirm {
  color: #15805c;
}

.row-action-confirm:hover {
  color: #0f6749;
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
  flex-wrap: wrap;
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

.work-order-dialog .detail-head h2 {
  margin-top: 0;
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
  width: min(1040px, calc(100vw - 36px));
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

.issue-detail-dialog .detail-grid > div {
  min-height: 68px;
}

.issue-basic-card {
  margin: 15px 18px 18px;
  padding: 16px 18px 4px;
  border: 1px solid #d7e4e7;
  border-radius: 6px;
  background: #fff;
}

.issue-basic-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 13px;
}

.issue-basic-head > strong {
  position: relative;
  padding-left: 11px;
  color: #223b43;
  font-size: 16px;
  font-weight: 650;
  line-height: 1.4;
}

.issue-basic-head > strong::before {
  content: '';
  position: absolute;
  top: 2px;
  bottom: 2px;
  left: 0;
  width: 3px;
  border-radius: 2px;
  background: var(--water-primary);
}

.issue-basic-head > .status-tag {
  flex: 0 0 auto;
  height: 26px;
  padding: 0 9px;
  font-family: inherit;
  font-size: 13px;
}

.issue-basic-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 44px;
  margin: 0;
  padding: 0;
}

.issue-basic-list > div {
  display: grid;
  grid-template-columns: 86px minmax(0, 1fr);
  align-items: baseline;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px dashed #dbe7ea;
}

.issue-basic-list > div.wide {
  grid-column: 1 / -1;
}

.issue-basic-list dt {
  color: #7f9299;
  font-size: 14px;
  line-height: 1.5;
}

.issue-basic-list dd {
  min-width: 0;
  margin: 0;
  color: #263f47;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
}

.issue-workflow {
  --workflow-accent: var(--water-primary);
  --workflow-soft: #eef7f9;
  margin: 0;
  padding: 15px 16px 8px;
  border: 1px solid #d7e4e7;
  border-radius: 6px;
  background: linear-gradient(135deg, #fbfefe, var(--workflow-soft));
}

.issue-workflow.tone-problem {
  --workflow-accent: #b55252;
  --workflow-soft: #fbf5f5;
}

.issue-workflow.tone-non-problem {
  --workflow-accent: #3f855f;
  --workflow-soft: #f3f9f5;
}

.issue-workflow.tone-pending {
  --workflow-accent: #2f7082;
  --workflow-soft: #f1f8fa;
}

.issue-workflow-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}

.issue-workflow-head > div {
  display: flex;
  min-width: 0;
  align-items: baseline;
  gap: 9px;
}

.issue-workflow-head strong {
  position: relative;
  padding-left: 11px;
  color: #223b43;
  font-size: 16px;
  font-weight: 650;
}

.issue-workflow-head strong::before {
  content: '';
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 0;
  width: 3px;
  border-radius: 2px;
  background: var(--workflow-accent);
}

.issue-workflow-head small {
  color: #778b92;
  font-size: 12px;
}

.issue-workflow-list {
  display: grid;
  gap: 0;
  margin: 0;
  padding: 2px 0 0;
  list-style: none;
}

.issue-workflow-step {
  position: relative;
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr);
  gap: 11px;
  padding-bottom: 15px;
}

.issue-workflow-step:not(:last-child)::before {
  content: '';
  position: absolute;
  top: 25px;
  bottom: 0;
  left: 13px;
  width: 1px;
  background: #d3e1e5;
}

.issue-workflow-node {
  position: relative;
  z-index: 1;
  display: grid;
  width: 27px;
  height: 27px;
  place-items: center;
  border: 1px solid #c9d7db;
  border-radius: 50%;
  color: #fff;
  background: #fff;
}

.issue-workflow-node svg {
  font-size: 18px;
}

.issue-workflow-step.is-complete .issue-workflow-node {
  border-color: #3f855f;
  background: #3f855f;
}

.issue-workflow-step.is-current .issue-workflow-node {
  border: 2px solid var(--workflow-accent);
  box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.9);
}

.issue-workflow-step.is-current .issue-workflow-node i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--workflow-accent);
}

.issue-workflow-step.is-pending .issue-workflow-node i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #c0ced2;
}

.issue-workflow-content {
  min-width: 0;
  padding: 1px 0 13px;
  border-bottom: 1px dashed #d5e2e5;
}

.issue-workflow-step:last-child .issue-workflow-content {
  padding-bottom: 4px;
  border-bottom: 0;
}

.issue-workflow-content > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 25px;
}

.issue-workflow-content > header strong {
  color: #29434b;
  font-size: 14px;
  font-weight: 650;
}

.issue-workflow-content > header > span {
  flex: 0 0 auto;
  color: #7f9197;
  font-size: 11px;
}

.issue-workflow-step.is-complete .issue-workflow-content > header > span {
  color: #3f855f;
}

.issue-workflow-step.is-current .issue-workflow-content > header > span {
  color: var(--workflow-accent);
  font-weight: 650;
}

.issue-workflow-meta {
  display: grid;
  grid-template-columns: 1fr;
  gap: 5px;
  margin: 7px 0 0;
}

.issue-workflow-meta > div {
  display: flex;
  min-width: 0;
  align-items: baseline;
  gap: 8px;
}

.issue-workflow-meta dt {
  flex: 0 0 auto;
  color: #87999e;
  font-size: 12px;
}

.issue-workflow-meta dd {
  min-width: 0;
  margin: 0;
  color: #3b535b;
  font-size: 12px;
  font-weight: 550;
  line-height: 1.55;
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

.issue-detail-main {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(220px, 1fr);
  align-items: start;
  gap: 14px;
  margin: 0 18px 18px;
}

.issue-detail-left {
  display: grid;
  min-width: 0;
  gap: 14px;
}

.issue-detail-main .issue-basic-card {
  margin: 0;
}

.issue-detail-main .issue-basic-list {
  grid-template-columns: 1fr;
  column-gap: 0;
}

.issue-detail-main .issue-basic-list > div.wide {
  grid-column: auto;
}

.issue-detail-main .issue-attachments {
  padding: 0;
  overflow: hidden;
  border: 1px solid #d7e4e7;
  border-radius: 6px;
  background: #fff;
}

.issue-detail-main .attachment-head {
  margin: 0;
  padding: 15px 16px 12px;
  border-bottom: 1px solid #dce7ea;
  background: linear-gradient(90deg, #fbfefe, #f5fafb);
}

.issue-detail-main .attachment-head > div {
  align-items: center;
}

.attachment-groups {
  display: grid;
  gap: 16px;
  padding: 14px 15px 16px;
}

.attachment-group {
  --attachment-accent: #2f7c9b;
  --attachment-soft: #eff7fa;
  min-width: 0;
}

.attachment-group.is-video {
  --attachment-accent: #7255a4;
  --attachment-soft: #f4f1fa;
}

.attachment-group.is-audio {
  --attachment-accent: #a86d35;
  --attachment-soft: #fbf5ed;
}

.attachment-group > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}

.attachment-group > header > div {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 6px;
  color: #344d55;
  font-size: 13px;
  font-weight: 600;
}

.attachment-group > header > div svg {
  flex: 0 0 16px;
  color: var(--attachment-accent);
  font-size: 16px;
}

.attachment-group > header > span {
  color: #8b9a9f;
  font-size: 12px;
}

.attachment-file-list {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  gap: 8px;
}

.attachment-file {
  display: inline-grid;
  max-width: 100%;
  min-width: 0;
  height: 35px;
  grid-template-columns: 25px minmax(0, 1fr);
  align-items: center;
  gap: 6px;
  padding: 0 10px 0 6px;
  border: 1px solid #d8e4e7;
  border-radius: 4px;
  color: #38535b;
  background: var(--attachment-soft);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
}

.attachment-file:hover {
  border-color: var(--attachment-accent);
  color: var(--attachment-accent);
  background: #fff;
  box-shadow: 0 4px 12px rgba(31, 72, 83, 0.09);
}

.attachment-file > span:last-child {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
}

.issue-detail-main .attachment-file-icon {
  display: grid;
  width: 24px;
  height: 24px;
  place-items: center;
  border: 1px solid color-mix(in srgb, var(--attachment-accent) 24%, #fff);
  border-radius: 3px;
  color: var(--attachment-accent);
  background: #fff;
  font-size: 14px;
}

.attachment-empty {
  margin: 0;
  padding: 22px 0;
  color: #8a9a9f;
  font-size: 13px;
  text-align: center;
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

.work-order-foot-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.work-order-detail-foot {
  justify-content: flex-end;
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

.confirm-not-problem,
.confirm-review {
  border-color: #b9ddca;
  color: #26764f;
  background: #f1faf5;
}

.confirm-not-problem:hover,
.confirm-review:hover {
  border-color: #4b9b71;
  color: #fff;
  background: #3e9165;
}

.confirm-problem {
  border-color: #9fcbd5;
  color: var(--water-primary);
  background: #eff8fa;
}

.confirm-problem:hover {
  border-color: var(--water-primary);
  color: #fff;
  background: var(--water-primary);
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

.schedule-day-field {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #dce7ea;
}

.schedule-day-field > span {
  color: #52676f;
  font-size: 13px;
  font-weight: 600;
}

.schedule-day-field select {
  width: 128px;
  height: 34px;
  padding: 0 10px;
  border: 1px solid #c9dade;
  border-radius: 4px;
  color: #29474f;
  background: #fff;
  font-family: inherit;
  font-size: 13px;
}

.schedule-day-field select:focus {
  border-color: var(--water-primary);
  outline: 0;
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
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

fieldset:disabled .choice-pill,
fieldset:disabled .frequency-pill,
.choice-pill:has(input:disabled),
.frequency-pill:has(input:disabled) {
  border-color: #d7e1e4;
  color: #819399;
  background: #f3f7f8;
  cursor: not-allowed;
}

fieldset:disabled .choice-pill.active,
fieldset:disabled .frequency-pill.active,
.choice-pill:has(input:disabled).active,
.frequency-pill:has(input:disabled).active {
  border-color: #aebfc4;
  color: #526b73;
  background: #eaf0f2;
  box-shadow: none;
}

.chief-select-trigger:disabled {
  color: #819399;
  background: #f3f7f8;
  cursor: not-allowed;
}

.choice-pill.active,
.frequency-pill.active {
  border-color: var(--water-primary);
  color: var(--water-primary);
  background: #eaf6f8;
  box-shadow: inset 0 0 0 1px rgba(0, 103, 125, 0.08);
  font-weight: 600;
}

.daily-match-panel {
  padding: 11px 12px;
  border: 1px solid #cfe2e6;
  border-radius: 4px;
  background:
    linear-gradient(90deg, rgba(0, 103, 125, 0.04), transparent 65%),
    #f7fbfc;
}

.daily-match-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.daily-match-head > strong {
  color: #29474f;
  font-size: 14px;
  font-weight: 650;
}

.daily-match-counts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
  margin-top: 8px;
}

.daily-match-counts > span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #62777e;
  font-size: 12px;
}

.daily-match-counts svg {
  color: var(--water-primary);
  font-size: 14px;
}

.daily-match-counts strong {
  color: #1f5661;
  font-size: 14px;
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
  grid-template-columns: 34px minmax(0, 1fr);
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
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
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

.chief-filter-bar {
  display: grid;
  flex: 0 0 auto;
  grid-template-columns: minmax(280px, 1.35fr) minmax(180px, 1fr) 140px;
  gap: 10px;
  padding: 12px 14px;
  border-bottom: 1px solid #dce8eb;
  background: #fbfdfe;
}

.chief-division-filter,
.chief-filter-bar > label {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
}

.chief-division-filter > span,
.chief-filter-bar > label > span:not(.chief-filter-input) {
  color: #62777e;
  font-size: 12px;
  font-weight: 600;
}

.chief-filter-input {
  display: flex;
  height: 36px;
  align-items: center;
  gap: 7px;
  padding: 0 10px;
  border: 1px solid #c8d5da;
  border-radius: 4px;
  color: #7c8f96;
  background: #fff;
}

.chief-filter-input:focus-within {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.08);
}

.chief-filter-input svg {
  flex: 0 0 15px;
  color: var(--water-primary);
  font-size: 15px;
}

.chief-filter-input input {
  min-width: 0;
  flex: 1;
  border: 0;
  outline: 0;
  color: #2f4850;
  background: transparent;
  font: inherit;
  font-size: 12px;
}

.chief-filter-input input::placeholder {
  color: #9aa8ad;
}

.chief-level-filter select {
  width: 100%;
  height: 36px;
  padding: 0 10px;
  border: 1px solid #c8d5da;
  border-radius: 4px;
  color: #2f4850;
  background: #fff;
  font: inherit;
  font-size: 12px;
}

.chief-level-filter select:focus-visible {
  border-color: var(--water-primary);
  outline: 0;
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.08);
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
  min-width: 820px;
  table-layout: fixed;
}

.work-order-table th {
  position: sticky;
  top: 0;
  z-index: 1;
}

.work-order-table th:first-child,
.work-order-table td:first-child {
  width: 44px;
  text-align: center;
}

.work-order-table th:nth-child(2) {
  width: 108px;
}

.work-order-table th:nth-child(3) {
  width: 22%;
}

.work-order-table th:nth-child(4) {
  width: 74px;
}

.work-order-table th:nth-child(5) {
  width: 20%;
}

.work-order-table th:nth-child(6) {
  width: 78px;
}

.work-order-table th:nth-child(7) {
  width: 94px;
}

.work-order-table th:nth-child(8) {
  width: 64px;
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

  .ops-grid {
    grid-template-columns: 1fr;
  }

  .patrol-analysis-grid {
    grid-template-columns: minmax(0, 1.4fr) minmax(360px, 0.72fr);
  }

  .completion-filter-bar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .completion-filter-actions {
    justify-content: flex-end;
  }
}

@media (max-width: 980px) {
  .situation-group-grid {
    grid-template-columns: 1fr;
  }

  .patrol-analysis-grid {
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

  .completion-report-head,
  .completion-report-foot {
    align-items: flex-start;
    flex-direction: column;
  }

  .completion-filter-bar {
    grid-template-columns: 1fr;
  }

  .completion-filter-actions {
    justify-content: flex-start;
  }

  .completion-filter-actions button {
    flex: 1;
  }

  .completion-matrix-wrap {
    max-height: none;
    min-height: 0;
  }

  .situation-group-head {
    align-items: flex-start;
    flex-direction: column;
    gap: 2px;
  }

  .situation-metric {
    min-height: 96px;
    align-items: flex-start;
    flex-direction: column;
    gap: 6px;
    padding: 10px 9px;
  }

  .situation-metric-icon {
    width: 28px;
    height: 28px;
    flex-basis: 28px;
  }

  .situation-metric-icon svg {
    width: 16px;
    height: 16px;
  }

  .situation-copy > strong {
    font-size: 20px;
  }

  .region-analysis-body {
    grid-template-columns: 1fr;
  }

  .region-drilldown {
    padding: 16px 14px 13px;
    border-top: 1px solid #dce8eb;
    border-left: 0;
  }

  .region-column-chart {
    min-height: 205px;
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

  .issue-basic-card {
    margin: 12px 12px 14px;
    padding: 14px 13px 4px;
  }

  .issue-detail-main {
    grid-template-columns: minmax(0, 3fr) minmax(200px, 1fr);
    gap: 10px;
    margin: 0 12px 14px;
  }

  .issue-workflow {
    margin: 0;
    padding: 14px 13px 7px;
  }

  .issue-workflow-head {
    align-items: flex-start;
    flex-direction: column;
    gap: 7px;
  }

  .issue-workflow-head > div {
    align-items: flex-start;
    flex-direction: column;
    gap: 3px;
  }

  .issue-workflow-meta {
    grid-template-columns: 1fr;
    gap: 5px;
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

  .attachment-groups {
    gap: 14px;
    padding: 13px;
  }

  .plan-dialog,
  .work-order-dialog {
    width: 100%;
    max-height: calc(100vh - 24px);
  }

  .work-order-foot-actions {
    width: 100%;
    align-items: flex-end;
    flex-direction: column;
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

  .chief-selector-dialog {
    width: 100%;
  }

  .chief-selector-body {
    overflow-y: auto;
  }

  .chief-filter-bar {
    grid-template-columns: 1fr;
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

}

@media (max-width: 560px) {
  .issue-detail-main {
    grid-template-columns: 1fr;
  }

  .issue-basic-list {
    grid-template-columns: 1fr;
  }

  .issue-basic-list > div.wide {
    grid-column: auto;
  }
}
</style>
