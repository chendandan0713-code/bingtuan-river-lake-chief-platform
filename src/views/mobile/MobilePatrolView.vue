<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import {
  CameraIcon,
  CheckCircleIcon,
  CloseCircleIcon,
  Edit1Icon,
  LocationIcon,
  MicrophoneIcon,
  PlayCircleIcon,
  StopCircleIcon,
  TaskLocationIcon,
  VideoIcon,
} from 'tdesign-icons-vue-next'
import satelliteImage from '@/assets/xinjiang-satellite.png'
import MobilePageHeader from '@/components/MobilePageHeader.vue'

interface PatrolSummary {
  duration: string
  distance: string
  issues: number
}

const issueTypes = ['乱占', '乱采', '乱堆', '乱建', '其他'] as const

type IssueType = (typeof issueTypes)[number]
type RecordingMode = 'voice' | 'video' | null
type PatrolMode = 'task' | 'self'
type PatrolScreen = 'tasks' | 'workspace' | 'issue-form' | 'issue-list'
type IssueStatus = 'draft' | 'submitted'

interface PatrolIssue {
  id: number
  type: IssueType | ''
  description: string
  address: string
  coordinates: string
  riverName: string
  riverCode: string
  uploader: string
  photoCount: number
  hasVoice: boolean
  hasVideo: boolean
  status: IssueStatus
  createdAt: string
}

const patrolScreen = ref<PatrolScreen>('tasks')
const patrolMode = ref<PatrolMode>('task')
const isPatrolling = ref(false)
const elapsedSeconds = ref(0)
const issues = ref<PatrolIssue[]>([])
const photoCount = ref(0)
const recordingMode = ref<RecordingMode>(null)
const actionNotice = ref('')
const lastSummary = ref<PatrolSummary | null>(null)
const issueType = ref<IssueType | ''>('')
const issueDescription = ref('')
const issueAddress = ref('新疆维吾尔自治区石河子市 · 143团3连沿岸')
const issueCoordinates = ref('86.0411°E, 44.3058°N')
const issuePhotoCount = ref(0)
const issueHasVoice = ref(false)
const issueHasVideo = ref(false)
const issueMediaMode = ref<RecordingMode>(null)
const issueFormError = ref('')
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

const elapsedLabel = computed(() => formatDuration(elapsedSeconds.value))
const distanceLabel = computed(() => (elapsedSeconds.value * 0.005).toFixed(2))
const issueCount = computed(() => issues.value.length)
const currentRiver = computed(() => (
  patrolMode.value === 'self'
    ? {
        name: '玛纳斯河 · 下野地段',
        code: 'BT-RS-659001-02',
      }
    : {
        name: '玛纳斯河 · 石河子段',
        code: 'BT-RS-659001-01',
      }
))
const isPatrolWorkspace = computed(() => patrolScreen.value !== 'tasks')
const headerTitle = computed(() => {
  if (patrolScreen.value === 'issue-form') return '问题记录'
  if (patrolScreen.value === 'issue-list') return '问题列表'
  return isPatrolWorkspace.value ? '河湖巡河' : '巡河任务'
})
const headerSubtitle = computed(() => {
  if (patrolScreen.value === 'issue-form') return '现场问题上报'
  if (patrolScreen.value === 'issue-list') return '本次巡河问题记录'
  return isPatrolWorkspace.value ? '地图巡河与现场记录' : '任务接收与巡河办理'
})
const headerActionText = computed(() => {
  if (patrolScreen.value === 'tasks') return '待巡 1'
  return isPatrolling.value ? '巡河中' : '待开始'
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
  stopPatrolTimer()
  isPatrolling.value = true
  elapsedSeconds.value = 0
  issues.value = []
  photoCount.value = 0
  recordingMode.value = null
  actionNotice.value = '巡河已开始，正在记录当前位置'
  lastSummary.value = null
  patrolTimer = window.setInterval(() => {
    elapsedSeconds.value += 1
  }, 1000)
}

const stopRecording = () => {
  if (!recordingMode.value) return
  const stoppedMode = recordingMode.value
  recordingMode.value = null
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
  actionNotice.value = ''
  stopPatrolTimer()
}

const cancelPatrol = () => {
  recordingMode.value = null
  isPatrolling.value = false
  elapsedSeconds.value = 0
  issues.value = []
  photoCount.value = 0
  actionNotice.value = ''
  lastSummary.value = null
  stopPatrolTimer()
}

const enterPatrolWorkspace = (mode: PatrolMode) => {
  cancelPatrol()
  patrolMode.value = mode
  patrolScreen.value = 'workspace'
}

const handleHeaderBack = () => {
  if (patrolScreen.value === 'issue-form' || patrolScreen.value === 'issue-list') {
    patrolScreen.value = 'workspace'
    return
  }

  if (isPatrolling.value) {
    cancelPatrol()
  }

  patrolScreen.value = 'tasks'
}

const openIssueForm = () => {
  issueType.value = ''
  issueDescription.value = ''
  issuePhotoCount.value = 0
  issueHasVoice.value = false
  issueHasVideo.value = false
  issueMediaMode.value = null
  issueFormError.value = ''
  patrolScreen.value = 'issue-form'
}

const openIssueList = () => {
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

const saveIssue = (status: IssueStatus) => {
  if (status === 'submitted' && !issueType.value) {
    issueFormError.value = '请选择问题类型后再提交'
    return
  }

  issues.value.push({
    id: Date.now(),
    type: issueType.value,
    description: issueDescription.value.trim(),
    address: issueAddress.value,
    coordinates: issueCoordinates.value,
    riverName: currentRiver.value.name,
    riverCode: currentRiver.value.code,
    uploader: '陈志远',
    photoCount: issuePhotoCount.value,
    hasVoice: issueHasVoice.value,
    hasVideo: issueHasVideo.value,
    status,
    createdAt: formatIssueTimestamp(new Date()),
  })

  issueFormError.value = ''
  actionNotice.value = status === 'draft' ? '问题已暂存，可稍后继续处理' : '问题已提交'
  patrolScreen.value = 'workspace'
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
        <span
          class="patrol-pending-badge"
          :class="{ 'is-live': isPatrolling }"
        >
          {{ headerActionText }}
        </span>
      </template>
    </MobilePageHeader>

    <div v-if="!isPatrolWorkspace" class="mobile-page-scroll patrol-scroll">
      <section class="patrol-placeholder-hero patrol-task-hero">
        <span class="patrol-hero-icon">
          <TaskLocationIcon />
        </span>
        <span class="section-kicker">巡河任务</span>
        <h1>今日巡河任务</h1>
        <p>接收任务后进入地图巡河，沿途记录轨迹、现场问题和影像资料。</p>
        <div class="patrol-hero-line"></div>
        <span><i class="is-active"></i> 1 项任务待开始</span>
      </section>

      <section class="patrol-task-card patrol-task-card-main">
        <header>
          <div>
            <span>待巡任务</span>
            <strong>玛纳斯河石河子段冬季岸线巡查</strong>
          </div>
          <i>12月12日截止</i>
        </header>

        <div class="patrol-task-route">
          <LocationIcon />
          <div>
            <span>巡查河段</span>
            <strong>玛纳斯河 · 石河子段</strong>
            <small>BT-RS-659001-01 · 第八师 / 143团 / 3连</small>
          </div>
        </div>

        <div class="patrol-flow">
          <div>
            <span><LocationIcon /></span>
            <strong>到达签到</strong>
          </div>
          <i></i>
          <div>
            <span><CameraIcon /></span>
            <strong>现场记录</strong>
          </div>
          <i></i>
          <div>
            <span><Edit1Icon /></span>
            <strong>问题上报</strong>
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

      <section class="patrol-self-entry">
        <button type="button" @click="enterPatrolWorkspace('self')">
          <span class="patrol-self-entry-icon">
            <LocationIcon />
          </span>
          <span class="patrol-self-entry-copy">
            <strong>自主巡河</strong>
            <small>根据当前位置自动匹配河湖（段）</small>
          </span>
          <span class="patrol-self-entry-action">
            进入
            <PlayCircleIcon />
          </span>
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

    <div v-else-if="patrolScreen === 'workspace'" class="mobile-page-scroll patrol-scroll">
      <section class="patrol-location-card">
        <header>
          <div>
            <span>{{ patrolMode === 'self' ? '定位匹配河段' : '河湖名称' }}</span>
            <strong>{{ currentRiver.name }}</strong>
          </div>
          <i>{{ patrolMode === 'self' ? '自主巡河' : '第 14 次' }}</i>
        </header>
        <div class="patrol-location-meta">
          <span>
            <em>河湖编号</em>
            <b>{{ currentRiver.code }}</b>
          </span>
          <span>
            <em>{{ patrolMode === 'self' ? '匹配方式' : '当前河长' }}</em>
            <b>{{ patrolMode === 'self' ? 'GPS 定位自动匹配' : '陈志远' }}</b>
          </span>
        </div>
      </section>

      <section class="patrol-map-shell" :class="{ 'is-patrolling': isPatrolling }">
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

        <div v-if="isPatrolling" class="patrol-live-stats">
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

        <p v-if="isPatrolling && actionNotice" class="patrol-action-notice">
          {{ actionNotice }}
        </p>

        <div
          class="patrol-bottom-actions"
          :class="{ 'is-running': isPatrolling }"
        >
          <button
            v-if="!isPatrolling"
            type="button"
            class="patrol-start-button"
            @click="startPatrol"
          >
            <PlayCircleIcon />
            开始巡河
          </button>
          <template v-else>
            <button type="button" class="patrol-cancel-button" @click="cancelPatrol">
              <CloseCircleIcon />
              取消巡河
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
        <button type="button" class="issue-draft-button" @click="saveIssue('draft')">
          暂存
        </button>
        <button type="button" class="issue-submit-button" @click="saveIssue('submitted')">
          提交问题
        </button>
      </div>
    </div>

    <div v-else class="mobile-page-scroll patrol-scroll issue-list-scroll">
      <section class="issue-list-summary">
        <div>
          <strong>{{ issueCount }}</strong>
          <span>本次巡河问题</span>
        </div>
        <button type="button" @click="openIssueForm">
          <Edit1Icon />
          新增问题
        </button>
      </section>

      <div v-if="!issues.length" class="issue-list-empty">
        <span><Edit1Icon /></span>
        <strong>暂无问题记录</strong>
        <p>巡河过程中发现的问题会显示在这里。</p>
      </div>

      <div v-else class="issue-list">
        <article v-for="(issue, index) in issues" :key="issue.id" class="issue-list-item">
          <header>
            <div>
              <span class="issue-index">{{ String(index + 1).padStart(2, '0') }}</span>
              <strong>{{ issue.type || '待分类问题' }}</strong>
            </div>
            <i :class="`is-${issue.status}`">
              {{ issue.status === 'draft' ? '已暂存' : '已提交' }}
            </i>
          </header>
          <div class="issue-list-fields">
            <div class="is-wide">
              <span>所属河流</span>
              <strong>{{ issue.riverName }}</strong>
            </div>
            <div>
              <span>问题类型</span>
              <strong>{{ issue.type || '待分类' }}</strong>
            </div>
            <div>
              <span>上传人</span>
              <strong>{{ issue.uploader }}</strong>
            </div>
            <div class="is-wide">
              <span>上传时间</span>
              <strong>{{ issue.createdAt }}</strong>
            </div>
          </div>
          <p v-if="issue.description">{{ issue.description }}</p>
          <div class="issue-list-location">
            <LocationIcon />
            <span>{{ issue.address }}</span>
            <small>{{ issue.coordinates }}</small>
          </div>
          <div class="issue-list-media">
            <span v-if="issue.photoCount">照片 {{ issue.photoCount }} 张</span>
            <span v-if="issue.hasVoice">语音 1 条</span>
            <span v-if="issue.hasVideo">视频 1 条</span>
            <span v-if="!issue.photoCount && !issue.hasVoice && !issue.hasVideo">无附件</span>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>
