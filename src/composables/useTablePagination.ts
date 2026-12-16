import { computed, ref, watch } from 'vue'

interface ReadonlyRows<T> {
  readonly value: readonly T[]
}

export function useTablePagination<T>(rows: ReadonlyRows<T>, pageSize: number) {
  const page = ref(1)
  const pageCount = computed(() =>
    Math.max(1, Math.ceil(rows.value.length / pageSize)),
  )
  const pageRows = computed(() => {
    const start = (page.value - 1) * pageSize
    return rows.value.slice(start, start + pageSize)
  })

  const resetPage = () => {
    page.value = 1
  }

  watch(pageCount, (count) => {
    if (page.value > count) page.value = count
  })

  return {
    page,
    pageCount,
    pageRows,
    resetPage,
  }
}
