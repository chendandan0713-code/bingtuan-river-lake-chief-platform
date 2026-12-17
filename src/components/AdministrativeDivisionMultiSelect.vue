<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  CheckCircleIcon,
  ChevronDownIcon,
  LocationIcon,
} from 'tdesign-icons-vue-next'
import {
  BINGTUAN_CORPS,
  formatAdministrativeDivision,
  parseAdministrativeDivision,
} from '@/utils/administrativeDivision'

const props = withDefaults(
  defineProps<{
    regions: string[]
    placeholder?: string
    disabled?: boolean
  }>(),
  {
    placeholder: '请选择流经行政区，可多选',
    disabled: false,
  },
)

const model = defineModel<string[]>({ required: true })
const rootElement = ref<HTMLElement | null>(null)
const panelElement = ref<HTMLElement | null>(null)
const panelOpen = ref(false)
const panelStyle = ref<Record<string, string>>({})
const activeDivision = ref('')
const activeRegiment = ref('')

const sortValues = (values: Iterable<string>) =>
  [...new Set(values)]
    .filter(Boolean)
    .sort((left, right) => left.localeCompare(right, 'zh-CN', { numeric: true }))

const divisionTree = computed(() => {
  const tree = new Map<string, Map<string, Set<string>>>()
  props.regions.forEach((region) => {
    const parsed = parseAdministrativeDivision(region)
    const division = parsed.division || '兵团直属'
    if (!tree.has(division)) tree.set(division, new Map())
    if (!parsed.regiment) return
    const regiments = tree.get(division)!
    if (!regiments.has(parsed.regiment)) regiments.set(parsed.regiment, new Set())
    if (parsed.company) regiments.get(parsed.regiment)!.add(parsed.company)
  })
  return tree
})

const divisionOptions = computed(() => sortValues(divisionTree.value.keys()))
const regimentOptions = computed(() =>
  sortValues(divisionTree.value.get(activeDivision.value)?.keys() ?? []),
)
const companyOptions = computed(() =>
  sortValues(
    divisionTree.value
      .get(activeDivision.value)
      ?.get(activeRegiment.value) ?? [],
  ),
)

const selectedLabel = computed(() => {
  if (!model.value.length) return props.placeholder
  return model.value.map((value) => formatAdministrativeDivision(value)).join('、')
})

const pathValue = (division: string, regiment = '', company = '') =>
  formatAdministrativeDivision(
    [BINGTUAN_CORPS, division, regiment, company].filter(Boolean).join(' / '),
  )

const isSelected = (division: string, regiment = '', company = '') =>
  model.value.includes(pathValue(division, regiment, company))

const togglePath = (division: string, regiment = '', company = '') => {
  const value = pathValue(division, regiment, company)
  model.value = model.value.includes(value)
    ? model.value.filter((item) => item !== value)
    : [...model.value, value]
}

const selectDivision = (division: string) => {
  activeDivision.value = division
  activeRegiment.value = ''
  togglePath(division)
}

const selectRegiment = (regiment: string) => {
  activeRegiment.value = regiment
  togglePath(activeDivision.value, regiment)
}

const selectCompany = (company: string) => {
  togglePath(activeDivision.value, activeRegiment.value, company)
}

const clearSelection = () => {
  model.value = []
}

const updatePanelPosition = () => {
  if (!rootElement.value || !panelOpen.value) return
  const rect = rootElement.value.getBoundingClientRect()
  const width = Math.min(Math.max(rect.width, 620), window.innerWidth - 24)
  const estimatedHeight = 390
  const left = Math.min(
    Math.max(rect.left, 12),
    Math.max(12, window.innerWidth - width - 12),
  )
  const belowTop = rect.bottom + 8
  const top =
    belowTop + estimatedHeight <= window.innerHeight - 12
      ? belowTop
      : Math.max(12, rect.top - estimatedHeight - 8)
  panelStyle.value = {
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
  }
}

const openPanel = async () => {
  if (props.disabled) return
  panelOpen.value = !panelOpen.value
  if (!panelOpen.value) return
  if (!activeDivision.value && divisionOptions.value.length) {
    activeDivision.value = divisionOptions.value[0]
  }
  await nextTick()
  updatePanelPosition()
}

const closePanel = () => {
  panelOpen.value = false
}

const handleDocumentPointerDown = (event: PointerEvent) => {
  const target = event.target as Node
  if (
    rootElement.value?.contains(target) ||
    panelElement.value?.contains(target)
  ) {
    return
  }
  closePanel()
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') closePanel()
}

watch(panelOpen, async (open) => {
  if (!open) return
  await nextTick()
  updatePanelPosition()
})

onMounted(() => {
  document.addEventListener('pointerdown', handleDocumentPointerDown)
  document.addEventListener('keydown', handleKeydown)
  window.addEventListener('resize', updatePanelPosition)
  window.addEventListener('scroll', updatePanelPosition, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleDocumentPointerDown)
  document.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('resize', updatePanelPosition)
  window.removeEventListener('scroll', updatePanelPosition, true)
})
</script>

<template>
  <div ref="rootElement" class="division-multi-select">
    <button
      type="button"
      class="division-multi-trigger"
      :class="{ 'has-value': model.length, 'is-open': panelOpen }"
      :disabled="disabled"
      aria-haspopup="tree"
      :aria-expanded="panelOpen"
      @click="openPanel"
    >
      <LocationIcon />
      <span :title="selectedLabel">{{ selectedLabel }}</span>
      <small v-if="model.length">{{ model.length }}</small>
      <ChevronDownIcon class="division-multi-chevron" />
    </button>

    <Teleport to="body">
      <div
        v-if="panelOpen"
        ref="panelElement"
        class="division-multi-panel"
        :style="panelStyle"
      >
        <header class="division-multi-head">
          <span>流经行政区</span>
          <small>按兵团 / 师 / 团 / 连级联多选</small>
        </header>

        <div class="division-multi-columns">
          <section class="division-multi-column" aria-label="兵团级行政区划">
            <header>兵团</header>
            <button
              type="button"
              class="division-multi-option"
              :class="{ 'is-active': !activeDivision }"
              @click="activeDivision = ''; activeRegiment = ''"
            >
              <span>{{ BINGTUAN_CORPS }}</span>
            </button>
          </section>

          <section class="division-multi-column" aria-label="师级行政区划">
            <header>师</header>
            <button
              v-for="division in divisionOptions"
              :key="division"
              type="button"
              class="division-multi-option"
              :class="{ 'is-active': activeDivision === division }"
              @click="selectDivision(division)"
            >
              <span>{{ division }}</span>
              <CheckCircleIcon v-if="isSelected(division)" />
            </button>
          </section>

          <section class="division-multi-column" aria-label="团级行政区划">
            <header>团</header>
            <button
              v-for="regiment in regimentOptions"
              :key="regiment"
              type="button"
              class="division-multi-option"
              :class="{ 'is-active': activeRegiment === regiment }"
              @click="selectRegiment(regiment)"
            >
              <span>{{ regiment }}</span>
              <CheckCircleIcon
                v-if="isSelected(activeDivision, regiment)"
              />
            </button>
            <p v-if="!regimentOptions.length">请选择师</p>
          </section>

          <section class="division-multi-column" aria-label="连级行政区划">
            <header>连</header>
            <button
              v-for="company in companyOptions"
              :key="company"
              type="button"
              class="division-multi-option"
              :class="{ 'is-active': false }"
              @click="selectCompany(company)"
            >
              <span>{{ company }}</span>
              <CheckCircleIcon
                v-if="isSelected(activeDivision, activeRegiment, company)"
              />
            </button>
            <p v-if="!companyOptions.length">请选择团</p>
          </section>
        </div>

        <footer class="division-multi-foot">
          <span>已选 {{ model.length }} 项</span>
          <div>
            <button type="button" @click="clearSelection">清空</button>
            <button type="button" class="is-primary" @click="closePanel">完成</button>
          </div>
        </footer>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.division-multi-select {
  position: relative;
  min-width: 0;
}

.division-multi-trigger {
  display: flex;
  width: 100%;
  height: 36px;
  align-items: center;
  gap: 8px;
  padding: 0 10px;
  border: 1px solid #c8d5da;
  border-radius: 4px;
  color: #8a999f;
  background: #fff;
  font-size: 11px;
  text-align: left;
}

.division-multi-trigger:hover,
.division-multi-trigger.is-open {
  border-color: var(--water-primary);
}

.division-multi-trigger:focus-visible {
  border-color: var(--water-primary);
  outline: 0;
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.08);
}

.division-multi-trigger:disabled {
  color: #8b999f;
  background: #f5f8f9;
  cursor: not-allowed;
}

.division-multi-trigger > svg:first-child {
  flex: 0 0 17px;
  color: var(--water-primary);
  font-size: 17px;
}

.division-multi-trigger > span {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.division-multi-trigger > small {
  display: grid;
  width: 20px;
  height: 20px;
  flex: 0 0 20px;
  place-items: center;
  border-radius: 50%;
  color: #176d7f;
  background: #e3f2f6;
  font-size: 10px;
}

.division-multi-trigger.has-value {
  color: #2c454d;
}

.division-multi-chevron {
  flex: 0 0 16px;
  color: #667c84;
  font-size: 16px;
  transition: transform 0.16s ease;
}

.division-multi-trigger.is-open .division-multi-chevron {
  transform: rotate(180deg);
}

.division-multi-panel {
  position: fixed;
  z-index: 130;
  overflow: hidden;
  border: 1px solid #c9dce2;
  border-radius: 5px;
  background: #fff;
  box-shadow: 0 18px 44px rgba(17, 45, 54, 0.2);
}

.division-multi-head {
  display: flex;
  height: 42px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 13px;
  border-bottom: 1px solid #e0ebee;
  background: #f5fafb;
}

.division-multi-head span {
  color: #253f47;
  font-size: 12px;
  font-weight: 700;
}

.division-multi-head small {
  color: #7b8d94;
  font-size: 10px;
}

.division-multi-columns {
  display: grid;
  min-width: 560px;
  max-height: 285px;
  grid-template-columns: repeat(4, minmax(130px, 1fr));
  overflow: auto;
}

.division-multi-column {
  min-width: 0;
  padding: 7px;
  border-right: 1px solid #e4edef;
}

.division-multi-column:last-child {
  border-right: 0;
}

.division-multi-column > header {
  height: 27px;
  padding: 0 7px;
  color: #86969c;
  font-size: 10px;
  font-weight: 650;
  line-height: 27px;
}

.division-multi-option {
  display: flex;
  width: 100%;
  min-height: 32px;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 8px;
  border: 0;
  border-radius: 3px;
  color: #314a52;
  background: transparent;
  font-size: 11px;
  text-align: left;
}

.division-multi-option:hover {
  background: #f0f7f9;
}

.division-multi-option.is-active {
  color: var(--water-primary);
  background: #eaf3f9;
  font-weight: 650;
}

.division-multi-option span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.division-multi-option svg {
  flex: 0 0 15px;
  color: var(--water-primary);
  font-size: 15px;
}

.division-multi-column > p {
  margin: 0;
  padding: 18px 8px;
  color: #9ba8ad;
  font-size: 10px;
  text-align: center;
}

.division-multi-foot {
  display: flex;
  height: 48px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 12px;
  border-top: 1px solid #e4edef;
  background: #fbfdfe;
}

.division-multi-foot > span {
  color: #6e8188;
  font-size: 10px;
}

.division-multi-foot > div {
  display: flex;
  gap: 8px;
}

.division-multi-foot button {
  height: 30px;
  padding: 0 14px;
  border: 1px solid #cadadd;
  border-radius: 4px;
  color: #4c6268;
  background: #fff;
  font-size: 10px;
}

.division-multi-foot button.is-primary {
  border-color: var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

@media (max-width: 720px) {
  .division-multi-head small {
    display: none;
  }

  .division-multi-columns {
    max-height: min(320px, calc(100vh - 140px));
    grid-template-columns: repeat(4, 138px);
  }
}
</style>
