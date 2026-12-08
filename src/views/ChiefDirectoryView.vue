<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import {
  AddIcon,
  ExportIcon,
  SearchIcon,
  UserListIcon,
} from 'tdesign-icons-vue-next'
import { chiefEntries, type ChiefEntry } from '@/data/platform'

const chiefs = ref<ChiefEntry[]>([...chiefEntries])
const searchText = ref('')
const levelFilter = ref('全部级别')
const dialogVisible = ref(false)
const toastText = ref('')

const filteredChiefs = computed(() => {
  const keyword = searchText.value.trim().toLowerCase()
  return chiefs.value.filter((chief) => {
    const matchText =
      !keyword ||
      chief.name.toLowerCase().includes(keyword) ||
      chief.organization.toLowerCase().includes(keyword) ||
      chief.responsibility.toLowerCase().includes(keyword)
    const matchLevel = levelFilter.value === '全部级别' || chief.level === levelFilter.value
    return matchText && matchLevel
  })
})

const form = reactive({
  name: '',
  position: '团级河湖长',
  organization: '',
  responsibility: '',
  phone: '',
})

const showToast = (text: string) => {
  toastText.value = text
  window.setTimeout(() => {
    toastText.value = ''
  }, 2500)
}

const saveChief = () => {
  if (!form.name.trim() || !form.organization.trim()) {
    showToast('请填写河湖长姓名和所属单位')
    return
  }
  const level: ChiefEntry['level'] = form.position.includes('兵团')
    ? '兵团级'
    : form.position.includes('师')
      ? '师级'
      : '团级'
  chiefs.value.unshift({
    id: `chief-${Date.now()}`,
    name: form.name.trim(),
    position: form.position,
    organization: form.organization.trim(),
    level,
    responsibility: form.responsibility.trim() || '责任河湖待明确',
    phone: form.phone.trim() || '待补充',
    objects: '河湖 0 / 河段 0',
    patrolRate: '—',
    lastPatrol: '尚未上报',
  })
  dialogVisible.value = false
  showToast('河湖长信息登记成功')
}

const exportChiefs = () => {
  const headers = ['姓名', '职务', '所属单位', '级别', '责任河湖', '联系电话', '责任对象', '巡河完成率', '最近巡河']
  const rows = filteredChiefs.value.map((chief) => [
    chief.name,
    chief.position,
    chief.organization,
    chief.level,
    chief.responsibility,
    chief.phone,
    chief.objects,
    chief.patrolRate,
    chief.lastPatrol,
  ])
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(','))
    .join('\r\n')
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = '河湖长名录_BT-2026.12.csv'
  link.click()
  URL.revokeObjectURL(url)
  showToast('河湖长名录已导出')
}
</script>

<template>
  <section class="chief-page">
    <div class="chief-toolbar">
      <span class="eyebrow">基础信息 / 河湖长名录</span>
      <div class="toolbar-actions">
        <button type="button" class="secondary-action" @click="exportChiefs">
          <ExportIcon />
          导出名录表
        </button>
        <button type="button" class="primary-action" @click="dialogVisible = true">
          <AddIcon />
          登记河湖长
        </button>
      </div>
    </div>

    <div class="chief-metrics">
      <article>
        <span class="metric-icon"><UserListIcon /></span>
        <div class="metric-copy"><small>河湖长总数</small><strong>286</strong><em>名</em></div>
        <b>较上月 +6</b>
      </article>
      <article>
        <span class="metric-icon">兵</span>
        <div class="metric-copy"><small>兵团级河湖长</small><strong>12</strong><em>名</em></div>
        <b>覆盖重点河湖</b>
      </article>
      <article>
        <span class="metric-icon">师</span>
        <div class="metric-copy"><small>师级河湖长</small><strong>68</strong><em>名</em></div>
        <b>14 个师全覆盖</b>
      </article>
      <article>
        <span class="metric-icon">巡</span>
        <div class="metric-copy"><small>本月巡河完成率</small><strong>94.6</strong><em>%</em></div>
        <b>同比 +2.1%</b>
      </article>
    </div>

    <div class="chief-card">
      <div class="chief-card-toolbar">
        <div class="card-title">
          <span class="title-mark">名</span>
          <div>
            <strong>责任河湖长清单</strong>
            <small>按责任层级与行政区划统一管理</small>
          </div>
        </div>
        <div class="filter-actions">
          <label class="directory-search">
            <SearchIcon />
            <input v-model="searchText" type="search" placeholder="搜索河湖长、单位或责任河湖..." aria-label="搜索河湖长" />
          </label>
          <select v-model="levelFilter" aria-label="按河湖长级别筛选">
            <option>全部级别</option>
            <option>兵团级</option>
            <option>师级</option>
            <option>团级</option>
          </select>
        </div>
      </div>

      <div class="table-scroll">
        <table class="chief-table">
          <thead>
            <tr>
              <th>河湖长</th>
              <th>职务</th>
              <th>所属单位</th>
              <th>责任河湖</th>
              <th>责任对象</th>
              <th>联系电话</th>
              <th>巡河完成率</th>
              <th>最近巡河</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="chief in filteredChiefs" :key="chief.id">
              <td>
                <span class="chief-avatar">{{ chief.name.slice(0, 1) }}</span>
                <span class="chief-name">
                  <strong>{{ chief.name }}</strong>
                  <small>{{ chief.level }}</small>
                </span>
              </td>
              <td>{{ chief.position }}</td>
              <td>{{ chief.organization }}</td>
              <td>{{ chief.responsibility }}</td>
              <td>{{ chief.objects }}</td>
              <td class="mono">{{ chief.phone }}</td>
              <td>
                <span class="rate-cell">
                  <i :style="{ width: chief.patrolRate === '—' ? '0%' : chief.patrolRate }"></i>
                  <b>{{ chief.patrolRate }}</b>
                </span>
              </td>
              <td>{{ chief.lastPatrol }}</td>
            </tr>
            <tr v-if="!filteredChiefs.length">
              <td colspan="8" class="empty-table">未找到匹配的河湖长</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="table-footer">
        <span>责任体系：兵 / 师 / 团 / 连四级联动</span>
        <span>当前显示 {{ filteredChiefs.length }} 名河湖长</span>
      </div>
    </div>

    <div v-if="dialogVisible" class="dialog-backdrop" @click.self="dialogVisible = false">
      <div class="register-dialog" role="dialog" aria-modal="true" aria-label="登记河湖长">
        <div class="dialog-head">
          <div>
            <span>责任体系维护</span>
            <h2>登记河湖长</h2>
          </div>
          <button type="button" aria-label="关闭" @click="dialogVisible = false">×</button>
        </div>
        <div class="dialog-form">
          <label>
            <span>姓名 <b>*</b></span>
            <input v-model="form.name" placeholder="请输入河湖长姓名" />
          </label>
          <label>
            <span>职务</span>
            <select v-model="form.position">
              <option>兵团级河湖长</option>
              <option>师级河湖长</option>
              <option>团级河湖长</option>
            </select>
          </label>
          <label class="full-field">
            <span>所属单位 <b>*</b></span>
            <input v-model="form.organization" placeholder="请输入所属单位或河长制办公室" />
          </label>
          <label class="full-field">
            <span>责任河湖</span>
            <input v-model="form.responsibility" placeholder="请输入责任河湖、河段或片区" />
          </label>
          <label>
            <span>联系电话</span>
            <input v-model="form.phone" placeholder="请输入联系电话" />
          </label>
        </div>
        <div class="dialog-foot">
          <button type="button" class="secondary-action" @click="dialogVisible = false">取消</button>
          <button type="button" class="primary-action" @click="saveChief">保存河湖长信息</button>
        </div>
      </div>
    </div>

    <div v-if="toastText" class="toast-message">{{ toastText }}</div>
  </section>
</template>

<style scoped>
.chief-page {
  position: relative;
  min-height: 100%;
  padding: 20px;
  background:
    linear-gradient(90deg, rgba(0, 103, 125, 0.018) 1px, transparent 1px),
    linear-gradient(rgba(0, 103, 125, 0.018) 1px, transparent 1px),
    #eaf1f4;
  background-size: 22px 22px;
}

.chief-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 15px;
}

.eyebrow {
  display: block;
  color: var(--water-primary);
  font-size: 10px;
  font-weight: 600;
}

.toolbar-actions,
.filter-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.primary-action,
.secondary-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
}

.primary-action {
  border: 1px solid var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.primary-action:hover {
  background: var(--water-primary-hover);
}

.secondary-action {
  border: 1px solid var(--water-line);
  color: #304149;
  background: #fff;
}

.secondary-action:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

.chief-metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.chief-metrics article {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 12px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  background: #fff;
}

.metric-icon {
  display: grid;
  flex: 0 0 36px;
  width: 36px;
  height: 36px;
  place-items: center;
  border-radius: 4px;
  color: var(--water-primary);
  background: #eef7ff;
  font-family: "STKaiti", "KaiTi", serif;
  font-size: 17px;
  font-weight: 700;
}

.metric-copy {
  display: grid;
  grid-template-columns: auto auto;
  grid-template-rows: auto auto;
  align-items: baseline;
  justify-content: start;
  gap: 0 4px;
  flex: 1;
  min-width: 0;
}

.metric-copy small {
  grid-column: 1 / -1;
  color: #73838a;
  font-size: 9px;
}

.metric-copy strong {
  color: #17343c;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 20px;
}

.metric-copy em {
  color: #52646b;
  font-size: 9px;
  font-style: normal;
}

.chief-metrics article > b {
  align-self: flex-end;
  color: var(--water-green);
  font-size: 8px;
  font-weight: 500;
  white-space: nowrap;
}

.chief-card {
  overflow: hidden;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 7px 20px rgba(20, 55, 67, 0.05);
}

.chief-card-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--water-line-soft);
}

.card-title {
  display: flex;
  align-items: center;
  gap: 9px;
}

.title-mark {
  display: grid;
  width: 29px;
  height: 29px;
  place-items: center;
  border-radius: 4px;
  color: #fff;
  background: var(--water-primary);
  font-size: 12px;
}

.card-title > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.card-title strong {
  color: #24363d;
  font-size: 11px;
}

.card-title small {
  color: #819096;
  font-size: 8px;
}

.directory-search {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 260px;
  height: 33px;
  padding: 0 9px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  color: #697981;
  background: #f3f9fd;
}

.directory-search:focus-within,
.filter-actions select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.08);
}

.directory-search svg {
  flex: 0 0 16px;
  font-size: 16px;
}

.directory-search input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  font-size: 10px;
}

.filter-actions select {
  height: 33px;
  padding: 0 10px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  outline: none;
  color: #33444b;
  background: #f3f9fd;
  font-size: 10px;
}

.table-scroll {
  overflow-x: auto;
}

.chief-table {
  width: 100%;
  min-width: 1030px;
  border-collapse: collapse;
}

.chief-table th {
  height: 40px;
  padding: 0 12px;
  border-bottom: 1px solid var(--water-line);
  color: #53636a;
  background: #eef7ff;
  font-size: 10px;
  font-weight: 600;
  text-align: left;
  white-space: nowrap;
}

.chief-table td {
  height: 58px;
  padding: 8px 12px;
  border-bottom: 1px solid #dce7ec;
  color: #32434a;
  font-size: 10px;
  vertical-align: middle;
}

.chief-table tr:hover td {
  background: #f8fcfe;
}

.chief-table td:first-child {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 130px;
}

.chief-avatar {
  display: grid;
  flex: 0 0 31px;
  width: 31px;
  height: 31px;
  place-items: center;
  border-radius: 50%;
  color: var(--water-primary);
  background: #e9f5ff;
  font-size: 11px;
  font-weight: 700;
}

.chief-name {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.chief-name strong {
  color: #1f353d;
  font-size: 11px;
}

.chief-name small {
  color: #87949a;
  font-size: 8px;
}

.mono {
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
}

.rate-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 105px;
}

.rate-cell::before {
  position: absolute;
  width: 67px;
  height: 5px;
  border-radius: 5px;
  content: "";
  background: #eaf1f3;
}

.rate-cell i {
  z-index: 1;
  height: 5px;
  border-radius: 5px;
  background: var(--water-primary);
}

.rate-cell b {
  z-index: 1;
  margin-left: 4px;
  color: var(--water-primary);
  font-family: "Cascadia Mono", monospace;
  font-size: 9px;
}

.empty-table {
  height: 180px !important;
  color: #819097 !important;
  text-align: center;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border-top: 1px solid var(--water-line-soft);
  color: #7b898f;
  background: #f8fbfd;
  font-size: 9px;
}

.dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  padding: 18px;
  background: rgba(14, 32, 38, 0.42);
}

.register-dialog {
  width: min(560px, 100%);
  overflow: hidden;
  border: 1px solid var(--water-line);
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 22px 60px rgba(9, 33, 42, 0.24);
}

.dialog-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 17px 18px 14px;
  border-bottom: 1px solid var(--water-line-soft);
}

.dialog-head span {
  color: var(--water-primary);
  font-size: 9px;
}

.dialog-head h2 {
  margin: 3px 0 0;
  font-size: 17px;
}

.dialog-head > button {
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border: 0;
  border-radius: 4px;
  color: #63747b;
  background: #f1f6f8;
  font-size: 18px;
}

.dialog-form {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  padding: 18px;
}

.dialog-form label {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dialog-form label span {
  color: #52636b;
  font-size: 10px;
}

.dialog-form label b {
  color: var(--water-danger);
}

.dialog-form input,
.dialog-form select {
  width: 100%;
  height: 36px;
  padding: 0 10px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  outline: none;
  color: #26373e;
  background: #f7fbfd;
  font-size: 11px;
}

.dialog-form input:focus,
.dialog-form select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.08);
}

.full-field {
  grid-column: 1 / -1;
}

.dialog-foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 18px 16px;
  border-top: 1px solid var(--water-line-soft);
  background: #f8fbfd;
}

.toast-message {
  position: fixed;
  top: 78px;
  left: 50%;
  z-index: 100;
  padding: 9px 15px;
  border: 1px solid #b7d7d4;
  border-radius: 4px;
  color: #175c54;
  background: #e9f7f4;
  box-shadow: 0 8px 24px rgba(20, 68, 60, 0.13);
  font-size: 11px;
  transform: translateX(-50%);
}

@media (max-width: 1100px) {
  .chief-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .chief-page {
    padding: 14px;
  }

  .chief-toolbar,
  .chief-card-toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .filter-actions {
    width: 100%;
  }

  .directory-search {
    flex: 1;
    width: auto;
  }
}

@media (max-width: 560px) {
  .chief-metrics {
    grid-template-columns: 1fr;
  }

  .toolbar-actions,
  .filter-actions {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar-actions button {
    flex: 1;
  }

  .dialog-form {
    grid-template-columns: 1fr;
  }

  .full-field {
    grid-column: auto;
  }
}
</style>
