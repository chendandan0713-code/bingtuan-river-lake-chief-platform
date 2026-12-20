<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import {
  AddIcon,
  CalendarIcon,
  CheckCircleIcon,
  CloseIcon,
  CloudUploadIcon,
  ExportIcon,
  HistoryIcon,
  ImageIcon,
  LocationIcon,
  MobileIcon,
  SearchIcon,
  SendIcon,
  SoundIcon,
  TaskAddIcon,
  TaskIcon,
  UserIcon,
  VideoIcon,
} from 'tdesign-icons-vue-next'
import satelliteImage from '@/assets/xinjiang-satellite.png'
import TablePagination from '@/components/TablePagination.vue'
import { useTablePagination } from '@/composables/useTablePagination'
import { lakeEntries, riverEntries } from '@/data/platform'

type PatrolType = '巡河' | '巡湖'
type TaskStatus = '待执行' | '执行中' | '已完成' | '已逾期'
type PatrolMethod = '自主巡河' | '日常工单' | '临时工单'
type RiverLakeResult = '发现问题' | '正常'
type PatrolIssue = '未发现异常' | '岸线环境问题' | '水域秩序问题' | '设施损坏' | '其他问题'
type ReportUploadKind = 'photos' | 'audio' | 'attachments'
type PatrolIssueType = '乱占' | '乱采' | '乱堆' | '乱建' | '其他'
type TrackMode = 'idle' | 'draw' | 'issue'
type IssueAttachmentKind = 'photos' | 'audio' | 'videos'
type FieldIssueStatus = '暂存' | '已提交'

const patrolIssueTypes: PatrolIssueType[] = ['乱占', '乱采', '乱堆', '乱建', '其他']

interface TrackPoint {
  id: string
  x: number
  y: number
}

interface FieldPatrolIssue {
  id: string
  issueNo: string
  type: PatrolIssueType
  description: string
  longitude: string
  latitude: string
  coordinates: string
  address: string
  status: FieldIssueStatus
  point: { x: number; y: number }
  attachmentCount: number
  photoNames: string[]
  audioNames: string[]
  videoNames: string[]
}

type PatrolAttachmentKind = 'image' | 'video' | 'audio' | 'file'

interface PatrolRecordAttachment {
  id: string
  name: string
  kind: PatrolAttachmentKind
}

interface PatrolRecordIssue {
  id: string
  issueNo: string
  type: string
  description: string
  occurredAt: string
  address: string
  coordinates: string
  mapX: number
  mapY: number
  attachments: PatrolRecordAttachment[]
}

interface PatrolRecord {
  id: string
  startedAt: string
  finishedAt: string
  duration: number
  distance: number
  trackPoints: TrackPoint[]
  issues: PatrolRecordIssue[]
  attachments: PatrolRecordAttachment[]
  workOrderType: string
}

interface PatrolReport {
  time: string
  operator: string
  progress: number
  location: string
  issue: PatrolIssue
  description: string
  photoCount: number
}

interface OperationLog {
  id: string
  time: string
  operator: string
  action: string
  detail: string
}

interface PatrolTask {
  id: string
  orderNo: string
  name: string
  type: PatrolType
  target: string
  division: string
  executor: string
  patrolMethod: PatrolMethod
  patrolTime: string
  distance: number
  riverLakeResult: RiverLakeResult
  deadline: string
  plannedExecutionAt?: string
  status: TaskStatus
  progress: number
  issuedAt: string
  requirement: string
  latestReport?: PatrolReport
  record?: PatrolRecord
  logs: OperationLog[]
}

interface ExecutorOption {
  name: string
  division: string
  role: string
}

const executors: ExecutorOption[] = [
  { name: '陈志远', division: '兵团河长办', role: '兵团级河湖长' },
  { name: '李建军', division: '第一师 / 12团', role: '师级河长' },
  { name: '王海涛', division: '第二师 / 29团', role: '师级河长' },
  { name: '张晓明', division: '第六师 / 102团', role: '师级河长' },
  { name: '周立强', division: '第八师 / 142团', role: '团级河长' },
  { name: '赵刚', division: '第二师 / 22团', role: '团级河长' },
  { name: '马晓东', division: '第八师 / 143团 / 3连', role: '连级河长' },
  { name: '刘帅鹏', division: '第八师 / 142团 / 6连', role: '连级河长' },
]

const selfPatrolExecutors = executors.filter(
  (executor) => executor.role.startsWith('兵团级') || executor.role.startsWith('师级'),
)

const demoTrackPoints: TrackPoint[] = [
  { id: 'track-demo-1', x: 8, y: 82 },
  { id: 'track-demo-2', x: 21, y: 76 },
  { id: 'track-demo-3', x: 34, y: 63 },
  { id: 'track-demo-4', x: 49, y: 56 },
  { id: 'track-demo-5', x: 62, y: 46 },
  { id: 'track-demo-6', x: 73, y: 36 },
  { id: 'track-demo-7', x: 85, y: 24 },
  { id: 'track-demo-8', x: 94, y: 12 },
]

const recordMediaExtensions: Record<PatrolAttachmentKind, string> = {
  image: '.jpg',
  video: '.mp4',
  audio: '.mp3',
  file: '.pdf',
}

const recordMediaLabels: Record<PatrolAttachmentKind, string> = {
  image: '现场照片',
  video: '巡查录像',
  audio: '现场录音',
  file: '附件材料',
}

const buildRecordAttachments = (
  prefix: string,
  counts: Partial<Record<PatrolAttachmentKind, number>>,
): PatrolRecordAttachment[] =>
  (['image', 'video', 'audio', 'file'] as PatrolAttachmentKind[]).flatMap((kind) =>
    Array.from({ length: counts[kind] ?? 0 }, (_, index) => ({
      id: `${prefix}-${kind}-${index + 1}`,
      name: `${recordMediaLabels[kind]}${String(index + 1).padStart(2, '0')}${recordMediaExtensions[kind]}` ,
      kind,
    })),
  )

const buildRecordIssue = (options: {
  id: string
  issueNo: string
  type: string
  description: string
  occurredAt: string
  address: string
  coordinates: string
  mapX: number
  mapY: number
  imageCount?: number
}): PatrolRecordIssue => ({
  ...options,
  attachments: buildRecordAttachments(options.id, { image: options.imageCount ?? 1 }),
})

const createPatrolRecord = (options: {
  id: string
  startedAt: string
  finishedAt: string
  duration: number
  distance: number
  issues?: PatrolRecordIssue[]
  trackPoints?: TrackPoint[]
  images?: number
  videos?: number
  audios?: number
  files?: number
  workOrderType?: string
}): PatrolRecord => ({
  id: options.id,
  startedAt: options.startedAt,
  finishedAt: options.finishedAt,
  duration: options.duration,
  distance: options.distance,
  trackPoints: options.trackPoints ?? demoTrackPoints,
  issues: options.issues ?? [],
  attachments: buildRecordAttachments(options.id, {
    image: options.images ?? 0,
    video: options.videos ?? 0,
    audio: options.audios ?? 0,
    file: options.files ?? 0,
  }),
  workOrderType: options.workOrderType ?? '日常任务',
})

const createInitialTasks = (): PatrolTask[] => [
  {
    id: 'XH-2026-007',
    orderNo: 'XH-2026-007',
    name: '玛纳斯河冬季岸线巡查',
    type: '巡河',
    target: '玛纳斯河 / 石河子段',
    division: '第八师 / 143团 / 3连',
    executor: '陈志远',
    patrolMethod: '日常工单',
    patrolTime: '2026-12-09 10:23',
    distance: 4.8,
    riverLakeResult: '发现问题',
    deadline: '2026-12-11 18:00',
    status: '执行中',
    progress: 65,
    issuedAt: '2026-12-08 09:30',
    requirement: '重点检查石河子段岸线、取排水口和临河设施，发现问题及时定位并上传现场照片。',
    latestReport: {
      time: '2026-12-09 10:20',
      operator: '陈志远',
      progress: 65,
      location: '玛纳斯河石河子段 K32+400',
      issue: '岸线环境问题',
      description: '已完成重点岸段巡查，发现一处岸坡生活垃圾，已通知属地连队清理。',
      photoCount: 3,
    },
    record: createPatrolRecord({
      id: 'record-007',
      startedAt: '2026-12-09 10:23',
      finishedAt: '2026-12-09 11:35',
      duration: 1.2,
      distance: 4.8,
      images: 3,
      videos: 1,
      audios: 1,
      issues: [
        buildRecordIssue({
          id: 'record-issue-007-1',
          issueNo: 'WT-20261209-001',
          type: '乱占',
          description: '岸线旁发现临时堆放物料，占用巡河步道，已现场记录并通知清理。',
          occurredAt: '2026-12-09 10:48',
          address: '第八师 / 143团 / 3连沿岸',
          coordinates: '86.0411°E, 44.3058°N',
          mapX: 46,
          mapY: 54,
        }),
        buildRecordIssue({
          id: 'record-issue-007-2',
          issueNo: 'WT-20261209-002',
          type: '乱堆',
          description: '河道管理范围内发现少量枯枝杂物，已联系责任单位清运。',
          occurredAt: '2026-12-09 11:06',
          address: '第八师 / 143团 / 3连下游',
          coordinates: '86.0386°E, 44.3021°N',
          mapX: 68,
          mapY: 36,
        }),
      ],
    }),
    logs: [
      {
        id: 'log-007-2',
        time: '2026-12-09 10:20',
        operator: '陈志远',
        action: '移动端上报',
        detail: '上报执行进度 65%，记录岸线环境问题 1 处。',
      },
      {
        id: 'log-007-1',
        time: '2026-12-08 09:30',
        operator: '兵团河长办',
        action: '工单下发',
        detail: '工单下发给陈志远，要求 2026-12-11 18:00 前完成。',
      },
    ],
  },
  {
    id: 'XH-2026-006',
    orderNo: 'XH-2026-006',
    name: '博斯腾湖入湖口生态巡查',
    type: '巡湖',
    target: '博斯腾湖 / 博斯腾湖主湖片',
    division: '第二师 / 27团 / 1连',
    executor: '王海涛',
    patrolMethod: '临时工单',
    patrolTime: '',
    distance: 0,
    riverLakeResult: '正常',
    deadline: '2026-12-13 18:00',
    status: '待执行',
    progress: 0,
    issuedAt: '2026-12-08 16:10',
    requirement: '巡查入湖口周边水域、岸线及生态保护设施，核验前期问题整改保持情况。',
    logs: [
      {
        id: 'log-006-1',
        time: '2026-12-08 16:10',
        operator: '兵团河长办',
        action: '工单下发',
        detail: '工单下发给王海涛，要求 2026-12-13 18:00 前完成。',
      },
    ],
  },
  {
    id: 'XH-2026-005',
    orderNo: 'XH-2026-005',
    name: '塔里木河阿拉尔段日常巡河',
    type: '巡河',
    target: '塔里木河干流 / 阿拉尔段',
    division: '第一师 / 12团 / 8连',
    executor: '李建军',
    patrolMethod: '自主巡河',
    patrolTime: '2026-12-08 16:20',
    distance: 3.9,
    riverLakeResult: '正常',
    deadline: '2026-12-10 17:30',
    status: '执行中',
    progress: 40,
    issuedAt: '2026-12-07 11:45',
    requirement: '检查河道行洪通道、沿河警示标识和重点取水口，关注冬季河道管理范围内堆弃物。',
    latestReport: {
      time: '2026-12-08 17:35',
      operator: '李建军',
      progress: 40,
      location: '塔里木河阿拉尔段 K118+700',
      issue: '未发现异常',
      description: '已完成上游段和阿拉尔城区段巡查，河道通行正常，未发现新增问题。',
      photoCount: 2,
    },
    record: createPatrolRecord({
      id: 'record-005',
      startedAt: '2026-12-08 16:20',
      finishedAt: '2026-12-08 17:35',
      duration: 1.25,
      distance: 3.9,
      images: 2,
      videos: 1,
    }),
    logs: [
      {
        id: 'log-005-2',
        time: '2026-12-08 17:35',
        operator: '李建军',
        action: '移动端上报',
        detail: '上报执行进度 40%，未发现新增问题。',
      },
      {
        id: 'log-005-1',
        time: '2026-12-07 11:45',
        operator: '第一师河长办',
        action: '工单下发',
        detail: '工单下发给李建军，要求 2026-12-10 17:30 前完成。',
      },
    ],
  },
  {
    id: 'XH-2026-004',
    orderNo: 'XH-2026-004',
    name: '孔雀河岸线问题复核',
    type: '巡河',
    target: '孔雀河 / 库尔勒垦区段',
    division: '第二师 / 29团 / 5连',
    executor: '王海涛',
    patrolMethod: '日常工单',
    patrolTime: '2026-12-07 13:10',
    distance: 5.2,
    riverLakeResult: '正常',
    deadline: '2026-12-07 16:00',
    status: '已完成',
    progress: 100,
    issuedAt: '2026-12-04 09:20',
    requirement: '复核库尔勒垦区段岸线乱堆问题整改情况，上传整改后的岸线照片和现场定位。',
    latestReport: {
      time: '2026-12-07 14:40',
      operator: '王海涛',
      progress: 100,
      location: '孔雀河库尔勒垦区段 K63+200',
      issue: '未发现异常',
      description: '前期岸线乱堆已全部清理，现场设置警示标识，整改情况保持良好。',
      photoCount: 4,
    },
    record: createPatrolRecord({
      id: 'record-004',
      startedAt: '2026-12-07 13:10',
      finishedAt: '2026-12-07 14:40',
      duration: 1.5,
      distance: 5.2,
      images: 4,
      videos: 1,
      audios: 1,
    }),
    logs: [
      {
        id: 'log-004-3',
        time: '2026-12-07 14:40',
        operator: '王海涛',
        action: '完成上报',
        detail: '工单进度更新为 100%，复核结论为整改完成。',
      },
      {
        id: 'log-004-2',
        time: '2026-12-06 10:15',
        operator: '王海涛',
        action: '移动端上报',
        detail: '完成现场复核，等待补充整改后照片。',
      },
      {
        id: 'log-004-1',
        time: '2026-12-04 09:20',
        operator: '第二师河长办',
        action: '工单下发',
        detail: '工单下发给王海涛，要求 2026-12-07 16:00 前完成。',
      },
    ],
  },
  {
    id: 'XH-2026-003',
    orderNo: 'XH-2026-003',
    name: '乌伦古湖冬季水环境巡查',
    type: '巡湖',
    target: '乌伦古湖 / 乌伦古湖主体',
    division: '第十师 / 188团 / 2连',
    executor: '赵刚',
    patrolMethod: '临时工单',
    patrolTime: '2026-12-08 11:05',
    distance: 1.6,
    riverLakeResult: '发现问题',
    deadline: '2026-12-08 18:00',
    status: '已逾期',
    progress: 20,
    issuedAt: '2026-12-05 10:00',
    requirement: '巡查湖岸重点区域、入湖排口和水面环境，关注冬季冰面安全警示设施。',
    latestReport: {
      time: '2026-12-08 12:10',
      operator: '赵刚',
      progress: 20,
      location: '乌伦古湖西岸 188团2连段',
      issue: '设施损坏',
      description: '发现一处冰面安全警示牌倾斜，已安排维护，剩余岸段继续巡查。',
      photoCount: 1,
    },
    record: createPatrolRecord({
      id: 'record-003',
      startedAt: '2026-12-08 11:05',
      finishedAt: '2026-12-08 12:10',
      duration: 1.08,
      distance: 1.6,
      images: 1,
      audios: 1,
      issues: [
        buildRecordIssue({
          id: 'record-issue-003-1',
          issueNo: 'WT-20261208-003',
          type: '设施损坏',
          description: '冰面安全警示牌倾斜，已安排维护，剩余岸段继续巡查。',
          occurredAt: '2026-12-08 11:42',
          address: '乌伦古湖西岸 188团2连段',
          coordinates: '87.3241°E, 46.9932°N',
          mapX: 58,
          mapY: 42,
        }),
      ],
    }),
    logs: [
      {
        id: 'log-003-2',
        time: '2026-12-08 12:10',
        operator: '赵刚',
        action: '移动端上报',
        detail: '上报执行进度 20%，记录设施损坏问题 1 处。',
      },
      {
        id: 'log-003-1',
        time: '2026-12-05 10:00',
        operator: '第十师河长办',
        action: '工单下发',
        detail: '工单下发给赵刚，要求 2026-12-08 18:00 前完成。',
      },
    ],
  },
  {
    id: 'XH-2026-002',
    orderNo: 'XH-2026-002',
    name: '金沟河支渠闸口巡查',
    type: '巡河',
    target: '金沟河支渠 / 安集海段',
    division: '第八师 / 142团 / 6连',
    executor: '周立强',
    patrolMethod: '自主巡河',
    patrolTime: '2026-12-06 14:20',
    distance: 4.1,
    riverLakeResult: '正常',
    deadline: '2026-12-06 17:00',
    status: '已完成',
    progress: 100,
    issuedAt: '2026-12-03 15:20',
    requirement: '检查渠首闸口、量水设施及渠道岸坡，核验是否存在违规取水和渠道阻水情况。',
    latestReport: {
      time: '2026-12-06 15:30',
      operator: '周立强',
      progress: 100,
      location: '金沟河支渠安集海段渠首',
      issue: '未发现异常',
      description: '闸口运行正常，量水设施读数完整，渠道过水通畅。',
      photoCount: 3,
    },
    record: createPatrolRecord({
      id: 'record-002',
      startedAt: '2026-12-06 14:20',
      finishedAt: '2026-12-06 15:30',
      duration: 1.17,
      distance: 4.1,
      images: 3,
      audios: 1,
    }),
    logs: [
      {
        id: 'log-002-2',
        time: '2026-12-06 15:30',
        operator: '周立强',
        action: '完成上报',
        detail: '工单进度更新为 100%，渠首闸口运行正常。',
      },
      {
        id: 'log-002-1',
        time: '2026-12-03 15:20',
        operator: '第八师河长办',
        action: '工单下发',
        detail: '工单下发给周立强，要求 2026-12-06 17:00 前完成。',
      },
    ],
  },
]

const tasks = ref<PatrolTask[]>(createInitialTasks())
const searchText = ref('')
const statusFilter = ref<TaskStatus | '全部状态'>('全部状态')
const methodFilter = ref<PatrolMethod | '全部方式'>('全部方式')
const resultFilter = ref<RiverLakeResult | '全部结果'>('全部结果')
const appliedSearchText = ref('')
const appliedStatusFilter = ref<TaskStatus | '全部状态'>('全部状态')
const appliedMethodFilter = ref<PatrolMethod | '全部方式'>('全部方式')
const appliedResultFilter = ref<RiverLakeResult | '全部结果'>('全部结果')
const issueDialogOpen = ref(false)
const detailDialogOpen = ref(false)
const historyDialogOpen = ref(false)
const recordDialogOpen = ref(false)
const selectedRecordIssue = ref<PatrolRecordIssue | null>(null)
const reportDialogOpen = ref(false)
const activeTaskId = ref('')
const reportTask = ref<PatrolTask | null>(null)
const toastText = ref('')
const uploadInputKey = ref(0)
const nextTaskSerial = ref(8)

const issueForm = reactive({
  name: '',
  type: '巡河' as PatrolType,
  target: '',
  executor: '陈志远',
  deadline: '2026-12-12T18:00',
  requirement: '',
})

const reportForm = reactive({
  workOrderType: '自主巡河',
  executor: '',
  target: '',
  startTime: '',
  endTime: '',
  distance: 0,
  duration: 0,
  photoNames: [] as string[],
  audioNames: [] as string[],
  attachmentNames: [] as string[],
  trackPoints: [] as TrackPoint[],
  issues: [] as FieldPatrolIssue[],
})

const issueReportOpen = ref(false)
const trackMode = ref<TrackMode>('idle')
const nextFieldIssueSerial = ref(1)

const issueReportForm = reactive({
  type: '' as PatrolIssueType | '',
  description: '',
  address: '',
  longitude: '',
  latitude: '',
  point: { x: 50, y: 55 },
  photoNames: [] as string[],
  audioNames: [] as string[],
  videoNames: [] as string[],
})

const editingFieldIssueId = ref<string | null>(null)
const fieldIssueDetailOpen = ref(false)
const selectedFieldIssue = ref<FieldPatrolIssue | null>(null)

const waterOptions = computed(() =>
  (issueForm.type === '巡河' ? riverEntries : lakeEntries).map((entry) => ({
    type: entry.type,
    target: `${entry.name} / ${entry.sectionName ?? (entry.type === '河流' ? '重点河段' : '主体湖区')}`,
    division: entry.division,
  })),
)

const reportTargetOptions = computed(() =>
  [...riverEntries, ...lakeEntries].map((entry) => {
    const sectionName = entry.sectionName ?? (entry.type === '河流' ? '重点河段' : '主体湖区')
    return {
      value: `${entry.name} / ${sectionName}`,
      label: `${entry.name} · ${sectionName} (${entry.sectionCode})`,
      type: entry.type,
      division: entry.division,
      riverName: `${entry.name} · ${sectionName}`,
      code: entry.sectionCode,
    }
  }),
)

const selectedReportTarget = computed(() =>
  reportTargetOptions.value.find((option) => option.value === reportForm.target),
)

const trackPolylinePoints = computed(() =>
  reportForm.trackPoints.map((point) => `${point.x},${point.y}`).join(' '),
)

const reportCoordinatePartsForPoint = (point: { x: number; y: number }) => {
  const longitude = 86.0411 + (point.x - 50) * 0.0012
  const latitude = 44.3058 + (50 - point.y) * 0.0009
  return {
    longitude: `${longitude.toFixed(4)}°E`,
    latitude: `${latitude.toFixed(4)}°N`,
  }
}

const formatIssueCoordinates = (longitude: string, latitude: string) => {
  const parts = [longitude.trim(), latitude.trim()].filter(Boolean)
  return parts.length ? parts.join(', ') : '--'
}

const issueReporterAddress = computed(() => {
  const division = selectedReportTarget.value?.division ?? '第八师 / 143团 / 3连'
  return `${division.replace(/\s*\/\s*/g, ' · ')}沿岸`
})

const resetIssueLocation = () => {
  issueReportForm.address = issueReporterAddress.value
  const coordinates = reportCoordinatePartsForPoint(issueReportForm.point)
  issueReportForm.longitude = coordinates.longitude
  issueReportForm.latitude = coordinates.latitude
}

const parseTaskDateTime = (value: string) => {
  const timestamp = Date.parse(value.replace(' ', 'T'))
  return Number.isFinite(timestamp) ? timestamp : 0
}

const visibleTasks = computed(() =>
  tasks.value.filter((task) => {
    if (task.status !== '待执行') return true
    return parseTaskDateTime(task.plannedExecutionAt ?? task.deadline) <= Date.now()
  }),
)

const filteredTasks = computed(() => {
  const keyword = appliedSearchText.value.trim().toLowerCase()
  return visibleTasks.value.filter((task) => {
    const matchText =
      !keyword ||
      [
        task.orderNo,
        task.id,
        task.name,
        task.type,
        task.target,
        task.division,
        task.executor,
        task.patrolMethod,
        task.patrolTime,
        task.riverLakeResult,
        task.status,
        task.requirement,
      ].some((value) => value.toLowerCase().includes(keyword))
    const matchStatus =
      appliedStatusFilter.value === '全部状态' || task.status === appliedStatusFilter.value
    const matchMethod =
      appliedMethodFilter.value === '全部方式' || task.patrolMethod === appliedMethodFilter.value
    const matchResult =
      appliedResultFilter.value === '全部结果' || task.riverLakeResult === appliedResultFilter.value
    return matchText && matchStatus && matchMethod && matchResult
  })
})

const taskPageSize = 8
const {
  page: taskPage,
  pageRows: taskPageRows,
  resetPage: resetTaskPage,
} = useTablePagination(filteredTasks, taskPageSize)

const statusCards = computed(() => {
  const definitions: Array<{ status: TaskStatus; note: string; icon: 'task' | 'mobile' | 'check' | 'history' }> = [
    { status: '待执行', note: '已下发待开始', icon: 'task' },
    { status: '执行中', note: '移动端持续更新', icon: 'mobile' },
    { status: '已完成', note: '已形成工单闭环', icon: 'check' },
    { status: '已逾期', note: '超过执行期限', icon: 'history' },
  ]
  return definitions.map((item) => ({
    ...item,
    count: visibleTasks.value.filter((task) => task.status === item.status).length,
  }))
})

const completionRate = computed(() => {
  if (!visibleTasks.value.length) return 0
  return Math.round(
    (visibleTasks.value.filter((task) => task.status === '已完成').length /
      visibleTasks.value.length) *
      100,
  )
})

const exportTasks = () => {
  const headers = [
    '工单编号',
    '工单名称',
    '巡河方式',
    '巡河（湖）对象',
    '所在区划',
    '巡河（湖）人员',
    '巡河（湖）时间',
    '巡河（湖）公里',
    '河湖结果',
    '状态',
  ]
  const rows = filteredTasks.value.map((task) => [
    task.orderNo,
    task.name,
    task.patrolMethod,
    task.target,
    task.division,
    task.executor,
    task.patrolTime,
    task.distance.toFixed(1),
    task.riverLakeResult,
    task.status,
  ])
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(','))
    .join('\r\n')
  const now = new Date()
  const dateStamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `巡河湖工单_${dateStamp}.csv`
  link.click()
  URL.revokeObjectURL(url)
  showToast('工单已导出')
}

const selfPatrolMode = computed(() => reportForm.workOrderType === '自主巡河')
const reportExecutorOptions = computed(() =>
  selfPatrolMode.value ? selfPatrolExecutors : executors,
)

const activeTask = computed(
  () => reportTask.value ?? tasks.value.find((task) => task.id === activeTaskId.value),
)

const activeRecord = computed(() => activeTask.value?.record)

const recordTrackPolyline = computed(
  () => activeRecord.value?.trackPoints.map((point) => `${point.x},${point.y}`).join(' ') ?? '',
)

const recordFirstPoint = computed(() => activeRecord.value?.trackPoints[0] ?? null)

const recordLastPoint = computed(() => {
  const points = activeRecord.value?.trackPoints ?? []
  return points[points.length - 1] ?? null
})

const recordAttachmentGroups = computed(() => {
  const attachments = activeRecord.value?.attachments ?? []
  const definitions: Array<{ kind: PatrolAttachmentKind; label: string }> = [
    { kind: 'image', label: '现场图片' },
    { kind: 'video', label: '现场视频' },
    { kind: 'audio', label: '现场音频' },
    { kind: 'file', label: '文件附件' },
  ]
  return definitions
    .map((definition) => ({
      ...definition,
      items: attachments.filter((item) => item.kind === definition.kind),
    }))
    .filter((group) => group.items.length)
})

const formatRecordDuration = (hours: number) => {
  const totalMinutes = Math.round((Number(hours) || 0) * 60)
  const hourPart = Math.floor(totalMinutes / 60)
  const minutePart = totalMinutes % 60
  if (!hourPart) return `${minutePart}分`
  return minutePart ? `${hourPart}小时${minutePart}分` : `${hourPart}小时`
}

const formatRecordDateTime = (value: string) => value.replace('T', ' ')

const currentTarget = computed(() =>
  waterOptions.value.find((option) => option.target === issueForm.target),
)

const currentExecutor = computed(() =>
  executors.find((executor) => executor.name === issueForm.executor),
)

const dialogTitle = computed(() => activeTask.value?.name ?? '工单详情')

watch(
  () => issueForm.type,
  () => {
    issueForm.target = waterOptions.value[0]?.target ?? ''
  },
)

const pad = (value: number) => String(value).padStart(2, '0')

const formatDateTime = (date = new Date()) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`

const formatDeadline = (value: string) => value.replace('T', ' ')

const showToast = (text: string) => {
  toastText.value = text
  window.setTimeout(() => {
    toastText.value = ''
  }, 2600)
}

const resetIssueForm = () => {
  issueForm.name = ''
  issueForm.type = '巡河'
  issueForm.target = waterOptions.value[0]?.target ?? ''
  issueForm.executor = '陈志远'
  issueForm.deadline = '2026-12-12T18:00'
  issueForm.requirement = ''
}

const openIssueDialog = () => {
  resetIssueForm()
  issueDialogOpen.value = true
}

const startReport = (task: PatrolTask) => {
  reportForm.workOrderType = task.patrolMethod
  reportForm.executor = task.executor
  reportForm.target = task.target
  reportForm.startTime = ''
  reportForm.endTime = ''
  reportForm.distance = 0
  reportForm.duration = 0
  reportForm.photoNames = []
  reportForm.audioNames = []
  reportForm.attachmentNames = []
  reportForm.trackPoints = []
  reportForm.issues = []
  trackMode.value = 'idle'
  issueReportOpen.value = false
  uploadInputKey.value += 1
  reportDialogOpen.value = true
}

const openSelfPatrolDialog = () => {
  const target = reportTargetOptions.value[0]
  const now = formatDateTime()
  const taskId = `XH-2026-${String(nextTaskSerial.value).padStart(3, '0')}`
  const defaultExecutor = selfPatrolExecutors[0]?.name ?? '陈志远'
  const task: PatrolTask = {
    id: taskId,
    orderNo: taskId,
    name: '自主巡河（湖）记录',
    type: target?.type === '湖泊' ? '巡湖' : '巡河',
    target: target?.value ?? '',
    division: target?.division ?? '兵团直属',
    executor: defaultExecutor,
    patrolMethod: '自主巡河',
    patrolTime: now,
    distance: 0,
    riverLakeResult: '正常',
    deadline: now,
    status: '执行中',
    progress: 0,
    issuedAt: now,
    requirement: '河湖长自主发起巡河（湖），记录轨迹、问题及现场附件。',
    logs: [],
  }
  reportTask.value = task
  activeTaskId.value = task.id
  startReport(task)
}

const openTaskDialog = (task: PatrolTask, mode: 'detail' | 'history' | 'report' | 'record') => {
  activeTaskId.value = task.id
  if (mode === 'detail') detailDialogOpen.value = true
  if (mode === 'history') historyDialogOpen.value = true
  if (mode === 'record') {
    selectedRecordIssue.value = null
    recordDialogOpen.value = true
  }
  if (mode === 'report') {
    reportTask.value = null
    startReport(task)
  }
}

const closeDialog = (mode: 'issue' | 'detail' | 'history' | 'report' | 'record') => {
  if (mode === 'issue') issueDialogOpen.value = false
  if (mode === 'detail') detailDialogOpen.value = false
  if (mode === 'history') historyDialogOpen.value = false
  if (mode === 'record') {
    selectedRecordIssue.value = null
    recordDialogOpen.value = false
  }
  if (mode === 'report') {
    issueReportOpen.value = false
    trackMode.value = 'idle'
    reportDialogOpen.value = false
    reportTask.value = null
  }
}

const issueTask = () => {
  if (!issueForm.name.trim()) {
    showToast('请填写工单名称')
    return
  }
  if (!issueForm.target) {
    showToast('请选择巡河或巡湖对象')
    return
  }
  if (!issueForm.deadline) {
    showToast('请选择执行期限')
    return
  }
  if (!issueForm.requirement.trim()) {
    showToast('请填写工单要求')
    return
  }

  const now = formatDateTime()
  const executor = executors.find((item) => item.name === issueForm.executor)
  const taskId = `XH-2026-${String(nextTaskSerial.value).padStart(3, '0')}`
  const task: PatrolTask = {
    id: taskId,
    orderNo: taskId,
    name: issueForm.name.trim(),
    type: issueForm.type,
    target: issueForm.target,
    division: currentTarget.value?.division ?? executor?.division ?? '兵团直属',
    executor: issueForm.executor,
    patrolMethod: '日常工单',
    patrolTime: '',
    distance: 0,
    riverLakeResult: '正常',
    deadline: formatDeadline(issueForm.deadline),
    plannedExecutionAt: formatDeadline(issueForm.deadline),
    status: '待执行',
    progress: 0,
    issuedAt: now,
    requirement: issueForm.requirement.trim(),
    logs: [
      {
        id: `log-${Date.now()}`,
        time: now,
        operator: '兵团河长办',
        action: '工单下发',
        detail: `工单下发给${issueForm.executor}，要求 ${formatDeadline(issueForm.deadline)} 前完成。`,
      },
    ],
  }

  nextTaskSerial.value += 1
  tasks.value.unshift(task)
  issueDialogOpen.value = false
  showToast('巡河（湖）工单已下发')
}

const handleReportFileChange = (event: Event, kind: ReportUploadKind) => {
  const input = event.target as HTMLInputElement
  const names = Array.from(input.files ?? [])
    .slice(0, kind === 'photos' ? 4 : 2)
    .map((file) => file.name)
  if (kind === 'photos') reportForm.photoNames = names
  if (kind === 'audio') reportForm.audioNames = names
  if (kind === 'attachments') reportForm.attachmentNames = names
}

const handleIssueAttachmentChange = (event: Event, kind: IssueAttachmentKind) => {
  const input = event.target as HTMLInputElement
  const names = Array.from(input.files ?? [])
    .slice(0, 4)
    .map((file) => file.name)
  if (kind === 'photos') issueReportForm.photoNames = names
  if (kind === 'audio') issueReportForm.audioNames = names
  if (kind === 'videos') issueReportForm.videoNames = names
}

const toggleTrackMode = (mode: TrackMode) => {
  trackMode.value = trackMode.value === mode ? 'idle' : mode
}

const fillIssueReportForm = (point: { x: number; y: number }, issue?: FieldPatrolIssue) => {
  const coordinates = reportCoordinatePartsForPoint(point)
  issueReportForm.type = issue?.type ?? ''
  issueReportForm.description = issue?.description ?? ''
  issueReportForm.point = { ...(issue?.point ?? point) }
  issueReportForm.address = issue?.address ?? issueReporterAddress.value
  issueReportForm.longitude = issue?.longitude ?? coordinates.longitude
  issueReportForm.latitude = issue?.latitude ?? coordinates.latitude
  issueReportForm.photoNames = [...(issue?.photoNames ?? [])]
  issueReportForm.audioNames = [...(issue?.audioNames ?? [])]
  issueReportForm.videoNames = [...(issue?.videoNames ?? [])]
}

const openIssueReporter = (point?: { x: number; y: number }) => {
  const latestPoint = reportForm.trackPoints[reportForm.trackPoints.length - 1]
  const nextPoint = point ?? latestPoint ?? { x: 50, y: 55 }
  editingFieldIssueId.value = null
  fillIssueReportForm(nextPoint)
  issueReportOpen.value = true
}

const closeIssueReporter = () => {
  issueReportOpen.value = false
  editingFieldIssueId.value = null
}

const openFieldIssueEditor = (issue: FieldPatrolIssue) => {
  fieldIssueDetailOpen.value = false
  editingFieldIssueId.value = issue.id
  fillIssueReportForm(issue.point, issue)
  issueReportOpen.value = true
}

const openFieldIssueDetail = (issue: FieldPatrolIssue) => {
  selectedFieldIssue.value = {
    ...issue,
    point: { ...issue.point },
    photoNames: [...issue.photoNames],
    audioNames: [...issue.audioNames],
    videoNames: [...issue.videoNames],
  }
  fieldIssueDetailOpen.value = true
}

const editSelectedFieldIssue = () => {
  if (selectedFieldIssue.value) openFieldIssueEditor(selectedFieldIssue.value)
}

const handleTrackClick = (event: MouseEvent) => {
  const surface = event.currentTarget as HTMLElement
  const rect = surface.getBoundingClientRect()
  const point = {
    x: Number((((event.clientX - rect.left) / rect.width) * 100).toFixed(2)),
    y: Number((((event.clientY - rect.top) / rect.height) * 100).toFixed(2)),
  }
  if (trackMode.value === 'issue') {
    openIssueReporter(point)
    trackMode.value = 'draw'
    return
  }
  reportForm.trackPoints.push({ id: `track-${Date.now()}-${reportForm.trackPoints.length}`, ...point })
  trackMode.value = 'draw'
}

const clearTrack = () => {
  reportForm.trackPoints = []
  trackMode.value = 'idle'
}

const submitFieldIssue = (mode: 'draft' | 'submit') => {
  if (!issueReportForm.type) {
    showToast('请选择问题类型')
    return
  }
  const dateStamp = formatDateTime().slice(0, 10).replace(/-/g, '')
  const existingIssue = editingFieldIssueId.value
    ? reportForm.issues.find((issue) => issue.id === editingFieldIssueId.value)
    : undefined
  const issueNo =
    existingIssue?.issueNo ??
    `WT-${dateStamp}-${String(nextFieldIssueSerial.value).padStart(3, '0')}`
  const pointCoordinates = reportCoordinatePartsForPoint(issueReportForm.point)
  const longitude = issueReportForm.longitude.trim() || pointCoordinates.longitude
  const latitude = issueReportForm.latitude.trim() || pointCoordinates.latitude
  const attachmentCount =
    issueReportForm.photoNames.length + issueReportForm.audioNames.length + issueReportForm.videoNames.length
  const nextIssue: FieldPatrolIssue = {
    id: existingIssue?.id ?? `field-issue-${Date.now()}`,
    issueNo,
    type: issueReportForm.type,
    description: issueReportForm.description.trim() || '未填写问题描述',
    longitude,
    latitude,
    coordinates: formatIssueCoordinates(longitude, latitude),
    address: issueReportForm.address.trim() || issueReporterAddress.value,
    status: mode === 'draft' ? '暂存' : '已提交',
    point: { ...issueReportForm.point },
    attachmentCount,
    photoNames: [...issueReportForm.photoNames],
    audioNames: [...issueReportForm.audioNames],
    videoNames: [...issueReportForm.videoNames],
  }
  if (existingIssue) {
    const index = reportForm.issues.findIndex((issue) => issue.id === existingIssue.id)
    if (index >= 0) reportForm.issues[index] = nextIssue
  } else {
    reportForm.issues.push(nextIssue)
    nextFieldIssueSerial.value += 1
  }
  selectedFieldIssue.value = nextIssue
  closeIssueReporter()
  showToast(
    existingIssue
      ? mode === 'draft'
        ? '问题修改已暂存'
        : '问题已更新并提交'
      : mode === 'draft'
        ? '问题已暂存'
        : '问题已提交，已加入问题列表',
  )
}

const removeFieldIssue = (id: string) => {
  reportForm.issues = reportForm.issues.filter((issue) => issue.id !== id)
}

const submitReport = (mode: 'draft' | 'complete') => {
  const task = activeTask.value
  if (!task) return
  const isSelfPatrol = reportTask.value?.id === task.id
  if (!reportForm.target) {
    showToast('请选择巡河（湖）对象')
    return
  }
  if (!reportForm.startTime || !reportForm.endTime) {
    showToast('请选择开始时间和结束时间')
    return
  }

  task.executor = reportForm.executor
  task.target = reportForm.target
  task.type = selectedReportTarget.value?.type === '湖泊' ? '巡湖' : '巡河'
  task.division = selectedReportTarget.value?.division ?? task.division

  const issue: PatrolIssue = reportForm.issues.length ? '其他问题' : '未发现异常'
  const description = reportForm.issues.length
    ? `本次巡河记录问题 ${reportForm.issues.length} 处。`
    : '本次巡河未记录问题。'
  const progress = mode === 'complete' ? 100 : Math.max(task.progress, 40)
  const now = formatDateTime()
  const nextStatus: TaskStatus = mode === 'complete' ? '已完成' : '执行中'
  task.patrolMethod = reportForm.workOrderType as PatrolMethod
  task.patrolTime = formatRecordDateTime(reportForm.startTime)
  task.distance = Number(reportForm.distance) || 0
  task.riverLakeResult = reportForm.issues.length ? '发现问题' : '正常'
  task.progress = progress
  task.status = nextStatus
  task.latestReport = {
    time: now,
    operator: reportForm.executor,
    progress,
    location: reportForm.target,
    issue,
    description: `${description}巡河里程 ${Number(reportForm.distance).toFixed(2)} km，巡河时长 ${Number(reportForm.duration).toFixed(1)} 小时${
      reportForm.issues.length ? `，记录问题 ${reportForm.issues.length} 处` : ''
    }。`,
    photoCount: reportForm.photoNames.length,
  }
  if (mode === 'complete') {
    task.record = {
      id: `record-${Date.now()}`,
      startedAt: formatRecordDateTime(reportForm.startTime),
      finishedAt: formatRecordDateTime(reportForm.endTime),
      duration: Number(reportForm.duration) || 0,
      distance: Number(reportForm.distance) || 0,
      trackPoints: reportForm.trackPoints.map((point) => ({ ...point })),
      issues: reportForm.issues.map((issue) => ({
        id: issue.id,
        issueNo: issue.issueNo,
        type: issue.type,
        description: issue.description,
        occurredAt: now,
        address: issue.address,
        coordinates: issue.coordinates,
        mapX: issue.point.x,
        mapY: issue.point.y,
        attachments: [
          ...issue.photoNames.map((name, index) => ({
            id: `${issue.id}-photo-${index}`,
            name,
            kind: 'image' as PatrolAttachmentKind,
          })),
          ...issue.videoNames.map((name, index) => ({
            id: `${issue.id}-video-${index}`,
            name,
            kind: 'video' as PatrolAttachmentKind,
          })),
          ...issue.audioNames.map((name, index) => ({
            id: `${issue.id}-audio-${index}`,
            name,
            kind: 'audio' as PatrolAttachmentKind,
          })),
        ],
      })),
      attachments: [
        ...reportForm.photoNames.map((name, index) => ({
          id: `record-photo-${index}`,
          name,
          kind: 'image' as PatrolAttachmentKind,
        })),
        ...reportForm.audioNames.map((name, index) => ({
          id: `record-audio-${index}`,
          name,
          kind: 'audio' as PatrolAttachmentKind,
        })),
        ...reportForm.attachmentNames.map((name, index) => ({
          id: `record-file-${index}`,
          name,
          kind: 'file' as PatrolAttachmentKind,
        })),
      ],
      workOrderType: reportForm.workOrderType,
    }
  }
  task.logs.unshift({
    id: `log-${Date.now()}`,
    time: now,
    operator: reportForm.executor,
    action: mode === 'complete' ? '自主巡河登记' : '途中记录',
    detail: `${reportForm.startTime} 至 ${reportForm.endTime}，巡河里程 ${Number(reportForm.distance).toFixed(2)} km，巡河时长 ${Number(reportForm.duration).toFixed(1)} 小时，记录问题 ${reportForm.issues.length} 处，上传现场图片 ${reportForm.photoNames.length} 张。`,
  })
  if (isSelfPatrol && !tasks.value.some((item) => item.id === task.id)) {
    task.name = `${task.type === '巡湖' ? '自主巡湖' : '自主巡河'} · ${reportForm.target.split(' / ')[0]}`
    tasks.value.unshift(task)
    nextTaskSerial.value += 1
  }
  reportTask.value = null
  reportDialogOpen.value = false
  showToast(mode === 'complete' ? '巡河记录已提交' : '途中记录已暂存')
}

const applyFilters = () => {
  appliedSearchText.value = searchText.value.trim()
  appliedStatusFilter.value = statusFilter.value
  appliedMethodFilter.value = methodFilter.value
  appliedResultFilter.value = resultFilter.value
  resetTaskPage()
}

const resetFilters = () => {
  searchText.value = ''
  statusFilter.value = '全部状态'
  methodFilter.value = '全部方式'
  resultFilter.value = '全部结果'
  applyFilters()
}

const selectStatus = (status: TaskStatus) => {
  statusFilter.value = statusFilter.value === status ? '全部状态' : status
  appliedStatusFilter.value = statusFilter.value
  resetTaskPage()
}
</script>

<template>
  <section class="patrol-page">
    <header class="page-head page-head--actions">
      <div class="head-actions">
        <span class="completion-note">
          <CheckCircleIcon />
          工单完成率 <strong>{{ completionRate }}%</strong>
        </span>
        <button type="button" class="primary-action" @click="openIssueDialog">
          <TaskAddIcon />
          下发工单
        </button>
      </div>
    </header>

    <div class="status-metrics">
      <button
        v-for="card in statusCards"
        :key="card.status"
        type="button"
        class="status-metric"
        :class="[`metric-${card.status}`, { active: statusFilter === card.status }]"
        @click="selectStatus(card.status)"
      >
        <span class="metric-icon">
          <TaskIcon v-if="card.icon === 'task'" />
          <MobileIcon v-else-if="card.icon === 'mobile'" />
          <CheckCircleIcon v-else-if="card.icon === 'check'" />
          <HistoryIcon v-else />
        </span>
        <span class="metric-copy">
          <small>{{ card.status }}</small>
          <strong>{{ card.count }}</strong>
        </span>
        <span class="metric-note">{{ card.note }}</span>
      </button>
    </div>

    <div class="task-card">
      <div class="task-toolbar">
        <div class="view-title">
          <span class="view-icon"><TaskIcon /></span>
          <div>
            <strong>工单列表</strong>
            <small>当前展示 {{ filteredTasks.length }} / {{ visibleTasks.length }} 项工单</small>
          </div>
        </div>
        <div class="filter-actions">
          <label class="task-search">
            <SearchIcon />
            <input
              v-model="searchText"
              type="search"
              placeholder="搜索巡河（湖）人员、工单号、对象或时间..."
              aria-label="搜索巡河巡湖工单"
            />
          </label>
          <select v-model="methodFilter" aria-label="按巡河方式筛选">
            <option>全部方式</option>
            <option>自主巡河</option>
            <option>日常工单</option>
            <option>临时工单</option>
          </select>
          <select v-model="statusFilter" aria-label="按工单状态筛选">
            <option>全部状态</option>
            <option>待执行</option>
            <option>执行中</option>
            <option>已完成</option>
            <option>已逾期</option>
          </select>
          <select v-model="resultFilter" aria-label="按河湖结果筛选">
            <option>全部结果</option>
            <option>发现问题</option>
            <option>正常</option>
          </select>
          <button type="button" class="filter-query" @click="applyFilters">查询</button>
          <button type="button" class="filter-reset" @click="resetFilters">重置</button>
          <button type="button" class="filter-export" @click="exportTasks">
            <ExportIcon />
            导出
          </button>
          <button type="button" class="filter-self-patrol" @click="openSelfPatrolDialog">
            自主巡河（湖）
          </button>
        </div>
      </div>

      <div class="table-scroll">
        <table class="task-table">
          <thead>
            <tr>
              <th class="task-index">序号</th>
              <th>工单编号</th>
              <th>工单名称</th>
              <th>巡河方式</th>
              <th>巡河（湖）对象</th>
              <th>所在区划</th>
              <th>巡河(湖)人员</th>
              <th>巡河（湖）时间</th>
              <th>巡河（湖）公里</th>
              <th>河湖结果</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(task, index) in taskPageRows" :key="task.id">
              <td class="task-index">
                {{ String((taskPage - 1) * taskPageSize + index + 1).padStart(2, '0') }}
              </td>
              <td>
                <span class="task-code">{{ task.orderNo }}</span>
              </td>
              <td>
                <button type="button" class="task-name" @click="openTaskDialog(task, 'detail')">
                  <strong>{{ task.name }}</strong>
                </button>
              </td>
              <td>
                <span class="method-tag" :class="{ temporary: task.patrolMethod === '临时工单' }">
                  {{ task.patrolMethod }}
                </span>
              </td>
              <td>
                <span class="target-cell">
                  <strong>{{ task.target }}</strong>
                </span>
              </td>
              <td>
                <span class="division-cell">{{ task.division }}</span>
              </td>
              <td>
                <span class="executor-cell">
                  <i>{{ task.executor.slice(0, 1) }}</i>
                  <strong>{{ task.executor }}</strong>
                </span>
              </td>
              <td>
                <span class="patrol-time">{{ task.patrolTime || '未开始' }}</span>
              </td>
              <td>
                <span class="distance-value">
                  {{ task.distance ? `${task.distance.toFixed(2)} km` : '--' }}
                </span>
              </td>
              <td>
                <span
                  class="result-tag"
                  :class="{ issue: task.riverLakeResult === '发现问题' }"
                >
                  {{ task.riverLakeResult }}
                </span>
              </td>
              <td>
                <span class="status-tag" :class="`status-${task.status}`">{{ task.status }}</span>
              </td>
              <td>
                <div class="row-actions">
                  <button type="button" @click="openTaskDialog(task, 'record')">
                    记录
                  </button>
                  <button
                    type="button"
                    class="report-action"
                    @click="openTaskDialog(task, 'report')"
                  >
                    上报
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!filteredTasks.length">
              <td colspan="12" class="empty-table">未找到匹配的巡河（湖）工单</td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="table-footer">
        <span>工单记录：下发、执行、移动端上报全过程留痕</span>
        <div class="task-footer-end">
          <span>数据更新时间：2026-12-09 14:20</span>
          <TablePagination
            v-model:page="taskPage"
            :total="filteredTasks.length"
            :page-size="taskPageSize"
            label="巡河巡湖工单分页"
          />
        </div>
      </footer>
    </div>

    <div v-if="issueDialogOpen" class="dialog-backdrop" @click.self="closeDialog('issue')">
      <div class="task-dialog issue-dialog app-dialog" role="dialog" aria-modal="true" aria-label="下发巡河巡湖工单">
        <header class="dialog-head">
          <div>
            <span>巡河巡湖工单调度</span>
            <h2>下发工单</h2>
          </div>
          <button type="button" aria-label="关闭" @click="closeDialog('issue')"><CloseIcon /></button>
        </header>

        <div class="issue-form">
          <label class="full-field">
            <span>工单名称 <b>*</b></span>
            <input v-model="issueForm.name" placeholder="请输入工单名称" />
          </label>
          <label>
            <span>工单类型</span>
            <select v-model="issueForm.type">
              <option>巡河</option>
              <option>巡湖</option>
            </select>
          </label>
          <label>
            <span>目标河湖 <b>*</b></span>
            <select v-model="issueForm.target">
              <option v-for="option in waterOptions" :key="option.target" :value="option.target">
                {{ option.target }}
              </option>
            </select>
          </label>
          <label>
            <span>执行人 <b>*</b></span>
            <select v-model="issueForm.executor">
              <option v-for="executor in executors" :key="executor.name" :value="executor.name">
                {{ executor.name }} · {{ executor.role }}
              </option>
            </select>
          </label>
          <label>
            <span>执行期限 <b>*</b></span>
            <input v-model="issueForm.deadline" type="datetime-local" />
          </label>
          <label class="full-field">
            <span>工单要求 <b>*</b></span>
            <textarea
              v-model="issueForm.requirement"
              rows="5"
              placeholder="填写巡查范围、重点内容和上报要求"
            ></textarea>
          </label>

          <div class="assignment-summary full-field">
            <span><CalendarIcon />期限：{{ formatDeadline(issueForm.deadline) }}</span>
            <span><UserIcon />执行人：{{ currentExecutor?.name }}（{{ currentExecutor?.role }}）</span>
            <span><LocationIcon />行政区划：{{ currentTarget?.division ?? '待选择河湖' }}</span>
          </div>
        </div>

        <footer class="dialog-foot">
          <button type="button" class="secondary-action" @click="closeDialog('issue')">取消</button>
          <button type="button" class="primary-action" @click="issueTask">
            <SendIcon />
            确认下发
          </button>
        </footer>
      </div>
    </div>

    <div v-if="detailDialogOpen && activeTask" class="dialog-backdrop" @click.self="closeDialog('detail')">
      <div class="task-dialog detail-dialog app-dialog" role="dialog" aria-modal="true" :aria-label="dialogTitle">
        <header class="detail-hero">
          <div>
            <span class="detail-code">{{ activeTask.id }}</span>
            <h2>{{ activeTask.name }}</h2>
            <div class="detail-tags">
              <span class="type-tag" :class="{ lake: activeTask.type === '巡湖' }">{{ activeTask.type }}</span>
              <span class="status-tag" :class="`status-${activeTask.status}`">{{ activeTask.status }}</span>
              <span>{{ activeTask.progress }}% 已执行</span>
            </div>
          </div>
          <button type="button" aria-label="关闭" @click="closeDialog('detail')"><CloseIcon /></button>
        </header>

        <div class="detail-body">
          <div class="detail-grid">
            <div>
              <span>目标河湖</span>
              <strong>{{ activeTask.target }}</strong>
            </div>
            <div>
              <span>责任人</span>
              <strong>{{ activeTask.executor }}</strong>
            </div>
            <div>
              <span>执行期限</span>
              <strong>{{ activeTask.deadline }}</strong>
            </div>
            <div>
              <span>下发时间</span>
              <strong>{{ activeTask.issuedAt }}</strong>
            </div>
          </div>

          <section class="detail-section">
            <div class="section-title">
              <TaskIcon />
              <strong>工单要求</strong>
            </div>
            <p>{{ activeTask.requirement }}</p>
          </section>

          <section class="detail-section report-section">
            <div class="section-title">
              <MobileIcon />
              <strong>最新执行情况</strong>
              <span v-if="activeTask.latestReport">{{ activeTask.latestReport.time }}</span>
            </div>
            <div v-if="activeTask.latestReport" class="latest-report">
              <div class="report-progress">
                <div class="progress-track">
                  <span
                    :class="{ complete: activeTask.latestReport.progress >= 100 }"
                    :style="{ width: `${activeTask.latestReport.progress}%` }"
                  ></span>
                </div>
                <strong>{{ activeTask.latestReport.progress }}%</strong>
              </div>
              <div class="report-meta">
                <span><UserIcon />{{ activeTask.latestReport.operator }}</span>
                <span><LocationIcon />{{ activeTask.latestReport.location }}</span>
                <span><ImageIcon />现场图片 {{ activeTask.latestReport.photoCount }} 张</span>
              </div>
              <p>{{ activeTask.latestReport.description }}</p>
              <span class="issue-tag">{{ activeTask.latestReport.issue }}</span>
            </div>
            <div v-else class="no-report">
              <MobileIcon />
              <span>暂未收到移动端执行上报</span>
            </div>
          </section>

          <section class="detail-section">
            <div class="section-title">
              <HistoryIcon />
              <strong>最近操作记录</strong>
              <button type="button" @click="closeDialog('detail'); openTaskDialog(activeTask, 'history')">
                查看全部
              </button>
            </div>
            <div class="mini-timeline">
              <div v-for="log in activeTask.logs.slice(0, 3)" :key="log.id" class="timeline-item">
                <i></i>
                <div>
                  <strong>{{ log.action }}</strong>
                  <span>{{ log.time }} · {{ log.operator }}</span>
                  <p>{{ log.detail }}</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <footer class="dialog-foot">
          <button type="button" class="secondary-action" @click="closeDialog('detail')">关闭</button>
          <button
            type="button"
            class="primary-action"
            @click="closeDialog('detail'); openTaskDialog(activeTask, 'report')"
          >
            <MobileIcon />
            上报执行情况
          </button>
        </footer>
      </div>
    </div>

    <div v-if="recordDialogOpen && activeTask" class="dialog-backdrop" @click.self="closeDialog('record')">
      <div
        class="task-dialog record-dialog app-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="巡河记录详情"
      >
        <header class="dialog-head record-dialog-head">
          <div>
            <span>{{ activeTask.id }} · 巡河记录</span>
            <h2>{{ activeTask.target }}</h2>
          </div>
          <div class="record-head-actions">
            <span class="status-tag" :class="`status-${activeTask.status}`">{{ activeTask.status }}</span>
            <button type="button" aria-label="关闭" @click="closeDialog('record')">
              <CloseIcon />
            </button>
          </div>
        </header>

        <div class="record-body">
          <template v-if="activeRecord">
            <section class="issue-basic-card record-base-card">
              <header class="issue-basic-head">
                <strong>基础信息</strong>
                <span class="status-tag" :class="`status-${activeTask.status}`">{{ activeTask.status }}</span>
              </header>
              <dl class="issue-basic-list">
                <div>
                  <dt>行政区划</dt>
                  <dd>{{ activeTask.division }}</dd>
                </div>
                <div>
                  <dt>工单类型</dt>
                  <dd>{{ activeRecord.workOrderType }}</dd>
                </div>
                <div>
                  <dt>巡河（湖）人</dt>
                  <dd>{{ activeTask.executor }}</dd>
                </div>
                <div>
                  <dt>巡河时间</dt>
                  <dd>{{ activeRecord.startedAt }} 至 {{ activeRecord.finishedAt.slice(11) }}</dd>
                </div>
                <div>
                  <dt>巡河时长</dt>
                  <dd>{{ formatRecordDuration(activeRecord.duration) }}</dd>
                </div>
                <div>
                  <dt>巡河里程</dt>
                  <dd>{{ Number(activeRecord.distance).toFixed(1) }} km</dd>
                </div>
                <div>
                  <dt>发现问题</dt>
                  <dd>{{ activeRecord.issues.length }} 个</dd>
                </div>
                <div>
                  <dt>现场附件</dt>
                  <dd>{{ activeRecord.attachments.length }} 份</dd>
                </div>
              </dl>
            </section>

            <section class="record-track-card">
              <header class="record-block-head">
                <div>
                  <span>巡河轨迹</span>
                  <strong>GPS 轨迹回放</strong>
                </div>
                <i>{{ activeRecord.trackPoints.length ? '已完成' : '未记录' }}</i>
              </header>
              <div class="record-track-map">
                <img :src="satelliteImage" :alt="`${activeTask.target}巡河轨迹地图`" />
                <span class="record-track-shade"></span>
                <svg
                  v-if="recordTrackPolyline"
                  class="record-track-svg"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <polyline class="record-track-line" :points="recordTrackPolyline" />
                </svg>
                <template v-if="recordFirstPoint && recordLastPoint">
                  <span
                    class="record-track-node is-start"
                    :style="{ left: `${recordFirstPoint.x}%`, top: `${recordFirstPoint.y}%` }"
                  >
                    <i>起</i>
                    <small>{{ activeRecord.startedAt.slice(11) }}</small>
                  </span>
                  <button
                    v-for="(issue, index) in activeRecord.issues"
                    :key="issue.id"
                    type="button"
                    class="record-track-node is-issue"
                    :style="{ left: `${issue.mapX}%`, top: `${issue.mapY}%` }"
                    :aria-label="`查看${issue.type}问题详情`"
                    @click="selectedRecordIssue = issue"
                  >
                    <i>{{ index + 1 }}</i>
                  </button>
                  <span
                    class="record-track-node is-end"
                    :style="{ left: `${recordLastPoint.x}%`, top: `${recordLastPoint.y}%` }"
                  >
                    <i>终</i>
                    <small>{{ activeRecord.finishedAt.slice(11) }}</small>
                  </span>
                </template>
                <p v-else class="record-track-empty">本次巡河未记录轨迹</p>
              </div>
              <footer class="record-track-stats">
                <span>轨迹里程 <strong>{{ Number(activeRecord.distance).toFixed(1) }} km</strong></span>
                <span>巡河时长 <strong>{{ formatRecordDuration(activeRecord.duration) }}</strong></span>
                <span>巡河问题 <strong>{{ activeRecord.issues.length }} 个</strong></span>
              </footer>
            </section>

            <section class="record-panel record-issue-panel">
              <header class="record-block-head">
                <div>
                  <span>问题记录</span>
                  <strong>{{ activeRecord.issues.length }} 个问题</strong>
                </div>
                <i>点击“详情”查看问题记录</i>
              </header>
              <p v-if="!activeRecord.issues.length" class="record-empty-tip">本次巡河未发现问题</p>
              <div v-else class="record-issue-table-wrap">
                <table class="record-issue-table">
                  <colgroup>
                    <col style="width: 124px" />
                    <col style="width: 64px" />
                    <col />
                    <col style="width: 112px" />
                    <col style="width: 120px" />
                    <col style="width: 50px" />
                  </colgroup>
                  <thead>
                    <tr>
                      <th>问题编号</th>
                      <th>问题类型</th>
                      <th>问题描述</th>
                      <th>经纬度</th>
                      <th>位置信息</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="issue in activeRecord.issues"
                      :key="issue.id"
                      @click="selectedRecordIssue = issue"
                    >
                      <td><span class="record-issue-no">{{ issue.issueNo }}</span></td>
                      <td><span class="issue-tag">{{ issue.type }}</span></td>
                      <td><p class="record-issue-desc-cell">{{ issue.description }}</p></td>
                      <td>{{ issue.coordinates }}</td>
                      <td>{{ issue.address }}</td>
                      <td>
                        <button
                          type="button"
                          class="record-issue-detail-btn"
                          @click.stop="selectedRecordIssue = issue"
                        >
                          详情
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section class="record-panel record-attach-panel">
              <header class="record-block-head">
                <div>
                  <span>现场附件</span>
                  <strong>图片 / 视频 / 音频</strong>
                </div>
                <i>共 {{ activeRecord.attachments.length }} 份</i>
              </header>
              <div v-if="recordAttachmentGroups.length" class="record-attach-groups">
                <div v-for="group in recordAttachmentGroups" :key="group.kind" class="record-attach-group">
                  <div class="record-attach-group-head">
                    <ImageIcon v-if="group.kind === 'image'" />
                    <VideoIcon v-else-if="group.kind === 'video'" />
                    <SoundIcon v-else-if="group.kind === 'audio'" />
                    <CloudUploadIcon v-else />
                    <span>{{ group.label }}</span>
                    <i>{{ group.items.length }}</i>
                  </div>
                  <div class="record-attach-tiles">
                    <div
                      v-for="item in group.items"
                      :key="item.id"
                      class="record-attach-tile"
                      :class="`is-${group.kind}`"
                    >
                      <ImageIcon v-if="group.kind === 'image'" />
                      <VideoIcon v-else-if="group.kind === 'video'" />
                      <SoundIcon v-else-if="group.kind === 'audio'" />
                      <CloudUploadIcon v-else />
                      <span>{{ item.name }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <p v-else class="record-empty-tip">暂无现场附件</p>
            </section>
          </template>

          <div v-else class="record-empty-state">
            <MobileIcon />
            <strong>暂无巡河记录</strong>
            <p>该工单尚未提交巡河记录，可通过“上报”提交基础信息、巡河轨迹、问题记录和现场附件。</p>
            <button
              type="button"
              class="primary-action"
              @click="closeDialog('record'); openTaskDialog(activeTask, 'report')"
            >
              去上报
            </button>
          </div>
        </div>

        <footer class="dialog-foot">
          <button type="button" class="secondary-action" @click="closeDialog('record')">关闭</button>
          <button
            type="button"
            class="primary-action"
            @click="closeDialog('record'); openTaskDialog(activeTask, 'report')"
          >
            <MobileIcon />
            补充巡河记录
          </button>
        </footer>
      </div>
    </div>

    <div
      v-if="selectedRecordIssue && activeTask"
      class="record-issue-backdrop"
      @click.self="selectedRecordIssue = null"
    >
      <div
        class="task-dialog record-issue-detail-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="巡河问题详情"
      >
        <header class="dialog-head">
          <div>
            <span>{{ selectedRecordIssue.issueNo }}</span>
            <h2>{{ selectedRecordIssue.type }}</h2>
          </div>
          <button type="button" aria-label="关闭" @click="selectedRecordIssue = null">
            <CloseIcon />
          </button>
        </header>

        <div class="record-issue-detail-body">
          <section class="issue-basic-card">
            <header class="issue-basic-head">
              <strong>问题记录</strong>
              <span class="status-tag status-待确认">待确认</span>
            </header>
            <dl class="issue-basic-list">
              <div>
                <dt>问题编号</dt>
                <dd>{{ selectedRecordIssue.issueNo }}</dd>
              </div>
              <div>
                <dt>问题类型</dt>
                <dd>{{ selectedRecordIssue.type }}</dd>
              </div>
              <div>
                <dt>巡河工单编号</dt>
                <dd>{{ activeTask.id }}</dd>
              </div>
              <div>
                <dt>巡河时间</dt>
                <dd>{{ selectedRecordIssue.occurredAt }}</dd>
              </div>
              <div>
                <dt>巡河人</dt>
                <dd>{{ activeTask.executor }}</dd>
              </div>
              <div>
                <dt>所属河段</dt>
                <dd>{{ activeTask.target }}</dd>
              </div>
              <div>
                <dt>经纬度</dt>
                <dd>{{ selectedRecordIssue.coordinates }}</dd>
              </div>
              <div>
                <dt>位置信息</dt>
                <dd>{{ selectedRecordIssue.address }}</dd>
              </div>
              <div class="wide">
                <dt>问题描述</dt>
                <dd>{{ selectedRecordIssue.description }}</dd>
              </div>
            </dl>
          </section>

          <section v-if="selectedRecordIssue.attachments.length" class="issue-attachments">
            <header class="attachment-head">
              <div>
                <strong>现场附件</strong>
                <small>图片、视频与音频资料</small>
              </div>
              <span>共 {{ selectedRecordIssue.attachments.length }} 个</span>
            </header>
            <div class="record-attach-tiles">
              <div
                v-for="item in selectedRecordIssue.attachments"
                :key="item.id"
                class="record-attach-tile"
                :class="`is-${item.kind}`"
              >
                <ImageIcon v-if="item.kind === 'image'" />
                <VideoIcon v-else-if="item.kind === 'video'" />
                <SoundIcon v-else-if="item.kind === 'audio'" />
                <CloudUploadIcon v-else />
                <span>{{ item.name }}</span>
              </div>
            </div>
          </section>
        </div>

        <footer class="dialog-foot">
          <span class="record-issue-source">兵团河湖长制综合管理信息平台</span>
          <button type="button" class="secondary-action" @click="selectedRecordIssue = null">关闭</button>
        </footer>
      </div>
    </div>

    <div v-if="historyDialogOpen && activeTask" class="dialog-backdrop" @click.self="closeDialog('history')">
      <div class="task-dialog history-dialog app-dialog" role="dialog" aria-modal="true" aria-label="工单操作记录">
        <header class="dialog-head">
          <div>
            <span>{{ activeTask.id }}</span>
            <h2>工单操作记录</h2>
          </div>
          <button type="button" aria-label="关闭" @click="closeDialog('history')"><CloseIcon /></button>
        </header>

        <div class="history-summary">
          <div>
            <small>工单名称</small>
            <strong>{{ activeTask.name }}</strong>
          </div>
          <span class="status-tag" :class="`status-${activeTask.status}`">{{ activeTask.status }}</span>
        </div>

        <div class="full-timeline">
          <div v-for="log in activeTask.logs" :key="log.id" class="timeline-item">
            <i></i>
            <div class="timeline-card">
              <header>
                <strong>{{ log.action }}</strong>
                <span>{{ log.time }}</span>
              </header>
              <p>{{ log.detail }}</p>
              <small>操作人：{{ log.operator }}</small>
            </div>
          </div>
        </div>

        <footer class="dialog-foot">
          <button type="button" class="secondary-action" @click="closeDialog('history')">关闭</button>
        </footer>
      </div>
    </div>

    <div v-if="reportDialogOpen && activeTask" class="dialog-backdrop" @click.self="closeDialog('report')">
      <div
        class="task-dialog report-dialog self-patrol-dialog app-dialog"
        role="dialog"
        aria-modal="true"
        :aria-label="selfPatrolMode ? '新建自主巡河' : '执行巡河工单'"
      >
        <header class="self-patrol-head">
          <div>
            <h2>{{ selfPatrolMode ? '新建自主巡河' : '执行巡河工单' }}</h2>
          </div>
          <button type="button" class="report-back" @click="closeDialog('report')">
            ← 返回工单列表
          </button>
        </header>

        <div class="self-patrol-body">
          <div class="self-patrol-grid">
            <label>
              <span>工单类型</span>
              <select v-model="reportForm.workOrderType" disabled>
                <option>自主巡河</option>
                <option>日常工单</option>
                <option>临时工单</option>
              </select>
            </label>
            <label>
              <span>巡河（湖）人 <b>*</b></span>
              <select v-model="reportForm.executor" :disabled="!selfPatrolMode">
                <option
                  v-for="executor in reportExecutorOptions"
                  :key="executor.name"
                  :value="executor.name"
                >
                  {{ executor.name }} · {{ executor.role }}
                </option>
              </select>
            </label>
            <label>
              <span>巡河（湖）对象 <b>*</b></span>
              <select v-model="reportForm.target" :disabled="!selfPatrolMode">
                <option v-for="option in reportTargetOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </option>
              </select>
            </label>
            <label>
              <span>开始时间 <b>*</b></span>
              <input
                v-model="reportForm.startTime"
                type="datetime-local"
              />
            </label>
            <label>
              <span>结束时间 <b>*</b></span>
              <input
                v-model="reportForm.endTime"
                type="datetime-local"
              />
            </label>
            <label>
              <span>巡河（湖）公里 <b>*</b></span>
              <input v-model.number="reportForm.distance" type="number" min="0" step="0.01" />
            </label>
            <label>
              <span>巡河（湖）时长（小时）</span>
              <input v-model.number="reportForm.duration" type="number" min="0" step="0.1" />
            </label>

            <div class="self-patrol-upload-block">
              <div class="report-upload-list">
                <div>
                  <span class="upload-label">现场图片：</span>
                  <label class="upload-button">
                    <CloudUploadIcon />
                    点击上传
                    <input
                      :key="`photo-${uploadInputKey}`"
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      multiple
                      @change="handleReportFileChange($event, 'photos')"
                    />
                  </label>
                  <small>只能上传 jpg/png 图片</small>
                  <span v-if="reportForm.photoNames.length" class="upload-result">
                    {{ reportForm.photoNames.join('、') }}
                  </span>
                </div>
                <div>
                  <span class="upload-label">语音：</span>
                  <label class="upload-button">
                    <CloudUploadIcon />
                    点击上传
                    <input
                      :key="`audio-${uploadInputKey}`"
                      type="file"
                      accept=".mp3,audio/mpeg"
                      @change="handleReportFileChange($event, 'audio')"
                    />
                  </label>
                  <small>只能上传 mp3 格式音频</small>
                  <span v-if="reportForm.audioNames.length" class="upload-result">
                    {{ reportForm.audioNames.join('、') }}
                  </span>
                </div>
                <div>
                  <span class="upload-label">文件附件：</span>
                  <label class="upload-button">
                    <CloudUploadIcon />
                    点击上传
                    <input
                      :key="`attachment-${uploadInputKey}`"
                      type="file"
                      accept=".pdf,application/pdf"
                      @change="handleReportFileChange($event, 'attachments')"
                    />
                  </label>
                  <small>只能上传 pdf</small>
                  <span v-if="reportForm.attachmentNames.length" class="upload-result">
                    {{ reportForm.attachmentNames.join('、') }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <section class="self-patrol-track">
            <div class="self-patrol-section-head">
              <div class="self-patrol-section-title">
                <h3>巡河轨迹</h3>
                <span>已标记 {{ reportForm.trackPoints.length }} 个节点</span>
              </div>
              <div class="track-actions">
                <button
                  type="button"
                  :class="{ 'is-active': trackMode === 'draw' }"
                  @click="toggleTrackMode('draw')"
                >
                  <LocationIcon />
                  绘制巡河轨迹
                </button>
                <button
                  type="button"
                  :class="{ 'is-active': trackMode === 'issue' }"
                  @click="toggleTrackMode('issue')"
                >
                  <AddIcon />
                  标点记录问题
                </button>
                <button v-if="reportForm.trackPoints.length" type="button" @click="clearTrack">
                  清除轨迹
                </button>
              </div>
            </div>
            <div
              class="track-canvas"
              :class="{ 'is-drawing': trackMode === 'draw', 'is-issue-mode': trackMode === 'issue' }"
              @click="handleTrackClick"
            >
              <svg class="track-map" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path class="track-river-bank" d="M-5 74 C16 60, 23 85, 42 68 S67 42, 79 55 S96 35, 108 43" />
                <path class="track-river-line" d="M-5 74 C16 60, 23 85, 42 68 S67 42, 79 55 S96 35, 108 43" />
                <polyline
                  v-if="reportForm.trackPoints.length > 1"
                  class="track-polyline"
                  :points="trackPolylinePoints"
                />
              </svg>
              <span v-if="!reportForm.trackPoints.length" class="track-empty">
                点击地图添加轨迹节点
              </span>
              <span
                v-for="(point, index) in reportForm.trackPoints"
                :key="point.id"
                class="track-point"
                :style="{ left: `${point.x}%`, top: `${point.y}%` }"
              >
                <em>{{ index + 1 }}</em>
              </span>
              <span
                v-for="issue in reportForm.issues"
                :key="issue.id"
                class="track-issue-marker"
                :style="{ left: `${issue.point.x}%`, top: `${issue.point.y}%` }"
                :title="`${issue.issueNo} ${issue.type}`"
              >
                !
              </span>
              <span class="track-mode-tip">
                {{
                  trackMode === 'issue'
                    ? '点击地图标点记录问题'
                    : trackMode === 'draw'
                      ? '点击地图添加轨迹节点'
                      : '点击地图开始绘制巡河轨迹'
                }}
              </span>
            </div>
          </section>

          <section class="field-issue-section">
            <div class="self-patrol-section-head field-issue-head">
              <div class="self-patrol-section-title">
                <h3>巡河问题记录</h3>
                <span>共 {{ reportForm.issues.length }} 处</span>
              </div>
              <button type="button" class="record-issue-action" @click="openIssueReporter()">
                <AddIcon />
                途中记录问题
              </button>
            </div>
            <div v-if="reportForm.issues.length" class="field-issue-table-wrap">
              <table class="field-issue-table">
                <thead>
                  <tr>
                    <th>问题编号</th>
                    <th>问题类型</th>
                    <th>问题详细记录</th>
                    <th>问题坐标</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="issue in reportForm.issues" :key="issue.id">
                    <td><span class="field-issue-code">{{ issue.issueNo }}</span></td>
                    <td><span class="field-issue-type">{{ issue.type }}</span></td>
                    <td class="field-issue-description">{{ issue.description }}</td>
                    <td class="field-issue-coordinate">{{ issue.coordinates }}</td>
                    <td>
                      <span
                        class="field-issue-status"
                        :class="issue.status === '已提交' ? 'is-submitted' : 'is-draft'"
                      >
                        {{ issue.status }}
                      </span>
                    </td>
                    <td>
                      <div class="field-issue-actions">
                        <button type="button" class="field-issue-action" @click="openFieldIssueEditor(issue)">
                          编辑
                        </button>
                        <button type="button" class="field-issue-action" @click="openFieldIssueDetail(issue)">
                          详情
                        </button>
                        <button type="button" class="field-issue-delete" @click="removeFieldIssue(issue.id)">
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="field-issue-empty">暂无问题记录，可点击右上方“途中记录问题”添加</div>
          </section>

        </div>

        <footer class="self-patrol-actions">
          <button type="button" class="secondary-action" @click="closeDialog('report')">取消</button>
          <button type="button" class="primary-action" @click="submitReport('complete')">
            <TaskAddIcon />
            提交巡河记录
          </button>
        </footer>
      </div>

      <div v-if="issueReportOpen" class="issue-report-backdrop" @click.self="closeIssueReporter">
        <section class="issue-report-dialog" role="dialog" aria-modal="true" aria-label="问题记录现场问题上报">
          <header class="issue-report-head">
            <h2>{{ editingFieldIssueId ? '问题记录 · 编辑现场问题' : '问题记录 · 现场问题上报' }}</h2>
            <button type="button" aria-label="关闭" @click="closeIssueReporter">
              <CloseIcon />
            </button>
          </header>

          <div class="issue-report-body">
            <p class="issue-report-banner">
              问题河湖对象可选择辖区内任一河段，不受本次巡河绑定河段限制。
            </p>

            <section class="issue-location-card">
              <header>
                <strong>位置信息</strong>
                <button type="button" class="issue-locate-action" @click="resetIssueLocation">
                  <LocationIcon />自动定位
                </button>
              </header>
              <div class="issue-location-grid">
                <div>
                  <span>{{ selectedReportTarget?.type === '湖泊' ? '所属湖片' : '所属河段' }}</span>
                  <strong>{{ selectedReportTarget?.riverName ?? '待选择巡河对象' }}</strong>
                </div>
                <div>
                  <span>{{ selectedReportTarget?.type === '湖泊' ? '湖片编号' : '河段编号' }}</span>
                  <strong>{{ selectedReportTarget?.code ?? '--' }}</strong>
                </div>
                <div class="wide">
                  <span>所在位置</span>
                  <input
                    v-model="issueReportForm.address"
                    type="text"
                    aria-label="所在位置"
                  />
                </div>
                <div>
                  <span>经度</span>
                  <input
                    v-model="issueReportForm.longitude"
                    type="text"
                    aria-label="经度"
                  />
                </div>
                <div>
                  <span>纬度</span>
                  <input
                    v-model="issueReportForm.latitude"
                    type="text"
                    aria-label="纬度"
                  />
                </div>
              </div>
            </section>

            <div class="issue-type-field">
              <span class="issue-field-label">
                问题类型 <b>*</b>
                <small>（必选）</small>
              </span>
              <div class="issue-type-grid">
                <button
                  v-for="type in patrolIssueTypes"
                  :key="type"
                  type="button"
                  :class="{ 'is-active': issueReportForm.type === type }"
                  @click="issueReportForm.type = type"
                >
                  {{ type }}
                </button>
              </div>
            </div>

            <label class="issue-description-field">
              <span class="issue-field-label">
                问题描述
                <small>（选填，{{ issueReportForm.description.length }}/200）</small>
              </span>
              <textarea
                v-model="issueReportForm.description"
                rows="4"
                maxlength="200"
                placeholder="补充问题位置、现场情况等信息"
              ></textarea>
            </label>

            <div class="issue-attachment-field">
              <span class="issue-field-label">
                现场附件
                <small>（录音 / 录像 / 上传图片）</small>
              </span>
              <div class="issue-attachment-actions">
                <label class="issue-attach-button">
                  <SoundIcon />
                  录音
                  <input
                    :key="`issue-audio-${uploadInputKey}`"
                    type="file"
                    accept="audio/*"
                    @change="handleIssueAttachmentChange($event, 'audio')"
                  />
                </label>
                <label class="issue-attach-button">
                  <VideoIcon />
                  录像
                  <input
                    :key="`issue-video-${uploadInputKey}`"
                    type="file"
                    accept="video/*"
                    @change="handleIssueAttachmentChange($event, 'videos')"
                  />
                </label>
                <label class="issue-attach-button">
                  <CloudUploadIcon />
                  上传图片
                  <input
                    :key="`issue-upload-${uploadInputKey}`"
                    type="file"
                    accept="image/jpeg,image/png"
                    multiple
                    @change="handleIssueAttachmentChange($event, 'photos')"
                  />
                </label>
              </div>
              <small class="issue-attach-note">图片 jpg/png；语音 mp3；可多份上传</small>
              <div
                v-if="
                  issueReportForm.photoNames.length ||
                  issueReportForm.audioNames.length ||
                  issueReportForm.videoNames.length
                "
                class="issue-attachment-preview"
              >
                <span v-for="name in issueReportForm.photoNames" :key="`photo-${name}`">
                  <ImageIcon />{{ name }}
                </span>
                <span v-for="name in issueReportForm.audioNames" :key="`audio-${name}`">
                  <SoundIcon />{{ name }}
                </span>
                <span v-for="name in issueReportForm.videoNames" :key="`video-${name}`">
                  <VideoIcon />{{ name }}
                </span>
              </div>
            </div>
          </div>

          <footer class="issue-report-actions">
            <button type="button" class="issue-save-action" @click="submitFieldIssue('draft')">
              暂存
            </button>
            <button type="button" class="issue-submit-action" @click="submitFieldIssue('submit')">
              提交问题
            </button>
          </footer>
        </section>
      </div>

      <div
        v-if="fieldIssueDetailOpen && selectedFieldIssue"
        class="issue-report-backdrop"
        @click.self="fieldIssueDetailOpen = false"
      >
        <section
          class="issue-report-dialog field-issue-detail-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="巡河问题详情"
        >
          <header class="issue-report-head">
            <h2>巡河问题详情</h2>
            <button type="button" aria-label="关闭" @click="fieldIssueDetailOpen = false">
              <CloseIcon />
            </button>
          </header>
          <div class="issue-report-body">
            <div class="field-issue-detail-grid">
              <div>
                <span>问题编号</span>
                <strong>{{ selectedFieldIssue.issueNo }}</strong>
              </div>
              <div>
                <span>问题类型</span>
                <strong>{{ selectedFieldIssue.type }}</strong>
              </div>
              <div>
                <span>问题状态</span>
                <strong>{{ selectedFieldIssue.status }}</strong>
              </div>
              <div>
                <span>问题坐标</span>
                <strong>{{ selectedFieldIssue.coordinates }}</strong>
              </div>
              <div class="wide">
                <span>所在位置</span>
                <strong>{{ selectedFieldIssue.address }}</strong>
              </div>
              <div class="wide">
                <span>问题描述</span>
                <strong>{{ selectedFieldIssue.description }}</strong>
              </div>
            </div>

            <section class="field-issue-detail-attachments">
              <header>
                <strong>现场附件</strong>
                <span>共 {{ selectedFieldIssue.attachmentCount }} 个</span>
              </header>
              <div
                v-if="
                  selectedFieldIssue.photoNames.length ||
                  selectedFieldIssue.audioNames.length ||
                  selectedFieldIssue.videoNames.length
                "
                class="field-issue-detail-file-groups"
              >
                <div v-if="selectedFieldIssue.photoNames.length">
                  <strong><ImageIcon />现场图片</strong>
                  <span v-for="name in selectedFieldIssue.photoNames" :key="`detail-photo-${name}`">
                    {{ name }}
                  </span>
                </div>
                <div v-if="selectedFieldIssue.audioNames.length">
                  <strong><SoundIcon />现场音频</strong>
                  <span v-for="name in selectedFieldIssue.audioNames" :key="`detail-audio-${name}`">
                    {{ name }}
                  </span>
                </div>
                <div v-if="selectedFieldIssue.videoNames.length">
                  <strong><VideoIcon />现场视频</strong>
                  <span v-for="name in selectedFieldIssue.videoNames" :key="`detail-video-${name}`">
                    {{ name }}
                  </span>
                </div>
              </div>
              <p v-else>暂无现场附件</p>
            </section>
          </div>
          <footer class="issue-report-actions">
            <button type="button" class="issue-save-action" @click="fieldIssueDetailOpen = false">
              关闭
            </button>
            <button type="button" class="issue-submit-action" @click="editSelectedFieldIssue">
              编辑
            </button>
          </footer>
        </section>
      </div>
    </div>

    <div v-if="toastText" class="toast-message">{{ toastText }}</div>
  </section>
</template>

<style scoped>
.patrol-page {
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

.head-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.completion-note {
  display: inline-flex;
  height: 34px;
  align-items: center;
  gap: 5px;
  padding: 0 10px;
  border: 1px solid #cbe0e5;
  border-radius: 4px;
  color: #52686f;
  background: rgba(255, 255, 255, 0.78);
  font-size: 10px;
}

.completion-note svg {
  color: var(--water-green);
  font-size: 14px;
}

.completion-note strong {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 12px;
}

.primary-action,
.secondary-action,
.filter-reset {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.primary-action {
  border: 1px solid var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.primary-action:hover {
  border-color: var(--water-primary-hover);
  background: var(--water-primary-hover);
}

.secondary-action {
  border: 1px solid var(--water-line);
  color: #334a52;
  background: #fff;
}

.secondary-action:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

.status-metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 9px;
  margin-bottom: 12px;
}

.status-metric {
  position: relative;
  display: grid;
  grid-template-columns: 38px minmax(0, 1fr) auto;
  min-width: 0;
  min-height: 72px;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  overflow: hidden;
  border: 1px solid #c9dbe0;
  border-radius: 4px;
  color: #30434a;
  background: #fff;
  text-align: left;
  transition: border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease;
}

.status-metric::before {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 3px;
  content: "";
  background: #78909a;
}

.status-metric:hover,
.status-metric.active {
  border-color: var(--water-primary);
  box-shadow: 0 5px 15px rgba(0, 103, 125, 0.09);
  transform: translateY(-1px);
}

.status-metric.active {
  background: #f5fbfc;
}

.metric-icon {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  border-radius: 4px;
  color: #5d7d87;
  background: #eef5f7;
  font-size: 18px;
}

.metric-copy {
  display: grid;
  min-width: 0;
  grid-template-columns: auto 1fr;
  align-items: baseline;
  gap: 6px;
}

.metric-copy small {
  grid-column: 1 / -1;
  color: #677a82;
  font-size: 10px;
}

.metric-copy strong {
  color: #17353d;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 22px;
  line-height: 1;
}

.metric-note {
  align-self: end;
  padding-bottom: 2px;
  color: #879399;
  font-size: 8px;
  white-space: nowrap;
}

.metric-待执行::before {
  background: #b88927;
}

.metric-待执行 .metric-icon {
  color: #9b711c;
  background: #fbf4e5;
}

.metric-执行中::before {
  background: #168aa0;
}

.metric-执行中 .metric-icon {
  color: var(--water-primary);
  background: #e8f5f8;
}

.metric-已完成::before {
  background: var(--water-green);
}

.metric-已完成 .metric-icon {
  color: var(--water-green);
  background: #eaf7f0;
}

.metric-已逾期::before {
  background: #c34a3d;
}

.metric-已逾期 .metric-icon {
  color: #b14438;
  background: #fbeeec;
}

.task-card {
  overflow: hidden;
  border: 1px solid #c6d9df;
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 7px 20px rgba(20, 55, 67, 0.05);
}

.task-toolbar {
  display: flex;
  min-height: 58px;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding: 10px 14px;
  border-bottom: 1px solid #d8e6ea;
  background: #fcfefe;
}

.view-title {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 9px;
}

.view-icon {
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  border: 1px solid #c7e0e6;
  border-radius: 4px;
  color: var(--water-primary);
  background: #eef8fa;
  font-size: 17px;
}

.view-title > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.view-title strong {
  color: #263f47;
  font-size: 13px;
}

.view-title small {
  color: #819096;
  font-size: 9px;
}

.filter-actions {
  display: flex;
  min-width: 0;
  flex: 1 1 780px;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 7px;
}

.task-search {
  display: flex;
  width: 300px;
  height: 34px;
  align-items: center;
  gap: 6px;
  padding: 0 9px;
  border: 1px solid #cbd9de;
  border-radius: 4px;
  color: #6e7f86;
  background: #f6f9fa;
}

.task-search:focus-within,
.filter-actions select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
}

.task-search svg {
  flex: 0 0 15px;
  font-size: 15px;
}

.task-search input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  font-size: 14px;
}

.filter-actions select {
  height: 34px;
  padding: 0 8px;
  border: 1px solid #cbd9de;
  border-radius: 4px;
  outline: none;
  color: #354a52;
  background: #f6f9fa;
  font-size: 14px;
}

.filter-reset {
  height: 34px;
  padding: 0 12px;
  border: 1px solid transparent;
  color: #64777f;
  background: transparent;
}

.filter-query {
  height: 34px;
  padding: 0 13px;
  border: 1px solid var(--water-primary);
  border-radius: 4px;
  color: #fff;
  background: var(--water-primary);
  font-size: 14px;
  font-weight: 600;
}

.filter-query:hover {
  border-color: var(--water-primary-hover);
  background: var(--water-primary-hover);
}

.filter-self-patrol {
  height: 34px;
  padding: 0 13px;
  border: 1px solid var(--water-primary);
  border-radius: 4px;
  color: #fff;
  background: var(--water-primary);
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}

.filter-self-patrol:hover {
  border-color: var(--water-primary-hover);
  background: var(--water-primary-hover);
}

.filter-export {
  display: inline-flex;
  height: 34px;
  align-items: center;
  gap: 5px;
  padding: 0 13px;
  border: 1px solid #c78016;
  border-radius: 4px;
  color: #fff;
  background: #c78016;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}

.filter-export:hover {
  border-color: #a86506;
  background: #a86506;
}

.filter-export svg {
  font-size: 15px;
}

.filter-reset {
  border: 1px solid #cbd9de;
  border-radius: 4px;
  background: #f6f9fa;
  font-size: 10px;
  font-weight: 600;
}

.filter-reset:hover {
  color: var(--water-primary);
  background: var(--water-primary-soft);
}

.table-scroll {
  min-height: 430px;
  overflow-x: auto;
}

.task-table {
  width: 100%;
  min-width: 1780px;
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
  font-size: 14px;
}

.task-table th {
  height: 46px;
  padding: 0 9px;
  border-bottom: 1px solid #c9dce1;
  color: #53676f;
  background: #eaf4f7;
  font-size: 14px;
  font-weight: 650;
  text-align: left;
  white-space: nowrap;
}

.task-table td {
  height: 68px;
  padding: 8px 9px;
  border-bottom: 1px solid #e0eaed;
  color: #30434a;
  background: #fff;
  font-size: 14px;
  vertical-align: middle;
}

.task-table tbody tr:hover td {
  background: #f6fafb;
}

.task-table tbody tr:hover td:last-child {
  background: #f1f8fa;
}

.task-table th:nth-child(1) {
  width: 60px;
}

.task-table th:nth-child(2) {
  width: 118px;
}

.task-table th:nth-child(3) {
  width: 220px;
}

.task-table th:nth-child(4) {
  width: 170px;
}

.task-table th:nth-child(5) {
  width: 188px;
}

.task-table th:nth-child(6) {
  width: 188px;
}

.task-table th:nth-child(7) {
  width: 126px;
}

.task-table th:nth-child(8) {
  width: 150px;
}

.task-table th:nth-child(9) {
  width: 116px;
}

.task-table th:nth-child(10) {
  width: 110px;
}

.task-table th:nth-child(11) {
  width: 92px;
}

.task-table th:nth-child(12) {
  width: 140px;
}

.task-table th:last-child,
.task-table td:last-child {
  position: sticky;
  right: 0;
  border-left: 1px solid #dce7ec;
  background: #fff;
  box-shadow: -7px 0 10px rgba(33, 66, 77, 0.045);
}

.task-table th:last-child {
  z-index: 4;
  background: #eaf5f8;
}

.task-table td:last-child {
  z-index: 3;
}

.task-index {
  color: #83949a !important;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 14px !important;
  text-align: center !important;
}

.task-code {
  color: #4d6972;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.task-name {
  display: flex;
  width: 100%;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
  padding: 0;
  border: 0;
  color: #19363e;
  background: transparent;
  text-align: left;
}

.task-name strong {
  overflow: hidden;
  font-size: 14px;
  font-weight: 650;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-name:hover strong {
  color: var(--water-primary);
}

.method-tag,
.status-tag,
.result-tag,
.issue-tag {
  display: inline-flex;
  min-height: 23px;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border: 1px solid #c8e2e8;
  border-radius: 12px;
  color: var(--water-primary);
  background: #edf8fa;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.method-tag {
  align-items: flex-start;
  padding: 4px 8px;
  border-radius: 4px;
  line-height: 1.35;
  white-space: normal;
}

.method-tag.temporary {
  border-color: #efd7bb;
  color: #9a611e;
  background: #fff7ed;
}

.target-cell {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
}

.target-cell strong {
  overflow: hidden;
  color: #2a454d;
  font-size: 14px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.division-cell,
.patrol-time,
.distance-value {
  color: #4f666e;
  font-size: 14px;
  line-height: 1.45;
}

.division-cell {
  display: block;
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.patrol-time {
  white-space: nowrap;
}

.executor-cell {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.executor-cell i {
  display: grid;
  width: 25px;
  height: 25px;
  flex: 0 0 25px;
  place-items: center;
  border-radius: 50%;
  color: var(--water-primary);
  background: #e8f5f8;
  font-size: 12px;
  font-style: normal;
  font-weight: 700;
}

.executor-cell strong {
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.status-tag {
  min-width: 76px;
}

.result-tag {
  min-width: 72px;
  border-color: #c7e2d2;
  color: #237a53;
  background: #eef8f2;
}

.result-tag.issue {
  border-color: #f0cec8;
  color: #b2493d;
  background: #fff0ee;
}

.status-待执行 {
  border-color: #ead8b3;
  color: #926817;
  background: #fbf5e9;
}

.status-待确认 {
  border-color: #ead8b3;
  color: #926817;
  background: #fbf5e9;
}

.status-执行中 {
  border-color: #b9dce4;
  color: #00677d;
  background: #eaf6f8;
}

.status-已完成 {
  border-color: #c2e4d2;
  color: #237a53;
  background: #edf8f2;
}

.status-已逾期 {
  border-color: #efc7c1;
  color: #ad3e33;
  background: #fceeed;
}

.row-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.row-actions button {
  display: inline-flex;
  min-height: 28px;
  align-items: center;
  justify-content: center;
  padding: 0 10px;
  border: 1px solid #d1dfe3;
  border-radius: 4px;
  color: #516870;
  background: #fff;
  font-size: 14px;
  white-space: nowrap;
}

.row-actions button:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
  background: #f2fafb;
}

.row-actions .report-action {
  border-color: #b9dbe2;
  color: var(--water-primary);
  background: #edf8fa;
}

.empty-table {
  height: 190px !important;
  color: #819096 !important;
  text-align: center;
}

.table-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border-top: 1px solid #d5e3e7;
  color: #77878d;
  background: #f5f9fa;
  font-size: 9px;
}

.task-footer-end {
  display: flex;
  align-items: center;
  gap: 14px;
}

.dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  padding: 18px;
  background: rgba(12, 30, 36, 0.46);
  backdrop-filter: blur(2px);
}

.task-dialog {
  display: flex;
  width: min(760px, calc(100vw - 36px));
  max-height: calc(100vh - 36px);
  overflow: hidden;
  flex-direction: column;
  border: 1px solid #b8ccd2;
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 24px 70px rgba(7, 28, 36, 0.26);
}

.dialog-head {
  display: flex;
  flex: 0 0 auto;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 18px 14px;
  border-bottom: 1px solid #dbe7ea;
}

.dialog-head > div {
  min-width: 0;
}

.dialog-head span {
  color: var(--water-primary);
  font-size: 9px;
}

.dialog-head h2 {
  margin: 3px 0 0;
  color: #1e363e;
  font-size: 17px;
  font-weight: 650;
}

.dialog-head > button,
.detail-hero > button {
  display: grid;
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  place-items: center;
  border: 0;
  border-radius: 4px;
  color: #65777e;
  background: #f0f5f6;
  font-size: 16px;
}

.dialog-head > button:hover,
.detail-hero > button:hover {
  color: var(--water-primary);
  background: #e8f4f6;
}

.dialog-foot {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 18px;
  border-top: 1px solid #dbe7ea;
  background: #f7fafb;
}

.issue-form {
  display: grid;
  min-height: 0;
  grid-template-columns: 1fr 1fr;
  gap: 13px;
  padding: 18px;
  overflow-y: auto;
}

.issue-form label,
.report-form-grid label {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
}

.issue-form label > span,
.report-form-grid label > span {
  color: #52676f;
  font-size: 10px;
}

.issue-form label > span b,
.report-form-grid label > span b {
  color: #bb392d;
}

.issue-form input,
.issue-form select,
.issue-form textarea,
.report-form-grid input,
.report-form-grid select,
.report-form-grid textarea {
  width: 100%;
  border: 1px solid #c8d8dd;
  border-radius: 4px;
  outline: none;
  color: #263b43;
  background: #f8fbfc;
  font-size: 11px;
}

.issue-form input,
.issue-form select,
.report-form-grid input,
.report-form-grid select {
  height: 36px;
  padding: 0 10px;
}

.issue-form textarea,
.report-form-grid textarea {
  min-height: 96px;
  padding: 9px 10px;
  line-height: 1.6;
  resize: vertical;
}

.issue-form input:focus,
.issue-form select:focus,
.issue-form textarea:focus,
.report-form-grid input:focus,
.report-form-grid select:focus,
.report-form-grid textarea:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
}

.full-field {
  grid-column: 1 / -1;
}

.assignment-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  padding: 10px 12px;
  border: 1px solid #d5e6e9;
  border-left: 3px solid var(--water-primary);
  color: #587078;
  background: #f3f9fa;
  font-size: 9px;
}

.assignment-summary span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.assignment-summary svg {
  color: var(--water-primary);
  font-size: 12px;
}

.detail-dialog {
  width: min(780px, calc(100vw - 36px));
}

.detail-hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  padding: 19px 20px 16px;
  border-bottom: 1px solid #d7e5e8;
  background:
    linear-gradient(110deg, #f1f9fa 0%, #fbfdfd 70%, #eef7f8 100%);
}

.detail-hero > div {
  min-width: 0;
}

.detail-hero h2 {
  margin: 4px 0 8px;
  color: #18353d;
  font-size: 19px;
  font-weight: 650;
}

.detail-code {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
}

.detail-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  color: #6e7f86;
  font-size: 9px;
}

.detail-body {
  min-height: 0;
  padding: 16px 20px 18px;
  overflow-y: auto;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.detail-grid > div {
  display: flex;
  min-width: 0;
  min-height: 58px;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  padding: 9px 10px;
  border: 1px solid #d7e4e7;
  border-radius: 4px;
  background: #f8fbfc;
}

.detail-grid span {
  color: #809096;
  font-size: 8px;
}

.detail-grid strong {
  overflow: hidden;
  color: #2d444c;
  font-size: 10px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.detail-section {
  margin-top: 13px;
  padding: 13px 14px;
  border: 1px solid #d7e4e7;
  border-radius: 4px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 9px;
  color: #36515a;
}

.section-title svg {
  color: var(--water-primary);
  font-size: 14px;
}

.section-title strong {
  font-size: 11px;
}

.section-title > span {
  margin-left: auto;
  color: #829096;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 8px;
}

.section-title > button {
  margin-left: auto;
  padding: 0;
  border: 0;
  color: var(--water-primary);
  background: transparent;
  font-size: 9px;
}

.detail-section > p {
  margin: 0;
  color: #50656d;
  font-size: 10px;
  line-height: 1.75;
}

.report-section {
  background: #fbfdfd;
}

.latest-report {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.report-progress {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 36px;
  align-items: center;
  gap: 8px;
}

.report-progress strong {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10px;
  text-align: right;
}

.report-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 7px 16px;
  color: #667b82;
  font-size: 9px;
}

.report-meta span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.report-meta svg {
  color: var(--water-primary);
  font-size: 11px;
}

.latest-report > p {
  margin: 0;
  padding: 9px 10px;
  color: #41565e;
  background: #f2f8f9;
  font-size: 10px;
  line-height: 1.65;
}

.latest-report > .issue-tag {
  align-self: flex-start;
}

.no-report {
  display: flex;
  min-height: 70px;
  align-items: center;
  justify-content: center;
  gap: 7px;
  color: #89989d;
  font-size: 10px;
}

.no-report svg {
  font-size: 18px;
}

.mini-timeline,
.full-timeline {
  display: flex;
  flex-direction: column;
}

.timeline-item {
  position: relative;
  display: grid;
  grid-template-columns: 12px minmax(0, 1fr);
  gap: 8px;
  padding-bottom: 12px;
}

.timeline-item:last-child {
  padding-bottom: 0;
}

.timeline-item::before {
  position: absolute;
  top: 12px;
  bottom: 0;
  left: 4px;
  width: 1px;
  content: "";
  background: #c8dce1;
}

.timeline-item:last-child::before {
  display: none;
}

.timeline-item > i {
  z-index: 1;
  width: 9px;
  height: 9px;
  margin-top: 3px;
  border: 2px solid #8fc4ce;
  border-radius: 50%;
  background: #fff;
}

.timeline-item > div {
  min-width: 0;
}

.timeline-item strong {
  color: #365058;
  font-size: 10px;
  font-weight: 600;
}

.timeline-item span {
  margin-left: 8px;
  color: #87949a;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 8px;
}

.timeline-item p {
  margin: 3px 0 0;
  color: #697d84;
  font-size: 9px;
  line-height: 1.5;
}

.history-dialog {
  width: min(650px, calc(100vw - 36px));
}

.history-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 12px 18px;
  border-bottom: 1px solid #dce7ea;
  background: #f5fafb;
}

.history-summary > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.history-summary small {
  color: #819096;
  font-size: 8px;
}

.history-summary strong {
  overflow: hidden;
  color: #2b444c;
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.full-timeline {
  min-height: 0;
  padding: 18px 20px;
  overflow-y: auto;
}

.full-timeline .timeline-item {
  grid-template-columns: 14px minmax(0, 1fr);
  gap: 10px;
  padding-bottom: 14px;
}

.full-timeline .timeline-item > i {
  width: 11px;
  height: 11px;
  margin-top: 12px;
}

.full-timeline .timeline-item::before {
  top: 20px;
  left: 5px;
}

.timeline-card {
  padding: 10px 12px;
  border: 1px solid #d7e4e7;
  border-radius: 4px;
  background: #fafcfd;
}

.timeline-card header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.timeline-card header span {
  margin: 0;
}

.timeline-card p {
  margin: 6px 0 5px;
}

.timeline-card small {
  color: #809096;
  font-size: 8px;
}

.report-dialog {
  width: min(1180px, calc(100vw - 28px));
}

.self-patrol-dialog {
  max-height: calc(100vh - 20px);
}

.self-patrol-head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 18px;
  border-bottom: 1px solid #e1eaed;
}

.self-patrol-head h2 {
  margin: 2px 0 0;
  color: #223b43;
  font-size: 20px;
  font-weight: 650;
}

.report-back {
  flex: 0 0 auto;
  padding: 6px 2px;
  border: 0;
  color: #3f6973;
  background: transparent;
  font-size: 13px;
}

.report-back:hover {
  color: var(--water-primary);
}

.self-patrol-body {
  min-height: 0;
  padding: 16px 18px 12px;
  overflow-y: auto;
}

.self-patrol-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 24px;
}

.self-patrol-grid > label {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
}

.self-patrol-grid > label > span {
  color: #52676f;
  font-size: 13px;
}

.self-patrol-grid > label > span b {
  color: #d9534f;
  font-weight: 500;
}

.self-patrol-grid input,
.self-patrol-grid select {
  width: 100%;
  height: 38px;
  padding: 0 11px;
  border: 1px solid #cddde1;
  border-radius: 4px;
  color: #263f47;
  background: #fff;
  font-size: 13px;
}

.self-patrol-grid input:focus,
.self-patrol-grid select:focus {
  border-color: var(--water-primary);
  outline: none;
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
}

.self-patrol-grid select:disabled {
  color: #819399;
  background: #f3f7f8;
  cursor: not-allowed;
}

.self-patrol-upload-block {
  grid-column: 1 / -1;
  padding-top: 12px;
  border-top: 1px dashed #dfe9ec;
}

.self-patrol-upload-block .report-upload-list {
  margin-top: 0;
}

.self-patrol-track,
.field-issue-section {
  margin-top: 18px;
}

.self-patrol-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.self-patrol-section-title {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 9px;
}

.self-patrol-section-title h3 {
  position: relative;
  margin: 0;
  padding-left: 11px;
  color: #223b43;
  font-size: 16px;
  font-weight: 650;
}

.self-patrol-section-title h3::before {
  content: '';
  position: absolute;
  top: 2px;
  bottom: 2px;
  left: 0;
  width: 3px;
  border-radius: 2px;
  background: var(--water-primary);
}

.self-patrol-section-title > span {
  color: #8b9ba1;
  font-size: 12px;
}

.track-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.track-actions button,
.record-issue-action {
  display: inline-flex;
  min-height: 32px;
  align-items: center;
  gap: 5px;
  padding: 0 12px;
  border: 1px solid #bfd6dc;
  border-radius: 4px;
  color: #37626c;
  background: #fff;
  font-size: 12px;
}

.track-actions button:hover,
.track-actions button.is-active,
.record-issue-action:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
  background: #edf8fa;
}

.track-actions button.is-active {
  font-weight: 600;
}

.track-actions button svg,
.record-issue-action svg {
  font-size: 14px;
}

.record-issue-action {
  border-color: #8eb9c3;
  color: var(--water-primary);
  background: #f4fbfc;
}

.track-canvas {
  position: relative;
  height: 190px;
  overflow: hidden;
  border: 1px solid #c9dde2;
  border-radius: 5px;
  background:
    linear-gradient(90deg, rgba(0, 103, 125, 0.035) 1px, transparent 1px),
    linear-gradient(rgba(0, 103, 125, 0.035) 1px, transparent 1px),
    #f3f9fa;
  background-size: 24px 24px;
  cursor: crosshair;
}

.track-canvas.is-issue-mode {
  border-color: #d9a56e;
  background-color: #fffaf4;
  cursor: copy;
}

.track-map {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.track-river-bank {
  fill: none;
  stroke: #c6e2e8;
  stroke-width: 18;
  stroke-linecap: round;
}

.track-river-line {
  fill: none;
  stroke: #7ebfcb;
  stroke-width: 4;
  stroke-dasharray: 3 3;
  stroke-linecap: round;
}

.track-polyline {
  fill: none;
  stroke: #e08619;
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}

.track-empty,
.track-mode-tip {
  position: absolute;
  color: #7c9298;
  font-size: 12px;
  pointer-events: none;
}

.track-empty {
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.track-mode-tip {
  right: 10px;
  bottom: 8px;
  padding: 3px 7px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.82);
}

.track-point,
.track-issue-marker {
  position: absolute;
  display: grid;
  place-items: center;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.track-point {
  width: 13px;
  height: 13px;
  border: 2px solid #fff;
  border-radius: 50%;
  background: #0f92a8;
  box-shadow: 0 1px 4px rgba(9, 69, 81, 0.35);
}

.track-point em {
  color: #fff;
  font-size: 7px;
  font-style: normal;
}

.track-issue-marker {
  width: 18px;
  height: 18px;
  border: 2px solid #fff;
  border-radius: 50%;
  color: #fff;
  background: #d9534f;
  font-size: 11px;
  font-weight: 700;
  transform: translate(-50%, -50%);
  box-shadow: 0 1px 4px rgba(120, 37, 35, 0.3);
}

.field-issue-table-wrap {
  overflow-x: auto;
  border: 1px solid #dce7ea;
}

.field-issue-empty {
  padding: 18px 14px;
  border: 1px dashed #d5e2e6;
  border-radius: 5px;
  color: #8a9aa0;
  background: #fbfdfe;
  font-size: 13px;
  text-align: center;
}

.field-issue-table {
  width: 100%;
  min-width: 650px;
  border-collapse: collapse;
  font-size: 12px;
}

.field-issue-table th,
.field-issue-table td {
  padding: 8px 6px;
  border-bottom: 1px solid #e2ebee;
  text-align: left;
  vertical-align: top;
}

.field-issue-table th {
  color: #52676f;
  background: #f5f9fa;
  font-weight: 600;
  white-space: nowrap;
}

.field-issue-table tbody tr:last-child td {
  border-bottom: 0;
}

.field-issue-table td:last-child {
  white-space: nowrap;
}

.field-issue-code,
.field-issue-coordinate {
  color: #4c6971;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10px;
  white-space: nowrap;
}

.field-issue-type {
  display: inline-flex;
  padding: 2px 7px;
  border: 1px solid #c9e0e5;
  border-radius: 10px;
  color: var(--water-primary);
  background: #eef8fa;
  white-space: nowrap;
}

.field-issue-description {
  min-width: 120px;
  color: #334c54;
  line-height: 1.55;
}

.field-issue-status {
  display: inline-flex;
  padding: 2px 7px;
  border: 1px solid #c9e0e5;
  border-radius: 10px;
  white-space: nowrap;
}

.field-issue-status.is-draft {
  border-color: #ead29f;
  color: #9a6a16;
  background: #fff7e8;
}

.field-issue-status.is-submitted {
  border-color: #b9dfcf;
  color: #167454;
  background: #edf9f3;
}

.field-issue-actions {
  display: flex;
  align-items: center;
  gap: 5px;
}

.field-issue-action,
.field-issue-delete {
  padding: 2px 4px;
  border: 0;
  background: transparent;
  font-size: 12px;
}

.field-issue-action {
  color: var(--water-primary);
}

.field-issue-delete {
  color: #b45752;
}

.field-issue-action:hover,
.field-issue-delete:hover {
  text-decoration: underline;
}

.field-issue-detail-dialog {
  width: min(720px, calc(100vw - 24px));
}

.field-issue-detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 22px;
  border: 1px solid #e0e9ec;
  border-radius: 5px;
}

.field-issue-detail-grid > div {
  display: grid;
  grid-template-columns: 82px minmax(0, 1fr);
  gap: 10px;
  padding: 11px 13px;
  border-bottom: 1px dashed #e0e9ec;
}

.field-issue-detail-grid > div:nth-last-child(-n + 2) {
  border-bottom: 0;
}

.field-issue-detail-grid > div.wide {
  grid-column: 1 / -1;
}

.field-issue-detail-grid span {
  color: #7f9096;
  font-size: 13px;
}

.field-issue-detail-grid strong {
  color: #304950;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.55;
}

.field-issue-detail-attachments {
  margin-top: 14px;
  padding: 13px 14px;
  border: 1px solid #e0e9ec;
  border-radius: 5px;
}

.field-issue-detail-attachments > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.field-issue-detail-attachments > header strong {
  color: #284148;
  font-size: 14px;
}

.field-issue-detail-attachments > header span,
.field-issue-detail-attachments > p {
  color: #819198;
  font-size: 12px;
}

.field-issue-detail-attachments > p {
  margin: 0;
}

.field-issue-detail-file-groups {
  display: grid;
  gap: 10px;
}

.field-issue-detail-file-groups > div {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.field-issue-detail-file-groups strong {
  display: inline-flex;
  min-width: 92px;
  align-items: center;
  gap: 5px;
  color: #4c646c;
  font-size: 12px;
}

.field-issue-detail-file-groups span {
  padding: 5px 8px;
  border: 1px solid #e0e9ec;
  border-radius: 4px;
  color: #5d7279;
  background: #f7fafb;
  font-size: 11px;
}

.report-upload-list {
  display: grid;
  gap: 10px;
  margin-top: 18px;
}

.report-upload-list > div {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.upload-label {
  width: 78px;
  color: #52676f;
  font-size: 13px;
  white-space: nowrap;
}

.upload-button {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 5px;
  padding: 8px 14px;
  border: 1px solid #2f7fe6;
  border-radius: 3px;
  color: #fff;
  background: #2f7fe6;
  font-size: 13px;
  cursor: pointer;
  white-space: nowrap;
}

.upload-button:hover {
  border-color: #246fcf;
  background: #246fcf;
}

.upload-button svg {
  font-size: 15px;
}

.upload-button input {
  display: none;
}

.report-upload-list small {
  color: #8a9aa0;
  font-size: 12px;
}

.upload-result {
  max-width: 100%;
  overflow: hidden;
  color: #4f6870;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.self-patrol-actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 18px;
  border-top: 1px solid #e1eaed;
  background: #f7fafb;
}

.self-patrol-draft {
  min-height: 34px;
  padding: 0 14px;
  border: 1px solid #2f7fe6;
  border-radius: 4px;
  color: #2f7fe6;
  background: #fff;
  font-size: 13px;
}

.self-patrol-draft:hover {
  background: #eef5ff;
}

.issue-report-backdrop {
  position: fixed;
  inset: 0;
  z-index: 120;
  display: grid;
  place-items: center;
  padding: 14px;
  background: rgba(11, 29, 35, 0.52);
  backdrop-filter: blur(2px);
}

.issue-report-dialog {
  display: flex;
  width: min(920px, calc(100vw - 24px));
  max-height: calc(100vh - 24px);
  overflow: hidden;
  flex-direction: column;
  border: 1px solid #c7d8dd;
  border-radius: 5px;
  background: #fff;
  box-shadow: 0 24px 70px rgba(7, 28, 36, 0.3);
}

.issue-report-head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 18px;
  border-bottom: 1px solid #e1eaed;
}

.issue-report-head h2 {
  margin: 0;
  color: #1f363e;
  font-size: 18px;
  font-weight: 650;
}

.issue-report-head button {
  display: grid;
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  place-items: center;
  border: 0;
  border-radius: 4px;
  color: #63777e;
  background: #f0f5f6;
}

.issue-report-body {
  min-height: 0;
  padding: 14px 18px 16px;
  overflow-y: auto;
}

.issue-report-banner {
  margin: 0 0 14px;
  padding: 12px 14px;
  border: 1px solid #efd7a8;
  border-radius: 5px;
  color: #a66a17;
  background: #fff6e8;
  font-size: 13px;
  line-height: 1.55;
}

.issue-location-card {
  padding: 0 14px;
  border: 1px solid #e0e9ec;
  border-radius: 5px;
  background: #fff;
}

.issue-location-card > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0 9px;
  border-bottom: 1px solid #e7eef0;
}

.issue-location-card > header strong {
  position: relative;
  padding-left: 10px;
  color: #243d45;
  font-size: 15px;
  font-weight: 650;
}

.issue-location-card > header strong::before {
  content: '';
  position: absolute;
  top: 2px;
  bottom: 2px;
  left: 0;
  width: 3px;
  border-radius: 2px;
  background: #2f7fe6;
}

.issue-location-card > header .issue-locate-action {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border: 0;
  border-radius: 12px;
  color: #2f7fe6;
  background: #eef5ff;
  font-size: 12px;
  cursor: pointer;
}

.issue-location-card > header svg {
  font-size: 13px;
}

.issue-location-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 30px;
}

.issue-location-grid > div {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  align-items: start;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px dashed #e0e9ec;
}

.issue-location-grid > div:nth-last-child(-n + 2) {
  border-bottom: 0;
}

.issue-location-grid > div.wide {
  grid-column: 1 / -1;
}

.issue-location-grid span {
  color: #7f9096;
  font-size: 13px;
}

.issue-location-grid strong {
  color: #324b53;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.55;
}

.issue-location-grid input {
  width: 100%;
  min-height: 30px;
  padding: 4px 9px;
  border: 1px solid #d5e3e7;
  border-radius: 4px;
  color: #324b53;
  background: #fff;
  font-size: 13px;
  font-weight: 600;
}

.issue-location-grid input:focus {
  border-color: #2f7fe6;
  box-shadow: 0 0 0 3px rgba(47, 127, 230, 0.12);
  outline: none;
}

.issue-location-grid > div.wide:not(:last-child) {
  border-bottom: 1px dashed #e0e9ec;
}

.issue-type-field,
.issue-description-field,
.issue-attachment-field {
  display: flex;
  margin-top: 14px;
  flex-direction: column;
  gap: 7px;
}

.issue-field-label {
  color: #4d626a;
  font-size: 13px;
}

.issue-field-label b {
  color: #d9534f;
  font-weight: 500;
}

.issue-field-label small {
  color: #819198;
  font-size: 12px;
}

.issue-type-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.issue-type-grid button {
  height: 42px;
  border: 1px solid #d3e0e4;
  border-radius: 4px;
  color: #40575f;
  background: #fff;
  font-size: 14px;
}

.issue-type-grid button:hover {
  border-color: #87b4c0;
  color: var(--water-primary);
}

.issue-type-grid button.is-active {
  border-color: #2f7fe6;
  color: #2f7fe6;
  background: #eef5ff;
  font-weight: 600;
}

.issue-description-field textarea {
  width: 100%;
  min-height: 86px;
  padding: 9px 11px;
  resize: vertical;
  border: 1px solid #cfdee2;
  border-radius: 4px;
  color: #334c54;
  background: #fff;
  font-size: 13px;
  line-height: 1.6;
}

.issue-description-field textarea:focus {
  border-color: var(--water-primary);
  outline: none;
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
}

.issue-attachment-actions {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
}

.issue-attach-button {
  display: inline-flex;
  min-height: 36px;
  align-items: center;
  gap: 5px;
  padding: 0 13px;
  border: 1px solid #2f7fe6;
  border-radius: 4px;
  color: #fff;
  background: #2f7fe6;
  font-size: 13px;
  cursor: pointer;
}

.issue-attach-button:hover {
  border-color: #246fcf;
  background: #246fcf;
}

.issue-attach-button svg {
  font-size: 14px;
}

.issue-attach-button input {
  display: none;
}

.issue-attach-note {
  color: #87979d;
  font-size: 12px;
}

.issue-attachment-preview {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
  gap: 8px;
  margin-top: 2px;
}

.issue-attachment-preview span {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 5px;
  padding: 8px;
  overflow: hidden;
  border: 1px solid #e0e9ec;
  border-radius: 4px;
  color: #5b7077;
  background: #f7fafb;
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.issue-attachment-preview svg {
  flex: 0 0 auto;
  font-size: 13px;
}

.issue-report-actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: flex-end;
  gap: 9px;
  padding: 12px 18px;
  border-top: 1px solid #e1eaed;
  background: #f7fafb;
}

.issue-save-action,
.issue-submit-action {
  min-height: 34px;
  padding: 0 16px;
  border-radius: 4px;
  font-size: 13px;
}

.issue-save-action {
  border: 1px solid #cddde1;
  color: #4a626a;
  background: #fff;
}

.issue-submit-action {
  border: 1px solid #2f7fe6;
  color: #fff;
  background: #2f7fe6;
}

.issue-submit-action:hover {
  border-color: #246fcf;
  background: #246fcf;
}

.report-layout {
  display: grid;
  min-height: 0;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 0;
  overflow: hidden;
}

.mobile-preview {
  display: flex;
  min-height: 0;
  flex-direction: column;
  padding: 14px 18px 18px;
  overflow-y: auto;
  color: #dfeef1;
  background:
    radial-gradient(circle at 20% 10%, rgba(74, 171, 188, 0.24), transparent 35%),
    linear-gradient(160deg, #123b45 0%, #0b2932 100%);
}

.mobile-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 3px 10px;
  color: #a9c8ce;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 8px;
}

.mobile-app-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px;
  border: 1px solid rgba(176, 220, 228, 0.2);
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.07);
}

.mobile-app-head > span {
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border-radius: 4px;
  color: #dff4f7;
  background: rgba(78, 173, 190, 0.28);
  font-size: 15px;
}

.mobile-app-head > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.mobile-app-head strong {
  color: #eef8fa;
  font-size: 11px;
}

.mobile-app-head small {
  color: #9fc0c7;
  font-size: 8px;
}

.mobile-task-card {
  margin-top: 12px;
  padding: 13px;
  border: 1px solid rgba(190, 225, 231, 0.19);
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.09);
}

.mobile-task-card h3 {
  margin: 8px 0 5px;
  color: #fff;
  font-size: 14px;
  line-height: 1.45;
}

.mobile-task-card > p {
  margin: 0;
  color: #a7c5cb;
  font-size: 9px;
}

.mobile-progress-ring {
  display: grid;
  width: 112px;
  aspect-ratio: 1;
  margin: 15px auto;
  place-items: center;
  border-radius: 50%;
  background: conic-gradient(#4eb6c8 var(--progress), rgba(255, 255, 255, 0.13) 0);
}

.mobile-progress-ring > div {
  display: flex;
  width: 84px;
  aspect-ratio: 1;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  border-radius: 50%;
  background: #113943;
}

.mobile-progress-ring strong {
  color: #fff;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 20px;
}

.mobile-progress-ring span {
  margin-top: 2px;
  color: #9fc0c7;
  font-size: 8px;
}

.mobile-task-meta {
  display: flex;
  flex-direction: column;
  gap: 5px;
  color: #a9c5cb;
  font-size: 8px;
}

.mobile-task-meta span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.mobile-task-meta svg {
  font-size: 11px;
}

.mobile-photo-preview {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 5px;
  margin-top: 12px;
}

.mobile-photo-preview > div {
  display: flex;
  min-height: 58px;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 6px;
  overflow: hidden;
  flex-direction: column;
  border: 1px dashed rgba(176, 220, 228, 0.28);
  border-radius: 4px;
  color: #91b5bc;
  background: rgba(255, 255, 255, 0.04);
  font-size: 7px;
}

.mobile-photo-preview > div:first-child:last-child {
  grid-column: 1 / -1;
}

.mobile-photo-preview svg {
  font-size: 17px;
}

.photo-tile span {
  display: block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.report-form {
  min-width: 0;
  padding: 18px 20px;
  overflow-y: auto;
  background: #fff;
}

.report-task-title {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-bottom: 12px;
  border-bottom: 1px solid #dae7ea;
}

.report-task-title span {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 8px;
}

.report-task-title strong {
  color: #233c44;
  font-size: 13px;
}

.report-form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 13px;
  margin-top: 15px;
}

.input-with-icon {
  display: flex;
  align-items: center;
  gap: 7px;
  padding-left: 10px;
  border: 1px solid #c8d8dd;
  border-radius: 4px;
  color: #71858c;
  background: #f8fbfc;
}

.input-with-icon:focus-within {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
}

.input-with-icon svg {
  flex: 0 0 14px;
  font-size: 14px;
}

.input-with-icon input {
  padding-left: 0;
  border: 0;
  box-shadow: none;
}

.input-with-icon input:focus {
  box-shadow: none;
}

.progress-input {
  display: grid;
  height: 36px;
  grid-template-columns: minmax(0, 1fr) 48px;
  align-items: center;
  gap: 9px;
  padding: 0 10px;
  border: 1px solid #c8d8dd;
  border-radius: 4px;
  background: #f8fbfc;
}

.progress-input input {
  height: auto;
  padding: 0;
  border: 0;
  accent-color: var(--water-primary);
}

.progress-input strong {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 11px;
  text-align: right;
}

.upload-control {
  display: flex !important;
  height: 36px;
  align-items: center;
  justify-content: center;
  gap: 6px !important;
  padding: 0 9px;
  overflow: hidden;
  border: 1px dashed #9ec3cc;
  border-radius: 4px;
  color: var(--water-primary) !important;
  background: #f1f9fa;
  cursor: pointer;
}

.upload-control svg {
  font-size: 15px;
}

.upload-control span {
  overflow: hidden;
  color: inherit !important;
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.upload-control input {
  display: none;
}

.uploaded-files {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 10px;
}

.uploaded-files span {
  display: inline-flex;
  max-width: 210px;
  align-items: center;
  gap: 4px;
  padding: 4px 7px;
  overflow: hidden;
  border: 1px solid #d1e3e7;
  border-radius: 4px;
  color: #577079;
  background: #f6fafb;
  font-size: 8px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.toast-message {
  position: fixed;
  top: 78px;
  left: 50%;
  z-index: 100;
  max-width: calc(100vw - 40px);
  padding: 9px 15px;
  border: 1px solid #b8dce4;
  border-radius: 4px;
  color: var(--water-primary);
  background: #eef8fa;
  box-shadow: 0 8px 24px rgba(0, 103, 125, 0.14);
  font-size: 11px;
  transform: translateX(-50%);
}

/* 巡河记录详情 */
.record-dialog {
  width: min(980px, calc(100vw - 36px));
}

.record-dialog-head {
  align-items: center;
}

.record-head-actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 10px;
}

.record-head-actions > button {
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border: 0;
  border-radius: 4px;
  color: #65777e;
  background: #f0f5f6;
  font-size: 16px;
}

.record-head-actions > button:hover {
  color: var(--water-primary);
  background: #e8f4f6;
}

.record-body {
  min-height: 0;
  padding: 14px 18px 16px;
  overflow-y: auto;
  background: #f4f9fa;
}

.issue-basic-card {
  margin: 15px 18px 18px;
  padding: 16px 18px 4px;
  border: 1px solid #d7e4e7;
  border-radius: 6px;
  background: #fff;
}

.record-base-card {
  margin: 0;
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

.record-track-card,
.record-panel {
  margin-top: 12px;
  border: 1px solid #d7e4e7;
  border-radius: 6px;
  background: #fff;
}

.record-block-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px 10px;
}

.record-block-head > div {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.record-block-head span {
  color: #7f9096;
  font-size: 11px;
}

.record-block-head strong {
  color: #233d45;
  font-size: 14px;
  font-weight: 650;
}

.record-block-head > i {
  color: #3f8a7a;
  font-size: 11px;
  font-style: normal;
}

.record-track-map {
  position: relative;
  height: 300px;
  margin: 0 14px;
  overflow: hidden;
  border: 1px solid #d3e0e4;
  border-radius: 5px;
  background: #dfe9e6;
}

.record-track-map img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.record-track-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.16));
}

.record-track-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.record-track-line {
  fill: none;
  stroke: #d5533f;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 7 4;
  filter: drop-shadow(0 1px 3px rgba(255, 255, 255, 0.95));
  vector-effect: non-scaling-stroke;
}

.record-track-node {
  position: absolute;
  display: grid;
  justify-items: center;
  gap: 4px;
  transform: translate(-50%, -50%);
}

.record-track-node i {
  display: grid;
  width: 30px;
  height: 30px;
  place-items: center;
  border-radius: 50%;
  color: #fff;
  font-size: 12px;
  font-style: normal;
  font-weight: 700;
}

.record-track-node small {
  padding: 1px 5px;
  border-radius: 3px;
  color: #334c54;
  background: #fff;
  font-size: 10px;
  box-shadow: 0 1px 4px rgba(20, 52, 60, 0.18);
}

.record-track-node.is-start i {
  background: #1f8a72;
  box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.85);
}

.record-track-node.is-end i {
  background: #0d5c4c;
  box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.85);
}

.record-track-node.is-issue {
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.record-track-node.is-issue i {
  background: #e2573f;
  box-shadow: 0 0 0 3px #fff;
}

.record-track-node.is-issue:hover i {
  background: #c8442f;
}

.record-track-empty {
  position: absolute;
  inset: 0;
  display: grid;
  margin: 0;
  place-items: center;
  color: #647d84;
  background: rgba(255, 255, 255, 0.55);
  font-size: 12px;
}

.record-track-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 24px;
  padding: 10px 14px 12px;
  color: #7e9097;
  font-size: 11px;
}

.record-track-stats strong {
  margin-left: 4px;
  color: #2c464e;
  font-size: 12px;
}

.record-issue-table-wrap {
  padding: 0 14px 14px;
  overflow-x: auto;
}

.record-issue-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.record-issue-table th {
  padding: 8px 10px;
  border-bottom: 1px solid #dbe7ea;
  color: #6f848b;
  background: #f4f9fa;
  font-size: 11px;
  font-weight: 600;
  text-align: left;
  white-space: nowrap;
}

.record-issue-table td {
  padding: 10px;
  border-bottom: 1px dashed #e0eaed;
  color: #40565e;
  font-size: 12px;
  line-height: 1.55;
  vertical-align: top;
  overflow-wrap: anywhere;
}

.record-issue-table tbody tr {
  cursor: pointer;
  transition: background 0.15s ease;
}

.record-issue-table tbody tr:hover {
  background: #f6fbfc;
}

.record-issue-table tbody tr:last-child td {
  border-bottom: 0;
}

.record-issue-table .issue-tag {
  min-height: 22px;
  padding: 1px 8px;
  font-size: 10px;
}

.record-issue-no {
  color: #2b5f6c;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.record-issue-desc-cell {
  margin: 0;
  color: #4c626a;
  font-size: 12px;
  line-height: 1.6;
}

.record-issue-detail-btn {
  padding: 0;
  border: 0;
  color: var(--water-primary);
  background: transparent;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.record-issue-detail-btn:hover {
  text-decoration: underline;
}

.record-empty-tip {
  margin: 0;
  padding: 0 14px 16px;
  color: #8b9aa0;
  font-size: 11px;
}

.record-attach-groups {
  display: grid;
  gap: 12px;
  padding: 0 14px 14px;
}

.record-attach-group-head {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
  color: #3a535b;
  font-size: 11px;
}

.record-attach-group-head svg {
  color: var(--water-primary);
  font-size: 14px;
}

.record-attach-group-head i {
  margin-left: auto;
  color: #8b9aa0;
  font-size: 10px;
  font-style: normal;
}

.record-attach-tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(126px, 1fr));
  gap: 6px;
}

.record-attach-tile {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 7px;
  padding: 8px 9px;
  border: 1px solid #dfe9ec;
  border-radius: 4px;
  color: #4c646c;
  background: #f9fcfd;
  font-size: 10px;
}

.record-attach-tile svg {
  flex: 0 0 auto;
  font-size: 15px;
}

.record-attach-tile span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.record-attach-tile.is-image {
  background: linear-gradient(135deg, #eaf3ff, #f9fcff);
}

.record-attach-tile.is-image svg {
  color: #2f7fe6;
}

.record-attach-tile.is-video svg {
  color: #7a5cd6;
}

.record-attach-tile.is-audio svg {
  color: #c07a2c;
}

.record-attach-tile.is-file svg {
  color: #6f858c;
}

.record-empty-state {
  display: grid;
  justify-items: center;
  gap: 9px;
  padding: 54px 20px;
  border: 1px dashed #d5e2e6;
  border-radius: 6px;
  color: #7f9096;
  background: #fff;
  text-align: center;
}

.record-empty-state svg {
  color: #a9bcc2;
  font-size: 34px;
}

.record-empty-state strong {
  color: #2c454d;
  font-size: 15px;
}

.record-empty-state p {
  max-width: 420px;
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
}

.record-empty-state .primary-action {
  margin-top: 4px;
}

.record-issue-backdrop {
  position: fixed;
  inset: 0;
  z-index: 110;
  display: grid;
  place-items: center;
  padding: 18px;
  background: rgba(12, 30, 36, 0.52);
  backdrop-filter: blur(2px);
}

.record-issue-detail-dialog {
  width: min(720px, calc(100vw - 36px));
}

.record-issue-detail-body {
  min-height: 0;
  overflow-y: auto;
  background: #fff;
}

.record-issue-source {
  margin-right: auto;
  color: #7e9097;
  font-size: 11px;
}

@media (max-width: 900px) {
  .record-track-map {
    height: 240px;
  }
}

@media (max-width: 700px) {
  .issue-basic-list {
    grid-template-columns: 1fr;
  }

  .issue-basic-list > div.wide {
    grid-column: auto;
  }
}

@media (max-width: 1180px) {
  .status-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .task-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .filter-actions {
    width: 100%;
  }

  .task-search {
    flex: 1;
    width: auto;
  }
}

@media (max-width: 820px) {
  .patrol-page {
    padding: 14px;
  }

  .page-head {
    align-items: flex-start;
    flex-direction: column;
  }

  .head-actions {
    width: 100%;
    justify-content: space-between;
  }

  .filter-actions {
    flex-wrap: wrap;
  }

  .task-search {
    flex-basis: 100%;
  }

  .detail-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .report-layout {
    grid-template-columns: 1fr;
    overflow-y: auto;
  }

  .mobile-preview {
    min-height: 250px;
  }

  .report-form {
    overflow: visible;
  }

}

@media (max-width: 560px) {
  .status-metrics {
    grid-template-columns: 1fr;
  }

  .title-line {
    align-items: flex-start;
    flex-direction: column;
    gap: 4px;
  }

  .head-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .completion-note,
  .head-actions .primary-action {
    justify-content: center;
  }

  .filter-actions select,
  .filter-query,
  .filter-reset,
  .filter-export {
    flex: 1;
  }

  .issue-form,
  .report-form-grid {
    grid-template-columns: 1fr;
  }

  .self-patrol-grid {
    grid-template-columns: 1fr;
  }

  .self-patrol-actions {
    flex-wrap: wrap;
  }

  .self-patrol-section-head {
    align-items: flex-start;
    flex-direction: column;
  }

  .self-patrol-section-head.field-issue-head {
    align-items: center;
    flex-direction: row;
  }

  .track-actions {
    justify-content: flex-start;
  }

  .issue-location-grid {
    grid-template-columns: 1fr;
  }

  .issue-location-grid > div.wide {
    grid-column: auto;
  }

  .field-issue-detail-grid {
    grid-template-columns: 1fr;
  }

  .field-issue-detail-grid > div.wide {
    grid-column: auto;
  }

  .issue-type-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .full-field {
    grid-column: auto;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .table-footer {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
