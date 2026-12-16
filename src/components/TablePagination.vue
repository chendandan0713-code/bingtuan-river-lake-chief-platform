<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    total: number
    page: number
    pageSize?: number
    label?: string
  }>(),
  {
    pageSize: 8,
    label: '列表分页',
  },
)

const emit = defineEmits<{
  'update:page': [page: number]
}>()

const pageCount = computed(() =>
  Math.max(1, Math.ceil(props.total / props.pageSize)),
)

const visiblePages = computed(() => {
  const visibleCount = Math.min(5, pageCount.value)
  const centeredStart = props.page - Math.floor(visibleCount / 2)
  const start = Math.max(
    1,
    Math.min(centeredStart, pageCount.value - visibleCount + 1),
  )
  return Array.from({ length: visibleCount }, (_, index) => start + index)
})

const goToPage = (page: number) => {
  emit('update:page', Math.min(Math.max(page, 1), pageCount.value))
}
</script>

<template>
  <nav class="data-list-pagination" :aria-label="label">
    <span class="data-list-page-total">共 {{ total }} 条</span>
    <button
      type="button"
      class="data-list-page-button"
      :disabled="page <= 1"
      aria-label="上一页"
      @click="goToPage(page - 1)"
    >
      &lt;
    </button>
    <button
      v-for="item in visiblePages"
      :key="item"
      type="button"
      class="data-list-page-button"
      :class="{ 'is-active': page === item }"
      :aria-current="page === item ? 'page' : undefined"
      @click="goToPage(item)"
    >
      {{ item }}
    </button>
    <button
      type="button"
      class="data-list-page-button"
      :disabled="page >= pageCount"
      aria-label="下一页"
      @click="goToPage(page + 1)"
    >
      &gt;
    </button>
  </nav>
</template>
