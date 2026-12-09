<script setup lang="ts">
import { ApplicationIcon, CheckCircleIcon, LockOnIcon } from 'tdesign-icons-vue-next'

const plannedModules = [
  {
    title: '采砂许可',
    description: '预留采砂许可证照、许可范围和有效期管理入口。',
  },
  {
    title: '采区管理',
    description: '预留可采区、禁采区及年度采砂计划维护入口。',
  },
  {
    title: '现场监管',
    description: '预留采砂现场巡查、问题处置和台账归档入口。',
  },
]
</script>

<template>
  <section class="placeholder-page">
    <header class="placeholder-head">
      <div>
        <span class="eyebrow">采砂管理</span>
        <h1>采砂管理</h1>
        <p>当前阶段先保留一级菜单入口，业务子模块后续按建设范围接入。</p>
      </div>
      <span class="reserved-badge"><CheckCircleIcon /> 菜单已预留</span>
    </header>

    <div class="placeholder-card">
      <span class="large-icon"><ApplicationIcon /></span>
      <span class="status-label">功能入口待启用</span>
      <h2>采砂管理业务模块暂未开放</h2>
      <p>后台菜单结构已完成接入，后续可在不调整一级导航的前提下扩展许可、采区与监管页面。</p>

      <div class="planned-grid">
        <article v-for="item in plannedModules" :key="item.title">
          <div>
            <span class="lock-icon"><LockOnIcon /></span>
            <strong>{{ item.title }}</strong>
          </div>
          <p>{{ item.description }}</p>
          <small>待建设</small>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.placeholder-page {
  min-height: 100%;
  padding: 18px 20px 20px;
}

.placeholder-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  min-height: 78px;
  margin-bottom: 14px;
}

.eyebrow {
  display: block;
  margin-bottom: 7px;
  color: var(--water-primary);
  font-size: 10px;
  font-weight: 650;
}

.placeholder-head h1 {
  margin: 0;
  color: #182d35;
  font-size: 22px;
  font-weight: 650;
}

.placeholder-head p {
  margin: 4px 0 0;
  color: #687880;
  font-size: 11px;
}

.reserved-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 29px;
  padding: 0 10px;
  border: 1px solid #b9d8c8;
  border-radius: 4px;
  color: #247a50;
  background: #eff9f4;
  font-size: 10px;
  font-weight: 600;
}

.placeholder-card {
  display: flex;
  min-height: 510px;
  align-items: center;
  flex-direction: column;
  padding: 54px 28px 34px;
  border: 1px solid #dce8ec;
  border-radius: 4px;
  background:
    radial-gradient(circle at 50% 0, rgba(0, 103, 125, 0.055), transparent 36%),
    #fff;
  box-shadow: 0 7px 22px rgba(20, 55, 67, 0.045);
  text-align: center;
}

.large-icon {
  display: grid;
  width: 62px;
  height: 62px;
  place-items: center;
  border: 1px solid #bfdce2;
  border-radius: 50%;
  color: var(--water-primary);
  background: #edf8fa;
  font-size: 30px;
  box-shadow: 0 0 0 9px rgba(0, 103, 125, 0.04);
}

.status-label {
  margin-top: 21px;
  color: var(--water-primary);
  font-size: 9px;
  font-weight: 650;
}

.placeholder-card h2 {
  margin: 7px 0 0;
  color: #263d45;
  font-size: 18px;
  font-weight: 650;
}

.placeholder-card > p {
  max-width: 590px;
  margin: 10px 0 0;
  color: #74848a;
  font-size: 11px;
  line-height: 21px;
}

.planned-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  width: min(850px, 100%);
  margin-top: 32px;
}

.planned-grid article {
  min-width: 0;
  padding: 14px;
  border: 1px dashed #cbdde1;
  border-radius: 4px;
  background: #fbfdfe;
  text-align: left;
}

.planned-grid article > div {
  display: flex;
  align-items: center;
  gap: 8px;
}

.lock-icon {
  display: grid;
  width: 25px;
  height: 25px;
  place-items: center;
  border-radius: 4px;
  color: #6e838a;
  background: #edf3f5;
  font-size: 13px;
}

.planned-grid strong {
  color: #3a5058;
  font-size: 11px;
}

.planned-grid p {
  min-height: 36px;
  margin: 10px 0 12px;
  color: #7a898f;
  font-size: 9px;
  line-height: 18px;
}

.planned-grid small {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 9px;
  color: #8b7a57;
  background: #f7f1e7;
  font-size: 8px;
}

@media (max-width: 760px) {
  .placeholder-page {
    padding: 14px 12px 16px;
  }

  .placeholder-head {
    align-items: flex-start;
    flex-direction: column;
  }

  .placeholder-head h1 {
    font-size: 19px;
  }

  .placeholder-card {
    min-height: 460px;
    padding: 40px 16px 25px;
  }

  .planned-grid {
    grid-template-columns: 1fr;
  }
}
</style>
