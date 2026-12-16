<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import {
  CloseIcon,
  FlagIcon,
  ImageIcon,
  LocationIcon,
} from 'tdesign-icons-vue-next'
import riverImageFallback from '@/assets/rivers/river-manas.jpg'
import satelliteImage from '@/assets/xinjiang-satellite.png'
import {
  BINGTUAN_CORPS,
  formatAdministrativeDivision,
  parseAdministrativeDivision,
  type AdministrativeDivision,
} from '@/utils/administrativeDivision'
import AdministrativeDivisionTreeSelect from '@/components/AdministrativeDivisionTreeSelect.vue'

export interface MobilePublicSignTarget {
  id: string
  type: '河流' | '湖泊' | '水库'
  name: string
  code: string
  division: string
  chief: string
}

export interface MobilePublicSignForm {
  code: string
  name: string
  region: string
  longitude: string
  latitude: string
  managementUnit: string
  contact: string
  phone: string
  image: string
}

const props = defineProps<{
  open: boolean
  target: MobilePublicSignTarget | null
  initialValue: MobilePublicSignForm | null
  administrativeDivisions: string[]
}>()

const emit = defineEmits<{
  close: []
  save: [value: MobilePublicSignForm]
}>()

const form = reactive<MobilePublicSignForm>(createDefaultForm())
const division = reactive<AdministrativeDivision>({
  corps: BINGTUAN_CORPS,
  division: '',
  regiment: '',
  company: '',
})
const point = reactive({
  x: 53,
  y: 48,
  longitude: 84.1024,
  latitude: 41.8635,
})
const imageName = ref('')
const validationMessage = ref('')

const formatCoordinate = (value: number | string) => {
  const numericValue = Number(value)
  return Number.isFinite(numericValue) ? numericValue.toFixed(4) : '0.0000'
}

const administrativeRegionValues = computed(() =>
  [props.target?.division ?? '', ...props.administrativeDivisions]
    .filter(Boolean)
    .filter((value, index, values) => values.indexOf(value) === index),
)

const targetTypeLabel = computed(() => {
  if (props.target?.type === '河流') return '河流（段）'
  if (props.target?.type === '湖泊') return '湖泊（片）'
  return props.target?.type ?? ''
})

function createDefaultForm(): MobilePublicSignForm {
  return {
    code: '',
    name: '',
    region: '',
    longitude: '84.1024',
    latitude: '41.8635',
    managementUnit: '兵团河湖长制办公室',
    contact: '',
    phone: '',
    image: riverImageFallback,
  }
}

const createSignCode = (target: MobilePublicSignTarget) => {
  const numericPart = target.id.replace(/\D/g, '').padStart(6, '0').slice(-6)
  return `BT-GSP-${numericPart || '000001'}`
}

const syncRegion = () => {
  form.region = division.division
    ? formatAdministrativeDivision(
        [
          division.corps,
          division.division,
          division.regiment,
          division.company,
        ]
          .filter(Boolean)
          .join(' / '),
      )
    : ''
}

const applyDivisionSelection = (value: AdministrativeDivision) => {
  Object.assign(division, value)
}

const syncPointFromForm = () => {
  const longitude = Number(form.longitude)
  const latitude = Number(form.latitude)
  if (
    !Number.isFinite(longitude) ||
    !Number.isFinite(latitude) ||
    longitude < 73.5 ||
    longitude > 96 ||
    latitude < 34.7 ||
    latitude > 48.4
  ) {
    return
  }
  point.longitude = longitude
  point.latitude = latitude
  point.x = Number((((longitude - 73.5) / 22.5) * 100).toFixed(2))
  point.y = Number((((48.4 - latitude) / 13.7) * 100).toFixed(2))
}

const resetForm = () => {
  const target = props.target
  if (!target) return

  Object.assign(
    form,
    props.initialValue ?? {
      ...createDefaultForm(),
      code: createSignCode(target),
      name: `${target.name}河湖长公示牌`,
      region: formatAdministrativeDivision(target.division),
      contact: target.chief,
    },
  )
  Object.assign(
    division,
    parseAdministrativeDivision(form.region || target.division),
  )
  syncRegion()
  syncPointFromForm()
  imageName.value = ''
  validationMessage.value = ''
}

const selectMapPoint = (event: MouseEvent) => {
  const element = event.currentTarget as HTMLElement
  const rect = element.getBoundingClientRect()
  const x = Number((((event.clientX - rect.left) / rect.width) * 100).toFixed(2))
  const y = Number((((event.clientY - rect.top) / rect.height) * 100).toFixed(2))
  if (x < 1 || x > 99 || y < 1 || y > 99) return

  point.x = x
  point.y = y
  point.longitude = Number((73.5 + (x / 100) * 22.5).toFixed(4))
  point.latitude = Number((48.4 - (y / 100) * 13.7).toFixed(4))
  form.longitude = formatCoordinate(point.longitude)
  form.latitude = formatCoordinate(point.latitude)
}

const handleImageChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  imageName.value = file.name
  const reader = new FileReader()
  reader.onload = () => {
    form.image = String(reader.result ?? riverImageFallback)
  }
  reader.readAsDataURL(file)
}

const submit = () => {
  syncRegion()
  const longitude = Number(form.longitude)
  const latitude = Number(form.latitude)
  validationMessage.value = ''

  if (!division.division || !division.regiment || !division.company) {
    validationMessage.value = '请完整选择兵团、师、团、连行政区划'
    return
  }
  if (
    !form.code.trim() ||
    !form.name.trim() ||
    !form.managementUnit.trim() ||
    !form.contact.trim() ||
    !form.phone.trim()
  ) {
    validationMessage.value = '请完整填写公示牌必填信息'
    return
  }
  if (
    !Number.isFinite(longitude) ||
    !Number.isFinite(latitude) ||
    longitude < 73.5 ||
    longitude > 96 ||
    latitude < 34.7 ||
    latitude > 48.4
  ) {
    validationMessage.value = '请选择或填写有效的公示牌经纬度'
    return
  }

  emit('save', {
    ...form,
    region: form.region,
    longitude: formatCoordinate(longitude),
    latitude: formatCoordinate(latitude),
  })
}

watch(
  () => [props.open, props.target?.id] as const,
  ([open]) => {
    if (open) resetForm()
  },
  { immediate: true },
)
</script>

<template>
  <Transition name="mobile-sheet">
    <div
      v-if="open && target"
      class="mobile-sheet-layer public-sign-layer"
      @click.self="emit('close')"
    >
      <form class="mobile-public-sign-sheet" @submit.prevent="submit">
        <div class="mobile-sheet-handle"></div>
        <header class="public-sign-sheet-header">
          <div>
            <span>河湖库名录</span>
            <h2>公示牌设置</h2>
          </div>
          <button type="button" aria-label="关闭公示牌设置" @click="emit('close')">
            <CloseIcon />
          </button>
        </header>

        <div class="public-sign-sheet-scroll">
          <div class="mobile-public-sign-context">
            <span><FlagIcon /></span>
            <div>
              <strong>{{ target.name }}</strong>
              <small>{{ targetTypeLabel }} · {{ target.code }}</small>
            </div>
          </div>
          <p v-if="validationMessage" class="mobile-public-sign-error">
            {{ validationMessage }}
          </p>

          <section class="mobile-public-sign-section">
            <header>
              <strong>公示牌信息</strong>
              <small>带 * 项为必填内容</small>
            </header>
            <div class="mobile-public-sign-grid">
              <label class="is-wide">
                <span>公示牌编码 <b>*</b></span>
                <input v-model="form.code" placeholder="请输入公示牌编码" />
              </label>
              <label class="is-wide">
                <span>公示牌名称 <b>*</b></span>
                <input v-model="form.name" placeholder="请输入公示牌名称" />
              </label>

              <div class="mobile-public-sign-region is-wide">
                <span>行政区划 <b>*</b></span>
                <AdministrativeDivisionTreeSelect
                  :model-value="division"
                  :regions="administrativeRegionValues"
                  placeholder="请选择兵团、师、团、连行政区划"
                  compact
                  @update:model-value="applyDivisionSelection"
                />
              </div>

              <label>
                <span>经度 <b>*</b></span>
                <input
                  v-model="form.longitude"
                  type="number"
                  min="73.5"
                  max="96"
                  step="0.0001"
                  placeholder="0.0000"
                  @input="syncPointFromForm"
                />
              </label>
              <label>
                <span>纬度 <b>*</b></span>
                <input
                  v-model="form.latitude"
                  type="number"
                  min="34.7"
                  max="48.4"
                  step="0.0001"
                  placeholder="0.0000"
                  @input="syncPointFromForm"
                />
              </label>
              <label class="is-wide">
                <span>管理单位 <b>*</b></span>
                <input v-model="form.managementUnit" placeholder="请输入管理单位" />
              </label>
              <label>
                <span>联系人 <b>*</b></span>
                <input v-model="form.contact" placeholder="请输入联系人" />
              </label>
              <label>
                <span>联系方式 <b>*</b></span>
                <input v-model="form.phone" placeholder="请输入联系方式" />
              </label>
            </div>

            <div class="mobile-public-sign-photo">
              <img :src="form.image || riverImageFallback" alt="公示牌现场图片预览" />
              <div>
                <strong>{{ imageName || '公示牌现场图片' }}</strong>
                <small>仅支持 JPG、PNG，限上传 1 张清晰的正面照片</small>
                <label>
                  <ImageIcon />
                  上传图片
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    aria-label="上传 1 张公示牌现场图片"
                    @change="handleImageChange"
                  />
                </label>
              </div>
            </div>
          </section>

          <section class="mobile-public-sign-section mobile-public-sign-map-section">
            <header>
              <div>
                <strong>选择公示牌位置</strong>
                <small>点击地图可同步经纬度</small>
              </div>
              <span>E {{ formatCoordinate(point.longitude) }}° / N {{ formatCoordinate(point.latitude) }}°</span>
            </header>
            <div class="mobile-public-sign-map" @click="selectMapPoint">
              <img :src="satelliteImage" alt="公示牌位置选择地图" />
              <div class="mobile-public-sign-map-grid"></div>
              <i
                class="mobile-public-sign-point"
                :style="{ left: `${point.x}%`, top: `${point.y}%` }"
              >
                <FlagIcon />
              </i>
              <span class="mobile-public-sign-map-tip">
                <LocationIcon />
                点击底图选择公示牌位置
              </span>
            </div>
          </section>
        </div>

        <footer class="public-sign-sheet-footer">
          <button type="button" @click="emit('close')">取消</button>
          <button type="submit">保存设置</button>
        </footer>
      </form>
    </div>
  </Transition>
</template>
