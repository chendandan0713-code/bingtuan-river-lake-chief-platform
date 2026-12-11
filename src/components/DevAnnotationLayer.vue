<script setup lang="ts">
// Copy this component into the target project and keep it mounted at the shell level.
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import {
  type DevAnnotationImage,
  type DevAnnotationItem,
  type DevAnnotationPage,
} from '@/data/devAnnotations'

interface MarkerPosition {
  left: number
  top: number
}

type PanelMode = 'closed' | 'list'

const props = withDefaults(defineProps<{
  pages: DevAnnotationPage[]
  currentRouteName: string
  storageKey: string
  contentSelector?: string
  toggleLabel?: string
  panelTitle?: string
  fallbackPanelTitle?: string
}>(), {
  contentSelector: '.content-area',
  toggleLabel: '开发标注',
  panelTitle: '开发标注',
  fallbackPanelTitle: '当前页面',
})

function storedMarkersVisible() {
  if (typeof window === 'undefined') return true
  return window.localStorage.getItem(props.storageKey) !== 'hidden'
}

const panelMode = ref<PanelMode>('closed')
const markersVisible = ref(storedMarkersVisible())
const activeItemId = ref('')
const markerPositions = ref<Record<string, MarkerPosition>>({})
const existingItemIds = ref<string[]>([])
const targetElements = new Map<string, HTMLElement>()
const highlightedItemId = ref('')
const previewImage = ref<DevAnnotationImage>()

let measureFrame = 0
let resizeObserver: ResizeObserver | null = null
let mutationObserver: MutationObserver | null = null
let delayedMeasureTimers: number[] = []

const annotationPage = computed(() => {
  const routeName = props.currentRouteName
  return props.pages.find((page) => page.routeNames.includes(routeName)) || {
    routeNames: [],
    title: props.fallbackPanelTitle,
    items: [],
  }
})

const availableItems = computed(() =>
  annotationPage.value.items.filter((item) => existingItemIds.value.includes(item.id)),
)
const panelOpen = computed(() => panelMode.value !== 'closed')

function itemNumber(item: DevAnnotationItem) {
  return availableItems.value.findIndex((entry) => entry.id === item.id) + 1
}

const markerItems = computed(() =>
  availableItems.value
    .map((item, index) => ({
      item,
      number: index + 1,
      position: markerPositions.value[item.id],
    }))
    .filter(
      (
        marker,
      ): marker is {
        item: DevAnnotationItem
        number: number
        position: MarkerPosition
      } => Boolean(marker.position),
    ),
)

function contentRoot() {
  return document.querySelector<HTMLElement>(props.contentSelector)
}

function findTarget(item: DevAnnotationItem) {
  const root = contentRoot()
  return root?.querySelector<HTMLElement>(item.selector) || null
}

function activeContentOverlay(root: HTMLElement) {
  const overlays = root.querySelectorAll<HTMLElement>(
    '.dialog-backdrop, .project-dialog-backdrop, .river-record-overlay, .mobile-sheet-layer',
  )
  return overlays.item(overlays.length - 1)
}

function updateMarkerPositions() {
  const nextPositions: Record<string, MarkerPosition> = {}
  const nextExistingItemIds: string[] = []
  const root = contentRoot()
  const overlay = root ? activeContentOverlay(root) : null
  targetElements.clear()

  for (const item of annotationPage.value.items) {
    const element = findTarget(item)
    if (!element) continue
    if (overlay && !overlay.contains(element)) continue

    nextExistingItemIds.push(item.id)
    targetElements.set(item.id, element)

    const rect = element.getBoundingClientRect()
    const visible =
      rect.bottom > 64 &&
      rect.top < window.innerHeight &&
      rect.right > 0 &&
      rect.left < window.innerWidth
    if (!visible) continue

    const baseLeft = Math.min(Math.max(rect.left + 10, 8), window.innerWidth - 38)
    const baseTop = Math.min(Math.max(rect.top + 9, 74), window.innerHeight - 38)
    let left = baseLeft
    let top = baseTop
    let attempt = 0

    while (
      Object.values(nextPositions).some(
        (position) =>
          Math.abs(position.left - left) < 28 &&
          Math.abs(position.top - top) < 28,
      )
    ) {
      top += 30
      if (top > window.innerHeight - 38) {
        top = baseTop
        left += 30
      }
      attempt += 1
      if (attempt > annotationPage.value.items.length) break
    }

    nextPositions[item.id] = {
      left: Math.min(left, window.innerWidth - 38),
      top: Math.min(top, window.innerHeight - 38),
    }
  }

  if (nextExistingItemIds.join('|') !== existingItemIds.value.join('|')) {
    existingItemIds.value = nextExistingItemIds
  }
  markerPositions.value = nextPositions
}

function scheduleMeasure() {
  cancelAnimationFrame(measureFrame)
  measureFrame = requestAnimationFrame(updateMarkerPositions)
}

function schedulePageMeasure() {
  delayedMeasureTimers.forEach((timer) => window.clearTimeout(timer))
  delayedMeasureTimers = [80, 280, 650].map((delay) =>
    window.setTimeout(scheduleMeasure, delay),
  )
}

function clearHighlight() {
  if (highlightedItemId.value) {
    targetElements
      .get(highlightedItemId.value)
      ?.classList.remove('dev-annotation-target-active')
  }
  highlightedItemId.value = ''
}

function observeContentRoot() {
  resizeObserver?.disconnect()
  mutationObserver?.disconnect()

  const root = contentRoot()
  if (!root) return

  resizeObserver = new ResizeObserver(scheduleMeasure)
  resizeObserver.observe(root)
  mutationObserver = new MutationObserver(scheduleMeasure)
  mutationObserver.observe(root, { childList: true, subtree: true, characterData: true })
}

function highlightItem(item: DevAnnotationItem) {
  clearHighlight()
  const element = targetElements.get(item.id)
  if (!element) return

  highlightedItemId.value = item.id
  element.classList.add('dev-annotation-target-active')
}

function focusItem(item: DevAnnotationItem) {
  const element = targetElements.get(item.id)
  if (!element) return

  highlightItem(item)
  element.scrollIntoView({ behavior: 'smooth', block: 'center' })
  window.setTimeout(scheduleMeasure, 280)
}

function closeAllAnnotations() {
  panelMode.value = 'closed'
  activeItemId.value = ''
  clearHighlight()
  closeImagePreview()
}

function toggleMarkersVisible() {
  markersVisible.value = !markersVisible.value
  if (!markersVisible.value) {
    closeAllAnnotations()
    return
  }
  window.setTimeout(scheduleMeasure, 0)
}

function toggleMarkerItem(item: DevAnnotationItem) {
  if (panelOpen.value && activeItemId.value === item.id) {
    closeAllAnnotations()
    return
  }
  activeItemId.value = item.id
  panelMode.value = 'list'
  focusItem(item)
}

function openImagePreview(image: DevAnnotationImage) {
  previewImage.value = image
}

function closeImagePreview() {
  previewImage.value = undefined
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && previewImage.value) {
    closeImagePreview()
    return
  }
  if (event.key === 'Escape' && panelOpen.value) closeAllAnnotations()
}

watch(panelMode, (mode) => {
  if (mode === 'closed') {
    clearHighlight()
    closeImagePreview()
  }
  nextTick(scheduleMeasure)
})

watch(markersVisible, (visible) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(props.storageKey, visible ? 'visible' : 'hidden')
  }
  if (visible) nextTick(scheduleMeasure)
})

watch(
  () => [props.currentRouteName, props.contentSelector],
  async () => {
    clearHighlight()
    activeItemId.value = ''
    panelMode.value = 'closed'
    markerPositions.value = {}
    existingItemIds.value = []
    await nextTick()
    observeContentRoot()
    schedulePageMeasure()
  },
)

onMounted(() => {
  observeContentRoot()
  window.addEventListener('scroll', scheduleMeasure, true)
  window.addEventListener('resize', scheduleMeasure)
  window.addEventListener('keydown', handleKeydown)
  schedulePageMeasure()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(measureFrame)
  delayedMeasureTimers.forEach((timer) => window.clearTimeout(timer))
  resizeObserver?.disconnect()
  mutationObserver?.disconnect()
  window.removeEventListener('scroll', scheduleMeasure, true)
  window.removeEventListener('resize', scheduleMeasure)
  window.removeEventListener('keydown', handleKeydown)
  clearHighlight()
})
</script>

<template>
  <button
    type="button"
    class="dev-annotation-toggle"
    :class="{ 'is-active': !markersVisible }"
    :aria-pressed="!markersVisible"
    :title="markersVisible ? '隐藏全部开发标注' : '显示全部开发标注'"
    :aria-label="markersVisible ? '隐藏全部开发标注' : '显示全部开发标注'"
    @click="toggleMarkersVisible"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6M10 13l-2 2 2 2m4-4 2 2-2 2" />
    </svg>
    <span>{{ toggleLabel }}</span>
    <em>{{ availableItems.length }}</em>
  </button>

  <Teleport to="body">
    <div
      v-show="markersVisible"
      class="dev-annotation-marker-layer"
      aria-label="页面开发标注"
    >
      <button
        v-for="marker in markerItems"
        :key="marker.item.id"
        type="button"
        class="dev-annotation-marker"
        :class="{
          'is-active': panelOpen && activeItemId === marker.item.id,
        }"
        :style="{
          left: `${marker.position.left}px`,
          top: `${marker.position.top}px`,
        }"
        :aria-label="`查看全部开发标注（第 ${marker.number} 项：${marker.item.title}）`"
        :aria-pressed="panelOpen && activeItemId === marker.item.id"
        @mouseenter="highlightItem(marker.item)"
        @mouseleave="clearHighlight"
        @click="toggleMarkerItem(marker.item)"
      >
        {{ marker.number }}
      </button>
    </div>

    <aside
      v-if="panelOpen"
      class="dev-annotation-panel"
      aria-label="开发标注说明"
    >
      <header class="dev-annotation-head">
        <div>
          <span class="dev-annotation-title">
            <i />
            {{ panelTitle }}
          </span>
          <strong>{{ annotationPage.title }}</strong>
        </div>
        <button
          type="button"
          class="dev-annotation-close"
          title="关闭全部开发标注"
          aria-label="关闭全部开发标注"
          @click="closeAllAnnotations"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </header>

      <div class="dev-annotation-summary">
        <span>当前页面共 {{ availableItems.length }} 项</span>
        <small>数据来源 · 开发要点</small>
      </div>

      <div class="dev-annotation-list">
        <article
          v-for="item in availableItems"
          :key="item.id"
          class="dev-annotation-card"
          :class="{ 'is-active': panelOpen && activeItemId === item.id }"
          @mouseenter="highlightItem(item)"
          @mouseleave="clearHighlight"
          @click="focusItem(item)"
        >
          <header>
            <span>{{ itemNumber(item) }}</span>
            <strong>{{ item.title }}</strong>
          </header>

          <div v-if="item.images?.length" class="dev-annotation-image-list">
            <button
              v-for="image in item.images"
              :key="image.src"
              type="button"
              class="dev-annotation-image-card"
              :aria-label="`放大查看：${image.caption || image.alt}`"
              @click.stop="openImagePreview(image)"
            >
              <img :src="image.src" :alt="image.alt" loading="lazy" />
              <span>{{ image.caption || '业务流程图' }} · 点击放大</span>
            </button>
          </div>

          <section>
            <h4>数据来源</h4>
            <p>{{ item.source }}</p>
          </section>

          <section>
            <h4>开发要点</h4>
            <ul>
              <li v-for="point in item.points" :key="point">{{ point }}</li>
            </ul>
          </section>
        </article>
      </div>
    </aside>

    <div
      v-if="previewImage"
      class="dev-annotation-image-preview"
      role="dialog"
      aria-modal="true"
      :aria-label="previewImage.caption || previewImage.alt"
      @click.self="closeImagePreview"
    >
      <button
        type="button"
        class="dev-annotation-image-preview-close"
        title="关闭业务流程图片"
        aria-label="关闭业务流程图片"
        @click="closeImagePreview"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      </button>
      <div class="dev-annotation-image-preview-content">
        <img :src="previewImage.src" :alt="previewImage.alt" />
        <p v-if="previewImage.caption">{{ previewImage.caption }}</p>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.dev-annotation-toggle {
  position: fixed;
  z-index: 132;
  top: 72px;
  right: 16px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 9px;
  color: #5e7086;
  background: #f4f7fb;
  border: 1px solid #dfe7f1;
  border-radius: 6px;
  font: inherit;
  font-size: 11px;
  cursor: pointer;
  transition:
    color 0.15s ease,
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.dev-annotation-toggle:hover,
.dev-annotation-toggle.is-active {
  color: #2f64aa;
  background: #edf4ff;
  border-color: #b9d1f2;
}

.dev-annotation-toggle svg {
  font-size: 14px;
  width: 14px;
  height: 14px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.dev-annotation-toggle em {
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  color: #83560d;
  background: #fff0bb;
  border-radius: 9px;
  font-size: 9px;
  font-style: normal;
  font-weight: 700;
  line-height: 17px;
}

.dev-annotation-marker-layer {
  position: fixed;
  z-index: 131;
  inset: 0;
  pointer-events: none;
}

.dev-annotation-marker {
  position: fixed;
  display: grid;
  width: 25px;
  height: 25px;
  padding: 0;
  place-items: center;
  color: #fff;
  background: #f2b31a;
  border: 2px solid #fff;
  border-radius: 50%;
  box-shadow:
    0 0 0 2px rgba(242, 179, 26, 0.75),
    0 5px 14px rgba(37, 58, 85, 0.22);
  font: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  pointer-events: auto;
  transform: translate(-4px, -4px);
}

.dev-annotation-marker:hover {
  background: #e59e00;
  transform: translate(-4px, -4px) scale(1.08);
}

.dev-annotation-marker.is-active {
  color: #7a4d00;
  background: #fff0b0;
  border-color: #fff;
  box-shadow:
    0 0 0 3px rgba(229, 158, 0, 0.95),
    0 7px 18px rgba(37, 58, 85, 0.28);
  transform: translate(-4px, -4px) scale(1.08);
}

.dev-annotation-panel {
  position: fixed;
  z-index: 130;
  top: 116px;
  right: 16px;
  bottom: 16px;
  display: flex;
  width: min(360px, calc(100vw - 32px));
  overflow: hidden;
  flex-direction: column;
  color: #344a61;
  background: rgba(255, 255, 255, 0.98);
  border: 1px solid #dce6f2;
  border-radius: 10px;
  box-shadow: 0 16px 44px rgba(24, 47, 78, 0.18);
  backdrop-filter: blur(12px);
}

.dev-annotation-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 13px;
  border-bottom: 1px solid #edf1f6;
}

.dev-annotation-head > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 5px;
}

.dev-annotation-title {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #2b4664;
  font-size: 16px;
  font-weight: 700;
}

.dev-annotation-title i {
  width: 10px;
  height: 10px;
  background: #f2b31a;
  border-radius: 50%;
  box-shadow: 0 0 0 4px rgba(242, 179, 26, 0.14);
}

.dev-annotation-head strong {
  overflow: hidden;
  color: #74869a;
  font-size: 11px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dev-annotation-close {
  display: grid;
  flex: 0 0 auto;
  width: 28px;
  height: 28px;
  padding: 0;
  place-items: center;
  color: #8392a4;
  background: #f5f8fc;
  border: 1px solid #e6edf5;
  border-radius: 6px;
  font-size: 15px;
  cursor: pointer;
}

.dev-annotation-close svg,
.dev-annotation-image-preview-close svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
}

.dev-annotation-close:hover {
  color: #315f99;
  background: #edf4ff;
  border-color: #c6d9f2;
}

.dev-annotation-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 16px;
  color: #667b91;
  background: #f8fafc;
  border-bottom: 1px solid #edf1f6;
  font-size: 10px;
}

.dev-annotation-summary small {
  color: #9aa7b5;
  font-size: 9px;
}

.dev-annotation-list {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  overflow-y: auto;
}

.dev-annotation-card {
  flex: 0 0 auto;
  padding: 12px;
  background: #fff;
  border: 1px solid #e3eaf3;
  border-left: 3px solid #f2b31a;
  border-radius: 8px;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease,
    transform 0.15s ease;
}

.dev-annotation-card:hover {
  border-color: #bed3ee;
  border-left-color: #dfa000;
  box-shadow: 0 8px 20px rgba(35, 64, 102, 0.09);
  transform: translateY(-1px);
}

.dev-annotation-card.is-active {
  border-color: #b9d1ef;
  border-left-color: #e5a000;
  box-shadow: 0 0 0 2px rgba(242, 179, 26, 0.12);
}

.dev-annotation-card > header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eff3f7;
}

.dev-annotation-card > header span {
  display: grid;
  flex: 0 0 auto;
  width: 24px;
  height: 24px;
  place-items: center;
  color: #fff;
  background: #f2b31a;
  border-radius: 50%;
  font-size: 10px;
  font-weight: 700;
}

.dev-annotation-card > header strong {
  color: #2e4865;
  font-size: 12px;
  line-height: 1.45;
}

.dev-annotation-image-list {
  display: grid;
  gap: 8px;
  margin-top: 10px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.dev-annotation-image-card {
  display: block;
  min-width: 0;
  padding: 0;
  overflow: hidden;
  background: #f7faff;
  border: 1px solid #e1eaf5;
  border-radius: 7px;
  font: inherit;
  text-align: left;
  cursor: zoom-in;
}

.dev-annotation-image-card:only-child {
  grid-column: 1 / -1;
}

.dev-annotation-image-card:hover {
  border-color: #aac8ec;
  box-shadow: 0 6px 16px rgba(38, 77, 124, 0.1);
}

.dev-annotation-image-card img {
  display: block;
  width: 100%;
  height: 170px;
  background: #fff;
  object-fit: cover;
  object-position: top center;
}

.dev-annotation-image-card:only-child img {
  height: 250px;
  object-fit: contain;
}

.dev-annotation-image-card span {
  display: block;
  padding: 8px 10px;
  color: #35699f;
  border-top: 1px solid #e6edf6;
  font-size: 9px;
  font-weight: 600;
  line-height: 1.45;
}

.dev-annotation-card section {
  margin-top: 10px;
}

.dev-annotation-card h4 {
  margin: 0 0 5px;
  color: #2d6da9;
  font-size: 10px;
  font-weight: 700;
}

.dev-annotation-card p {
  margin: 0;
  color: #566b81;
  font-size: 10px;
  line-height: 1.7;
}

.dev-annotation-card ul {
  margin: 0;
  padding-left: 17px;
  color: #53687e;
  font-size: 10px;
  line-height: 1.7;
}

.dev-annotation-card li + li {
  margin-top: 3px;
}

.dev-annotation-image-preview {
  position: fixed;
  z-index: 150;
  inset: 0;
  padding: 68px 24px 28px;
  overflow: auto;
  background: rgba(15, 29, 47, 0.78);
  backdrop-filter: blur(6px);
}

.dev-annotation-image-preview-content {
  width: min(920px, 100%);
  margin: 0 auto;
}

.dev-annotation-image-preview-content img {
  display: block;
  width: 100%;
  height: auto;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.32);
}

.dev-annotation-image-preview-content p {
  margin: 12px 0 0;
  color: #fff;
  font-size: 12px;
  text-align: center;
}

.dev-annotation-image-preview-close {
  position: fixed;
  top: 18px;
  right: 18px;
  display: grid;
  width: 36px;
  height: 36px;
  padding: 0;
  place-items: center;
  color: #fff;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.34);
  border-radius: 8px;
  font-size: 18px;
  cursor: pointer;
}

.dev-annotation-image-preview-close:hover {
  background: rgba(255, 255, 255, 0.26);
}

:global(.dev-annotation-target-active) {
  outline: 2px solid rgba(242, 179, 26, 0.9) !important;
  outline-offset: 3px;
  box-shadow: 0 0 0 5px rgba(242, 179, 26, 0.13);
  transition:
    outline-color 0.15s ease,
    box-shadow 0.15s ease;
}

@media (max-width: 720px) {
  .dev-annotation-toggle {
    top: 64px;
    right: 10px;
  }

  .dev-annotation-toggle > span {
    display: none;
  }

  .dev-annotation-panel {
    top: auto;
    right: 8px;
    bottom: 8px;
    left: 8px;
    width: auto;
    max-height: min(68vh, 620px);
  }
}

@media (max-width: 420px) {
  .dev-annotation-image-list {
    grid-template-columns: 1fr;
  }
}
</style>
