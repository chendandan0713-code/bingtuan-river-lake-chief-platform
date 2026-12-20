<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  CameraIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CloseCircleIcon,
  Edit1Icon,
  LocationIcon,
  MicrophoneIcon,
  PauseCircleIcon,
  PlayCircleIcon,
  StopCircleIcon,
  VideoIcon,
} from 'tdesign-icons-vue-next'
import satelliteImage from '@/assets/xinjiang-satellite.png'
import MobilePageHeader from '@/components/MobilePageHeader.vue'
import {
  mobileIssueStatusOptions,
  mobileIssueTypes,
  mobilePatrolIssues,
  type MobileIssueStatus,
  type MobileIssueType,
  type MobilePatrolIssue,
} from '@/data/mobileIssues'
import { riverEntries } from '@/data/platform'

interface PatrolSummary {
  duration: string
  distance: string
  issues: number
}

interface PatrolHistoryIssue {
  id: string
  type: string
  description: string
  occurredAt: string
  address: string
  mapX: number
  mapY: number
}

interface PatrolHistoryRecord {
  id: string
  workOrderNo: string
  workOrderType: '日常任务' | '自主巡河'
  riverName: string
  adminDivision: string
  startedAt: string
  finishedAt: string
  duration: string
  distance: string
  issues: PatrolHistoryIssue[]
}

const issueTypes = mobileIssueTypes

type IssueType = MobileIssueType
type RecordingMode = 'voice' | 'video' | null
type PatrolMode = 'task' | 'self'
type PatrolScreen =
  | 'tasks'
  | 'history'
  | 'history-detail'
  | 'workspace'
  | 'issue-form'
  | 'issue-detail'
  | 'issue-list'

const patrolHistoryRecords: PatrolHistoryRecord[] = [
  {
    id: 'patrol-history-001',
    workOrderNo: 'XH-20261209-001',
    workOrderType: '日常任务',
    riverName: '玛纳斯河 · 石河子段',
    adminDivision: '第八师 / 143团 / 3连',
    startedAt: '2026-12-09 10:23',
    finishedAt: '2026-12-09 11:35',
    duration: '1小时12分',
    distance: '4.8 km',
    issues: [
      {
        id: 'history-issue-001',
        type: '乱占',
        description: '岸线旁发现临时堆放物料，占用巡河步道，已现场记录并通知清理。',
        occurredAt: '2026-12-09 10:48',
        address: '第八师 / 143团 / 3连沿岸 · 86.0411°E, 44.3058°N',
        mapX: 46,
        mapY: 54,
      },
      {
        id: 'history-issue-002',
        type: '乱堆',
        description: '河道管理范围内发现少量枯枝杂物，已联系责任单位清运。',
        occurredAt: '2026-12-09 11:06',
        address: '第八师 / 143团 / 3连下游 · 86.0386°E, 44.3021°N',
        mapX: 68,
        mapY: 36,
      },
    ],
  },
  {
    id: 'patrol-history-002',
    workOrderNo: 'ZZ-20261207-003',
    workOrderType: '自主巡河',
    riverName: '玛纳斯河 · 红山嘴段',
    adminDivision: '第八师 / 143团 / 2连',
    startedAt: '2026-12-07 15:24',
    finishedAt: '2026-12-07 16:20',
    duration: '56分',
    distance: '3.6 km',
    issues: [
      {
        id: 'history-issue-003',
        type: '岸边垃圾',
        description: '岸坡发现零散生活垃圾，已完成现场拍照并提交属地处置。',
        occurredAt: '2026-12-07 15:52',
        address: '第八师 / 143团 / 2连岸段 · 86.0517°E, 44.3114°N',
        mapX: 58,
        mapY: 45,
      },
    ],
  },
  {
    id: 'patrol-history-003',
    workOrderNo: 'XH-20261205-002',
    workOrderType: '日常任务',
    riverName: '玛纳斯河 · 下野地段',
    adminDivision: '第八师 / 143团 / 5连',
    startedAt: '2026-12-05 08:40',
    finishedAt: '2026-12-05 10:08',
    duration: '1小时28分',
    distance: '5.4 km',
    issues: [],
  },
]

const route = useRoute()
const router = useRouter()
const isSelfPatrolPage = computed(() => route.name === 'mobile-self-patrol')
const isIssueRecordPage = computed(() => route.name === 'mobile-issues')

const patrolScreen = ref<PatrolScreen>(
  isIssueRecordPage.value
    ? 'issue-list'
    : isSelfPatrolPage.value
      ? 'workspace'
      : 'tasks',
)
const patrolMode = ref<PatrolMode>(isSelfPatrolPage.value ? 'self' : 'task')
const isPatrolling = ref(false)
const isPatrolPaused = ref(false)
const elapsedSeconds = ref(0)
const issues = ref<MobilePatrolIssue[]>(mobilePatrolIssues)
const issueStatusFilter = ref<MobileIssueStatus | ''>('')
const issueStartDate = ref('')
const issueEndDate = ref('')
const draftIssueStartDate = ref('')
const draftIssueEndDate = ref('')
const activeIssueFilterPanel = ref<'status' | 'date' | null>(null)
const editingIssueId = ref<number | null>(null)
const selectedIssue = ref<MobilePatrolIssue | null>(null)
const photoCount = ref(0)
const voiceRecordCount = ref(0)
const videoRecordCount = ref(0)
const recordingMode = ref<RecordingMode>(null)
const actionNotice = ref('')
const lastSummary = ref<PatrolSummary | null>(null)
const selectedHistoryRecord = ref<PatrolHistoryRecord | null>(null)
const selectedHistoryIssue = ref<PatrolHistoryIssue | null>(null)
const issueType = ref<IssueType | ''>('')
const issueDescription = ref('')
const issueAddress = ref('新疆维吾尔自治区石河子市 · 143团3连沿岸')
const issueCoordinates = ref('86.0411°E, 44.3058°N')
const issuePhotoCount = ref(0)
const issueHasVoice = ref(false)
const issueHasVideo = ref(false)
const issueMediaMode = ref<RecordingMode>(null)
const issueFormError = ref('')
const selfPatrolRivers = riverEntries.flatMap((river) => {
  const sections = river.profile?.sections ?? []

  if (!sections.length) {
    return [{
      id: river.id,
      name: river.name,
      code: river.sectionCode,
      chief: river.chief,
      length: river.length,
    }]
  }

  return sections.map((section) => ({
    id: section.id,
    name: section.name,
    code: section.sectionCode,
    chief: section.chief,
    length: section.length,
  }))
})
const selectedRiverId = ref(selfPatrolRivers[0]?.id ?? '')
let patrolTimer: number | undefined

const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}分${String(remainingSeconds).padStart(2, '0')}秒`
}

const formatIssueTimestamp = (date: Date) => {
  const pad = (value: number) => String(value).padStart(2, '0')
  return [
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  ].join(' ')
}

const issueStatusLabel = (status: MobileIssueStatus) => (
  mobileIssueStatusOptions.find((option) => option.value === status)?.label ?? status
)

const createIssueRecordNumbers = (date: Date) => {
  const stamp = formatIssueTimestamp(date).replace(/\D/g, '').slice(0, 12)
  return {
    workOrderNo: `XH-${stamp}`,
    issueNo: `WT-${stamp}`,
  }
}

const elapsedLabel = computed(() => formatDuration(elapsedSeconds.value))
const distanceLabel = computed(() => (elapsedSeconds.value * 0.005).toFixed(2))
const issueCount = computed(() => issues.value.length)
const hasPatrolSession = computed(() => isPatrolling.value || isPatrolPaused.value)
const patrolAttachmentCount = computed(
  () => photoCount.value + voiceRecordCount.value + videoRecordCount.value,
)
const hasIssueFilters = computed(() => Boolean(
  issueStatusFilter.value || issueStartDate.value || issueEndDate.value,
))
const issueStatusFilterLabel = computed(() => (
  issueStatusFilter.value
    ? issueStatusLabel(issueStatusFilter.value)
    : '全部状态'
))
const selectedIssueAttachmentCount = computed(() => {
  if (!selectedIssue.value) return 0
  return selectedIssue.value.photoCount
    + (selectedIssue.value.hasVoice ? 1 : 0)
    + (selectedIssue.value.hasVideo ? 1 : 0)
})
const issueDateFilterLabel = computed(() => {
  if (!issueStartDate.value && !issueEndDate.value) return '全部日期'

  const formatDate = (value: string) => value.slice(5).replace('-', '.')
  const start = issueStartDate.value ? formatDate(issueStartDate.value) : '不限'
  const end = issueEndDate.value ? formatDate(issueEndDate.value) : '不限'
  return `${start} - ${end}`
})
const filteredIssues = computed(() => issues.value.filter((issue) => {
  if (issueStatusFilter.value && issue.status !== issueStatusFilter.value) return false

  const patrolDate = issue.patrolTime.slice(0, 10)
  if (issueStartDate.value && patrolDate < issueStartDate.value) return false
  if (issueEndDate.value && patrolDate > issueEndDate.value) return false
  return true
}))
const selectedSelfRiver = computed(() => (
  selfPatrolRivers.find((river) => river.id === selectedRiverId.value)
  ?? selfPatrolRivers[0]
))
const currentRiver = computed(() => {
  if (patrolMode.value === 'self') {
    return {
      name: selectedSelfRiver.value?.name ?? '请选择巡河河湖（段）',
      code: selectedSelfRiver.value?.code ?? '--',
    }
  }

  return {
    name: '玛纳斯河 · 石河子段',
    code: 'BT-RS-659001-01',
  }
})
const isPatrolWorkspace = computed(() => patrolScreen.value !== 'tasks')
const headerTitle = computed(() => {
  if (patrolScreen.value === 'issue-form') return '问题记录'
  if (patrolScreen.value === 'issue-detail') return '问题详情'
  if (patrolScreen.value === 'issue-list') return '问题列表'
  if (patrolScreen.value === 'history') return '巡河记录'
  if (patrolScreen.value === 'history-detail') return '巡河详情'
  if (!isPatrolWorkspace.value) return '巡河任务'
  return isSelfPatrolPage.value ? '自主巡河' : '河湖巡河'
})
const headerSubtitle = computed(() => {
  if (patrolScreen.value === 'issue-form') return '现场问题上报'
  if (patrolScreen.value === 'issue-detail') return '查看上报内容与现场附件'
  if (patrolScreen.value === 'issue-list') return '本次巡河问题记录'
  if (patrolScreen.value === 'history') return ''
  if (patrolScreen.value === 'history-detail') return '巡河轨迹与关联问题'
  return isPatrolWorkspace.value ? '地图巡河与现场记录' : ''
})
const headerActionText = computed(() => {
  if (isIssueRecordPage.value) return '巡河中'
  if (isPatrolPaused.value) return '已暂停'
  return isPatrolling.value ? '巡河中' : '待开始'
})
const patrolTaskStatus = computed(() => {
  if (isPatrolPaused.value) return '已暂停'
  if (isPatrolling.value) return '巡查中'
  return lastSummary.value ? '已巡查' : '待巡查'
})

const stopPatrolTimer = () => {
  if (patrolTimer) {
    window.clearInterval(patrolTimer)
    patrolTimer = undefined
  }
}

const setActionNotice = (message: string) => {
  actionNotice.value = message
}

const startPatrol = () => {
  const isResuming = isPatrolPaused.value
  stopPatrolTimer()
  isPatrolling.value = true
  isPatrolPaused.value = false
  recordingMode.value = null
  if (isResuming) {
    actionNotice.value = '巡河已继续，正在恢复记录当前位置'
  } else {
    elapsedSeconds.value = 0
    photoCount.value = 0
    voiceRecordCount.value = 0
    videoRecordCount.value = 0
    actionNotice.value = '巡河已开始，正在记录当前位置'
    lastSummary.value = null
  }
  patrolTimer = window.setInterval(() => {
    elapsedSeconds.value += 1
  }, 1000)
}

const pausePatrol = () => {
  if (!isPatrolling.value) return
  recordingMode.value = null
  stopPatrolTimer()
  isPatrolling.value = false
  isPatrolPaused.value = true
  actionNotice.value = '巡河已暂停，当前轨迹和现场附件已保留'
}

const stopRecording = () => {
  if (!recordingMode.value) return
  const stoppedMode = recordingMode.value
  recordingMode.value = null
  if (stoppedMode === 'voice') voiceRecordCount.value += 1
  if (stoppedMode === 'video') videoRecordCount.value += 1
  setActionNotice(stoppedMode === 'voice' ? '语音记录已保存' : '视频记录已保存')
}

const finishPatrol = () => {
  recordingMode.value = null
  lastSummary.value = {
    duration: elapsedLabel.value,
    distance: distanceLabel.value,
    issues: issueCount.value,
  }
  isPatrolling.value = false
  isPatrolPaused.value = false
  actionNotice.value = ''
  stopPatrolTimer()
}

const cancelPatrol = () => {
  recordingMode.value = null
  isPatrolling.value = false
  isPatrolPaused.value = false
  elapsedSeconds.value = 0
  photoCount.value = 0
  voiceRecordCount.value = 0
  videoRecordCount.value = 0
  actionNotice.value = ''
  lastSummary.value = null
  stopPatrolTimer()
}

const enterPatrolWorkspace = (mode: PatrolMode) => {
  if (mode === 'self') {
    router.push('/mobile/self-patrol')
    return
  }

  cancelPatrol()
  patrolMode.value = mode
  patrolScreen.value = 'workspace'
}

const openPatrolHistory = () => {
  activeIssueFilterPanel.value = null
  patrolScreen.value = 'history'
}

const openHistoryDetail = (record: PatrolHistoryRecord) => {
  selectedHistoryRecord.value = record
  selectedHistoryIssue.value = null
  patrolScreen.value = 'history-detail'
}

const openHistoryIssue = (issue: PatrolHistoryIssue) => {
  selectedHistoryIssue.value = issue
}

const closeHistoryIssue = () => {
  selectedHistoryIssue.value = null
}

const continueActivePatrol = () => {
  patrolMode.value = 'task'
  patrolScreen.value = 'workspace'
  startPatrol()
}

const handleHeaderBack = () => {
  if (patrolScreen.value === 'issue-detail') {
    selectedIssue.value = null
    patrolScreen.value = 'issue-list'
    return
  }

  if (isIssueRecordPage.value) {
    if (patrolScreen.value === 'issue-form') {
      editingIssueId.value = null
      patrolScreen.value = 'issue-list'
      return
    }

    router.push('/mobile/home')
    return
  }

  if (patrolScreen.value === 'issue-form' || patrolScreen.value === 'issue-list') {
    patrolScreen.value = 'workspace'
    return
  }

  if (patrolScreen.value === 'history-detail') {
    selectedHistoryIssue.value = null
    patrolScreen.value = 'history'
    return
  }

  if (patrolScreen.value === 'history') {
    patrolScreen.value = 'tasks'
    return
  }

  if (isSelfPatrolPage.value) {
    if (hasPatrolSession.value) cancelPatrol()
    router.push('/mobile/patrol')
    return
  }

  if (hasPatrolSession.value) {
    cancelPatrol()
  }

  patrolScreen.value = 'tasks'
}

const openIssueForm = () => {
  editingIssueId.value = null
  issueType.value = ''
  issueDescription.value = ''
  issuePhotoCount.value = 0
  issueHasVoice.value = false
  issueHasVideo.value = false
  issueMediaMode.value = null
  issueFormError.value = ''
  patrolScreen.value = 'issue-form'
}

const editIssue = (issue: MobilePatrolIssue) => {
  editingIssueId.value = issue.id
  issueType.value = issue.type
  issueDescription.value = issue.description
  issueAddress.value = issue.address
  issueCoordinates.value = issue.coordinates
  issuePhotoCount.value = issue.photoCount
  issueHasVoice.value = issue.hasVoice
  issueHasVideo.value = issue.hasVideo
  issueMediaMode.value = null
  issueFormError.value = ''
  patrolScreen.value = 'issue-form'
}

const openIssueDetail = (issue: MobilePatrolIssue) => {
  selectedIssue.value = issue
  patrolScreen.value = 'issue-detail'
}

const submitIssue = (issue: MobilePatrolIssue) => {
  issue.status = 'pending-confirm'
  actionNotice.value = '问题已提交，等待确认'
}

const openIssueFilter = (panel: 'status' | 'date') => {
  if (activeIssueFilterPanel.value === panel) {
    activeIssueFilterPanel.value = null
    return
  }

  if (panel === 'date') {
    draftIssueStartDate.value = issueStartDate.value
    draftIssueEndDate.value = issueEndDate.value
  }
  activeIssueFilterPanel.value = panel
}

const closeIssueFilter = () => {
  activeIssueFilterPanel.value = null
}

const selectIssueStatusFilter = (status: MobileIssueStatus | '') => {
  issueStatusFilter.value = status
  closeIssueFilter()
}

const clearDraftIssueDates = () => {
  draftIssueStartDate.value = ''
  draftIssueEndDate.value = ''
}

const applyIssueDateFilter = () => {
  issueStartDate.value = draftIssueStartDate.value
  issueEndDate.value = draftIssueEndDate.value
  closeIssueFilter()
}

const resetIssueFilters = () => {
  issueStatusFilter.value = ''
  issueStartDate.value = ''
  issueEndDate.value = ''
  draftIssueStartDate.value = ''
  draftIssueEndDate.value = ''
  closeIssueFilter()
}

const openIssueList = () => {
  selectedIssue.value = null
  patrolScreen.value = 'issue-list'
}

const selectIssueType = (type: IssueType) => {
  issueType.value = type
  issueFormError.value = ''
}

const takeIssuePhoto = () => {
  issuePhotoCount.value += 1
}

const toggleIssueRecording = (mode: Exclude<RecordingMode, null>) => {
  if (issueMediaMode.value === mode) {
    issueMediaMode.value = null
    if (mode === 'voice') issueHasVoice.value = true
    if (mode === 'video') issueHasVideo.value = true
    return
  }

  issueMediaMode.value = mode
}

const saveIssue = (status: MobileIssueStatus) => {
  if (status !== 'pending-submit' && !issueType.value) {
    issueFormError.value = '请选择问题类型后再提交'
    return
  }

  const existingIssue = editingIssueId.value === null
    ? undefined
    : issues.value.find((issue) => issue.id === editingIssueId.value)

  if (existingIssue) {
    existingIssue.type = issueType.value
    existingIssue.description = issueDescription.value.trim()
    existingIssue.address = issueAddress.value
    existingIssue.coordinates = issueCoordinates.value
    existingIssue.photoCount = issuePhotoCount.value
    existingIssue.hasVoice = issueHasVoice.value
    existingIssue.hasVideo = issueHasVideo.value
    existingIssue.status = status
  } else {
    const now = new Date()
    const numbers = createIssueRecordNumbers(now)
    issues.value.push({
      id: Date.now(),
      ...numbers,
      type: issueType.value,
      description: issueDescription.value.trim(),
      address: issueAddress.value,
      coordinates: issueCoordinates.value,
      riverName: currentRiver.value.name,
      riverCode: currentRiver.value.code,
      patrolTime: formatIssueTimestamp(now),
      patrolPerson: '陈志远',
      photoCount: issuePhotoCount.value,
      hasVoice: issueHasVoice.value,
      hasVideo: issueHasVideo.value,
      status,
    })
  }

  issueFormError.value = ''
  actionNotice.value = existingIssue
    ? '问题记录已更新'
    : status === 'pending-submit'
      ? '问题已保存为待提交'
      : '问题已提交，等待确认'
  editingIssueId.value = null
  patrolScreen.value = isIssueRecordPage.value ? 'issue-list' : 'workspace'
}

const takePhoto = () => {
  photoCount.value += 1
  setActionNotice(`现场照片已保存，共 ${photoCount.value} 张`)
}

const toggleRecording = (mode: Exclude<RecordingMode, null>) => {
  if (recordingMode.value === mode) {
    stopRecording()
    return
  }

  recordingMode.value = mode
  setActionNotice(mode === 'voice' ? '语音录制中，再次点击即可保存' : '视频录制中，再次点击即可保存')
}

watch(
  () => route.name,
  (routeName) => {
    cancelPatrol()
    if (routeName === 'mobile-issues') {
      patrolMode.value = 'task'
      selectedIssue.value = null
      patrolScreen.value = 'issue-list'
      closeIssueFilter()
      return
    }

    const selfPatrol = routeName === 'mobile-self-patrol'
    patrolMode.value = selfPatrol ? 'self' : 'task'
    selectedIssue.value = null
    patrolScreen.value = selfPatrol ? 'workspace' : 'tasks'
  },
)

onBeforeUnmount(stopPatrolTimer)
</script>

<template>
  <div class="mobile-page mobile-patrol-page">
    <MobilePageHeader
      :title="headerTitle"
      :subtitle="headerSubtitle"
      :back-to="isPatrolWorkspace ? '' : '/mobile/home'"
      @back="handleHeaderBack"
    >
      <template #actions>
        <button
          v-if="patrolScreen === 'tasks'"
          type="button"
          class="patrol-history-link"
          @click="openPatrolHistory"
        >
          巡河记录
          <ChevronRightIcon />
        </button>
        <span
          v-else-if="
            patrolScreen === 'workspace'
              || patrolScreen === 'issue-form'
              || patrolScreen === 'issue-list'
          "
          class="patrol-pending-badge"
          :class="{ 'is-live': isPatrolling }"
        >
          {{ headerActionText }}
        </span>
      </template>
    </MobilePageHeader>

    <div v-if="patrolScreen === 'tasks'" class="mobile-page-scroll patrol-scroll">
      <section class="patrol-self-entry">
        <button type="button" @click="enterPatrolWorkspace('self')">
          <span class="patrol-self-entry-icon">
            <LocationIcon />
          </span>
          <span class="patrol-self-entry-copy">
            <strong>自主巡河</strong>
            <small>选择河湖（段）后开始巡河</small>
          </span>
          <span class="patrol-self-entry-action">
            进入
            <PlayCircleIcon />
          </span>
        </button>
      </section>

      <section class="patrol-task-card patrol-task-card-main patrol-task-card-active">
        <header>
          <div>
            <span>工单编码</span>
            <strong>XH-20261210-002</strong>
          </div>
          <i class="patrol-task-status is-live">巡查中</i>
        </header>

        <div class="patrol-task-route">
          <div>
            <strong>玛纳斯河 · 石河子段</strong>
          </div>
        </div>

        <div class="patrol-task-meta">
          <div>
            <span>行政区划</span>
            <strong>第八师 / 143团 / 3连</strong>
          </div>
          <div>
            <span>工单类型</span>
            <strong>自主巡河</strong>
          </div>
          <div>
            <span>截止时间</span>
            <strong>2026-12-11 23:59</strong>
          </div>
        </div>

        <button
          type="button"
          class="patrol-task-start-button patrol-task-resume-button"
          @click="continueActivePatrol"
        >
          <PlayCircleIcon />
          继续巡河
        </button>
      </section>

      <section class="patrol-task-card patrol-task-card-main">
        <header>
          <div>
            <span>工单编码</span>
            <strong>XH-20261211-001</strong>
          </div>
          <i
            class="patrol-task-status"
            :class="{ 'is-live': isPatrolling, 'is-done': lastSummary && !isPatrolling }"
          >
            {{ patrolTaskStatus }}
          </i>
        </header>

        <div class="patrol-task-route">
          <div>
            <strong>玛纳斯河 · 石河子段</strong>
          </div>
        </div>

        <div class="patrol-task-meta">
          <div>
            <span>行政区划</span>
            <strong>第八师 / 143团 / 3连</strong>
          </div>
          <div>
            <span>工单类型</span>
            <strong>日常任务</strong>
          </div>
          <div>
            <span>截止时间</span>
            <strong>2026-12-12 23:59</strong>
          </div>
        </div>

        <button
          type="button"
          class="patrol-task-start-button"
          @click="enterPatrolWorkspace('task')"
        >
          <PlayCircleIcon />
          开始任务
        </button>
      </section>

      <section v-if="lastSummary" class="patrol-session-result">
        <span><CheckCircleIcon /></span>
        <div>
          <strong>最近一次巡河已完成</strong>
          <small>
            {{ lastSummary.duration }} · {{ lastSummary.distance }} km ·
            {{ lastSummary.issues }} 个问题
          </small>
        </div>
      </section>
    </div>

    <div v-else-if="patrolScreen === 'history'" class="mobile-page-scroll patrol-scroll patrol-history-scroll">
      <div class="patrol-history-list">
        <article
          v-for="record in patrolHistoryRecords"
          :key="record.id"
          class="patrol-task-card patrol-task-card-main patrol-history-card"
        >
          <header>
            <div>
              <span>工单编码</span>
              <strong>{{ record.workOrderNo }}</strong>
            </div>
            <i class="patrol-task-status is-done">已完成</i>
          </header>

          <div class="patrol-task-route">
            <div>
              <strong>{{ record.riverName }}</strong>
            </div>
          </div>

          <div class="patrol-task-meta">
            <div>
              <span>行政区划</span>
              <strong>{{ record.adminDivision }}</strong>
            </div>
            <div>
              <span>工单类型</span>
              <strong>{{ record.workOrderType }}</strong>
            </div>
            <div>
              <span>巡河时间</span>
              <strong>{{ record.finishedAt }}</strong>
            </div>
            <div>
              <span>巡河时长</span>
              <strong>{{ record.duration }}</strong>
            </div>
            <div>
              <span>巡河里程</span>
              <strong>{{ record.distance }}</strong>
            </div>
            <div>
              <span>发现问题</span>
              <strong>{{ record.issues.length }} 个</strong>
            </div>
          </div>

          <footer class="patrol-history-card-footer">
            <button type="button" @click="openHistoryDetail(record)">
              查看巡河轨迹与关联问题
              <ChevronRightIcon />
            </button>
          </footer>
        </article>
      </div>
    </div>

    <div
      v-else-if="patrolScreen === 'history-detail' && selectedHistoryRecord"
      class="mobile-page-scroll patrol-scroll patrol-history-detail-scroll"
    >
      <section class="patrol-task-card patrol-task-card-main patrol-history-detail-summary">
        <header>
          <div>
            <span>工单编码</span>
            <strong>{{ selectedHistoryRecord.workOrderNo }}</strong>
          </div>
          <i class="patrol-task-status is-done">已完成</i>
        </header>

        <div class="patrol-task-route">
          <div>
            <strong>{{ selectedHistoryRecord.riverName }}</strong>
          </div>
        </div>

        <div class="patrol-task-meta">
          <div>
            <span>行政区划</span>
            <strong>{{ selectedHistoryRecord.adminDivision }}</strong>
          </div>
          <div>
            <span>工单类型</span>
            <strong>{{ selectedHistoryRecord.workOrderType }}</strong>
          </div>
          <div>
            <span>巡河时间</span>
            <strong>{{ selectedHistoryRecord.startedAt }} 至 {{ selectedHistoryRecord.finishedAt.slice(11) }}</strong>
          </div>
          <div>
            <span>巡河时长</span>
            <strong>{{ selectedHistoryRecord.duration }}</strong>
          </div>
          <div>
            <span>巡河里程</span>
            <strong>{{ selectedHistoryRecord.distance }}</strong>
          </div>
          <div>
            <span>发现问题</span>
            <strong>{{ selectedHistoryRecord.issues.length }} 个</strong>
          </div>
        </div>
      </section>

      <section class="history-track-panel">
        <header>
          <div>
            <span>巡河轨迹</span>
            <strong>GPS 轨迹回放</strong>
          </div>
          <i>已完成</i>
        </header>

        <div class="history-track-map">
          <img :src="satelliteImage" :alt="`${selectedHistoryRecord.riverName}巡河轨迹地图`" />
          <div class="history-track-shade"></div>
          <svg
            class="history-track-route"
            viewBox="0 0 420 300"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              class="history-track-route-shadow"
              d="M 58 240 C 118 224, 126 172, 192 162 C 250 153, 264 104, 324 86 C 350 78, 364 62, 382 44"
            />
            <path
              class="history-track-route-line"
              d="M 58 240 C 118 224, 126 172, 192 162 C 250 153, 264 104, 324 86 C 350 78, 364 62, 382 44"
            />
          </svg>

          <span class="history-track-node is-start">
            <i>起</i>
            <small>{{ selectedHistoryRecord.startedAt.slice(11) }}</small>
          </span>

          <button
            v-for="(issue, index) in selectedHistoryRecord.issues"
            :key="issue.id"
            type="button"
            class="history-track-node is-issue"
            :style="{ left: `${issue.mapX}%`, top: `${issue.mapY}%` }"
            :aria-label="`查看${issue.type}问题详情`"
            @click="openHistoryIssue(issue)"
          >
            <i>{{ index + 1 }}</i>
          </button>

          <span class="history-track-node is-end">
            <i>终</i>
            <small>{{ selectedHistoryRecord.finishedAt.slice(11) }}</small>
          </span>
        </div>

        <footer>
          <span>轨迹里程 <strong>{{ selectedHistoryRecord.distance }}</strong></span>
          <span>巡河问题 <strong>{{ selectedHistoryRecord.issues.length }} 个</strong></span>
        </footer>
      </section>

      <section class="history-issues-panel">
        <header>
          <div>
            <span>关联问题</span>
            <strong>{{ selectedHistoryRecord.issues.length }} 个问题记录</strong>
          </div>
          <i>点击查看详情</i>
        </header>

        <p v-if="!selectedHistoryRecord.issues.length" class="history-issues-empty">
          本次巡河未发现问题
        </p>
        <template v-else>
          <button
            v-for="(issue, index) in selectedHistoryRecord.issues"
            :key="issue.id"
            type="button"
            @click="openHistoryIssue(issue)"
          >
            <span>{{ String(index + 1).padStart(2, '0') }}</span>
            <div>
              <strong>{{ issue.type }}</strong>
              <small>{{ issue.occurredAt }}</small>
              <p>{{ issue.description }}</p>
            </div>
            <ChevronRightIcon />
          </button>
        </template>
      </section>

    </div>

    <div v-else-if="patrolScreen === 'workspace'" class="mobile-page-scroll patrol-scroll">
      <section v-if="patrolMode === 'self'" class="patrol-location-card self-patrol-river-card">
        <header>
          <div>
            <span>河湖巡河</span>
            <strong>自主巡河</strong>
          </div>
          <i>河湖选择</i>
        </header>
        <label class="self-patrol-river-select">
          <span>巡河河湖（段）</span>
          <div>
            <select
              v-model="selectedRiverId"
              :disabled="isPatrolling"
              aria-label="选择巡河河湖（段）"
            >
              <option v-for="river in selfPatrolRivers" :key="river.id" :value="river.id">
                {{ river.name }}
              </option>
            </select>
            <ChevronDownIcon />
          </div>
        </label>
        <div class="patrol-location-meta">
          <span>
            <em>河湖编号</em>
            <b>{{ currentRiver.code }}</b>
          </span>
          <span>
            <em>河段长</em>
            <b>{{ selectedSelfRiver?.chief ?? '--' }}</b>
          </span>
        </div>
      </section>

      <section v-else class="patrol-location-card">
        <header>
          <div>
            <span>河湖名称</span>
            <strong>{{ currentRiver.name }}</strong>
          </div>
          <i>第 14 次</i>
        </header>
        <div class="patrol-location-meta">
          <span>
            <em>河湖编号</em>
            <b>{{ currentRiver.code }}</b>
          </span>
          <span>
            <em>当前河长</em>
            <b>陈志远</b>
          </span>
        </div>
      </section>

      <section
        class="patrol-map-shell"
        :class="{ 'is-patrolling': isPatrolling, 'is-paused': isPatrolPaused }"
      >
        <div class="patrol-map">
          <img :src="satelliteImage" :alt="`${currentRiver.name}卫星地图`" />
          <div class="patrol-map-shade"></div>

          <svg
            class="patrol-route-layer"
            viewBox="0 0 420 390"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              class="patrol-route-shadow"
              d="M 28 320 C 92 292, 116 238, 176 228 C 238 218, 244 152, 300 132 C 342 116, 360 82, 394 58"
            />
            <path
              class="patrol-route-line"
              d="M 28 320 C 92 292, 116 238, 176 228 C 238 218, 244 152, 300 132 C 342 116, 360 82, 394 58"
            />
          </svg>

          <span class="patrol-map-start">
            <i>起</i>
            <b>3连起点</b>
          </span>

          <span class="patrol-map-user" :class="{ 'is-live': isPatrolling }">
            <i><LocationIcon /></i>
            <b>当前位置</b>
          </span>

          <span v-if="issueCount" class="patrol-map-issue">
            <i>{{ issueCount }}</i>
            <b>问题点</b>
          </span>

          <div class="patrol-map-tag">
            <LocationIcon />
            GPS 定位正常
          </div>

          <div v-if="isPatrolling" class="patrol-map-tools">
            <button type="button" aria-label="问题记录" title="问题记录" @click="openIssueForm">
              <Edit1Icon />
              <span>问题记录</span>
            </button>
            <button type="button" aria-label="拍照" title="拍照" @click="takePhoto">
              <CameraIcon />
              <span>拍照</span>
            </button>
            <button
              type="button"
              aria-label="语音录制"
              title="语音录制"
              :class="{ 'is-recording': recordingMode === 'voice' }"
              @click="toggleRecording('voice')"
            >
              <MicrophoneIcon />
              <span>{{ recordingMode === 'voice' ? '停止语音' : '语音录制' }}</span>
            </button>
            <button
              type="button"
              aria-label="视频录制"
              title="视频录制"
              :class="{ 'is-recording': recordingMode === 'video' }"
              @click="toggleRecording('video')"
            >
              <VideoIcon />
              <span>{{ recordingMode === 'video' ? '停止视频' : '视频录制' }}</span>
            </button>
          </div>

          <div class="patrol-map-scale">100 m</div>
        </div>

        <div v-if="hasPatrolSession" class="patrol-live-stats">
          <div>
            <span>巡河时长</span>
            <strong>{{ elapsedLabel }}</strong>
          </div>
          <div>
            <span>已巡距离</span>
            <strong>{{ distanceLabel }} <small>km</small></strong>
          </div>
          <button type="button" class="patrol-stat-button" @click="openIssueList">
            <span>问题数量</span>
            <strong>{{ issueCount }}</strong>
          </button>
        </div>

        <p v-if="hasPatrolSession && actionNotice" class="patrol-action-notice">
          {{ actionNotice }}
        </p>

        <section
          v-if="hasPatrolSession"
          class="issue-media-card patrol-live-media-card"
        >
          <header>
            <strong>现场附件</strong>
            <span>共 {{ patrolAttachmentCount }} 个</span>
          </header>
          <div v-if="patrolAttachmentCount" class="issue-detail-media-grid">
            <div v-if="photoCount" class="is-photo">
              <CameraIcon />
              <strong>现场照片</strong>
              <small>{{ photoCount }} 张</small>
            </div>
            <div v-if="voiceRecordCount" class="is-voice">
              <MicrophoneIcon />
              <strong>语音记录</strong>
              <small>{{ voiceRecordCount }} 条</small>
            </div>
            <div v-if="videoRecordCount" class="is-video">
              <VideoIcon />
              <strong>视频记录</strong>
              <small>{{ videoRecordCount }} 条</small>
            </div>
          </div>
          <p v-else class="issue-detail-media-empty">语音、视频和照片保存后将在这里展示</p>
        </section>

        <div
          class="patrol-bottom-actions"
          :class="{ 'is-running': hasPatrolSession }"
        >
          <button
            v-if="!hasPatrolSession"
            type="button"
            class="patrol-start-button"
            @click="startPatrol"
          >
            <PlayCircleIcon />
            开始巡河
          </button>
          <template v-else>
            <button
              v-if="isPatrolling"
              type="button"
              class="patrol-pause-button"
              @click="pausePatrol"
            >
              <PauseCircleIcon />
              暂停巡河
            </button>
            <button
              v-else
              type="button"
              class="patrol-start-button"
              @click="startPatrol"
            >
              <PlayCircleIcon />
              继续巡河
            </button>
            <button type="button" class="patrol-finish-button" @click="finishPatrol">
              <StopCircleIcon />
              结束巡河
            </button>
          </template>
        </div>
      </section>

      <section v-if="lastSummary && !isPatrolling" class="patrol-session-result">
        <span><CheckCircleIcon /></span>
        <div>
          <strong>本次巡河已完成</strong>
          <small>
            {{ lastSummary.duration }} · {{ lastSummary.distance }} km ·
            {{ lastSummary.issues }} 个问题
          </small>
        </div>
      </section>
    </div>

    <div v-else-if="patrolScreen === 'issue-form'" class="mobile-page-scroll patrol-scroll issue-form-scroll">
      <section class="issue-location-panel">
        <header>
          <span><LocationIcon /> 位置信息</span>
          <i>自动定位</i>
        </header>
        <strong>{{ issueAddress }}</strong>
        <div class="issue-location-grid">
          <span>
            <em>经纬度</em>
            <b>{{ issueCoordinates }}</b>
          </span>
          <span>
            <em>河流（段）</em>
            <b>{{ currentRiver.name }}</b>
          </span>
          <span>
            <em>河湖编号</em>
            <b>{{ currentRiver.code }}</b>
          </span>
        </div>
      </section>

      <section class="issue-form-card">
        <header>
          <strong>问题类型</strong>
          <span>必选</span>
        </header>
        <div class="issue-type-grid">
          <button
            v-for="type in issueTypes"
            :key="type"
            type="button"
            :class="{ 'is-selected': issueType === type }"
            @click="selectIssueType(type)"
          >
            {{ type }}
          </button>
        </div>

        <label class="issue-description-field">
          <span>问题描述 <small>选填</small></span>
          <textarea
            v-model="issueDescription"
            rows="4"
            maxlength="200"
            placeholder="补充问题位置、现场情况等信息"
          ></textarea>
          <i>{{ issueDescription.length }}/200</i>
        </label>
      </section>

      <section class="issue-media-card">
        <header>
          <strong>现场附件</strong>
          <span>拍照、录音或录像</span>
        </header>
        <div class="issue-media-grid">
          <button type="button" @click="takeIssuePhoto">
            <CameraIcon />
            <strong>拍照</strong>
            <small>{{ issuePhotoCount ? `${issuePhotoCount} 张` : '添加照片' }}</small>
          </button>
          <button
            type="button"
            :class="{ 'is-active': issueMediaMode === 'voice' || issueHasVoice }"
            @click="toggleIssueRecording('voice')"
          >
            <MicrophoneIcon />
            <strong>{{ issueMediaMode === 'voice' ? '停止录音' : '录音' }}</strong>
            <small>{{ issueHasVoice ? '已录音' : '现场语音' }}</small>
          </button>
          <button
            type="button"
            :class="{ 'is-active': issueMediaMode === 'video' || issueHasVideo }"
            @click="toggleIssueRecording('video')"
          >
            <VideoIcon />
            <strong>{{ issueMediaMode === 'video' ? '停止录像' : '录像' }}</strong>
            <small>{{ issueHasVideo ? '已录像' : '现场视频' }}</small>
          </button>
        </div>
      </section>

      <p v-if="issueFormError" class="issue-form-error">{{ issueFormError }}</p>

      <div class="issue-form-actions">
        <button type="button" class="issue-draft-button" @click="saveIssue('pending-submit')">
          暂存
        </button>
        <button type="button" class="issue-submit-button" @click="saveIssue('pending-confirm')">
          提交问题
        </button>
      </div>
    </div>

    <div
      v-else-if="patrolScreen === 'issue-detail' && selectedIssue"
      class="mobile-page-scroll patrol-scroll issue-detail-scroll"
    >
      <section class="patrol-task-card patrol-task-card-main issue-detail-summary">
        <header>
          <div>
            <span>问题编号</span>
            <strong>{{ selectedIssue.issueNo }}</strong>
          </div>
          <i class="mobile-issue-status" :class="`is-${selectedIssue.status}`">
            {{ issueStatusLabel(selectedIssue.status) }}
          </i>
        </header>

        <div class="patrol-task-route issue-detail-type-heading">
          <div>
            <span>问题类型</span>
            <strong>{{ selectedIssue.type || '待分类' }}</strong>
          </div>
        </div>

        <div class="patrol-task-meta">
          <div>
            <span>巡河工单编号</span>
            <strong>{{ selectedIssue.workOrderNo }}</strong>
          </div>
          <div>
            <span>巡河时间</span>
            <strong>{{ selectedIssue.patrolTime }}</strong>
          </div>
          <div>
            <span>巡河人</span>
            <strong>{{ selectedIssue.patrolPerson }}</strong>
          </div>
          <div>
            <span>所属河段</span>
            <strong>{{ selectedIssue.riverName }}</strong>
          </div>
        </div>

        <div class="issue-detail-description issue-detail-summary-description">
          <span>问题描述</span>
          <p>{{ selectedIssue.description || '未填写问题描述' }}</p>
        </div>
      </section>

      <section class="issue-location-panel">
        <header>
          <span><LocationIcon />位置信息</span>
          <i>现场定位</i>
        </header>
        <strong>{{ selectedIssue.address }}</strong>
        <div class="issue-location-grid">
          <span>
            <em>经纬度</em>
            <b>{{ selectedIssue.coordinates }}</b>
          </span>
          <span>
            <em>河流（段）</em>
            <b>{{ selectedIssue.riverName }}</b>
          </span>
          <span>
            <em>河湖编号</em>
            <b>{{ selectedIssue.riverCode }}</b>
          </span>
        </div>
      </section>

      <section class="issue-media-card issue-detail-media-card">
        <header>
          <strong>现场附件</strong>
          <span>共 {{ selectedIssueAttachmentCount }} 个</span>
        </header>
        <div v-if="selectedIssueAttachmentCount" class="issue-detail-media-grid">
          <div v-if="selectedIssue.photoCount" class="is-photo">
            <CameraIcon />
            <strong>现场照片</strong>
            <small>{{ selectedIssue.photoCount }} 张</small>
          </div>
          <div v-if="selectedIssue.hasVoice" class="is-voice">
            <MicrophoneIcon />
            <strong>语音记录</strong>
            <small>1 条</small>
          </div>
          <div v-if="selectedIssue.hasVideo" class="is-video">
            <VideoIcon />
            <strong>视频记录</strong>
            <small>1 条</small>
          </div>
        </div>
        <p v-else class="issue-detail-media-empty">暂无现场附件</p>
      </section>

      <footer class="issue-card-footer issue-detail-actions">
        <button
          v-if="selectedIssue.status === 'pending-submit'"
          type="button"
          class="issue-submit-action"
          @click="submitIssue(selectedIssue)"
        >
          提交
        </button>
        <button type="button" class="issue-edit-button" @click="editIssue(selectedIssue)">
          <Edit1Icon />
          编辑
        </button>
      </footer>
    </div>

    <div v-else class="mobile-page-scroll patrol-scroll issue-list-scroll">
      <section class="issue-filter-bar" aria-label="问题记录筛选">
        <button
          type="button"
          :class="{ 'is-active': issueStatusFilter }"
          :aria-expanded="activeIssueFilterPanel === 'status'"
          @click="openIssueFilter('status')"
        >
          <span>状态</span>
          <strong>{{ issueStatusFilterLabel }}</strong>
          <ChevronDownIcon />
        </button>
        <button
          type="button"
          :class="{ 'is-active': issueStartDate || issueEndDate }"
          :aria-expanded="activeIssueFilterPanel === 'date'"
          @click="openIssueFilter('date')"
        >
          <span>日期</span>
          <strong>{{ issueDateFilterLabel }}</strong>
          <ChevronDownIcon />
        </button>
      </section>

      <div v-if="!filteredIssues.length" class="issue-list-empty">
        <span><Edit1Icon /></span>
        <strong>{{ hasIssueFilters ? '未找到匹配的问题记录' : '暂无问题记录' }}</strong>
        <p>{{ hasIssueFilters ? '请调整状态或时间范围后重试。' : '巡河过程中发现的问题会显示在这里。' }}</p>
      </div>

      <div v-else class="issue-list">
        <article
          v-for="(issue, index) in filteredIssues"
          :key="issue.id"
          class="issue-list-item"
          @click="openIssueDetail(issue)"
        >
          <header>
            <div class="issue-card-title">
              <span class="issue-index">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="issue-card-number">
                <em>问题编号</em>
                <strong>{{ issue.issueNo }}</strong>
              </span>
            </div>
            <i class="mobile-issue-status" :class="`is-${issue.status}`">
              {{ issueStatusLabel(issue.status) }}
            </i>
          </header>

          <div class="patrol-task-route issue-card-route">
            <div>
              <strong>{{ issue.type || '待分类' }}</strong>
            </div>
          </div>

          <div class="patrol-task-meta issue-card-meta">
            <div>
              <span>巡河工单编号</span>
              <strong>{{ issue.workOrderNo }}</strong>
            </div>
            <div>
              <span>巡河时间</span>
              <strong>{{ issue.patrolTime }}</strong>
            </div>
            <div>
              <span>巡河人</span>
              <strong>{{ issue.patrolPerson }}</strong>
            </div>
            <div>
              <span>所属河段</span>
              <strong>{{ issue.riverName }}</strong>
            </div>
          </div>
          <footer class="issue-card-footer">
            <button
              v-if="issue.status === 'pending-submit'"
              type="button"
              class="issue-submit-action"
              @click.stop="submitIssue(issue)"
            >
              提交
            </button>
            <button type="button" class="issue-edit-button" @click.stop="editIssue(issue)">
              <Edit1Icon />
              编辑
            </button>
          </footer>
        </article>
      </div>
    </div>

    <Transition name="issue-filter-fade">
      <div
        v-if="selectedHistoryIssue"
        class="history-issue-layer"
        @click.self="closeHistoryIssue"
      >
        <section
          class="history-issue-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="巡河问题详情"
        >
          <header>
            <div>
              <span>巡河问题详情</span>
              <strong>{{ selectedHistoryIssue.type }}</strong>
            </div>
            <button type="button" aria-label="关闭问题详情" @click="closeHistoryIssue">
              <CloseCircleIcon />
            </button>
          </header>

          <div class="history-issue-meta">
            <div>
              <span>发生时间</span>
              <strong>{{ selectedHistoryIssue.occurredAt }}</strong>
            </div>
            <div>
              <span>问题类型</span>
              <strong>{{ selectedHistoryIssue.type }}</strong>
            </div>
            <div class="is-wide">
              <span>问题位置</span>
              <strong>{{ selectedHistoryIssue.address }}</strong>
            </div>
          </div>

          <p>{{ selectedHistoryIssue.description }}</p>

          <footer>
            <button type="button" @click="closeHistoryIssue">关闭</button>
          </footer>
        </section>
      </div>
    </Transition>

    <Transition name="issue-filter-fade">
      <div
        v-if="activeIssueFilterPanel"
        class="issue-filter-layer"
        @click.self="closeIssueFilter"
      >
        <section class="issue-filter-popover" role="dialog" aria-modal="true" aria-label="问题筛选">
          <header>
            <strong>{{ activeIssueFilterPanel === 'status' ? '选择问题状态' : '选择巡河日期' }}</strong>
            <button type="button" aria-label="关闭筛选" @click="closeIssueFilter">
              <CloseCircleIcon />
            </button>
          </header>

          <div v-if="activeIssueFilterPanel === 'status'" class="issue-status-options">
            <button
              type="button"
              :class="{ 'is-selected': issueStatusFilter === '' }"
              @click="selectIssueStatusFilter('')"
            >
              全部状态
            </button>
            <button
              v-for="option in mobileIssueStatusOptions"
              :key="option.value"
              type="button"
              :class="{ 'is-selected': issueStatusFilter === option.value }"
              @click="selectIssueStatusFilter(option.value)"
            >
              {{ option.label }}
            </button>
          </div>

          <div v-else class="issue-date-filter-panel">
            <div>
              <label>
                <span>开始日期</span>
                <input v-model="draftIssueStartDate" type="date" />
              </label>
              <i>至</i>
              <label>
                <span>结束日期</span>
                <input v-model="draftIssueEndDate" type="date" />
              </label>
            </div>
            <footer>
              <button type="button" class="issue-filter-clear" @click="clearDraftIssueDates">
                清除
              </button>
              <button type="button" class="issue-filter-apply" @click="applyIssueDateFilter">
                确定
              </button>
            </footer>
          </div>
        </section>
      </div>
    </Transition>
  </div>
</template>
