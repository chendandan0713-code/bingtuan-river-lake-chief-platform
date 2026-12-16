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
  type AdministrativeDivision,
} from '@/utils/administrativeDivision'

const props = withDefaults(
  defineProps<{
    regions: string[]
    placeholder?: string
    disabled?: boolean
    compact?: boolean
  }>(),
  {
    placeholder: '请选择兵团、师、团、连行政区划',
    disabled: false,
    compact: false,
  },
)

const model = defineModel<AdministrativeDivision>({ required: true })

const rootElement = ref<HTMLElement | null>(null)
const panelElement = ref<HTMLElement | null>(null)
const panelOpen = ref(false)
const panelStyle = ref<Record<string, string>>({})

const sortValues = (values: Iterable<string>) =>
  [...new Set(values)]
    .filter(Boolean)
    .sort((left, right) => left.localeCompare(right, 'zh-CN', { numeric: true }))

const divisionTree = computed(() => {
  const tree = new Map<
    string,
    Map<string, Set<string>>
  >()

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
  sortValues(divisionTree.value.get(model.value.division)?.keys() ?? []),
)
const companyOptions = computed(() =>
  sortValues(
    divisionTree.value
      .get(model.value.division)
      ?.get(model.value.regiment) ?? [],
  ),
)

const selectedLabel = computed(() => {
  if (!model.value.division) return props.placeholder
  return formatAdministrativeDivision(
    [
      BINGTUAN_CORPS,
      model.value.division,
      model.value.regiment,
      model.value.company,
    ]
      .filter(Boolean)
      .join(' / '),
  )
})

const setPath = (division = '', regiment = '', company = '') => {
  model.value = {
    corps: BINGTUAN_CORPS,
    division,
    regiment,
    company,
  }
}

const selectCorps = () => {
  setPath()
  closePanel()
}

const selectDivision = (division: string) => {
  setPath(division)
  if (!divisionTree.value.get(division)?.size) closePanel()
}

const selectRegiment = (regiment: string) => {
  setPath(model.value.division, regiment)
  if (!divisionTree.value.get(model.value.division)?.get(regiment)?.size) closePanel()
}

const selectCompany = (company: string) => {
  setPath(model.value.division, model.value.regiment, company)
  closePanel()
}

const updatePanelPosition = () => {
  if (!rootElement.value || !panelOpen.value) return

  const rect = rootElement.value.getBoundingClientRect()
  const width = props.compact
    ? Math.min(Math.max(rect.width, 300), window.innerWidth - 24)
    : Math.min(Math.max(rect.width, 620), window.innerWidth - 24)
  const estimatedHeight = props.compact ? 300 : 330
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
  <div ref="rootElement" class="division-tree-select">
    <button
      type="button"
      class="division-tree-trigger"
      :class="{ 'has-value': model.division, 'is-open': panelOpen }"
      :disabled="disabled"
      aria-haspopup="tree"
      :aria-expanded="panelOpen"
      @click="openPanel"
    >
      <LocationIcon />
      <span>{{ selectedLabel }}</span>
      <ChevronDownIcon class="division-tree-chevron" />
    </button>

    <Teleport to="body">
      <div
        v-if="panelOpen"
        ref="panelElement"
        class="division-tree-select-panel"
        :class="{ 'is-compact': compact }"
        :style="panelStyle"
      >
        <header class="division-tree-select-head">
          <span>行政区划</span>
          <small>兵团 / 师 / 团 / 连四级</small>
        </header>

        <div class="division-tree-columns">
          <section class="division-tree-column" aria-label="兵团级行政区划">
            <header>兵团</header>
            <button
              type="button"
              class="division-tree-option"
              :class="{ 'is-active': !model.division }"
              @click="selectCorps"
            >
              <span>{{ BINGTUAN_CORPS }}</span>
              <CheckCircleIcon v-if="!model.division" />
            </button>
          </section>

          <section class="division-tree-column" aria-label="师级行政区划">
            <header>师</header>
            <button
              v-for="division in divisionOptions"
              :key="division"
              type="button"
              class="division-tree-option"
              :class="{ 'is-active': model.division === division }"
              @click="selectDivision(division)"
            >
              <span>{{ division }}</span>
              <CheckCircleIcon
                v-if="model.division === division && !model.regiment && !model.company"
              />
            </button>
            <p v-if="!divisionOptions.length">暂无师级区划</p>
          </section>

          <section class="division-tree-column" aria-label="团级行政区划">
            <header>团</header>
            <button
              v-for="regiment in regimentOptions"
              :key="regiment"
              type="button"
              class="division-tree-option"
              :class="{ 'is-active': model.regiment === regiment }"
              @click="selectRegiment(regiment)"
            >
              <span>{{ regiment }}</span>
              <CheckCircleIcon
                v-if="model.regiment === regiment && !model.company"
              />
            </button>
            <p v-if="!regimentOptions.length">请选择师</p>
          </section>

          <section class="division-tree-column" aria-label="连级行政区划">
            <header>连</header>
            <button
              v-for="company in companyOptions"
              :key="company"
              type="button"
              class="division-tree-option"
              :class="{ 'is-active': model.company === company }"
              @click="selectCompany(company)"
            >
              <span>{{ company }}</span>
              <CheckCircleIcon v-if="model.company === company" />
            </button>
            <p v-if="!companyOptions.length">请选择团</p>
          </section>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.division-tree-select {
  position: relative;
  min-width: 0;
}

.division-tree-trigger {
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

.division-tree-trigger:hover,
.division-tree-trigger.is-open {
  border-color: var(--water-primary);
}

.division-tree-trigger:focus-visible {
  border-color: var(--water-primary);
  outline: 0;
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.08);
}

.division-tree-trigger:disabled {
  color: #8b999f;
  background: #f5f8f9;
  cursor: not-allowed;
}

.division-tree-trigger > svg:first-child {
  flex: 0 0 17px;
  color: var(--water-primary);
  font-size: 17px;
}

.division-tree-trigger > span {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.division-tree-trigger.has-value {
  color: #2c454d;
}

.division-tree-chevron {
  flex: 0 0 16px;
  color: #667c84;
  font-size: 16px;
  transition: transform 0.16s ease;
}

.division-tree-trigger.is-open .division-tree-chevron {
  transform: rotate(180deg);
}

.division-tree-select-panel {
  position: fixed;
  z-index: 130;
  overflow: hidden;
  border: 1px solid #c9dce2;
  border-radius: 5px;
  background: #fff;
  box-shadow: 0 18px 44px rgba(17, 45, 54, 0.2);
}

.division-tree-select-head {
  display: flex;
  height: 42px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 13px;
  border-bottom: 1px solid #e0ebee;
  background: #f5fafb;
}

.division-tree-select-head span {
  color: #253f47;
  font-size: 12px;
  font-weight: 700;
}

.division-tree-select-head small {
  color: #7b8d94;
  font-size: 10px;
}

.division-tree-columns {
  display: grid;
  min-width: 560px;
  max-height: 285px;
  grid-template-columns: repeat(4, minmax(130px, 1fr));
  overflow: auto;
}

.division-tree-column {
  min-width: 0;
  padding: 7px;
  border-right: 1px solid #e4edef;
}

.division-tree-column:last-child {
  border-right: 0;
}

.division-tree-column > header {
  height: 27px;
  padding: 0 7px;
  color: #86969c;
  font-size: 10px;
  font-weight: 650;
  line-height: 27px;
}

.division-tree-option {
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

.division-tree-option:hover {
  background: #f0f7f9;
}

.division-tree-option.is-active {
  color: var(--water-primary);
  background: #eaf3f9;
  font-weight: 650;
}

.division-tree-option span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.division-tree-option svg {
  flex: 0 0 15px;
  color: var(--water-primary);
  font-size: 15px;
}

.division-tree-column > p {
  margin: 0;
  padding: 18px 8px;
  color: #9ba8ad;
  font-size: 10px;
  text-align: center;
}

.division-tree-select-panel.is-compact .division-tree-select-head {
  height: 38px;
  padding: 0 10px;
}

.division-tree-select-panel.is-compact .division-tree-columns {
  min-width: 0;
  max-height: min(300px, calc(100vh - 130px));
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.division-tree-select-panel.is-compact .division-tree-column {
  padding: 5px;
}

.division-tree-select-panel.is-compact .division-tree-column > header {
  padding: 0 5px;
}

.division-tree-select-panel.is-compact .division-tree-option {
  gap: 3px;
  padding: 0 5px;
  font-size: 10px;
}

@media (max-width: 720px) {
  .division-tree-select-head small {
    display: none;
  }

  .division-tree-columns {
    max-height: min(320px, calc(100vh - 100px));
    grid-template-columns: repeat(4, 138px);
  }

  .division-tree-select-panel.is-compact .division-tree-columns {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
