<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  ChevronDownIcon,
  ChevronRightIcon,
  LocationIcon,
  SearchIcon,
} from 'tdesign-icons-vue-next'
import {
  BINGTUAN_CORPS,
  emptyAdministrativeDivisionFilter,
  parseAdministrativeDivision,
  type AdministrativeDivisionFilter,
} from '@/utils/administrativeDivision'

type TreeLevel = '兵团' | '师' | '团' | '连'

interface DivisionTreeNode {
  id: string
  label: string
  level: TreeLevel
  filter: AdministrativeDivisionFilter
  children: DivisionTreeNode[]
}

interface VisibleDivisionTreeNode extends DivisionTreeNode {
  depth: number
}

const props = defineProps<{
  regions: string[]
}>()

const selection = defineModel<AdministrativeDivisionFilter>({ required: true })

const searchText = ref('')
const selectedNodeId = ref('corps')
const expandedNodeIds = ref<string[]>(['corps'])
let initializedExpansion = false

const sortedEntries = <T>(entries: Iterable<[string, T]>) =>
  [...entries].sort(([left], [right]) =>
    left.localeCompare(right, 'zh-CN', { numeric: true }),
  )

const divisionTree = computed<DivisionTreeNode>(() => {
  const divisions = new Map<
    string,
    {
      regiments: Map<string, { companies: Map<string, true> }>
    }
  >()

  props.regions.forEach((region) => {
    const parsed = parseAdministrativeDivision(region)
    const division = parsed.division || '兵团直属'
    if (!divisions.has(division)) {
      divisions.set(division, { regiments: new Map() })
    }
    const divisionGroup = divisions.get(division)!

    if (!parsed.regiment) return
    if (!divisionGroup.regiments.has(parsed.regiment)) {
      divisionGroup.regiments.set(parsed.regiment, { companies: new Map() })
    }
    const regimentGroup = divisionGroup.regiments.get(parsed.regiment)!

    if (parsed.company) {
      regimentGroup.companies.set(parsed.company, true)
    }
  })

  const divisionNodes = sortedEntries(divisions.entries()).map(([division, group]) => ({
    id: `division:${division}`,
    label: division,
    level: '师' as const,
    filter: {
      division,
      regiment: '',
      company: '',
    },
    children: sortedEntries(group.regiments.entries()).map(([regiment, regimentGroup]) => ({
      id: `regiment:${division}:${regiment}`,
      label: regiment,
      level: '团' as const,
      filter: {
        division,
        regiment,
        company: '',
      },
      children: sortedEntries(regimentGroup.companies.entries())
        .map(([company]) => ({
          id: `company:${division}:${regiment}:${company}`,
          label: company,
          level: '连' as const,
          filter: {
            division,
            regiment,
            company,
          },
          children: [],
        })),
    })),
  }))

  return {
    id: 'corps',
    label: BINGTUAN_CORPS,
    level: '兵团',
    filter: emptyAdministrativeDivisionFilter(),
    children: divisionNodes,
  }
})

const findNode = (node: DivisionTreeNode, id: string): DivisionTreeNode | undefined => {
  if (node.id === id) return node
  for (const child of node.children) {
    const match = findNode(child, id)
    if (match) return match
  }
  return undefined
}

watch(
  divisionTree,
  (tree) => {
    if (!initializedExpansion) {
      expandedNodeIds.value = ['corps']
      initializedExpansion = true
    }
    if (!findNode(tree, selectedNodeId.value)) {
      selectedNodeId.value = 'corps'
      selection.value = emptyAdministrativeDivisionFilter()
    }
  },
  { immediate: true },
)

watch(
  selection,
  (value) => {
    if (!value.division) {
      selectedNodeId.value = 'corps'
      return
    }
    const nodeId = value.company
      ? `company:${value.division}:${value.regiment}:${value.company}`
      : value.regiment
        ? `regiment:${value.division}:${value.regiment}`
        : `division:${value.division}`
    if (!findNode(divisionTree.value, nodeId)) return
    selectedNodeId.value = nodeId
    expandedNodeIds.value = [
      ...new Set([
        ...expandedNodeIds.value,
        'corps',
        `division:${value.division}`,
        ...(value.regiment ? [`regiment:${value.division}:${value.regiment}`] : []),
      ]),
    ]
  },
  { deep: true },
)

const expandedIdSet = computed(() => new Set(expandedNodeIds.value))
const searchKeyword = computed(() => searchText.value.trim().toLowerCase())

const subtreeMatches = (node: DivisionTreeNode): boolean =>
  node.label.toLowerCase().includes(searchKeyword.value) ||
  node.children.some(subtreeMatches)

const visibleNodes = computed<VisibleDivisionTreeNode[]>(() => {
  const keyword = searchKeyword.value

  const flatten = (
    node: DivisionTreeNode,
    depth = 0,
  ): VisibleDivisionTreeNode[] => {
    const ownMatched = node.label.toLowerCase().includes(keyword)
    const hasMatchedDescendant = keyword ? node.children.some(subtreeMatches) : false

    if (keyword && !ownMatched && !hasMatchedDescendant) return []

    const shouldExpand = keyword
      ? !ownMatched && hasMatchedDescendant
      : expandedIdSet.value.has(node.id)
    const descendants = shouldExpand
      ? node.children.flatMap((child) => flatten(child, depth + 1))
      : []

    return [{ ...node, depth }, ...descendants]
  }

  return flatten(divisionTree.value)
})

const toggleNode = (node: DivisionTreeNode) => {
  if (!node.children.length) return
  expandedNodeIds.value = expandedIdSet.value.has(node.id)
    ? expandedNodeIds.value.filter((id) => id !== node.id)
    : [...expandedNodeIds.value, node.id]
}

const selectNode = (node: DivisionTreeNode) => {
  selectedNodeId.value = node.id
  selection.value = { ...node.filter }
}
</script>

<template>
  <aside class="division-tree-panel" aria-label="新疆生产建设兵团行政区划树">
    <header class="tree-panel-head">
      <div class="tree-panel-title">
        <LocationIcon />
        <span>行政区划</span>
      </div>
      <label class="tree-search">
        <SearchIcon />
        <input
          v-model="searchText"
          type="search"
          placeholder="搜索行政区划"
          aria-label="搜索行政区划"
        />
      </label>
    </header>

    <div class="division-tree" role="tree" aria-label="行政区划层级">
      <div
        v-for="node in visibleNodes"
        :key="node.id"
        class="tree-node"
        :style="{ '--tree-depth': node.depth }"
        role="treeitem"
        :aria-expanded="node.children.length ? expandedIdSet.has(node.id) : undefined"
      >
        <button
          type="button"
          class="tree-toggle"
          :aria-label="`${expandedIdSet.has(node.id) ? '收起' : '展开'}${node.label}`"
          :disabled="!node.children.length"
          @click="toggleNode(node)"
        >
          <ChevronDownIcon v-if="node.children.length && expandedIdSet.has(node.id)" />
          <ChevronRightIcon v-else-if="node.children.length" />
        </button>
        <button
          type="button"
          class="tree-select"
          :class="{ active: selectedNodeId === node.id }"
          @click="selectNode(node)"
        >
          <span class="tree-label">{{ node.label }}</span>
        </button>
      </div>
      <p v-if="!visibleNodes.length" class="tree-empty">未找到行政区划</p>
    </div>
  </aside>
</template>

<style scoped>
.division-tree-panel {
  display: flex;
  min-width: 0;
  overflow: hidden;
  flex-direction: column;
  border: 1px solid #d7e5ec;
  border-radius: 4px;
  background: #fff;
}

.tree-panel-head {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border-bottom: 1px solid #d7e5ec;
}

.tree-panel-title {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #243941;
  font-size: 15px;
  font-weight: 700;
}

.tree-panel-title svg {
  flex: 0 0 18px;
  color: var(--water-primary);
  font-size: 18px;
}

.tree-search {
  display: flex;
  height: 34px;
  align-items: center;
  gap: 7px;
  padding: 0 9px;
  border: 1px solid #cdd9df;
  border-radius: 3px;
  color: #8a9aa1;
  background: #fff;
}

.tree-search:focus-within {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
}

.tree-search svg {
  flex: 0 0 17px;
  font-size: 17px;
}

.tree-search input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  color: #2f4249;
  background: transparent;
  font-size: 13px;
}

.tree-search input::placeholder {
  color: #9aa8ae;
}

.division-tree {
  flex: 1;
  min-height: 0;
  padding: 8px 7px;
  overflow-y: auto;
}

.tree-node {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr);
  align-items: center;
  padding-left: calc(var(--tree-depth) * 13px);
}

.tree-toggle {
  display: grid;
  width: 24px;
  height: 34px;
  padding: 0;
  place-items: center;
  border: 0;
  color: #536870;
  background: transparent;
  font-size: 15px;
}

.tree-toggle:hover:not(:disabled) {
  color: var(--water-primary);
}

.tree-toggle:disabled {
  cursor: default;
}

.tree-select {
  min-width: 0;
  height: 34px;
  padding: 0 9px;
  overflow: hidden;
  border: 0;
  border-radius: 3px;
  color: #31464e;
  background: transparent;
  font-size: 13px;
  text-align: left;
}

.tree-select:hover {
  background: #f1f7f9;
}

.tree-select.active {
  color: var(--water-primary);
  background: var(--water-primary-soft);
  font-weight: 650;
  box-shadow: none;
}

.tree-label {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tree-empty {
  margin: 0;
  padding: 24px 8px;
  color: #8b9ba1;
  font-size: 12px;
  text-align: center;
}
</style>
