<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import {
  ChevronRightIcon,
  CloseIcon,
  DataBaseIcon,
  EarthIcon,
  FlagIcon,
  MapIcon,
  SearchIcon,
} from 'tdesign-icons-vue-next'
import MobilePageHeader from '@/components/MobilePageHeader.vue'
import MobilePublicSignSheet, {
  type MobilePublicSignForm,
  type MobilePublicSignTarget,
} from '@/components/MobilePublicSignSheet.vue'
import {
  lakeEntries,
  reservoirEntries,
  riverEntries,
} from '@/data/platform'

type DirectoryType = '河流' | '湖泊' | '水库'

interface DirectoryItem {
  id: string
  type: DirectoryType
  name: string
  code: string
  level: string
  division: string
  metricLabel: string
  metricValue: string
  chief: string
  description: string
  parentRiver?: string
  note?: string
  image?: string
}

interface MobileArchiveField {
  label: string
  value: string
  wide?: boolean
  muted?: boolean
  type?: 'text' | 'image'
  image?: string
}

interface MobileArchivePerson {
  region: string
  name: string
  type: string
  role: string
}

const riverSectionCount = riverEntries.reduce(
  (total, item) => total + (item.profile?.sections.length || 1),
  0,
)

const tabs: Array<{ key: DirectoryType; label: string; count: number }> = [
  { key: '河流', label: '河流（段）', count: riverSectionCount },
  { key: '湖泊', label: '湖泊（片）', count: lakeEntries.length },
  { key: '水库', label: '水库', count: reservoirEntries.length },
]

const activeType = ref<DirectoryType>('河流')
const keyword = ref('')
const selectedItem = ref<DirectoryItem | null>(null)
const visibleCount = ref(20)
const publicSignOpen = ref(false)
const publicSignTarget = ref<MobilePublicSignTarget | null>(null)
const publicSignRecords = reactive<Record<string, MobilePublicSignForm>>({})
const configuredSignKeys = ref(new Set<string>())
const notice = ref('')
let noticeTimer: number | undefined

const directoryItems = computed<DirectoryItem[]>(() => {
  if (activeType.value === '河流') {
    return riverEntries.flatMap((item) => {
      const sections = item.profile?.sections ?? []

      if (!sections.length) {
        return [{
          id: item.id,
          type: '河流' as const,
          name: item.name,
          code: item.code,
          level: item.managementLevel,
          division: item.division,
          metricLabel: '河段长度',
          metricValue: item.length,
          chief: item.chief,
          description: `${item.name}${item.sectionName || ''}责任河段。`,
          parentRiver: item.name,
          image: item.image,
        }]
      }

      return sections.map((section) => ({
        id: section.id,
        type: '河流' as const,
        name: section.name,
        code: section.sectionCode,
        level: section.managementLevel,
        division: section.division || item.division,
        metricLabel: '河段长度',
        metricValue: section.length,
        chief: section.chief,
        description: `所属河流为${item.name}，${item.profile?.status || `${item.name}纳入兵团河湖长制管理。`}`,
        parentRiver: item.name,
        note: section.note,
        image: section.image || item.image,
      }))
    })
  }

  if (activeType.value === '湖泊') {
    return lakeEntries.map((item) => ({
      id: item.id,
      type: '湖泊',
      name: item.name,
      code: item.sectionCode,
      level: item.managementLevel,
      division: item.division,
      metricLabel: '水域面积',
      metricValue: item.length.replace('水域 ', ''),
      chief: item.chief,
      description: `${item.name}${item.sectionName || ''}，纳入兵团河湖长制管理。`,
    }))
  }

  return reservoirEntries.map((item) => ({
    id: item.id,
    type: '水库',
    name: item.name,
    code: item.registrationNo,
    level: item.managementLevel,
    division: item.division,
    metricLabel: '总库容',
    metricValue: item.capacity,
    chief: '王海涛',
    description: `${item.type} · ${item.topography}水库，${item.floodControlTask ? '承担防汛任务' : '无防汛任务'}。`,
  }))
})

const filteredItems = computed(() => {
  const normalizedKeyword = keyword.value.trim().toLowerCase()
  if (!normalizedKeyword) return directoryItems.value
  return directoryItems.value.filter((item) =>
    [
      item.name,
      item.code,
      item.division,
      item.chief,
      item.parentRiver,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(normalizedKeyword),
  )
})

const displayedItems = computed(() => filteredItems.value.slice(0, visibleCount.value))
const hasMore = computed(() => filteredItems.value.length > displayedItems.value.length)
const administrativeDivisions = computed(() =>
  directoryItems.value.map((item) => item.division),
)
const patrolPersonnel: MobileArchivePerson[] = [
  { region: '第四师 · 66团 · 9连', name: '沈睿斌', type: '', role: '连级巡河员' },
  { region: '第四师 · 66团 · 10连', name: '张玉杰', type: '', role: '连级巡河员' },
  { region: '第四师 · 66团 · 16连', name: '张建', type: '', role: '连级巡河员' },
  { region: '第八师 · 143团 · 3连', name: '马晓东', type: '', role: '河道网格员' },
  { region: '第八师 · 142团 · 6连', name: '刘帅鹏', type: '', role: '连级巡河员' },
  { region: '第一师 · 12团 · 8连', name: '姚斌鹏', type: '', role: '连级巡河员' },
]
const selectedRiverSource = computed(() => {
  const item = selectedItem.value
  if (!item?.parentRiver) return null
  return riverEntries.find((river) => river.name === item.parentRiver) ?? null
})
const selectedArchiveFields = computed<MobileArchiveField[]>(() => {
  const item = selectedItem.value
  if (!item || item.type !== '河流') return []
  return [
    { label: '河段名称', value: item.name },
    { label: '所属河流', value: item.parentRiver || selectedRiverSource.value?.name || '—' },
    { label: '最高管理级别', value: item.level },
    { label: '行政区划', value: item.division || '—' },
    { label: '河段长度', value: item.metricValue || '—' },
    {
      label: '图片',
      value: '',
      type: 'image',
      image: item.image || selectedRiverSource.value?.image,
    },
    {
      label: '备注',
      value: item.note || '已纳入兵团河湖长制“一河一档”管理。',
      wide: true,
      muted: true,
    },
  ]
})
const selectedChiefRows = computed<MobileArchivePerson[]>(() => {
  const item = selectedItem.value
  if (!item || item.type !== '河流') return []
  return [
    {
      region: '新疆生产建设兵团',
      name: item.chief,
      type: '河（段）长',
      role: `${item.level}河湖长`,
    },
    {
      region: item.division,
      name: selectedRiverSource.value?.profile?.deputyChief || '待落实',
      type: '副河（段）长',
      role: '河湖长制责任片区副河湖长',
    },
  ]
})
const selectType = (type: DirectoryType) => {
  activeType.value = type
}

const levelClass = (level: string) => {
  if (level === '兵团级') return 'is-corps'
  if (level === '师级') return 'is-division'
  if (level === '团级') return 'is-regiment'
  return 'is-company'
}

const signKey = (item: Pick<DirectoryItem, 'id' | 'type'>) =>
  `${item.type}:${item.id}`

const isSignConfigured = (item: Pick<DirectoryItem, 'id' | 'type'>) =>
  configuredSignKeys.value.has(signKey(item))

const openPublicSign = (item: DirectoryItem) => {
  publicSignTarget.value = item
  publicSignOpen.value = true
}

const closePublicSign = () => {
  publicSignOpen.value = false
}

const savePublicSign = (value: MobilePublicSignForm) => {
  if (!publicSignTarget.value) return
  const key = signKey(publicSignTarget.value)
  publicSignRecords[key] = value
  configuredSignKeys.value = new Set([...configuredSignKeys.value, key])
  publicSignOpen.value = false
  showNotice('公示牌设置已保存')
}

const showNotice = (message: string) => {
  notice.value = message
  if (noticeTimer) window.clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => {
    notice.value = ''
  }, 1800)
}

watch([activeType, keyword], () => {
  visibleCount.value = 20
})

onBeforeUnmount(() => {
  if (noticeTimer) window.clearTimeout(noticeTimer)
})
</script>

<template>
  <div class="mobile-page mobile-directory-page">
    <MobilePageHeader title="河湖库名录" back-to="/mobile/home" />

    <div class="directory-toolbar">
      <label class="mobile-search">
        <SearchIcon />
        <input v-model="keyword" type="search" placeholder="搜索名称、编码或责任单位" />
        <button
          v-if="keyword"
          type="button"
          aria-label="清空搜索"
          @click="keyword = ''"
        >
          <CloseIcon />
        </button>
      </label>

      <div class="directory-tabs" role="tablist" aria-label="河湖库类型">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          role="tab"
          :aria-selected="activeType === tab.key"
          :class="{ active: activeType === tab.key }"
          @click="selectType(tab.key)"
        >
          {{ tab.label }}
          <span>{{ tab.count }}</span>
        </button>
      </div>
    </div>

    <div class="mobile-page-scroll directory-scroll">
      <div class="directory-summary">
        <span>
          当前显示 {{ filteredItems.length }} 条{{ activeType === '河流' ? '河段' : activeType }}记录
        </span>
      </div>

      <div v-if="displayedItems.length" class="directory-list">
        <article
          v-for="item in displayedItems"
          :key="item.id"
          class="directory-card"
        >
          <button
            type="button"
            class="directory-item"
            @click="selectedItem = item"
          >
            <span class="directory-type-icon" :class="`type-${item.type}`">
              <MapIcon v-if="item.type === '河流'" />
              <EarthIcon v-else-if="item.type === '湖泊'" />
              <DataBaseIcon v-else />
            </span>
            <span class="directory-item-copy">
              <span class="directory-item-title">
                <strong>{{ item.name }}</strong>
                <i class="mobile-level-badge" :class="levelClass(item.level)">
                  {{ item.level }}
                </i>
              </span>
              <small>{{ item.code }}</small>
              <span class="directory-item-meta">
                <em v-if="item.parentRiver">所属河流 {{ item.parentRiver }}</em>
                <em v-else>{{ item.division }}</em>
                <b>{{ item.metricLabel }} {{ item.metricValue }}</b>
              </span>
              <span v-if="item.parentRiver" class="directory-item-submeta">
                <em>行政区划 {{ item.division }}</em>
                <b>河段长 {{ item.chief }}</b>
              </span>
            </span>
            <ChevronRightIcon />
          </button>
          <div class="directory-card-actions">
            <span v-if="isSignConfigured(item)">已设置公示牌</span>
            <button
              type="button"
              :class="isSignConfigured(item) ? 'is-configured' : 'is-unconfigured'"
              @click="openPublicSign(item)"
            >
              <FlagIcon />
              {{ isSignConfigured(item) ? '修改公示牌' : '公示牌设置' }}
            </button>
          </div>
        </article>
      </div>

      <div v-else class="mobile-empty-state">
        <SearchIcon />
        <strong>未找到匹配记录</strong>
        <span>请尝试更换名称、编码或责任单位</span>
      </div>

      <button v-if="hasMore" type="button" class="directory-load-more" @click="visibleCount += 20">
        加载更多
        <span>剩余 {{ filteredItems.length - displayedItems.length }} 条</span>
      </button>
    </div>

    <Transition name="mobile-sheet">
      <div v-if="selectedItem" class="mobile-sheet-layer" @click.self="selectedItem = null">
        <section class="mobile-detail-sheet">
          <div class="mobile-sheet-handle"></div>
          <header>
            <div>
              <span>{{ selectedItem.type }}档案</span>
              <h2>{{ selectedItem.name }}</h2>
              <p>{{ selectedItem.code }}</p>
            </div>
            <button type="button" aria-label="关闭详情" @click="selectedItem = null">
              <CloseIcon />
            </button>
          </header>

          <div v-if="selectedItem.type !== '河流'" class="mobile-detail-level">
            <span class="mobile-level-badge" :class="levelClass(selectedItem.level)">
              {{ selectedItem.level }}
            </span>
            <span>{{ selectedItem.division }}</span>
          </div>

          <div v-if="selectedItem.type !== '河流'" class="mobile-detail-grid">
            <div>
              <span>{{ selectedItem.metricLabel }}</span>
              <strong>{{ selectedItem.metricValue }}</strong>
            </div>
            <div>
              <span>责任河湖长</span>
              <strong>{{ selectedItem.chief }}</strong>
            </div>
            <div>
              <span>管理状态</span>
              <strong>正常纳管</strong>
            </div>
            <div>
              <span>数据更新</span>
              <strong>2026-12-09</strong>
            </div>
          </div>

          <template v-else>
            <section class="mobile-archive-section" aria-label="基础信息">
              <header class="mobile-archive-section-head">
                <i></i>
                <strong>基础信息</strong>
              </header>
              <dl class="mobile-archive-fields">
                <div
                  v-for="field in selectedArchiveFields"
                  :key="field.label"
                  class="mobile-archive-field"
                  :class="{
                    'is-wide': field.wide,
                    'is-muted': field.muted,
                    'is-image': field.type === 'image',
                  }"
                >
                  <dt>{{ field.label }}</dt>
                  <dd v-if="field.type === 'image'">
                    <img
                      v-if="field.image"
                      :src="field.image"
                      :alt="`${selectedItem.name}河段图片`"
                    />
                    <span v-else>暂无图片</span>
                  </dd>
                  <dd v-else>{{ field.value }}</dd>
                </div>
              </dl>
            </section>

            <section class="mobile-archive-section" aria-label="河长名录">
              <header class="mobile-archive-section-head">
                <i></i>
                <strong>河长名录</strong>
                <span>{{ selectedChiefRows.length }} 人</span>
              </header>
              <div class="mobile-archive-people">
                <article v-for="person in selectedChiefRows" :key="`${person.name}-${person.type}`">
                  <div class="mobile-archive-person-head">
                    <strong>{{ person.name }}</strong>
                    <span>{{ person.type }}</span>
                  </div>
                  <small>{{ person.region }}</small>
                  <p>{{ person.role }}</p>
                </article>
              </div>
            </section>

            <section class="mobile-archive-section" aria-label="巡河员">
              <header class="mobile-archive-section-head">
                <i></i>
                <strong>巡河员</strong>
                <span>{{ patrolPersonnel.length }} 人</span>
              </header>
              <div class="mobile-patrol-list">
                <article
                  v-for="person in patrolPersonnel"
                  :key="`${person.name}-${person.region}`"
                >
                  <span>
                    <strong>{{ person.name }}</strong>
                    <small>{{ person.region }}</small>
                  </span>
                  <em>{{ person.role }}</em>
                </article>
              </div>
            </section>
          </template>

          <div v-if="selectedItem.type !== '河流'" class="mobile-detail-description">
            <span>基础说明</span>
            <p>{{ selectedItem.description }}</p>
          </div>

          <button type="button" class="mobile-primary-button" @click="selectedItem = null">
            完成查看
          </button>
        </section>
      </div>
    </Transition>

    <MobilePublicSignSheet
      :open="publicSignOpen"
      :target="publicSignTarget"
      :initial-value="
        publicSignTarget
          ? publicSignRecords[signKey(publicSignTarget)] ?? null
          : null
      "
      :administrative-divisions="administrativeDivisions"
      @close="closePublicSign"
      @save="savePublicSign"
    />

    <Transition name="mobile-toast">
      <div v-if="notice" class="mobile-toast">{{ notice }}</div>
    </Transition>
  </div>
</template>
