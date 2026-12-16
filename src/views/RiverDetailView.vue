<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronLeftIcon, LocationIcon } from 'tdesign-icons-vue-next'
import riverWaterIcon from '@/assets/rivers/river-water-icon.svg'
import { riverEntries } from '@/data/platform'

const props = withDefaults(
  defineProps<{
    riverId?: string
    modal?: boolean
  }>(),
  {
    riverId: '',
    modal: false,
  },
)

const emit = defineEmits<{
  close: []
}>()

interface DetailField {
  label: string
  value: string
  wide?: boolean
}

interface DetailSection {
  title: string
  hint?: string
  fields: DetailField[]
}

const route = useRoute()
const router = useRouter()

const river = computed(() => {
  const riverId = props.riverId || String(route.params.riverId || '')
  return riverEntries.find((entry) => entry.id === riverId) ?? riverEntries[0]
})

const riverIndex = computed(() =>
  Math.max(0, riverEntries.findIndex((entry) => entry.id === river.value.id)),
)

const regionPrefix = computed(() => river.value.division.split(' / ')[0])
const profile = computed(() => river.value.profile)
const basinRiverName = computed(() =>
  river.value.name.replace(/干流$/, '').replace(/河$/, ''),
)

const lengthValue = computed(() => profile.value?.totalLength ?? river.value.length)
const basinAreaValue = computed(() => profile.value?.basinArea ?? '--')

const waterSystem = computed(() =>
  river.value.name.includes('支渠')
    ? `${regionPrefix.value}灌区水系`
    : `${basinRiverName.value}河水系`,
)

const primaryBasin = computed(() =>
  river.value.name.includes('支渠')
    ? `${regionPrefix.value}灌区`
    : `${basinRiverName.value}河流域`,
)

const sourceLocation = computed(() => {
  if (riverIndex.value === 0) return '天山北麓依连哈比尔尕山'
  if (river.value.name.includes('塔里木')) return '天山南麓阿克苏河源区'
  if (river.value.name.includes('孔雀')) return '博斯腾湖西南缘'
  return `${regionPrefix.value}上游河源控制区`
})

const mouthLocation = computed(() => {
  if (river.value.name.includes('玛纳斯')) return '玛纳斯湖'
  if (river.value.name.includes('塔里木')) return '塔里木河下游汇流区'
  if (river.value.name.includes('孔雀')) return '孔雀河下游灌区'
  return '下游控制断面'
})

const sourceLongitude = computed(() => (86.018 + riverIndex.value * 0.146).toFixed(4))
const sourceLatitude = computed(() => (43.654 + riverIndex.value * 0.071).toFixed(4))
const mouthLongitude = computed(() => (86.121 + riverIndex.value * 0.146).toFixed(4))
const mouthLatitude = computed(() => (45.829 - riverIndex.value * 0.094).toFixed(4))

const archiveSections = computed<DetailSection[]>(() => [
  {
    title: '基础信息',
    hint: '流域面积小于10km²的河流需填写',
    fields: [
      { label: '河流名称', value: river.value.name },
      { label: '河流编码', value: river.value.code },
      { label: '河流名称来源', value: '标准地名出版物' },
      { label: '区间河流名称', value: '--' },
      { label: '河流其他名称', value: '--' },
      { label: '河流名称备注', value: '--' },
    ],
  },
  {
    title: '行政区与规模',
    fields: [
      { label: '跨界类型', value: '县界内' },
      { label: '流经行政区', value: river.value.division },
      { label: '河流长度', value: lengthValue.value },
      { label: '流域面积', value: basinAreaValue.value },
    ],
  },
  {
    title: '流域与水系',
    fields: [
      { label: '所在一级流域（区域）', value: primaryBasin.value },
      { label: '所在水系', value: waterSystem.value },
      { label: '平原河网区河流', value: '否' },
    ],
  },
  {
    title: '河流等级与关系',
    fields: [
      { label: '河流级别', value: river.value.name.includes('支渠') ? '一级河流' : '干流' },
      { label: '岸别', value: '无法确定' },
      { label: '上一级河流名称', value: '--' },
      { label: '上一级河流编码', value: '--' },
      { label: '河流终止类型', value: '汇入上一级河流' },
    ],
  },
  {
    title: '河源与河口',
    fields: [
      { label: '河源经度（°）', value: sourceLongitude.value },
      { label: '河源纬度（°）', value: sourceLatitude.value },
      { label: '河源地点', value: sourceLocation.value, wide: true },
      { label: '河口经度（°）', value: mouthLongitude.value },
      { label: '河口纬度（°）', value: mouthLatitude.value },
      { label: '河口地点', value: mouthLocation.value, wide: true },
    ],
  },
  {
    title: '源头补给',
    fields: [
      {
        label: '河源头补给类型',
        value: river.value.name.includes('玛纳斯') ? '冰川融水' : '地表径流',
      },
    ],
  },
])

const goBack = () => {
  if (props.modal) {
    emit('close')
    return
  }

  if (window.history.length > 1) {
    router.back()
    return
  }
  router.push('/overview')
}
</script>

<template>
  <section class="river-archive-page" :class="{ 'is-modal': modal }">
    <header class="river-archive-head">
      <button type="button" class="river-archive-back" @click="goBack">
        <ChevronLeftIcon />
        {{ modal ? '关闭详情' : '返回一张图' }}
      </button>
      <div class="river-archive-title">
        <span>一张图 / 河流档案</span>
        <h1>河流详情</h1>
        <p>展示河流基础属性、行政区划、水系关系及河源河口信息。</p>
      </div>
      <div class="river-archive-code">
        <small>河流编码</small>
        <strong>{{ river.code }}</strong>
      </div>
    </header>

    <main class="river-archive-surface">
      <section class="river-archive-overview">
        <img :src="riverWaterIcon" :alt="river.name" />
        <div class="river-archive-overview-copy">
          <span>{{ river.managementLevel }}重点河流</span>
          <h2>{{ river.name }}</h2>
          <p>
            <LocationIcon />
            {{ river.division }}
          </p>
        </div>
        <dl>
          <div>
            <dt>河流长度</dt>
            <dd>{{ profile?.totalLength ?? river.length }}</dd>
          </div>
          <div>
            <dt>流域面积</dt>
            <dd>{{ profile?.basinArea ?? '待复核' }}</dd>
          </div>
          <div>
            <dt>责任河湖长</dt>
            <dd>{{ river.chief }}</dd>
          </div>
        </dl>
      </section>

      <section
        v-for="section in archiveSections"
        :key="section.title"
        class="river-archive-section"
      >
        <header>
          <div>
            <strong>{{ section.title }}</strong>
            <span v-if="section.hint">{{ section.hint }}</span>
          </div>
        </header>
        <dl class="river-archive-definition-list">
          <div
            v-for="field in section.fields"
            :key="field.label"
            class="river-archive-definition-row"
            :class="{ 'is-wide': field.wide }"
          >
            <dt>{{ field.label }}</dt>
            <dd :class="{ 'is-empty': field.value === '--' }">{{ field.value }}</dd>
          </div>
        </dl>
      </section>
    </main>
  </section>
</template>

<style scoped>
.river-archive-page {
  display: flex;
  min-height: 100%;
  flex-direction: column;
  gap: 14px;
  padding: 18px 20px 24px;
  color: #2d464e;
  background:
    linear-gradient(rgba(10, 84, 104, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(10, 84, 104, 0.035) 1px, transparent 1px),
    #f4f8f9;
  background-size: 24px 24px;
}

.river-archive-page.is-modal {
  display: block;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #aac9d0 transparent;
  background: #f4f8f9;
}

.river-archive-page.is-modal .river-archive-head {
  position: sticky;
  top: 0;
  z-index: 2;
  margin-bottom: 14px;
  border-width: 0 0 1px;
  border-radius: 0;
}

.river-archive-page.is-modal .river-archive-surface {
  border-width: 0;
  border-radius: 0;
}

.river-archive-head {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 14px 16px;
  border: 1px solid #d5e3e7;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.94);
}

.river-archive-back {
  display: inline-flex;
  flex: 0 0 auto;
  height: 34px;
  align-items: center;
  gap: 4px;
  padding: 0 10px;
  border: 1px solid #bfd3d8;
  border-radius: 4px;
  color: #48636b;
  background: #fff;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.river-archive-back:hover {
  color: var(--water-primary);
  border-color: #7eb2bd;
  background: #f3f9fa;
}

.river-archive-back svg {
  width: 15px;
  height: 15px;
}

.river-archive-title {
  min-width: 0;
  flex: 1;
}

.river-archive-title span {
  color: #73878d;
  font-size: 11px;
}

.river-archive-title h1 {
  margin: 3px 0 2px;
  color: #1f424b;
  font-size: 22px;
  line-height: 1.25;
}

.river-archive-title p {
  margin: 0;
  color: #7b8d92;
  font-size: 11px;
}

.river-archive-code {
  display: flex;
  min-width: 166px;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
  padding-top: 5px;
}

.river-archive-code small {
  color: #809197;
  font-size: 10px;
}

.river-archive-code strong {
  color: #1c6071;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 14px;
}

.river-archive-surface {
  overflow: hidden;
  border: 1px solid #d5e3e7;
  border-radius: 8px;
  background: #fff;
}

.river-archive-overview {
  display: grid;
  grid-template-columns: 180px minmax(190px, 1fr) minmax(360px, 1.2fr);
  gap: 18px;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #dfebee;
  background: #f7fbfc;
}

.river-archive-overview > img {
  width: 180px;
  height: 100px;
  border-radius: 6px;
  object-fit: cover;
}

.river-archive-overview-copy > span {
  display: inline-flex;
  padding: 3px 8px;
  color: #1b6b7d;
  background: #e9f5f7;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
}

.river-archive-overview-copy h2 {
  margin: 8px 0 7px;
  color: #1e3d46;
  font-size: 20px;
}

.river-archive-overview-copy p {
  display: flex;
  align-items: center;
  gap: 5px;
  margin: 0;
  color: #697d83;
  font-size: 11px;
}

.river-archive-overview-copy svg {
  width: 14px;
  height: 14px;
}

.river-archive-overview dl {
  display: grid;
  margin: 0;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.river-archive-overview dl > div {
  display: flex;
  min-height: 66px;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  padding: 10px 12px;
  border: 1px solid #dce8eb;
  border-radius: 5px;
  background: #fff;
}

.river-archive-overview dt {
  color: #819197;
  font-size: 10px;
}

.river-archive-overview dd {
  margin: 0;
  color: #245f6e;
  font-size: 13px;
  font-weight: 650;
}

.river-archive-section {
  padding: 16px 18px 18px;
  border-bottom: 1px solid #e0eaed;
}

.river-archive-section:last-child {
  border-bottom: 0;
}

.river-archive-section > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 13px;
  padding-bottom: 9px;
  border-bottom: 1px solid #eaf0f2;
}

.river-archive-section > header > div {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.river-archive-section > header strong {
  color: #254953;
  font-size: 14px;
}

.river-archive-section > header span {
  color: #87969b;
  font-size: 10px;
}

.river-archive-definition-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0;
  border-top: 1px dashed #d7e2e5;
}

.river-archive-definition-row {
  display: grid;
  grid-template-columns: 128px minmax(0, 1fr);
  min-width: 0;
  min-height: 45px;
  border-bottom: 1px dashed #d7e2e5;
}

.river-archive-definition-row.is-wide {
  grid-column: span 2;
}

.river-archive-definition-row dt,
.river-archive-definition-row dd {
  display: flex;
  align-items: center;
  min-width: 0;
  margin: 0;
  padding: 10px 14px;
  font-size: 14px;
  line-height: 22px;
}

.river-archive-definition-row dt {
  justify-content: flex-start;
  color: #7b8b91;
}

.river-archive-definition-row dd {
  color: #293f46;
  font-weight: 500;
  overflow-wrap: anywhere;
}

.river-archive-definition-row dd.is-empty {
  color: #98a6aa;
}

@media (max-width: 1000px) {
  .river-archive-overview {
    grid-template-columns: 150px 1fr;
  }

  .river-archive-overview > img {
    width: 150px;
    height: 92px;
  }

  .river-archive-overview dl {
    grid-column: 1 / -1;
  }

}

@media (max-width: 720px) {
  .river-archive-page {
    padding: 12px;
  }

  .river-archive-head {
    flex-wrap: wrap;
  }

  .river-archive-title {
    flex-basis: calc(100% - 128px);
  }

  .river-archive-code {
    width: 100%;
    align-items: flex-start;
    padding-top: 0;
  }

  .river-archive-overview {
    grid-template-columns: 1fr;
  }

  .river-archive-overview > img {
    width: 100%;
    height: 170px;
  }

  .river-archive-overview dl {
    grid-column: auto;
    grid-template-columns: 1fr;
  }

  .river-archive-definition-list {
    grid-template-columns: 1fr;
  }

  .river-archive-definition-row,
  .river-archive-definition-row.is-wide {
    grid-column: auto;
  }
}
</style>
