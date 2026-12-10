<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ArrowLeftIcon } from 'tdesign-icons-vue-next'

const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    backTo?: string
  }>(),
  {
    subtitle: '',
    backTo: '/mobile/home',
  },
)

const emit = defineEmits<{
  back: []
}>()

const router = useRouter()

const goBack = () => {
  if (!props.backTo) {
    emit('back')
    return
  }

  router.push(props.backTo)
}
</script>

<template>
  <header class="mobile-page-header">
    <button type="button" class="mobile-header-back" aria-label="返回" @click="goBack">
      <ArrowLeftIcon />
    </button>
    <div class="mobile-header-copy">
      <strong>{{ title }}</strong>
      <small v-if="subtitle">{{ subtitle }}</small>
    </div>
    <div class="mobile-header-actions">
      <slot name="actions"></slot>
    </div>
  </header>
</template>
