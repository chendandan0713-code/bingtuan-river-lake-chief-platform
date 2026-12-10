<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import DevAnnotationLayer from '@/components/DevAnnotationLayer.vue'
import { devAnnotationPages } from '@/data/devAnnotations'

const route = useRoute()

const annotationContentSelector = computed(() => {
  if (route.path.startsWith('/admin')) return '.admin-stage'
  if (route.path.startsWith('/mobile')) return '.mobile-device'
  return '.main-stage'
})
</script>

<template>
  <RouterView />
  <DevAnnotationLayer
    :pages="devAnnotationPages"
    :current-route-name="String(route.name || '')"
    :content-selector="annotationContentSelector"
    storage-key="bingtuan-river-lake-dev-annotations"
    toggle-label="开发标注"
    panel-title="开发标注"
    fallback-panel-title="当前页面尚未配置开发标注"
  />
</template>
