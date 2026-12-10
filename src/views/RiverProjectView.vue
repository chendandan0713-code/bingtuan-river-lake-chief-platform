<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import {
  AddIcon,
  ApplicationIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  RefreshIcon,
  SearchIcon,
} from 'tdesign-icons-vue-next'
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

interface RiverProject {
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

const projects = ref<RiverProject[]>([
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
])

const crossingTypes: CrossingType[] = ['跨河', '穿河', '临河', '临湖']
const engineeringStatuses: EngineeringStatus[] = ['待建', '在建', '已完工']
const approvalConclusions: ApprovalConclusion[] = ['通过', '待审', '退回']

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
        project.applicant,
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
})

const dialogMode = ref<DialogMode>('view')
const dialogOpen = ref(false)
const activeProject = ref<RiverProject | null>(null)
const formError = ref('')
const projectForm = reactive<RiverProjectForm>(emptyProjectForm())

const dialogTitle = computed(() => {
  if (dialogMode.value === 'create') return '新增涉河项目'
  if (dialogMode.value === 'edit') return '编辑涉河项目'
  return '涉河项目详情'
})

const openCreateDialog = () => {
  Object.assign(projectForm, emptyProjectForm())
  activeProject.value = null
  dialogMode.value = 'create'
  formError.value = ''
  dialogOpen.value = true
}

const openViewDialog = (project: RiverProject) => {
  activeProject.value = project
  dialogMode.value = 'view'
  dialogOpen.value = true
}

const openEditDialog = (project: RiverProject) => {
  activeProject.value = project
  const { id: _id, ...formValue } = project
  Object.assign(projectForm, formValue)
  dialogMode.value = 'edit'
  formError.value = ''
  dialogOpen.value = true
}

const closeDialog = () => {
  dialogOpen.value = false
  formError.value = ''
}

const saveProject = () => {
  if (
    !projectForm.name.trim() ||
    !projectForm.section.trim() ||
    !projectForm.applicant.trim()
  ) {
    formError.value = '请填写项目名称、涉及河段和许可申请单位。'
    return
  }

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
                  共 {{ projects.length }} 个项目，在建 {{ activeProjectCount }} 个，当前筛选
                  {{ filteredProjects.length }} 个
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
                <col style="width: 158px" />
              </colgroup>
              <thead>
                <tr>
                  <th class="project-index">序号</th>
                  <th>项目名称</th>
                  <th>涉及河段</th>
                  <th>涉河类型</th>
                  <th>工程类型</th>
                  <th>工程状态</th>
                  <th>许可申请单位</th>
                  <th>许可申请时间</th>
                  <th>批复时间</th>
                  <th>批复结论</th>
                  <th>批复文号</th>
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
                    <small>{{ formatAdministrativeDivision(project.division) }}</small>
                  </td>
                  <td>{{ project.section }}</td>
                  <td><span class="crossing-tag">{{ project.crossingType }}</span></td>
                  <td>{{ project.engineeringType }}</td>
                  <td>
                    <span class="status-tag" :class="projectStatusClass(project.status)">
                      {{ project.status }}
                    </span>
                  </td>
                  <td>{{ project.applicant }}</td>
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
            <span>{{ dialogMode === 'view' ? '项目档案' : '项目信息登记' }}</span>
            <h2>{{ dialogTitle }}</h2>
          </div>
          <button type="button" aria-label="关闭" @click="closeDialog"><CloseIcon /></button>
        </header>

        <div v-if="dialogMode === 'view' && activeProject" class="project-detail-grid">
          <div class="wide">
            <span>项目名称</span>
            <strong>{{ activeProject.name }}</strong>
          </div>
          <div class="wide">
            <span>涉及河段</span>
            <strong>{{ activeProject.section }}</strong>
          </div>
          <div>
            <span>行政区划</span>
            <strong>{{ formatAdministrativeDivision(activeProject.division) }}</strong>
          </div>
          <div>
            <span>工程状态</span>
            <strong>{{ activeProject.status }}</strong>
          </div>
          <div>
            <span>涉河类型</span>
            <strong>{{ activeProject.crossingType }}</strong>
          </div>
          <div>
            <span>工程类型</span>
            <strong>{{ activeProject.engineeringType }}</strong>
          </div>
          <div class="wide">
            <span>许可申请单位</span>
            <strong>{{ activeProject.applicant }}</strong>
          </div>
          <div>
            <span>许可申请时间</span>
            <strong>{{ activeProject.applyDate || '—' }}</strong>
          </div>
          <div>
            <span>批复时间</span>
            <strong>{{ activeProject.replyDate || '—' }}</strong>
          </div>
          <div>
            <span>批复结论</span>
            <strong>{{ activeProject.conclusion }}</strong>
          </div>
          <div class="wide">
            <span>批复文号</span>
            <strong>{{ activeProject.documentNo }}</strong>
          </div>
        </div>

        <form v-else class="project-form" @submit.prevent="saveProject">
          <label class="wide">
            <span>项目名称</span>
            <input v-model="projectForm.name" type="text" placeholder="请输入项目名称" />
          </label>
          <label class="wide">
            <span>涉及河段</span>
            <input v-model="projectForm.section" type="text" placeholder="请输入涉及的河流、河段或湖泊" />
          </label>
          <label class="wide">
            <span>行政区划</span>
            <input v-model="projectForm.division" type="text" placeholder="例如：第二师 / 29团 / 5连" />
          </label>
          <label>
            <span>涉河类型</span>
            <select v-model="projectForm.crossingType">
              <option v-for="crossingType in crossingTypes" :key="crossingType">
                {{ crossingType }}
              </option>
            </select>
          </label>
          <label>
            <span>工程类型</span>
            <input v-model="projectForm.engineeringType" type="text" placeholder="如桥梁、护岸、管道" />
          </label>
          <label>
            <span>工程状态</span>
            <select v-model="projectForm.status">
              <option v-for="status in engineeringStatuses" :key="status">{{ status }}</option>
            </select>
          </label>
          <label>
            <span>批复结论</span>
            <select v-model="projectForm.conclusion">
              <option v-for="conclusion in approvalConclusions" :key="conclusion">
                {{ conclusion }}
              </option>
            </select>
          </label>
          <label class="wide">
            <span>许可申请单位</span>
            <input v-model="projectForm.applicant" type="text" placeholder="请输入许可申请单位" />
          </label>
          <label>
            <span>许可申请时间</span>
            <input v-model="projectForm.applyDate" type="date" />
          </label>
          <label>
            <span>批复时间</span>
            <input v-model="projectForm.replyDate" type="date" />
          </label>
          <label class="wide">
            <span>批复文号</span>
            <input v-model="projectForm.documentNo" type="text" placeholder="请输入批复文号" />
          </label>
          <p v-if="formError" class="project-form-error">{{ formError }}</p>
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
.project-confirm-dialog {
  width: min(760px, calc(100vw - 48px));
  max-height: calc(100vh - 56px);
  overflow: auto;
  border: 1px solid #cddce3;
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 20px 55px rgba(17, 49, 59, 0.22);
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

.project-detail-grid,
.project-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  padding: 18px;
}

.project-detail-grid > div,
.project-form > label {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 5px;
}

.project-detail-grid .wide,
.project-form .wide,
.project-form-error {
  grid-column: 1 / -1;
}

.project-detail-grid span,
.project-form label > span {
  color: #708188;
  font-size: 11px;
}

.project-detail-grid strong {
  color: #2a4149;
  font-size: 13px;
  font-weight: 600;
}

.project-form input,
.project-form select {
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

.project-form input:focus,
.project-form select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
}

.project-form-error {
  margin: 0;
  color: #b13f3f;
  font-size: 12px;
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
  .project-form {
    grid-template-columns: 1fr;
  }

  .project-name-filter,
  .date-filter,
  .project-detail-grid .wide,
  .project-form .wide,
  .project-form-error {
    grid-column: auto;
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
