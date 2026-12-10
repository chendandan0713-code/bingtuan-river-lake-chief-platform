<script setup lang="ts">
import {
  CameraIcon,
  CheckCircleIcon,
  Edit1Icon,
  InfoCircleIcon,
  LocationIcon,
  TaskLocationIcon,
} from 'tdesign-icons-vue-next'
import MobilePageHeader from '@/components/MobilePageHeader.vue'
</script>

<template>
  <div class="mobile-page mobile-patrol-page">
    <MobilePageHeader
      title="河湖巡河"
      subtitle="移动巡查任务工作区"
      back-to="/mobile/home"
    >
      <template #actions>
        <span class="patrol-pending-badge">待接入</span>
      </template>
    </MobilePageHeader>

    <div class="mobile-page-scroll patrol-scroll">
      <section class="patrol-placeholder-hero">
        <span class="patrol-hero-icon">
          <TaskLocationIcon />
        </span>
        <span class="section-kicker">MOBILE PATROL</span>
        <h1>移动巡河能力建设中</h1>
        <p>入口已预留给移动签到、轨迹记录、现场拍照和问题上报流程。</p>
        <div class="patrol-hero-line"></div>
        <span><i></i> 原型框架已就绪</span>
      </section>

      <section class="patrol-task-card">
        <header>
          <div>
            <span>待签收任务</span>
            <strong>玛纳斯河石河子段冬季岸线巡查</strong>
          </div>
          <i>12月12日截止</i>
        </header>

        <div class="patrol-task-route">
          <LocationIcon />
          <div>
            <span>巡查河段</span>
            <strong>玛纳斯河 · 石河子段</strong>
            <small>第八师 / 143团 / 3连</small>
          </div>
        </div>

        <div class="patrol-flow">
          <div>
            <span><LocationIcon /></span>
            <strong>到达签到</strong>
          </div>
          <i></i>
          <div>
            <span><CameraIcon /></span>
            <strong>现场记录</strong>
          </div>
          <i></i>
          <div>
            <span><Edit1Icon /></span>
            <strong>问题上报</strong>
          </div>
        </div>

        <button type="button" class="mobile-primary-button" disabled>
          开始巡河
          <span>功能待接入</span>
        </button>
      </section>

      <section class="patrol-capability-list">
        <header>
          <InfoCircleIcon />
          <span>巡河流程预留</span>
        </header>
        <div>
          <span><CheckCircleIcon /> 河段任务关联</span>
          <span><CheckCircleIcon /> 巡河轨迹留痕</span>
          <span><CheckCircleIcon /> 问题闭环处置</span>
        </div>
      </section>
    </div>
  </div>
</template>
