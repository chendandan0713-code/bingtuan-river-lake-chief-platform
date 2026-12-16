<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import {
  AddIcon,
  ApplicationIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  FileIcon,
  MapIcon,
  RefreshIcon,
  SearchIcon,
  TimeIcon,
  UploadIcon,
} from 'tdesign-icons-vue-next'
import satelliteImage from '@/assets/xinjiang-satellite.png'
import AdministrativeDivisionTree from '@/components/AdministrativeDivisionTree.vue'
import {
  emptyAdministrativeDivisionFilter,
  formatAdministrativeDivision,
  matchesAdministrativeDivision,
  type AdministrativeDivisionFilter,
} from '@/utils/administrativeDivision'

type CrossingType = '跨河' | '穿河' | '临河' | '临湖'
type EngineeringStatus = '待建' | '在建' | '已完工'
type ApprovalConclusion = '通过' | '待审' | '退回'
type PatrolRecordCategory = '建设期巡河' | '汛期巡河'

interface ProjectPatrolRecord {
  id: string
  category: PatrolRecordCategory
  patrolTime: string
  patroller: string
  description: string
}

interface RiverProjectSeed {
  id: string
  name: string
  section: string
  division: string
  crossingType: CrossingType
  engineeringType: string
  status: EngineeringStatus
  applicant: string
  applyDate: string
  replyDate: string
  conclusion: ApprovalConclusion
  documentNo: string
}

interface RiverProject extends RiverProjectSeed {
  licenseName: string
  countyCode: string
  riverCode: string
  shorelineZone: string
  ownerUnit: string
  approvalAuthority: string
  approvalDocumentName: string
  validityPeriod: string
  spatialObjectType: '点' | '线' | '面'
  approvalPdfName: string
  pointVectorName: string
  lineVectorName: string
  polygonVectorName: string
  completionInspectionStatus: string
  completionInspectionDate: string
  patrolRecords: ProjectPatrolRecord[]
}

interface ProjectQuery {
  projectName: string
  applyStart: string
  applyEnd: string
  replyStart: string
  replyEnd: string
  conclusion: '' | ApprovalConclusion
}

type RiverProjectForm = Omit<RiverProject, 'id'>
type DialogMode = 'create' | 'edit' | 'view'
type DialogTab = 'filing' | 'approval' | 'vector'
type UploadField =
  | 'approvalPdfName'
  | 'pointVectorName'
  | 'lineVectorName'
  | 'polygonVectorName'

const seedProjects: RiverProjectSeed[] = [
  {
    id: 'river-project-001',
    name: '兵团第二师三十八团至且末公路工程',
    section: '车尔臣河（且末段）',
    division: '第二师 / 38团',
    crossingType: '跨河',
    engineeringType: '桥梁',
    status: '在建',
    applicant: '第二师交通运输局',
    applyDate: '2026-03-12',
    replyDate: '2026-03-28',
    conclusion: '通过',
    documentNo: '兵水许可〔2026〕18号',
  },
  {
    id: 'river-project-002',
    name: '塔里木河阿拉尔特大桥',
    section: '塔里木河干流（阿拉尔段）',
    division: '第一师 / 12团',
    crossingType: '跨河',
    engineeringType: '桥梁',
    status: '在建',
    applicant: '第一师阿拉尔市交通运输局',
    applyDate: '2026-02-18',
    replyDate: '2026-03-06',
    conclusion: '通过',
    documentNo: '兵水许可〔2026〕12号',
  },
  {
    id: 'river-project-003',
    name: '奎屯河引水隧洞工程',
    section: '奎屯河（独山子段）',
    division: '第七师 / 131团',
    crossingType: '穿河',
    engineeringType: '引水隧洞',
    status: '待建',
    applicant: '第七师水利工程管理服务中心',
    applyDate: '2026-05-08',
    replyDate: '',
    conclusion: '待审',
    documentNo: '待批复',
  },
  {
    id: 'river-project-004',
    name: '玛纳斯河红山嘴生态护岸工程',
    section: '玛纳斯河（红山嘴段）',
    division: '第八师 / 143团 / 3连',
    crossingType: '临河',
    engineeringType: '护岸',
    status: '在建',
    applicant: '第八师石河子市水利局',
    applyDate: '2026-01-15',
    replyDate: '2026-02-02',
    conclusion: '通过',
    documentNo: '兵水许可〔2026〕07号',
  },
  {
    id: 'river-project-005',
    name: '博斯腾湖环湖生态道路',
    section: '博斯腾湖',
    division: '第二师 / 29团 / 5连',
    crossingType: '临湖',
    engineeringType: '道路',
    status: '在建',
    applicant: '第二师铁门关市交通运输局',
    applyDate: '2026-04-03',
    replyDate: '2026-04-22',
    conclusion: '通过',
    documentNo: '兵水许可〔2026〕22号',
  },
  {
    id: 'river-project-006',
    name: '叶尔羌河输油管道穿越工程',
    section: '叶尔羌河（泽普段）',
    division: '第三师 / 42团',
    crossingType: '穿河',
    engineeringType: '管道',
    status: '待建',
    applicant: '塔里木油田塔西南勘探开发公司',
    applyDate: '2026-05-19',
    replyDate: '',
    conclusion: '退回',
    documentNo: '需补充防洪评价',
  },
  {
    id: 'river-project-007',
    name: '孔雀河铁门关取水口改造工程',
    section: '孔雀河（铁门关段）',
    division: '第二师 / 29团 / 5连',
    crossingType: '临河',
    engineeringType: '取水',
    status: '已完工',
    applicant: '第二师水利局',
    applyDate: '2025-11-06',
    replyDate: '2025-11-21',
    conclusion: '通过',
    documentNo: '兵水许可〔2025〕86号',
  },
  {
    id: 'river-project-008',
    name: '乌伦古河福海段生态修复工程',
    section: '乌伦古河（福海段）',
    division: '第十师 / 188团 / 2连',
    crossingType: '临河',
    engineeringType: '生态修复',
    status: '在建',
    applicant: '第十师北屯市自然资源和规划局',
    applyDate: '2026-02-26',
    replyDate: '2026-03-18',
    conclusion: '通过',
    documentNo: '兵水许可〔2026〕15号',
  },
  {
    id: 'river-project-009',
    name: '金沟河渠首段防洪治理工程',
    section: '金沟河（渠首段）',
    division: '第八师 / 142团 / 6连',
    crossingType: '临河',
    engineeringType: '防洪',
    status: '待建',
    applicant: '第八师水利工程管理服务中心',
    applyDate: '2026-06-02',
    replyDate: '',
    conclusion: '待审',
    documentNo: '待批复',
  },
]

const divisionCountyCodes: Record<string, string> = {
  第一师: '659002',
  第二师: '659006',
  第三师: '659003',
  第七师: '659010',
  第八师: '659001',
  第十师: '659005',
}

const shorelineZones = ['岸线保护区', '岸线保留区', '岸线利用区'] as const

const createPatrolRecords = (
  project: RiverProjectSeed,
  index: number,
  approved: boolean,
  isComplete: boolean,
): ProjectPatrolRecord[] => {
  if (!approved) return []

  const patrollers = ['李建军', '王海涛', '周立强', '陈志远']
  const patroller = patrollers[index % patrollers.length]
  const latestConstructionDate = isComplete ? '2025-11-18' : '2026-11-26'
  const latestConstructionDescription = isComplete
    ? '现场建设内容与批复一致，临时设施已拆除，岸线恢复完成。'
    : '发现 1 处临时便道压占岸线，已交办整改。'

  return [
    {
      id: `${project.id}-patrol-construction-early`,
      category: '建设期巡河',
      patrolTime: isComplete ? '2025-09-16' : '2026-08-26',
      patroller: patrollers[(index + 1) % patrollers.length],
      description: '检查施工围堰、临时便道和岸线占用范围，未发现新增违规占用。',
    },
    {
      id: `${project.id}-patrol-construction-latest`,
      category: '建设期巡河',
      patrolTime: latestConstructionDate,
      patroller,
      description: latestConstructionDescription,
    },
    {
      id: `${project.id}-patrol-flood`,
      category: '汛期巡河',
      patrolTime: isComplete ? '2025-07-18' : '2026-07-18',
      patroller: patrollers[(index + 2) % patrollers.length],
      description: '检查安全度汛措施、施工便道和临时围堰，防汛物资及值守人员到位。',
    },
  ]
}

const createProjectArchive = (
  project: RiverProjectSeed,
  index: number,
): RiverProject => {
  const approved = Boolean(project.replyDate)
  const primaryDivision = project.division.split(' / ')[0]
  const riverCodeSuffix = String(index + 1).padStart(2, '0')
  const isLinearObject = ['桥梁', '管道', '道路'].includes(project.engineeringType)
  const isComplete = project.status === '已完工'

  return {
    ...project,
    licenseName: `${project.engineeringType}工程涉河建设行政许可`,
    countyCode: divisionCountyCodes[primaryDivision] ?? '659001',
    riverCode: `BT-RS-${divisionCountyCodes[primaryDivision] ?? '659001'}-${riverCodeSuffix}`,
    shorelineZone: shorelineZones[index % shorelineZones.length],
    ownerUnit: project.applicant,
    approvalAuthority: project.division.startsWith('第八师')
      ? '新疆生产建设兵团水利局'
      : `${primaryDivision}水利局`,
    approvalDocumentName: `${project.name}涉河建设项目审批文件`,
    validityPeriod: approved ? `${project.replyDate} 至 2031-12-31` : '待批复后确定',
    spatialObjectType: isLinearObject ? '线' : '面',
    approvalPdfName: approved ? `${project.documentNo}_批复文件.pdf` : '',
    pointVectorName: index % 3 === 0 ? `${project.name}_关键点.geojson` : '',
    lineVectorName: isLinearObject ? `${project.name}_中心线.geojson` : '',
    polygonVectorName: `${project.name}_范围面.geojson`,
    completionInspectionStatus: isComplete ? '已完成' : '未开始',
    completionInspectionDate: isComplete ? '2025-12-02' : '',
    patrolRecords: createPatrolRecords(project, index, approved, isComplete),
  }
}

const projects = ref<RiverProject[]>(seedProjects.map(createProjectArchive))

const crossingTypes: CrossingType[] = ['跨河', '穿河', '临河', '临湖']
const engineeringStatuses: EngineeringStatus[] = ['待建', '在建', '已完工']
const approvalConclusions: ApprovalConclusion[] = ['通过', '待审', '退回']
const spatialObjectTypes: RiverProject['spatialObjectType'][] = ['点', '线', '面']
const dialogTabs: Array<{ key: DialogTab; label: string }> = [
  { key: 'filing', label: '项目备案' },
  { key: 'approval', label: '审批文件' },
  { key: 'vector', label: '矢量数据' },
]

const administrativeFilter = ref<AdministrativeDivisionFilter>(
  emptyAdministrativeDivisionFilter(),
)
const administrativeRegions = computed(() => projects.value.map((project) => project.division))

const createEmptyQuery = (): ProjectQuery => ({
  projectName: '',
  applyStart: '',
  applyEnd: '',
  replyStart: '',
  replyEnd: '',
  conclusion: '',
})

const draftQuery = reactive<ProjectQuery>(createEmptyQuery())
const appliedQuery = reactive<ProjectQuery>(createEmptyQuery())
const currentPage = ref(1)
const pageSize = 7

const isDateInRange = (value: string, start: string, end: string) => {
  if (start && (!value || value < start)) return false
  if (end && (!value || value > end)) return false
  return true
}

const filteredProjects = computed(() => {
  const keyword = appliedQuery.projectName.trim().toLowerCase()
  return projects.value.filter((project) => {
    const matchesKeyword =
      !keyword ||
      [
        project.name,
        project.section,
        project.division,
        project.crossingType,
        project.engineeringType,
        project.licenseName,
        project.countyCode,
        project.riverCode,
        project.ownerUnit,
        project.approvalAuthority,
        project.documentNo,
      ].some((value) => value.toLowerCase().includes(keyword))
    const matchesApplyDate = isDateInRange(
      project.applyDate,
      appliedQuery.applyStart,
      appliedQuery.applyEnd,
    )
    const matchesReplyDate = isDateInRange(
      project.replyDate,
      appliedQuery.replyStart,
      appliedQuery.replyEnd,
    )
    const matchesConclusion =
      !appliedQuery.conclusion || project.conclusion === appliedQuery.conclusion
    const matchesDivision = matchesAdministrativeDivision(
      project.division,
      administrativeFilter.value,
    )
    return (
      matchesKeyword &&
      matchesApplyDate &&
      matchesReplyDate &&
      matchesConclusion &&
      matchesDivision
    )
  })
})

const pageCount = computed(() => Math.max(1, Math.ceil(filteredProjects.value.length / pageSize)))
const paginatedProjects = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredProjects.value.slice(start, start + pageSize)
})
const pageNumbers = computed(() => {
  const visibleCount = Math.min(5, pageCount.value)
  const centeredStart = currentPage.value - Math.floor(visibleCount / 2)
  const start = Math.max(1, Math.min(centeredStart, pageCount.value - visibleCount + 1))
  return Array.from({ length: visibleCount }, (_, index) => start + index)
})

const activeProjectCount = computed(
  () => projects.value.filter((project) => project.status === '在建').length,
)

watch(
  [filteredProjects, pageCount],
  () => {
    if (currentPage.value > pageCount.value) currentPage.value = pageCount.value
  },
)

watch(administrativeFilter, () => {
  currentPage.value = 1
})

const applyFilters = () => {
  Object.assign(appliedQuery, draftQuery)
  currentPage.value = 1
}

const resetFilters = () => {
  Object.assign(draftQuery, createEmptyQuery())
  Object.assign(appliedQuery, createEmptyQuery())
  administrativeFilter.value = emptyAdministrativeDivisionFilter()
  currentPage.value = 1
}

const emptyProjectForm = (): RiverProjectForm => ({
  name: '',
  section: '',
  division: '第二师 / 29团 / 5连',
  crossingType: '跨河',
  engineeringType: '',
  status: '待建',
  applicant: '',
  applyDate: '',
  replyDate: '',
  conclusion: '待审',
  documentNo: '',
  licenseName: '',
  countyCode: '',
  riverCode: '',
  shorelineZone: '岸线保护区',
  ownerUnit: '',
  approvalAuthority: '',
  approvalDocumentName: '',
  validityPeriod: '',
  spatialObjectType: '线',
  approvalPdfName: '',
  pointVectorName: '',
  lineVectorName: '',
  polygonVectorName: '',
  completionInspectionStatus: '未开始',
  completionInspectionDate: '',
  patrolRecords: [],
})

const dialogMode = ref<DialogMode>('view')
const dialogOpen = ref(false)
const activeProject = ref<RiverProject | null>(null)
const patrolRecordProject = ref<RiverProject | null>(null)
const dialogTab = ref<DialogTab>('filing')
const formError = ref('')
const projectForm = reactive<RiverProjectForm>(emptyProjectForm())
const uploadedVectorCount = computed(
  () =>
    [
      projectForm.pointVectorName,
      projectForm.lineVectorName,
      projectForm.polygonVectorName,
    ].filter(Boolean).length,
)
const dialogVectorCount = computed(() => {
  const source =
    dialogMode.value === 'view' && activeProject.value
      ? activeProject.value
      : projectForm
  return [source.pointVectorName, source.lineVectorName, source.polygonVectorName].filter(
    Boolean,
  ).length
})

const dialogTitle = computed(() => {
  if (dialogMode.value === 'create') return '新增涉河项目'
  if (dialogMode.value === 'edit') return '编辑涉河项目'
  return '涉河项目详情'
})

const openCreateDialog = () => {
  Object.assign(projectForm, emptyProjectForm())
  activeProject.value = null
  dialogMode.value = 'create'
  dialogTab.value = 'filing'
  formError.value = ''
  dialogOpen.value = true
}

const openViewDialog = (project: RiverProject) => {
  activeProject.value = project
  dialogMode.value = 'view'
  dialogTab.value = 'filing'
  dialogOpen.value = true
}

const openEditDialog = (project: RiverProject) => {
  activeProject.value = project
  const { id: _id, ...formValue } = project
  Object.assign(projectForm, formValue)
  dialogMode.value = 'edit'
  dialogTab.value = 'filing'
  formError.value = ''
  dialogOpen.value = true
}

const openPatrolRecords = (project: RiverProject) => {
  patrolRecordProject.value = project
}

const closePatrolRecords = () => {
  patrolRecordProject.value = null
}

const closeDialog = () => {
  dialogOpen.value = false
  formError.value = ''
}

const handleProjectFileUpload = (
  event: Event,
  field: UploadField,
  objectType?: RiverProject['spatialObjectType'],
) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  projectForm[field] = file.name
  if (objectType) projectForm.spatialObjectType = objectType
}

const clearProjectFile = (field: UploadField) => {
  projectForm[field] = ''
}

const saveProject = () => {
  if (
    !projectForm.name.trim() ||
    !projectForm.licenseName.trim() ||
    !projectForm.section.trim() ||
    !projectForm.ownerUnit.trim()
  ) {
    formError.value = '请填写项目名称、行政许可事项名称、河湖名称和业主单位。'
    dialogTab.value = 'filing'
    return
  }

  projectForm.applicant = projectForm.ownerUnit

  if (dialogMode.value === 'create') {
    projects.value.unshift({
      ...projectForm,
      id: `river-project-${Date.now()}`,
    })
  } else if (dialogMode.value === 'edit' && activeProject.value) {
    const target = projects.value.find((project) => project.id === activeProject.value?.id)
    if (target) Object.assign(target, projectForm)
  }

  closeDialog()
}

const pendingDelete = ref<RiverProject | null>(null)

const requestDelete = (project: RiverProject) => {
  pendingDelete.value = project
}

const confirmDelete = () => {
  if (!pendingDelete.value) return
  const targetId = pendingDelete.value.id
  projects.value = projects.value.filter((project) => project.id !== targetId)
  if (activeProject.value?.id === targetId) closeDialog()
  if (patrolRecordProject.value?.id === targetId) closePatrolRecords()
  pendingDelete.value = null
}

const projectStatusClass = (status: EngineeringStatus) => {
  if (status === '在建') return 'status-building'
  if (status === '已完工') return 'status-completed'
  return 'status-waiting'
}

const conclusionClass = (conclusion: ApprovalConclusion) => {
  if (conclusion === '通过') return 'conclusion-passed'
  if (conclusion === '退回') return 'conclusion-returned'
  return 'conclusion-pending'
}
</script>

<template>
  <section class="river-project-page">
    <div class="river-project-layout">
      <AdministrativeDivisionTree
        v-model="administrativeFilter"
        class="project-division-tree"
        :regions="administrativeRegions"
      />

      <div class="river-project-content">
        <div class="project-directory-card">
          <header class="project-directory-head">
            <div class="project-summary">
              <span class="project-summary-icon"><ApplicationIcon /></span>
              <div>
                <strong>涉河项目台账</strong>
                <small>
                  共 {{ projects.length }} 个项目，在建 {{ activeProjectCount }} 个，筛选
                  {{ filteredProjects.length }} 个，矢量上图
                  {{ projects.filter((project) => project.pointVectorName || project.lineVectorName || project.polygonVectorName).length }}
                  个
                </small>
              </div>
            </div>
            <div class="project-head-actions">
              <button type="button" class="project-button secondary" @click="applyFilters">
                <SearchIcon />
                <span>查询</span>
              </button>
              <button type="button" class="project-button secondary" @click="resetFilters">
                <RefreshIcon />
                <span>重置</span>
              </button>
              <button type="button" class="project-button primary" @click="openCreateDialog">
                <AddIcon />
                <span>新增项目</span>
              </button>
            </div>
          </header>

          <form class="project-filter-grid" @submit.prevent="applyFilters">
            <label class="filter-field project-name-filter">
              <span>项目名称</span>
              <span class="project-input-shell">
                <SearchIcon />
                <input
                  v-model="draftQuery.projectName"
                  type="search"
                  placeholder="请输入项目名称、涉及河段或申请单位"
                />
              </span>
            </label>

            <fieldset class="filter-field date-filter">
              <legend>许可申请时间</legend>
              <div class="date-range">
                <input v-model="draftQuery.applyStart" type="date" aria-label="许可申请开始时间" />
                <em>至</em>
                <input v-model="draftQuery.applyEnd" type="date" aria-label="许可申请结束时间" />
              </div>
            </fieldset>

            <fieldset class="filter-field date-filter">
              <legend>批复时间</legend>
              <div class="date-range">
                <input v-model="draftQuery.replyStart" type="date" aria-label="批复开始时间" />
                <em>至</em>
                <input v-model="draftQuery.replyEnd" type="date" aria-label="批复结束时间" />
              </div>
            </fieldset>

            <label class="filter-field conclusion-filter">
              <span>批复结论</span>
              <select v-model="draftQuery.conclusion">
                <option value="">全部结论</option>
                <option v-for="conclusion in approvalConclusions" :key="conclusion" :value="conclusion">
                  {{ conclusion }}
                </option>
              </select>
            </label>
          </form>

          <div class="project-table-scroll">
            <table class="project-table">
              <colgroup>
                <col style="width: 52px" />
                <col style="width: 260px" />
                <col style="width: 220px" />
                <col style="width: 88px" />
                <col style="width: 108px" />
                <col style="width: 92px" />
                <col style="width: 210px" />
                <col style="width: 120px" />
                <col style="width: 120px" />
                <col style="width: 92px" />
                <col style="width: 168px" />
                <col style="width: 210px" />
              </colgroup>
              <thead>
                <tr>
                  <th class="project-index">序号</th>
                  <th>项目名称</th>
                  <th>项目所在河湖</th>
                  <th>项目类型</th>
                  <th>项目类型小类</th>
                  <th>工程状态</th>
                  <th>业主单位</th>
                  <th>许可申请时间</th>
                  <th>批复时间</th>
                  <th>审批结论</th>
                  <th>审批文号</th>
                  <th class="project-action-column">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(project, index) in paginatedProjects" :key="project.id">
                  <td class="project-index">
                    {{ String((currentPage - 1) * pageSize + index + 1).padStart(2, '0') }}
                  </td>
                  <td>
                    <button type="button" class="project-name-button" @click="openViewDialog(project)">
                      {{ project.name }}
                    </button>
                    <small>
                      {{ formatAdministrativeDivision(project.division) }} · 县级代码
                      {{ project.countyCode }}
                    </small>
                  </td>
                  <td>
                    {{ project.section }}
                    <small>{{ project.riverCode }}</small>
                  </td>
                  <td><span class="crossing-tag">{{ project.crossingType }}</span></td>
                  <td>{{ project.engineeringType }}</td>
                  <td>
                    <span class="status-tag" :class="projectStatusClass(project.status)">
                      {{ project.status }}
                    </span>
                  </td>
                  <td>{{ project.ownerUnit }}</td>
                  <td class="date-cell">{{ project.applyDate || '—' }}</td>
                  <td class="date-cell">{{ project.replyDate || '—' }}</td>
                  <td>
                    <span class="conclusion-tag" :class="conclusionClass(project.conclusion)">
                      {{ project.conclusion }}
                    </span>
                  </td>
                  <td class="document-cell">{{ project.documentNo }}</td>
                  <td class="project-action-column">
                    <div class="project-row-actions">
                      <button type="button" @click="openViewDialog(project)">查看</button>
                      <button type="button" @click="openEditDialog(project)">编辑</button>
                      <button type="button" @click="openPatrolRecords(project)">巡河记录</button>
                      <button type="button" class="danger" @click="requestDelete(project)">删除</button>
                    </div>
                  </td>
                </tr>
                <tr v-if="!paginatedProjects.length">
                  <td colspan="12" class="project-empty">未找到符合当前条件的涉河项目</td>
                </tr>
              </tbody>
            </table>
          </div>

          <footer class="project-directory-foot">
            <span>数据来源：涉河项目许可与建设监管台账</span>
            <div class="project-pagination">
              <span>共 {{ filteredProjects.length }} 条</span>
              <button
                type="button"
                aria-label="上一页"
                :disabled="currentPage === 1"
                @click="currentPage -= 1"
              >
                <ChevronLeftIcon />
              </button>
              <button
                v-for="page in pageNumbers"
                :key="page"
                type="button"
                class="page-number"
                :class="{ active: page === currentPage }"
                @click="currentPage = page"
              >
                {{ page }}
              </button>
              <button
                type="button"
                aria-label="下一页"
                :disabled="currentPage === pageCount"
                @click="currentPage += 1"
              >
                <ChevronRightIcon />
              </button>
            </div>
          </footer>
        </div>
      </div>
    </div>

    <div v-if="dialogOpen" class="project-dialog-backdrop" @click.self="closeDialog">
      <section class="project-dialog app-dialog" role="dialog" aria-modal="true" :aria-label="dialogTitle">
        <header class="project-dialog-head">
          <div>
            <span>{{ dialogMode === 'view' ? '涉河项目全流程档案' : '项目备案与审批档案登记' }}</span>
            <h2>{{ dialogTitle }}</h2>
          </div>
          <button type="button" aria-label="关闭" @click="closeDialog"><CloseIcon /></button>
        </header>

        <nav class="project-dialog-tabs" role="tablist" aria-label="涉河项目档案分区">
          <button
            v-for="tab in dialogTabs"
            :key="tab.key"
            type="button"
            role="tab"
            :aria-selected="dialogTab === tab.key"
            :class="{ active: dialogTab === tab.key }"
            @click="dialogTab = tab.key"
          >
            {{ tab.label }}
            <i v-if="tab.key === 'vector'">{{ dialogVectorCount }}</i>
          </button>
        </nav>

        <template v-if="dialogMode === 'view' && activeProject">
          <div v-if="dialogTab === 'filing'" class="project-detail-grid">
            <div class="wide">
              <span>项目名称</span>
              <strong>{{ activeProject.name }}</strong>
            </div>
            <div class="wide">
              <span>行政许可事项名称</span>
              <strong>{{ activeProject.licenseName }}</strong>
            </div>
            <div>
              <span>项目类型</span>
              <strong>{{ activeProject.crossingType }}</strong>
            </div>
            <div>
              <span>项目类型小类</span>
              <strong>{{ activeProject.engineeringType }}</strong>
            </div>
            <div>
              <span>项目所在县级行政区代码</span>
              <strong>{{ activeProject.countyCode }}</strong>
            </div>
            <div>
              <span>项目所在河湖名称</span>
              <strong>{{ activeProject.section }}</strong>
            </div>
            <div>
              <span>项目所在河湖代码</span>
              <strong>{{ activeProject.riverCode }}</strong>
            </div>
            <div>
              <span>项目所在岸线功能分区</span>
              <strong>{{ activeProject.shorelineZone }}</strong>
            </div>
            <div class="wide">
              <span>业主单位</span>
              <strong>{{ activeProject.ownerUnit }}</strong>
            </div>
            <div>
              <span>审批单位</span>
              <strong>{{ activeProject.approvalAuthority }}</strong>
            </div>
            <div>
              <span>批复文件名称</span>
              <strong>{{ activeProject.approvalDocumentName }}</strong>
            </div>
            <div>
              <span>审批文号</span>
              <strong>{{ activeProject.documentNo }}</strong>
            </div>
            <div>
              <span>批复时间</span>
              <strong>{{ activeProject.replyDate || '—' }}</strong>
            </div>
            <div>
              <span>批文有效时限</span>
              <strong>{{ activeProject.validityPeriod }}</strong>
            </div>
            <div>
              <span>空间对象类型</span>
              <strong>{{ activeProject.spatialObjectType }}</strong>
            </div>
            <div>
              <span>工程状态</span>
              <strong>{{ activeProject.status }}</strong>
            </div>
            <div>
              <span>竣工核验状态</span>
              <strong>{{ activeProject.completionInspectionStatus }}</strong>
            </div>
            <div>
              <span>竣工核验时间</span>
              <strong>{{ activeProject.completionInspectionDate || '—' }}</strong>
            </div>
            <div>
              <span>行政区划</span>
              <strong>{{ formatAdministrativeDivision(activeProject.division) }}</strong>
            </div>
          </div>

          <div v-else-if="dialogTab === 'approval'" class="project-dialog-body">
            <div class="project-file-summary" :class="{ 'is-ready': activeProject.approvalPdfName }">
              <span><FileIcon /></span>
              <div>
                <strong>审批文件 PDF</strong>
                <small>
                  {{ activeProject.approvalPdfName || '暂未上传流域或水行政主管部门审批、许可文件' }}
                </small>
              </div>
              <i>{{ activeProject.approvalPdfName ? '已归档' : '待上传' }}</i>
            </div>
            <div class="project-detail-grid project-dialog-body-grid">
              <div>
                <span>审批单位</span>
                <strong>{{ activeProject.approvalAuthority }}</strong>
              </div>
              <div>
                <span>审批文号</span>
                <strong>{{ activeProject.documentNo }}</strong>
              </div>
              <div class="wide">
                <span>批复文件名称</span>
                <strong>{{ activeProject.approvalDocumentName }}</strong>
              </div>
              <div>
                <span>批复时间</span>
                <strong>{{ activeProject.replyDate || '—' }}</strong>
              </div>
              <div>
                <span>批文有效时限</span>
                <strong>{{ activeProject.validityPeriod }}</strong>
              </div>
            </div>
          </div>

          <div v-else-if="dialogTab === 'vector'" class="project-dialog-body">
            <div class="project-vector-state">
              <div
                v-for="item in [
                  { label: '点矢量文件', name: activeProject.pointVectorName, type: '点' },
                  { label: '线矢量文件', name: activeProject.lineVectorName, type: '线' },
                  { label: '面矢量文件', name: activeProject.polygonVectorName, type: '面' },
                ]"
                :key="item.type"
                :class="{ 'is-ready': item.name }"
              >
                <span>{{ item.type }}</span>
                <div>
                  <strong>{{ item.label }}</strong>
                  <small>{{ item.name || '未上传' }}</small>
                </div>
                <i>{{ item.name ? '已上图' : '待上传' }}</i>
              </div>
            </div>
            <div class="project-vector-map">
              <img :src="satelliteImage" alt="涉河项目矢量数据自动上图预览" />
              <div class="project-vector-map-shade"></div>
              <svg viewBox="0 0 640 280" preserveAspectRatio="none" aria-hidden="true">
                <polygon
                  v-if="activeProject.polygonVectorName"
                  points="205,188 282,120 390,137 440,211 360,247 258,237"
                />
                <path
                  v-if="activeProject.lineVectorName"
                  d="M 118 222 C 208 195, 263 145, 350 151 C 435 157, 492 112, 575 74"
                />
              </svg>
              <i
                v-if="activeProject.pointVectorName"
                class="project-vector-map-point"
                aria-label="点矢量数据位置"
              ></i>
              <span class="project-vector-map-tip">
                <MapIcon />
                已加载 {{ [
                  activeProject.pointVectorName,
                  activeProject.lineVectorName,
                  activeProject.polygonVectorName,
                ].filter(Boolean).length }} 类矢量数据
              </span>
            </div>
          </div>

        </template>

        <form
          v-else
          id="project-edit-form"
          class="project-form"
          @submit.prevent="saveProject"
        >
          <p v-if="formError" class="project-form-error">{{ formError }}</p>

          <div v-show="dialogTab === 'filing'" class="project-form-section">
            <div class="project-form-grid">
              <label class="wide">
                <span>项目名称 <b>*</b></span>
                <input v-model="projectForm.name" type="text" placeholder="请输入项目名称" />
              </label>
              <label class="wide">
                <span>行政许可事项名称 <b>*</b></span>
                <input v-model="projectForm.licenseName" type="text" placeholder="请输入行政许可事项名称" />
              </label>
              <label>
                <span>项目类型</span>
                <select v-model="projectForm.crossingType">
                  <option v-for="crossingType in crossingTypes" :key="crossingType">
                    {{ crossingType }}
                  </option>
                </select>
              </label>
              <label>
                <span>项目类型小类</span>
                <input v-model="projectForm.engineeringType" type="text" placeholder="如桥梁、护岸、管道" />
              </label>
              <label>
                <span>项目所在县级行政区代码</span>
                <input v-model="projectForm.countyCode" type="text" placeholder="如 659001" />
              </label>
              <label>
                <span>行政区划</span>
                <input v-model="projectForm.division" type="text" placeholder="第八师 / 143团 / 3连" />
              </label>
              <label>
                <span>项目所在河湖名称 <b>*</b></span>
                <input v-model="projectForm.section" type="text" placeholder="请输入河流、河段或湖泊名称" />
              </label>
              <label>
                <span>项目所在河湖代码</span>
                <input v-model="projectForm.riverCode" type="text" placeholder="如 BT-RS-659001-01" />
              </label>
              <label>
                <span>项目所在岸线功能分区</span>
                <select v-model="projectForm.shorelineZone">
                  <option v-for="zone in shorelineZones" :key="zone">{{ zone }}</option>
                </select>
              </label>
              <label>
                <span>空间对象类型</span>
                <select v-model="projectForm.spatialObjectType">
                  <option v-for="type in spatialObjectTypes" :key="type">{{ type }}</option>
                </select>
              </label>
              <label class="wide">
                <span>业主单位 <b>*</b></span>
                <input v-model="projectForm.ownerUnit" type="text" placeholder="请输入业主单位" />
              </label>
              <label>
                <span>审批单位</span>
                <input v-model="projectForm.approvalAuthority" type="text" placeholder="请输入审批单位" />
              </label>
              <label>
                <span>批复文件名称</span>
                <input v-model="projectForm.approvalDocumentName" type="text" placeholder="请输入批复文件名称" />
              </label>
              <label>
                <span>审批文号</span>
                <input v-model="projectForm.documentNo" type="text" placeholder="请输入审批文号" />
              </label>
              <label>
                <span>批复时间</span>
                <input v-model="projectForm.replyDate" type="date" />
              </label>
              <label>
                <span>批文有效时限</span>
                <input v-model="projectForm.validityPeriod" type="text" placeholder="批复后 5 年" />
              </label>
              <label>
                <span>工程状态</span>
                <select v-model="projectForm.status">
                  <option v-for="status in engineeringStatuses" :key="status">{{ status }}</option>
                </select>
              </label>
              <label>
                <span>审批结论</span>
                <select v-model="projectForm.conclusion">
                  <option v-for="conclusion in approvalConclusions" :key="conclusion">
                    {{ conclusion }}
                  </option>
                </select>
              </label>
              <label>
                <span>备案时间</span>
                <input v-model="projectForm.applyDate" type="date" />
              </label>
              <label>
                <span>竣工核验状态</span>
                <select v-model="projectForm.completionInspectionStatus">
                  <option v-for="status in ['未开始', '待核验', '已完成']" :key="status">
                    {{ status }}
                  </option>
                </select>
              </label>
              <label>
                <span>竣工核验时间</span>
                <input v-model="projectForm.completionInspectionDate" type="date" />
              </label>
            </div>
          </div>

          <div v-show="dialogTab === 'approval'" class="project-form-section">
            <div class="project-upload-card" :class="{ 'is-ready': projectForm.approvalPdfName }">
              <span><FileIcon /></span>
              <div>
                <strong>审批文件 PDF</strong>
                <small>
                  {{ projectForm.approvalPdfName || '流域或水行政主管部门涉河建设项目审批、许可文件，仅支持 PDF' }}
                </small>
              </div>
              <label>
                <UploadIcon />
                {{ projectForm.approvalPdfName ? '替换文件' : '上传 PDF' }}
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  @change="handleProjectFileUpload($event, 'approvalPdfName')"
                />
              </label>
              <button
                v-if="projectForm.approvalPdfName"
                type="button"
                aria-label="删除审批文件"
                @click="clearProjectFile('approvalPdfName')"
              >
                <CloseIcon />
              </button>
            </div>
            <div class="project-upload-meta">
              <span>审批单位</span>
              <strong>{{ projectForm.approvalAuthority || '待填写' }}</strong>
              <span>审批文号</span>
              <strong>{{ projectForm.documentNo || '待填写' }}</strong>
              <span>有效时限</span>
              <strong>{{ projectForm.validityPeriod || '待填写' }}</strong>
            </div>
          </div>

          <div v-show="dialogTab === 'vector'" class="project-form-section">
            <div class="project-vector-uploads">
              <div
                v-for="item in [
                  { label: '点矢量文件', field: 'pointVectorName', type: '点', accept: '.geojson,.json,.kml,.kmz,.zip' },
                  { label: '线矢量文件', field: 'lineVectorName', type: '线', accept: '.geojson,.json,.kml,.kmz,.zip' },
                  { label: '面矢量文件', field: 'polygonVectorName', type: '面', accept: '.geojson,.json,.kml,.kmz,.zip' },
                ]"
                :key="item.type"
                class="project-upload-card"
                :class="{ 'is-ready': projectForm[item.field as UploadField] }"
              >
                <span>{{ item.type }}</span>
                <div>
                  <strong>{{ item.label }}</strong>
                  <small>{{ projectForm[item.field as UploadField] || '支持 SHP、GeoJSON、KML、KMZ' }}</small>
                </div>
                <label>
                  <UploadIcon />
                  {{ projectForm[item.field as UploadField] ? '替换' : '上传' }}
                  <input
                    type="file"
                    :accept="item.accept"
                    @change="handleProjectFileUpload($event, item.field as UploadField, item.type as RiverProject['spatialObjectType'])"
                  />
                </label>
                <button
                  v-if="projectForm[item.field as UploadField]"
                  type="button"
                  :aria-label="`删除${item.label}`"
                  @click="clearProjectFile(item.field as UploadField)"
                >
                  <CloseIcon />
                </button>
              </div>
            </div>

            <div class="project-vector-map is-editable">
              <img :src="satelliteImage" alt="矢量数据自动上图预览" />
              <div class="project-vector-map-shade"></div>
              <svg viewBox="0 0 640 280" preserveAspectRatio="none" aria-hidden="true">
                <polygon
                  v-if="projectForm.polygonVectorName"
                  points="205,188 282,120 390,137 440,211 360,247 258,237"
                />
                <path
                  v-if="projectForm.lineVectorName"
                  d="M 118 222 C 208 195, 263 145, 350 151 C 435 157, 492 112, 575 74"
                />
              </svg>
              <i v-if="projectForm.pointVectorName" class="project-vector-map-point"></i>
              <span class="project-vector-map-tip">
                <MapIcon />
                {{ uploadedVectorCount ? `已自动上图 ${uploadedVectorCount} 类矢量数据` : '上传矢量文件后自动上图' }}
              </span>
            </div>
          </div>

        </form>

        <footer class="project-dialog-foot">
          <button type="button" class="project-button secondary" @click="closeDialog">
            {{ dialogMode === 'view' ? '关闭' : '取消' }}
          </button>
          <button
            v-if="dialogMode !== 'view'"
            type="button"
            class="project-button primary"
            @click="saveProject"
          >
            保存
          </button>
        </footer>
      </section>
    </div>

    <div
      v-if="patrolRecordProject"
      class="project-dialog-backdrop"
      @click.self="closePatrolRecords"
    >
      <section
        class="project-patrol-dialog app-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="巡河记录"
      >
        <header class="project-patrol-dialog-head">
          <div class="project-patrol-dialog-title">
            <span><TimeIcon />巡河记录</span>
            <h2>{{ patrolRecordProject.name }}</h2>
            <p>
              {{ formatAdministrativeDivision(patrolRecordProject.division) }} ·
              {{ patrolRecordProject.section }}
            </p>
          </div>
          <div class="project-patrol-dialog-meta">
            <span>共 {{ patrolRecordProject.patrolRecords.length }} 条记录</span>
            <button type="button" aria-label="关闭巡河记录" @click="closePatrolRecords">
              <CloseIcon />
            </button>
          </div>
        </header>

        <div class="project-patrol-dialog-body">
          <div v-if="patrolRecordProject.patrolRecords.length" class="project-patrol-table-wrap">
            <table class="project-patrol-table">
              <colgroup>
                <col style="width: 150px" />
                <col style="width: 130px" />
                <col style="width: 110px" />
                <col />
              </colgroup>
              <thead>
                <tr>
                  <th>巡查项目</th>
                  <th>巡查时间</th>
                  <th>巡查人</th>
                  <th>巡河情况说明</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="record in patrolRecordProject.patrolRecords"
                  :key="record.id"
                >
                  <td>
                    <span
                      class="project-patrol-category"
                      :class="record.category === '建设期巡河' ? 'is-construction' : 'is-flood'"
                    >
                      {{ record.category }}
                    </span>
                  </td>
                  <td class="project-patrol-time">{{ record.patrolTime }}</td>
                  <td>{{ record.patroller }}</td>
                  <td class="project-patrol-description">{{ record.description }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="project-patrol-empty">
            <TimeIcon />
            <strong>暂无巡河记录</strong>
            <span>项目开工并开展巡河后，记录将在这里统一展示。</span>
          </div>
        </div>

        <footer class="project-dialog-foot">
          <button type="button" class="project-button secondary" @click="closePatrolRecords">
            关闭
          </button>
        </footer>
      </section>
    </div>

    <div v-if="pendingDelete" class="project-dialog-backdrop" @click.self="pendingDelete = null">
      <section class="project-confirm-dialog app-dialog" role="alertdialog" aria-modal="true" aria-label="删除涉河项目">
        <h2>确认删除该项目？</h2>
        <p>{{ pendingDelete.name }}</p>
        <div class="project-confirm-actions">
          <button type="button" class="project-button secondary" @click="pendingDelete = null">取消</button>
          <button type="button" class="project-button danger" @click="confirmDelete">删除</button>
        </div>
      </section>
    </div>
  </section>
</template>

<style scoped>
.river-project-page {
  min-height: 100%;
  padding: 14px;
  background:
    linear-gradient(90deg, rgba(0, 103, 125, 0.018) 1px, transparent 1px),
    linear-gradient(rgba(0, 103, 125, 0.018) 1px, transparent 1px),
    #eaf1f4;
  background-size: 22px 22px;
}

.river-project-layout {
  display: grid;
  grid-template-columns: 232px minmax(0, 1fr);
  align-items: start;
  gap: 12px;
}

.project-division-tree {
  position: sticky;
  top: 0;
  height: calc(100vh - 118px);
  min-height: 560px;
  max-height: 920px;
}

.river-project-content {
  min-width: 0;
}

.project-directory-card {
  display: flex;
  min-width: 0;
  min-height: calc(100vh - 118px);
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #d7e5ec;
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 5px 18px rgba(20, 55, 67, 0.045);
}

.project-directory-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 14px;
  border-bottom: 1px solid #d7e5ec;
}

.project-summary {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 10px;
}

.project-summary-icon {
  display: grid;
  flex: 0 0 34px;
  width: 34px;
  height: 34px;
  place-items: center;
  border-radius: 4px;
  color: var(--water-primary);
  background: #eaf5f8;
  font-size: 18px;
}

.project-summary > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.project-summary strong {
  color: #223940;
  font-size: 15px;
  font-weight: 700;
}

.project-summary small {
  overflow: hidden;
  color: #708188;
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-head-actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 8px;
}

.project-button {
  display: inline-flex;
  height: 34px;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}

.project-button svg {
  font-size: 15px;
}

.project-button.secondary {
  border-color: #c7d5dc;
  color: #40545c;
  background: #f7fbfc;
}

.project-button.secondary:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
  background: #fff;
}

.project-button.primary {
  border-color: var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.project-button.primary:hover {
  border-color: var(--water-primary-hover);
  background: var(--water-primary-hover);
}

.project-button.danger {
  border-color: #d85d5d;
  color: #fff;
  background: #c94343;
}

.project-filter-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  padding: 12px 14px 14px;
  border-bottom: 1px solid #d7e5ec;
  background: #f8fbfc;
}

.filter-field {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding: 0;
  border: 0;
}

.filter-field > span:first-child,
.filter-field legend {
  padding: 0;
  color: #5c7078;
  font-size: 12px;
  font-weight: 600;
}

.project-name-filter,
.date-filter {
  grid-column: span 2;
}

.project-input-shell {
  display: flex;
  height: 34px;
  align-items: center;
  gap: 7px;
  padding: 0 9px;
  border: 1px solid #c7d5dc;
  border-radius: 4px;
  color: #8a9ba2;
  background: #fff;
}

.project-input-shell:focus-within {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
}

.project-input-shell svg {
  flex: 0 0 16px;
  font-size: 16px;
}

.project-input-shell input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  color: #2f4249;
  background: transparent;
  font-size: 13px;
}

.date-range {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 6px;
}

.date-range input,
.conclusion-filter select {
  width: 100%;
  height: 34px;
  min-width: 0;
  padding: 0 8px;
  border: 1px solid #c7d5dc;
  border-radius: 4px;
  outline: 0;
  color: #31464e;
  background: #fff;
  font-size: 12px;
}

.date-range input:focus,
.conclusion-filter select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
}

.date-range em {
  color: #87979e;
  font-size: 11px;
  font-style: normal;
}

.conclusion-filter {
  align-self: end;
}

.project-table-scroll {
  flex: 1;
  min-height: 390px;
  overflow: auto;
}

.project-table {
  width: 100%;
  min-width: 1688px;
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
}

.project-table th {
  position: sticky;
  top: 0;
  z-index: 2;
  height: 48px;
  padding: 0 10px;
  border-bottom: 1px solid #cddce3;
  color: #50656d;
  background: #eaf5f8;
  font-size: 13px;
  font-weight: 650;
  line-height: 1.3;
  text-align: left;
}

.project-table td {
  height: 62px;
  padding: 8px 10px;
  border-bottom: 1px solid #dce7ec;
  color: #2f4249;
  background: #fff;
  font-size: 13px;
  line-height: 1.45;
  vertical-align: middle;
}

.project-table tbody tr:hover td {
  background: #f4fafb;
}

.project-table th.project-action-column,
.project-table td.project-action-column {
  position: sticky;
  right: 0;
  border-left: 1px solid #dce7ec;
  background: #fff;
  box-shadow: -7px 0 10px rgba(33, 66, 77, 0.045);
}

.project-table th.project-action-column {
  top: 0;
  z-index: 5;
  background: #eaf5f8;
}

.project-table td.project-action-column {
  z-index: 3;
}

.project-table tbody tr:hover td.project-action-column {
  background: #f4fafb;
}

.project-index {
  color: #83949a !important;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 11px !important;
  text-align: center !important;
}

.project-name-button {
  display: block;
  max-width: 100%;
  padding: 0;
  overflow: hidden;
  border: 0;
  color: #183c47;
  background: transparent;
  font-size: 13px;
  font-weight: 650;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-name-button:hover {
  color: var(--water-primary);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.project-table td > small {
  display: block;
  margin-top: 3px;
  overflow: hidden;
  color: #83939a;
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.crossing-tag,
.status-tag,
.conclusion-tag {
  display: inline-flex;
  min-height: 24px;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 650;
  white-space: nowrap;
}

.crossing-tag {
  color: #17627a;
  background: #e7f4f7;
}

.status-building {
  color: #17627a;
  background: #e2f3f6;
}

.status-waiting {
  color: #9a6815;
  background: #fff4dc;
}

.status-completed {
  color: #23794e;
  background: #e6f6ed;
}

.conclusion-passed {
  color: #23794e;
  background: #e9f7ef;
}

.conclusion-pending {
  color: #9a6815;
  background: #fff4dc;
}

.conclusion-returned {
  color: #b13f3f;
  background: #fdeeee;
}

.date-cell,
.document-cell {
  color: #566a72;
  font-family: "Cascadia Mono", "Consolas", "Microsoft YaHei", monospace;
  font-size: 11px;
}

.project-row-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.project-row-actions button {
  padding: 2px 0;
  border: 0;
  color: var(--water-primary);
  background: transparent;
  font-size: 12px;
  white-space: nowrap;
}

.project-row-actions button:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.project-row-actions button.danger {
  color: #b13f3f;
}

.project-empty {
  height: 180px !important;
  color: #829299 !important;
  text-align: center;
}

.project-directory-foot {
  display: flex;
  min-height: 48px;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 8px 14px;
  border-top: 1px solid #d7e5ec;
  color: #778a91;
  background: #f8fbfc;
  font-size: 11px;
}

.project-pagination {
  display: flex;
  align-items: center;
  gap: 5px;
}

.project-pagination button {
  display: grid;
  min-width: 30px;
  height: 30px;
  padding: 0 7px;
  place-items: center;
  border: 1px solid #cbd9df;
  border-radius: 4px;
  color: #52676f;
  background: #fff;
  font-size: 11px;
}

.project-pagination button:hover:not(:disabled) {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

.project-pagination button:disabled {
  color: #a8b4b9;
  background: #f4f7f8;
}

.project-pagination button.page-number.active {
  border-color: var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.project-dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  padding: 28px;
  place-items: center;
  background: rgba(16, 36, 42, 0.38);
}

.project-dialog,
.project-patrol-dialog,
.project-confirm-dialog {
  width: min(960px, calc(100vw - 48px));
  max-height: calc(100vh - 56px);
  overflow: auto;
  border: 1px solid #cddce3;
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 20px 55px rgba(17, 49, 59, 0.22);
}

.project-patrol-dialog {
  width: min(860px, calc(100vw - 48px));
}

.project-confirm-dialog {
  width: min(430px, calc(100vw - 48px));
  padding: 22px;
}

.project-dialog-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 18px;
  border-bottom: 1px solid #d7e5ec;
  background: #f4f9fa;
}

.project-dialog-head span {
  color: var(--water-primary);
  font-size: 11px;
  font-weight: 650;
}

.project-dialog-head h2,
.project-confirm-dialog h2 {
  margin: 4px 0 0;
  color: #1f373f;
  font-size: 18px;
}

.project-dialog-head button {
  display: grid;
  width: 30px;
  height: 30px;
  place-items: center;
  border: 1px solid #cbd9df;
  border-radius: 4px;
  color: #5d7078;
  background: #fff;
}

.project-patrol-dialog-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  padding: 16px 18px;
  border-bottom: 1px solid #d7e5ec;
  background:
    linear-gradient(105deg, rgba(0, 103, 125, 0.06), transparent 62%),
    #f4f9fa;
}

.project-patrol-dialog-title {
  min-width: 0;
}

.project-patrol-dialog-title > span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--water-primary);
  font-size: 11px;
  font-weight: 700;
}

.project-patrol-dialog-title h2 {
  margin: 5px 0 0;
  color: #1f373f;
  font-size: 18px;
}

.project-patrol-dialog-title p {
  margin: 5px 0 0;
  color: #75888f;
  font-size: 11px;
}

.project-patrol-dialog-meta {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 10px;
}

.project-patrol-dialog-meta > span {
  padding: 4px 8px;
  border: 1px solid #c8dde2;
  border-radius: 3px;
  color: #42616a;
  background: #fff;
  font-size: 10px;
  white-space: nowrap;
}

.project-patrol-dialog-meta > button {
  display: grid;
  width: 30px;
  height: 30px;
  place-items: center;
  border: 1px solid #cbd9df;
  border-radius: 4px;
  color: #5d7078;
  background: #fff;
}

.project-patrol-dialog-body {
  min-height: 250px;
  padding: 18px;
}

.project-patrol-table-wrap {
  overflow: auto;
  border: 1px solid #d2e0e5;
  border-radius: 4px;
}

.project-patrol-table {
  width: 100%;
  min-width: 700px;
  border-collapse: collapse;
  table-layout: fixed;
}

.project-patrol-table th,
.project-patrol-table td {
  padding: 11px 12px;
  border-bottom: 1px solid #e1eaed;
  text-align: left;
  vertical-align: middle;
}

.project-patrol-table th {
  color: #526970;
  background: #f5f9fa;
  font-size: 11px;
  font-weight: 650;
}

.project-patrol-table td {
  color: #3c545c;
  background: #fff;
  font-size: 12px;
}

.project-patrol-table tbody tr:last-child td {
  border-bottom: 0;
}

.project-patrol-table tbody tr:hover td {
  background: #f8fbfc;
}

.project-patrol-category {
  display: inline-flex;
  padding: 3px 7px;
  border-radius: 3px;
  font-size: 10px;
  font-weight: 650;
}

.project-patrol-category.is-construction {
  color: #1f6f80;
  background: #e8f4f6;
}

.project-patrol-category.is-flood {
  color: #8a681e;
  background: #fff3db;
}

.project-patrol-time {
  color: #536b73 !important;
  font-family: "Cascadia Mono", "Consolas", "Microsoft YaHei", monospace;
  font-size: 11px !important;
}

.project-patrol-description {
  line-height: 1.65;
  white-space: normal;
}

.project-patrol-empty {
  display: flex;
  min-height: 214px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 7px;
  border: 1px dashed #cddce1;
  border-radius: 4px;
  color: #82949a;
  background: #f9fcfc;
}

.project-patrol-empty svg {
  color: #6c9aa4;
  font-size: 25px;
}

.project-patrol-empty strong {
  color: #4d646c;
  font-size: 13px;
}

.project-patrol-empty span {
  font-size: 11px;
}

.project-dialog-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 18px;
  border-bottom: 1px solid #d7e5ec;
  background: #fbfdfe;
}

.project-dialog-tabs button {
  position: relative;
  display: inline-flex;
  height: 42px;
  align-items: center;
  gap: 6px;
  padding: 0 13px;
  border: 0;
  color: #60757c;
  background: transparent;
  font-size: 12px;
  font-weight: 600;
}

.project-dialog-tabs button::after {
  position: absolute;
  right: 10px;
  bottom: 0;
  left: 10px;
  height: 2px;
  background: transparent;
  content: "";
}

.project-dialog-tabs button.active {
  color: var(--water-primary);
}

.project-dialog-tabs button.active::after {
  background: var(--water-primary);
}

.project-dialog-tabs button i {
  display: grid;
  min-width: 17px;
  height: 17px;
  place-items: center;
  padding: 0 4px;
  border-radius: 9px;
  color: #fff;
  background: #79aeba;
  font-size: 10px;
  font-style: normal;
}

.project-detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  padding: 18px;
}

.project-detail-grid > div,
.project-form-grid > label,
.project-supervision-form-grid label {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 5px;
}

.project-detail-grid .wide,
.project-form-grid .wide,
.project-supervision-form-grid .wide,
.project-form-error {
  grid-column: 1 / -1;
}

.project-detail-grid span,
.project-form label > span {
  color: #708188;
  font-size: 11px;
}

.project-form label > span b {
  color: #d24f4f;
  font-weight: 600;
}

.project-detail-grid strong {
  color: #2a4149;
  font-size: 13px;
  font-weight: 600;
}

.project-form {
  padding: 0;
}

.project-form-section {
  padding: 18px;
}

.project-form-grid,
.project-supervision-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.project-form-error {
  margin: 14px 18px 0;
  padding: 8px 10px;
  border: 1px solid #efcaca;
  border-radius: 4px;
  color: #b13f3f;
  background: #fff5f5;
  font-size: 12px;
}

.project-form input,
.project-form select,
.project-form textarea {
  width: 100%;
  height: 36px;
  padding: 0 9px;
  border: 1px solid #c7d5dc;
  border-radius: 4px;
  outline: 0;
  color: #2f4249;
  background: #fff;
  font-size: 13px;
}

.project-form textarea {
  height: auto;
  min-height: 74px;
  padding: 8px 9px;
  resize: vertical;
  line-height: 1.55;
}

.project-form input:focus,
.project-form select:focus,
.project-form textarea:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
}

.project-dialog-body {
  padding: 18px;
}

.project-dialog-body-grid {
  padding: 14px 0 0;
}

.project-file-summary,
.project-upload-card {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 11px;
  padding: 12px;
  border: 1px dashed #bfd1d7;
  border-radius: 4px;
  background: #f9fcfc;
}

.project-file-summary.is-ready,
.project-upload-card.is-ready {
  border-style: solid;
  border-color: #a9cfbd;
  background: #f3faf6;
}

.project-file-summary > span,
.project-upload-card > span {
  display: grid;
  flex: 0 0 34px;
  width: 34px;
  height: 34px;
  place-items: center;
  border-radius: 4px;
  color: #0c7387;
  background: #e8f4f6;
  font-size: 17px;
  font-weight: 700;
}

.project-file-summary > div,
.project-upload-card > div {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 3px;
}

.project-file-summary strong,
.project-upload-card strong {
  overflow: hidden;
  color: #274149;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-file-summary small,
.project-upload-card small {
  overflow: hidden;
  color: #748a91;
  font-size: 11px;
  line-height: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-file-summary > i {
  flex: 0 0 auto;
  padding: 3px 7px;
  border-radius: 3px;
  color: #8a681e;
  background: #fff3db;
  font-size: 10px;
  font-style: normal;
}

.project-file-summary.is-ready > i {
  color: #28764f;
  background: #e8f5ed;
}

.project-upload-card > label {
  display: inline-flex;
  flex: 0 0 auto;
  height: 30px;
  align-items: center;
  gap: 5px;
  padding: 0 9px;
  border: 1px solid #83b5bf;
  border-radius: 4px;
  color: #096b7e;
  background: #fff;
  font-size: 11px;
  cursor: pointer;
}

.project-upload-card > label input {
  display: none;
}

.project-upload-card > button {
  display: grid;
  flex: 0 0 28px;
  width: 28px;
  height: 28px;
  place-items: center;
  padding: 0;
  border: 1px solid #d0dde1;
  border-radius: 4px;
  color: #82949a;
  background: #fff;
}

.project-upload-meta {
  display: grid;
  grid-template-columns: 90px minmax(0, 1fr) 90px minmax(0, 1fr) 90px minmax(0, 1fr);
  gap: 9px 12px;
  margin-top: 14px;
  padding: 12px;
  border: 1px solid #dbe7eb;
  border-radius: 4px;
  background: #fbfdfe;
}

.project-upload-meta span {
  color: #768a91;
  font-size: 11px;
}

.project-upload-meta strong {
  overflow: hidden;
  color: #304951;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-vector-uploads,
.project-vector-state {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.project-vector-state > div {
  display: grid;
  min-width: 0;
  grid-template-columns: 29px minmax(0, 1fr);
  gap: 3px 8px;
  padding: 11px;
  border: 1px solid #d4e2e6;
  border-radius: 4px;
  background: #f9fcfc;
}

.project-vector-state > div > span {
  display: grid;
  grid-row: 1 / span 2;
  width: 29px;
  height: 29px;
  place-items: center;
  border-radius: 3px;
  color: #177588;
  background: #e7f4f6;
  font-size: 11px;
  font-weight: 700;
}

.project-vector-state > div > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.project-vector-state strong {
  color: #304951;
  font-size: 11px;
}

.project-vector-state small {
  overflow: hidden;
  color: #82949a;
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-vector-state i {
  grid-column: 2;
  color: #8d691d;
  font-size: 10px;
  font-style: normal;
}

.project-vector-state > div.is-ready {
  border-color: #b7d8c7;
  background: #f5faf7;
}

.project-vector-state > div.is-ready i {
  color: #2d7952;
}

.project-vector-map {
  position: relative;
  height: 280px;
  margin-top: 12px;
  overflow: hidden;
  border: 1px solid #c9d9dd;
  border-radius: 4px;
  background: #dbe7e7;
}

.project-vector-map > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.project-vector-map-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(12, 66, 78, 0.03), rgba(12, 66, 78, 0.16));
  pointer-events: none;
}

.project-vector-map > svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.project-vector-map > svg polygon {
  fill: rgba(19, 164, 184, 0.29);
  stroke: #17a3b7;
  stroke-width: 3;
}

.project-vector-map > svg path {
  fill: none;
  stroke: #f4a62b;
  stroke-width: 4;
  stroke-linecap: round;
  filter: drop-shadow(0 2px 3px rgba(70, 43, 4, 0.3));
}

.project-vector-map-point {
  position: absolute;
  top: 48%;
  left: 53%;
  width: 14px;
  height: 14px;
  border: 3px solid #fff;
  border-radius: 50%;
  background: #e44e5f;
  box-shadow: 0 3px 8px rgba(51, 15, 21, 0.36);
}

.project-vector-map-tip {
  position: absolute;
  bottom: 10px;
  left: 10px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 8px;
  border-radius: 3px;
  color: #31525a;
  background: rgba(255, 255, 255, 0.93);
  box-shadow: 0 2px 7px rgba(25, 55, 65, 0.13);
  font-size: 11px;
}

.project-supervision-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.project-supervision-grid article,
.project-supervision-form-grid article {
  padding: 13px;
  border: 1px solid #d7e4e8;
  border-radius: 4px;
  background: #fbfdfe;
}

.project-supervision-grid article.wide,
.project-supervision-form-grid article.wide {
  grid-column: 1 / -1;
}

.project-supervision-grid header,
.project-supervision-form-grid header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 9px;
  padding-bottom: 9px;
  border-bottom: 1px solid #e3ecef;
}

.project-supervision-grid header span,
.project-supervision-form-grid header span {
  color: #29444c;
  font-size: 13px;
  font-weight: 700;
}

.project-supervision-grid header i,
.project-supervision-form-grid header i {
  padding: 2px 6px;
  border-radius: 3px;
  color: #86641c;
  background: #fff2da;
  font-size: 10px;
  font-style: normal;
}

.project-supervision-grid article > strong {
  display: block;
  margin-top: 10px;
  color: #30535c;
  font-size: 12px;
}

.project-supervision-grid article > p {
  margin: 6px 0 0;
  color: #6f858c;
  font-size: 11px;
  line-height: 18px;
}

.project-supervision-form-grid article {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.project-supervision-form-grid article > header,
.project-supervision-form-grid article > .wide {
  grid-column: 1 / -1;
}

.project-supervision-flood-grid {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.project-flood-plan-upload {
  grid-column: 1 / -1;
}

.project-dialog-foot,
.project-confirm-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 18px;
  border-top: 1px solid #d7e5ec;
  background: #f8fbfc;
}

.project-confirm-dialog h2 {
  margin: 0;
}

.project-confirm-dialog p {
  margin: 12px 0 20px;
  color: #50656d;
  font-size: 13px;
  line-height: 1.6;
}

.project-confirm-actions {
  padding: 12px 0 0;
}

@media (max-width: 1180px) {
  .river-project-layout {
    grid-template-columns: 210px minmax(0, 1fr);
  }

  .project-filter-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 860px) {
  .river-project-page {
    padding: 10px;
  }

  .river-project-layout {
    grid-template-columns: 1fr;
  }

  .project-division-tree {
    position: static;
    height: 320px;
    min-height: 0;
  }

  .project-directory-card {
    min-height: 620px;
  }

  .project-directory-head {
    align-items: flex-start;
    flex-direction: column;
  }

  .project-head-actions {
    width: 100%;
    flex-wrap: wrap;
  }
}

@media (max-width: 620px) {
  .project-filter-grid,
  .project-detail-grid,
  .project-form-grid,
  .project-supervision-grid,
  .project-supervision-form-grid,
  .project-vector-uploads,
  .project-vector-state,
  .project-upload-meta {
    grid-template-columns: 1fr;
  }

  .project-name-filter,
  .date-filter,
  .project-detail-grid .wide,
  .project-form-grid .wide,
  .project-supervision-grid article.wide,
  .project-supervision-form-grid article.wide,
  .project-form-error {
    grid-column: auto;
  }

  .project-dialog-backdrop {
    padding: 10px;
  }

  .project-dialog {
    width: calc(100vw - 20px);
    max-height: calc(100vh - 20px);
  }

  .project-patrol-dialog {
    width: calc(100vw - 20px);
  }

  .project-patrol-dialog-head {
    flex-direction: column;
  }

  .project-patrol-dialog-meta {
    width: 100%;
    justify-content: space-between;
  }

  .project-dialog-tabs {
    padding: 0 8px;
    overflow-x: auto;
  }

  .project-dialog-tabs button {
    flex: 0 0 auto;
    padding: 0 9px;
  }

  .date-range {
    grid-template-columns: 1fr;
  }

  .date-range em {
    display: none;
  }

  .project-directory-foot {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
