<script setup lang="ts">
import { computed } from 'vue'
import {
  BINGTUAN_CORPS,
  emptyAdministrativeDivisionFilter,
  parseAdministrativeDivision,
  type AdministrativeDivisionFilter,
} from '@/utils/administrativeDivision'

const props = defineProps<{
  regions: string[]
  compact?: boolean
}>()

const selection = defineModel<AdministrativeDivisionFilter>({ required: true })

const uniqueValues = (values: string[]) =>
  [...new Set(values.filter(Boolean))].sort((left, right) =>
    left.localeCompare(right, 'zh-CN', { numeric: true }),
  )

const parsedRegions = computed(() => props.regions.map(parseAdministrativeDivision))
const selected = computed(() => selection.value ?? emptyAdministrativeDivisionFilter())

const divisionOptions = computed(() =>
  uniqueValues(parsedRegions.value.map((item) => item.division)),
)
const regimentOptions = computed(() =>
  uniqueValues(
    parsedRegions.value
      .filter((item) => !selected.value.division || item.division === selected.value.division)
      .map((item) => item.regiment),
  ),
)
const companyOptions = computed(() =>
  uniqueValues(
    parsedRegions.value
      .filter(
        (item) =>
          (!selected.value.division || item.division === selected.value.division) &&
          (!selected.value.regiment || item.regiment === selected.value.regiment),
      )
      .map((item) => item.company),
  ),
)

const eventValue = (event: Event) => (event.target as HTMLSelectElement).value

const updateDivision = (event: Event) => {
  selection.value = {
    division: eventValue(event),
    regiment: '',
    company: '',
  }
}

const updateRegiment = (event: Event) => {
  selection.value = {
    ...selected.value,
    regiment: eventValue(event),
    company: '',
  }
}

const updateCompany = (event: Event) => {
  selection.value = {
    ...selected.value,
    company: eventValue(event),
  }
}
</script>

<template>
  <div
    class="division-filter-bar"
    :class="{ compact: props.compact }"
    aria-label="行政区划筛选"
  >
    <span class="division-filter-title">行政区划</span>
    <label class="division-filter-field">
      <span>兵团</span>
      <select disabled aria-label="兵团">
        <option>{{ BINGTUAN_CORPS }}</option>
      </select>
    </label>
    <label class="division-filter-field">
      <span>师</span>
      <select :value="selected.division" aria-label="按师级行政区划筛选" @change="updateDivision">
        <option value="">全部师</option>
        <option v-for="option in divisionOptions" :key="option" :value="option">{{ option }}</option>
      </select>
    </label>
    <label class="division-filter-field">
      <span>团</span>
      <select
        :value="selected.regiment"
        aria-label="按团级行政区划筛选"
        @change="updateRegiment"
      >
        <option value="">全部团</option>
        <option v-for="option in regimentOptions" :key="option" :value="option">
          {{ option }}
        </option>
      </select>
    </label>
    <label class="division-filter-field">
      <span>连</span>
      <select
        :value="selected.company"
        aria-label="按连级行政区划筛选"
        @change="updateCompany"
      >
        <option value="">全部连</option>
        <option v-for="option in companyOptions" :key="option" :value="option">
          {{ option }}
        </option>
      </select>
    </label>
  </div>
</template>

<style scoped>
.division-filter-bar {
  display: grid;
  grid-template-columns: auto repeat(4, minmax(120px, 1fr));
  align-items: end;
  gap: 8px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--water-line-soft);
  background: #f7fbfc;
}

.division-filter-title {
  align-self: center;
  color: #53676e;
  font-size: 11px;
  font-weight: 650;
  white-space: nowrap;
}

.division-filter-field {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
}

.division-filter-field > span {
  color: #75868c;
  font-size: 9px;
}

.division-filter-field select {
  width: 100%;
  height: 32px;
  min-width: 0;
  padding: 0 8px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  outline: none;
  color: #33444b;
  background: #fff;
  font-size: 12px;
}

.division-filter-field select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
}

.division-filter-field select:disabled {
  color: #49636b;
  background: #edf5f7;
  opacity: 1;
}

.division-filter-bar.compact {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  padding: 0;
  border: 0;
  background: transparent;
}

.division-filter-bar.compact .division-filter-title {
  display: none;
}

.division-filter-bar.compact .division-filter-field {
  gap: 2px;
}

.division-filter-bar.compact .division-filter-field > span {
  font-size: 8px;
}

.division-filter-bar.compact .division-filter-field select {
  height: 30px;
  padding: 0 6px;
  font-size: 10px;
}

@media (max-width: 900px) {
  .division-filter-bar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .division-filter-title {
    grid-column: 1 / -1;
  }
}

@media (max-width: 560px) {
  .division-filter-bar {
    grid-template-columns: 1fr;
  }
}
</style>
