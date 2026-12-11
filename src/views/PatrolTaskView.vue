<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import {
  AddIcon,
  CalendarIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  CloseIcon,
  CloudUploadIcon,
  HistoryIcon,
  ImageIcon,
  LocationIcon,
  MobileIcon,
  SearchIcon,
  SendIcon,
  TaskAddIcon,
  TaskIcon,
  UserIcon,
} from 'tdesign-icons-vue-next'
import { lakeEntries, riverEntries } from '@/data/platform'

type PatrolType = '巡河' | '巡湖'
type TaskStatus = '待执行' | '执行中' | '已完成' | '已逾期'
type PatrolIssue = '未发现异常' | '岸线环境问题' | '水域秩序问题' | '设施损坏' | '其他问题'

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
  name: string
  type: PatrolType
  target: string
  division: string
  executor: string
  deadline: string
  status: TaskStatus
  progress: number
  issuedAt: string
  requirement: string
  latestReport?: PatrolReport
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
]

const createInitialTasks = (): PatrolTask[] => [
  {
    id: 'XH-2026-007',
    name: '玛纳斯河冬季岸线巡查',
    type: '巡河',
    target: '玛纳斯河 / 石河子段',
    division: '第八师 / 143团 / 3连',
    executor: '陈志远',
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
    name: '博斯腾湖入湖口生态巡查',
    type: '巡湖',
    target: '博斯腾湖 / 博斯腾湖主湖片',
    division: '第二师 / 27团 / 1连',
    executor: '王海涛',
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
    name: '塔里木河阿拉尔段日常巡河',
    type: '巡河',
    target: '塔里木河干流 / 阿拉尔段',
    division: '第一师 / 12团 / 8连',
    executor: '李建军',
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
    name: '孔雀河岸线问题复核',
    type: '巡河',
    target: '孔雀河 / 库尔勒垦区段',
    division: '第二师 / 29团 / 5连',
    executor: '王海涛',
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
    name: '乌伦古湖冬季水环境巡查',
    type: '巡湖',
    target: '乌伦古湖 / 乌伦古湖主体',
    division: '第十师 / 188团 / 2连',
    executor: '赵刚',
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
    name: '金沟河支渠闸口巡查',
    type: '巡河',
    target: '金沟河支渠 / 安集海段',
    division: '第八师 / 142团 / 6连',
    executor: '周立强',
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
const typeFilter = ref<PatrolType | '全部类型'>('全部类型')
const appliedSearchText = ref('')
const appliedStatusFilter = ref<TaskStatus | '全部状态'>('全部状态')
const appliedTypeFilter = ref<PatrolType | '全部类型'>('全部类型')
const issueDialogOpen = ref(false)
const detailDialogOpen = ref(false)
const historyDialogOpen = ref(false)
const reportDialogOpen = ref(false)
const activeTaskId = ref('')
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
  executor: '',
  progress: 0,
  location: '',
  issue: '未发现异常' as PatrolIssue,
  description: '',
  photoNames: [] as string[],
})

const waterOptions = computed(() =>
  (issueForm.type === '巡河' ? riverEntries : lakeEntries).map((entry) => ({
    type: entry.type,
    target: `${entry.name} / ${entry.sectionName ?? (entry.type === '河流' ? '重点河段' : '主体湖区')}`,
    division: entry.division,
  })),
)

const filteredTasks = computed(() => {
  const keyword = appliedSearchText.value.trim().toLowerCase()
  return tasks.value.filter((task) => {
    const matchText =
      !keyword ||
      [
        task.id,
        task.name,
        task.target,
        task.executor,
        task.division,
        task.requirement,
      ].some((value) => value.toLowerCase().includes(keyword))
    const matchStatus =
      appliedStatusFilter.value === '全部状态' || task.status === appliedStatusFilter.value
    const matchType =
      appliedTypeFilter.value === '全部类型' || task.type === appliedTypeFilter.value
    return matchText && matchStatus && matchType
  })
})

const statusCards = computed(() => {
  const definitions: Array<{ status: TaskStatus; note: string; icon: 'task' | 'mobile' | 'check' | 'history' }> = [
    { status: '待执行', note: '已下发待开始', icon: 'task' },
    { status: '执行中', note: '移动端持续更新', icon: 'mobile' },
    { status: '已完成', note: '已形成工单闭环', icon: 'check' },
    { status: '已逾期', note: '超过执行期限', icon: 'history' },
  ]
  return definitions.map((item) => ({
    ...item,
    count: tasks.value.filter((task) => task.status === item.status).length,
  }))
})

const completionRate = computed(() => {
  if (!tasks.value.length) return 0
  return Math.round(
    (tasks.value.filter((task) => task.status === '已完成').length / tasks.value.length) * 100,
  )
})

const activeTask = computed(() =>
  tasks.value.find((task) => task.id === activeTaskId.value),
)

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

const openTaskDialog = (task: PatrolTask, mode: 'detail' | 'history' | 'report') => {
  activeTaskId.value = task.id
  if (mode === 'detail') detailDialogOpen.value = true
  if (mode === 'history') historyDialogOpen.value = true
  if (mode === 'report') {
    reportForm.executor = task.executor
    reportForm.progress = task.progress
    reportForm.location = ''
    reportForm.issue = '未发现异常'
    reportForm.description = ''
    reportForm.photoNames = []
    uploadInputKey.value += 1
    reportDialogOpen.value = true
  }
}

const closeDialog = (mode: 'issue' | 'detail' | 'history' | 'report') => {
  if (mode === 'issue') issueDialogOpen.value = false
  if (mode === 'detail') detailDialogOpen.value = false
  if (mode === 'history') historyDialogOpen.value = false
  if (mode === 'report') reportDialogOpen.value = false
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
  const task: PatrolTask = {
    id: `XH-2026-${String(nextTaskSerial.value).padStart(3, '0')}`,
    name: issueForm.name.trim(),
    type: issueForm.type,
    target: issueForm.target,
    division: currentTarget.value?.division ?? executor?.division ?? '兵团直属',
    executor: issueForm.executor,
    deadline: formatDeadline(issueForm.deadline),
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

const handlePhotoChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  reportForm.photoNames = Array.from(input.files ?? [])
    .slice(0, 4)
    .map((file) => file.name)
}

const submitReport = () => {
  const task = activeTask.value
  if (!task) return
  if (!reportForm.location.trim()) {
    showToast('请填写当前位置')
    return
  }
  if (!reportForm.description.trim()) {
    showToast('请填写执行情况')
    return
  }

  const progress = Math.min(100, Math.max(0, Number(reportForm.progress)))
  const now = formatDateTime()
  const nextStatus: TaskStatus = progress >= 100 ? '已完成' : '执行中'
  task.progress = progress
  task.status = nextStatus
  task.latestReport = {
    time: now,
    operator: reportForm.executor,
    progress,
    location: reportForm.location.trim(),
    issue: reportForm.issue,
    description: reportForm.description.trim(),
    photoCount: reportForm.photoNames.length,
  }
  task.logs.unshift({
    id: `log-${Date.now()}`,
    time: now,
    operator: reportForm.executor,
    action: progress >= 100 ? '完成上报' : '移动端上报',
    detail: `上报执行进度 ${progress}%，问题类型：${reportForm.issue}，上传现场图片 ${reportForm.photoNames.length} 张。`,
  })
  reportDialogOpen.value = false
  showToast(progress >= 100 ? '工单执行情况已上报，工单已完成' : '工单执行情况已上报')
}

const applyFilters = () => {
  appliedSearchText.value = searchText.value.trim()
  appliedStatusFilter.value = statusFilter.value
  appliedTypeFilter.value = typeFilter.value
}

const resetFilters = () => {
  searchText.value = ''
  statusFilter.value = '全部状态'
  typeFilter.value = '全部类型'
  applyFilters()
}

const selectStatus = (status: TaskStatus) => {
  statusFilter.value = statusFilter.value === status ? '全部状态' : status
}
</script>

<template>
  <section class="patrol-page">
    <header class="page-head">
      <div>
        <span class="eyebrow">巡河巡湖 / 巡河（湖）工单</span>
        <div class="title-line">
          <h1>巡河（湖）工单</h1>
          <span class="title-note">兵团河湖巡查工单调度</span>
        </div>
      </div>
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
            <small>当前展示 {{ filteredTasks.length }} / {{ tasks.length }} 项工单</small>
          </div>
        </div>
        <div class="filter-actions">
          <label class="task-search">
            <SearchIcon />
            <input
              v-model="searchText"
              type="search"
              placeholder="搜索工单名称、河湖或执行人..."
              aria-label="搜索巡河巡湖工单"
            />
          </label>
          <select v-model="typeFilter" aria-label="按工单类型筛选">
            <option>全部类型</option>
            <option>巡河</option>
            <option>巡湖</option>
          </select>
          <select v-model="statusFilter" aria-label="按工单状态筛选">
            <option>全部状态</option>
            <option>待执行</option>
            <option>执行中</option>
            <option>已完成</option>
            <option>已逾期</option>
          </select>
          <button type="button" class="filter-query" @click="applyFilters">查询</button>
          <button type="button" class="filter-reset" @click="resetFilters">重置</button>
        </div>
      </div>

      <div class="table-scroll">
        <table class="task-table">
          <thead>
            <tr>
              <th class="task-index">序号</th>
              <th>工单编号</th>
              <th>工单名称</th>
              <th>类型</th>
              <th>目标河湖</th>
              <th>责任人</th>
              <th>执行期限</th>
              <th>状态</th>
              <th>执行进度</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(task, index) in filteredTasks" :key="task.id">
              <td class="task-index">{{ String(index + 1).padStart(2, '0') }}</td>
              <td>
                <span class="task-code">{{ task.id }}</span>
              </td>
              <td>
                <button type="button" class="task-name" @click="openTaskDialog(task, 'detail')">
                  <strong>{{ task.name }}</strong>
                  <small>{{ task.requirement }}</small>
                </button>
              </td>
              <td>
                <span class="type-tag" :class="{ lake: task.type === '巡湖' }">
                  {{ task.type }}
                </span>
              </td>
              <td>
                <span class="target-cell">
                  <strong>{{ task.target }}</strong>
                  <small>{{ task.division }}</small>
                </span>
              </td>
              <td>
                <span class="executor-cell">
                  <i>{{ task.executor.slice(0, 1) }}</i>
                  <strong>{{ task.executor }}</strong>
                </span>
              </td>
              <td>
                <span class="deadline-cell" :class="{ overdue: task.status === '已逾期' }">
                  <CalendarIcon />
                  <span>{{ task.deadline }}</span>
                </span>
              </td>
              <td>
                <span class="status-tag" :class="`status-${task.status}`">{{ task.status }}</span>
              </td>
              <td>
                <div class="progress-cell">
                  <div class="progress-track">
                    <span
                      :class="{ complete: task.progress >= 100, overdue: task.status === '已逾期' }"
                      :style="{ width: `${task.progress}%` }"
                    ></span>
                  </div>
                  <strong>{{ task.progress }}%</strong>
                </div>
              </td>
              <td>
                <div class="row-actions">
                  <button type="button" @click="openTaskDialog(task, 'detail')">详情</button>
                  <button type="button" @click="openTaskDialog(task, 'history')">
                    <HistoryIcon />
                    记录
                  </button>
                  <button
                    type="button"
                    class="report-action"
                    @click="openTaskDialog(task, 'report')"
                  >
                    <MobileIcon />
                    上报
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!filteredTasks.length">
              <td colspan="10" class="empty-table">未找到匹配的巡河（湖）工单</td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="table-footer">
        <span>工单记录：下发、执行、移动端上报全过程留痕</span>
        <span>数据更新时间：2026-12-09 14:20</span>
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
      <div class="task-dialog report-dialog app-dialog" role="dialog" aria-modal="true" aria-label="上传工单执行情况">
        <header class="dialog-head">
          <div>
            <span>移动端工单执行</span>
            <h2>上传执行情况</h2>
          </div>
          <button type="button" aria-label="关闭" @click="closeDialog('report')"><CloseIcon /></button>
        </header>

        <div class="report-layout">
          <aside class="mobile-preview">
            <div class="mobile-status">
              <span>14:20</span>
              <span>5G · 84%</span>
            </div>
            <div class="mobile-app-head">
              <span><MobileIcon /></span>
              <div>
                <strong>巡河巡湖</strong>
                <small>工单执行上报</small>
              </div>
            </div>
            <div class="mobile-task-card">
              <span class="type-tag" :class="{ lake: activeTask.type === '巡湖' }">{{ activeTask.type }}</span>
              <h3>{{ activeTask.name }}</h3>
              <p>{{ activeTask.target }}</p>
              <div class="mobile-progress-ring" :style="{ '--progress': `${reportForm.progress * 3.6}deg` }">
                <div>
                  <strong>{{ reportForm.progress }}%</strong>
                  <span>执行进度</span>
                </div>
              </div>
              <div class="mobile-task-meta">
                <span><CalendarIcon />{{ activeTask.deadline }}</span>
                <span><UserIcon />{{ activeTask.executor }}</span>
              </div>
            </div>
            <div class="mobile-photo-preview">
              <div v-if="!reportForm.photoNames.length">
                <ImageIcon />
                <span>现场照片</span>
              </div>
              <div v-for="name in reportForm.photoNames.slice(0, 3)" :key="name" class="photo-tile">
                <ImageIcon />
                <span>{{ name }}</span>
              </div>
            </div>
          </aside>

          <div class="report-form">
            <div class="report-task-title">
              <span>{{ activeTask.id }}</span>
              <strong>{{ activeTask.name }}</strong>
            </div>

            <div class="report-form-grid">
              <label>
                <span>执行人</span>
                <input v-model="reportForm.executor" readonly />
              </label>
              <label>
                <span>执行进度</span>
                <div class="progress-input">
                  <input v-model.number="reportForm.progress" type="range" min="0" max="100" step="5" />
                  <strong>{{ reportForm.progress }}%</strong>
                </div>
              </label>
              <label class="full-field">
                <span>当前位置 <b>*</b></span>
                <div class="input-with-icon">
                  <LocationIcon />
                  <input v-model="reportForm.location" placeholder="请输入巡查位置或桩号" />
                </div>
              </label>
              <label>
                <span>问题类型</span>
                <select v-model="reportForm.issue">
                  <option>未发现异常</option>
                  <option>岸线环境问题</option>
                  <option>水域秩序问题</option>
                  <option>设施损坏</option>
                  <option>其他问题</option>
                </select>
              </label>
              <label>
                <span>现场图片</span>
                <label class="upload-control">
                  <CloudUploadIcon />
                  <span>{{ reportForm.photoNames.length ? `已选择 ${reportForm.photoNames.length} 张` : '选择现场图片' }}</span>
                  <input
                    :key="uploadInputKey"
                    type="file"
                    accept="image/*"
                    multiple
                    @change="handlePhotoChange"
                  />
                </label>
              </label>
              <label class="full-field">
                <span>执行情况 <b>*</b></span>
                <textarea
                  v-model="reportForm.description"
                  rows="5"
                  placeholder="填写巡查经过、发现问题、现场处置和后续安排"
                ></textarea>
              </label>
            </div>

            <div v-if="reportForm.photoNames.length" class="uploaded-files">
              <span v-for="name in reportForm.photoNames" :key="name">
                <ImageIcon />
                {{ name }}
              </span>
            </div>
          </div>
        </div>

        <footer class="dialog-foot">
          <button type="button" class="secondary-action" @click="closeDialog('report')">取消</button>
          <button type="button" class="primary-action" @click="submitReport">
            <CloudUploadIcon />
            提交执行情况
          </button>
        </footer>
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
  align-items: center;
  justify-content: flex-end;
  gap: 7px;
}

.task-search {
  display: flex;
  width: 240px;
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
  font-size: 11px;
}

.filter-actions select {
  height: 34px;
  padding: 0 8px;
  border: 1px solid #cbd9de;
  border-radius: 4px;
  outline: none;
  color: #354a52;
  background: #f6f9fa;
  font-size: 10px;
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
  font-size: 10px;
  font-weight: 600;
}

.filter-query:hover {
  border-color: var(--water-primary-hover);
  background: var(--water-primary-hover);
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
  min-width: 1049px;
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
}

.task-table th {
  height: 46px;
  padding: 0 9px;
  border-bottom: 1px solid #c9dce1;
  color: #53676f;
  background: #eaf4f7;
  font-size: 11px;
  font-weight: 650;
  text-align: left;
  white-space: nowrap;
}

.task-table td {
  height: 74px;
  padding: 8px 9px;
  border-bottom: 1px solid #e0eaed;
  color: #30434a;
  background: #fff;
  font-size: 11px;
  vertical-align: middle;
}

.task-table tbody tr:hover td {
  background: #f6fafb;
}

.task-table tbody tr:hover td:last-child {
  background: #f1f8fa;
}

.task-table th:nth-child(1) {
  width: 54px;
}

.task-table th:nth-child(2) {
  width: 90px;
}

.task-table th:nth-child(3) {
  width: 166px;
}

.task-table th:nth-child(4) {
  width: 55px;
}

.task-table th:nth-child(5) {
  width: 156px;
}

.task-table th:nth-child(6) {
  width: 86px;
}

.task-table th:nth-child(7) {
  width: 110px;
}

.task-table th:nth-child(8) {
  width: 66px;
}

.task-table th:nth-child(9) {
  width: 92px;
}

.task-table th:nth-child(10) {
  width: 174px;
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
  font-size: 10px !important;
  text-align: center !important;
}

.task-code {
  color: #4d6972;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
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
  font-size: 12px;
  font-weight: 650;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-name small {
  display: -webkit-box;
  overflow: hidden;
  color: #819096;
  font-size: 9px;
  line-height: 1.4;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.task-name:hover strong {
  color: var(--water-primary);
}

.type-tag,
.status-tag,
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
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
}

.type-tag.lake {
  border-color: #cbdcf1;
  color: #33688d;
  background: #eef5fc;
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
  font-size: 11px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.target-cell small {
  overflow: hidden;
  color: #7f8e94;
  font-size: 9px;
  text-overflow: ellipsis;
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
  font-size: 9px;
  font-style: normal;
  font-weight: 700;
}

.executor-cell strong {
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.deadline-cell {
  display: inline-flex;
  align-items: flex-start;
  gap: 4px;
  color: #5f747c;
  font-size: 9px;
  line-height: 1.4;
}

.deadline-cell svg {
  flex: 0 0 13px;
  margin-top: 1px;
  font-size: 13px;
}

.deadline-cell.overdue {
  color: #b14438;
}

.status-tag {
  min-width: 54px;
}

.status-待执行 {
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

.progress-cell {
  display: grid;
  grid-template-columns: minmax(48px, 1fr) 31px;
  align-items: center;
  gap: 6px;
}

.progress-track {
  height: 6px;
  overflow: hidden;
  border-radius: 3px;
  background: #e4edef;
}

.progress-track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #42a3b5, var(--water-primary));
}

.progress-track span.complete {
  background: var(--water-green);
}

.progress-track span.overdue {
  background: #c75a4d;
}

.progress-cell > strong {
  color: #486069;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  text-align: right;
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
  gap: 3px;
  padding: 0 7px;
  border: 1px solid #d1dfe3;
  border-radius: 4px;
  color: #516870;
  background: #fff;
  font-size: 9px;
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

.row-actions svg {
  font-size: 12px;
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
  width: min(980px, calc(100vw - 28px));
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
  .filter-reset {
    flex: 1;
  }

  .issue-form,
  .report-form-grid {
    grid-template-columns: 1fr;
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
