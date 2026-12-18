<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronLeftIcon } from 'tdesign-icons-vue-next'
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

const riverAliases: Record<string, string> = {
  玛纳斯河: '玛纳斯郭勒',
  塔里木河干流: '塔里木河',
  孔雀河: '昆其河',
  金沟河支渠: '金沟河',
}

const upstreamRiverNames: Record<string, string> = {
  塔里木河干流: '叶尔羌河（AFA00001）',
  孔雀河: '开都河（AFA00002）',
  老龙河: '头屯河（AFA00003）',
  金沟河支渠: '金沟河（AFA00004）',
  团结排碱沟: '二十二团排渠（AFA00005）',
}

const riverLevels: Record<string, string> = {
  玛纳斯河: '一级支流',
  塔里木河干流: '干流',
  孔雀河: '二级支流',
  老龙河: '二级支流',
  金沟河支渠: '三级支流',
  团结排碱沟: '三级支流',
}

const sourceSupplyTypes: Record<string, string> = {
  玛纳斯河: '1. 冰川融水、4. 湖泊沼泽汇流',
  塔里木河干流: '2. 高山冰雪融水、5. 山区地表水',
  孔雀河: '4. 湖泊沼泽汇流',
  老龙河: '5. 山区地表水',
  金沟河支渠: '5. 山区地表水',
  团结排碱沟: '6. 灌区退水',
}

const intervalRiverName = computed(() =>
  river.value.name.includes('干流') ? `${river.value.name}段` : `${river.value.name}干流段`,
)

const riverAlias = computed(() => riverAliases[river.value.name] ?? '—')
const plainRiverNetwork = '2. 否'
const bankSide = '1. 左岸'
const upstreamRiverName = computed(() => upstreamRiverNames[river.value.name] ?? '—')
const riverLevel = computed(() => riverLevels[river.value.name] ?? '三级支流')
const sourceSupplyType = computed(() => sourceSupplyTypes[river.value.name] ?? '5. 山区地表水')
const riverNameNote = computed(
  () => profile.value?.status ?? '已纳入兵团河湖长制“一河一档”管理。',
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

const formatCoordinate = (value: number) => {
  const absolute = Math.abs(value)
  const degrees = Math.floor(absolute)
  const minuteValue = (absolute - degrees) * 60
  const minutes = Math.floor(minuteValue)
  const seconds = ((minuteValue - minutes) * 60).toFixed(2)
  return `${degrees}°${String(minutes).padStart(2, '0')}′${seconds.padStart(5, '0')}″`
}

const sourceCoordinates = computed(
  () => `${formatCoordinate(Number(sourceLongitude.value))}，${formatCoordinate(Number(sourceLatitude.value))}`,
)
const mouthCoordinates = computed(
  () => `${formatCoordinate(Number(mouthLongitude.value))}，${formatCoordinate(Number(mouthLatitude.value))}`,
)

const archiveSections = computed<DetailSection[]>(() => [
  {
    title: '基础信息',
    fields: [
      { label: '河流名称', value: river.value.name },
      { label: '河流编码', value: river.value.code },
      { label: '名称来源', value: '1. 国家地名信息库' },
      { label: '区间河流名称', value: intervalRiverName.value },
      { label: '其他名称', value: riverAlias.value },
      { label: '跨界类型', value: '5. 县界内' },
      { label: '流经行政区', value: river.value.division },
      { label: '所在一级流域', value: primaryBasin.value },
      { label: '所在水系', value: waterSystem.value },
      { label: '平原河网区河流', value: plainRiverNetwork },
      { label: '名称备注', value: riverNameNote.value, wide: true },
    ],
  },
  {
    title: '河源河口与水文特征',
    fields: [
      { label: '河流长度', value: lengthValue.value },
      { label: '流域面积', value: basinAreaValue.value },
      { label: '河流级别', value: riverLevel.value },
      { label: '岸别', value: bankSide },
      { label: '上一级河流', value: upstreamRiverName.value },
      { label: '河流终止类型', value: '4. 汇入上一级河流' },
      { label: '河源经纬度', value: sourceCoordinates.value },
      { label: '河源地点', value: sourceLocation.value },
      { label: '河口经纬度', value: mouthCoordinates.value },
      { label: '河口地点', value: mouthLocation.value },
      {
        label: '源头补给类型',
        value: sourceSupplyType.value,
        wide: true,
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
    <button
      v-if="modal"
      type="button"
      class="river-archive-close"
      aria-label="关闭河流详情"
      @click="goBack"
    >
      ×
    </button>
    <header v-else class="river-archive-head">
      <button type="button" class="river-archive-back" @click="goBack">
        <ChevronLeftIcon />
        返回一张图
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
      <section
        v-for="section in archiveSections"
        :key="section.title"
        class="river-archive-section"
      >
        <header>
          <div>
            <i></i>
            <strong>{{ section.title }}</strong>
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
  position: relative;
  display: block;
  height: auto;
  max-height: 100%;
  min-height: 0;
  padding: 24px 22px 22px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #aac9d0 transparent;
  background: #f1f4f5;
}

.river-archive-page.is-modal .river-archive-surface {
  border-color: #d5e0e4;
  border-radius: 10px;
}

.river-archive-close {
  position: absolute;
  top: 10px;
  right: 12px;
  z-index: 3;
  display: inline-grid;
  width: 30px;
  height: 30px;
  padding: 0;
  place-items: center;
  border: 1px solid #c7d5da;
  border-radius: 4px;
  color: #5c7077;
  background: #fff;
  font: inherit;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}

.river-archive-close:hover {
  color: var(--water-primary);
  border-color: #7eb2bd;
  background: #f3f9fa;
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

.river-archive-section {
  padding: 24px 26px 26px;
  border-bottom: 1px solid #e0eaed;
}

.river-archive-section:last-child {
  border-bottom: 0;
}

.river-archive-section > header {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  margin-bottom: 12px;
  padding-bottom: 2px;
}

.river-archive-section > header > div {
  display: flex;
  align-items: center;
  gap: 9px;
}

.river-archive-section > header i {
  width: 4px;
  height: 17px;
  border-radius: 2px;
  background: #1d6475;
}

.river-archive-section > header strong {
  color: #254953;
  font-size: 16px;
  line-height: 1.4;
}

.river-archive-definition-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0;
  border-top: 1px dashed #d7e2e5;
}

.river-archive-definition-row {
  display: grid;
  grid-template-columns: 132px minmax(0, 1fr);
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
  .river-archive-section {
    padding-right: 20px;
    padding-left: 20px;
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

  .river-archive-definition-list {
    grid-template-columns: 1fr;
  }

  .river-archive-definition-row,
  .river-archive-definition-row.is-wide {
    grid-column: auto;
  }
}
</style>
