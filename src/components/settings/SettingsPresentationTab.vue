<script setup lang="ts">
import { computed } from 'vue'
import { useConfig } from '@/composables/useConfig'
import { useGuide } from '@/composables/useGuide'
import { useReducedMotion } from '@/composables/useReducedMotion'
import { useSettings } from '@/composables/useSettings'
import SettingRadio from '@/components/SettingRadio.vue'

const { configs } = useConfig()
const { prefersReducedMotion } = useReducedMotion()
const { introMode, pageZoom, staticMode, clickEffect } = useSettings()
const { requestStart } = useGuide()

const t = computed(() => configs.value?.translate ?? {})

const introOptions = computed(() => [
  { value: 'always', label: t.value.settingsIntroAlways || 'Every visit' },
  { value: 'once', label: t.value.settingsIntroOnce || 'First visit only' }
])

const introSwitch = computed({
  get: () => introMode.value,
  set: (value: string) => {
    introMode.value = value === 'always' ? 'always' : 'once'
  }
})

const zoomOptions = [
  { value: '1', label: '100%' },
  { value: '0.9', label: '90%' },
  { value: '0.8', label: '80%' },
  { value: '0.75', label: '75%' },
  { value: '0.7', label: '70%' },
  { value: '0.65', label: '65%' },
  { value: '0.6', label: '60%' },
  { value: '0.55', label: '55%' },
  { value: '0.5', label: '50%' }
]

const zoomSwitch = computed({
  get: () => String(pageZoom.value),
  set: (value: string) => {
    pageZoom.value = Number(value) as typeof pageZoom.value
  }
})

const onOffOptions = computed(() => [
  { value: 'on', label: t.value.settingsOn || '开启' },
  { value: 'off', label: t.value.settingsOff || '关闭' }
])

const staticSwitch = computed({
  get: () => (staticMode.value ? 'on' : 'off'),
  set: (value: string) => {
    staticMode.value = value === 'on'
  }
})

const clickEffectSwitch = computed({
  get: () => (clickEffect.value ? 'on' : 'off'),
  set: (value: string) => {
    clickEffect.value = value === 'on'
  }
})
</script>

<template>
  <p v-if="prefersReducedMotion" class="notice">
    {{ t.settingsReducedMotion }}
  </p>

  <section class="row">
    <h3 class="row-title">{{ t.settingsIntro || 'Opening cutscene' }}</h3>
    <p class="row-desc">{{ t.settingsIntroDesc }}</p>
    <SettingRadio
      v-model="introSwitch"
      :options="introOptions"
      :label="t.settingsIntro"
      :disabled="prefersReducedMotion"
    />
  </section>

  <section class="row">
    <h3 class="row-title">{{ t.settingsClickFx || '鼠标与点击特效' }}</h3>
    <p class="row-desc">{{ t.settingsClickFxDesc }}</p>
    <SettingRadio
      v-model="clickEffectSwitch"
      :options="onOffOptions"
      :label="t.settingsClickFx || '鼠标与点击特效'"
    />
  </section>

  <section class="row">
    <h3 class="row-title">{{ t.settingsPageZoom || '页面缩放' }}</h3>
    <p class="row-desc">{{ t.settingsPageZoomDesc || '调整整个页面的显示比例。' }}</p>
    <SettingRadio
      v-model="zoomSwitch"
      :options="zoomOptions"
      :label="t.settingsPageZoom || '页面缩放'"
    />
  </section>

  <section class="row">
    <h3 class="row-title">{{ t.settingsStaticMode || '静态模式' }}</h3>
    <p class="row-desc">{{ t.settingsStaticModeDesc }}</p>
    <SettingRadio
      v-model="staticSwitch"
      :options="onOffOptions"
      :label="t.settingsStaticMode || '静态模式'"
    />
  </section>

  <section class="row">
    <h3 class="row-title">{{ t.guideReplay || 'Site guide' }}</h3>
    <p class="row-desc">{{ t.guideReplayDesc }}</p>
    <button type="button" class="guide-replay css-cursor-hover-enabled" @click="requestStart()">
      {{ t.guideReplayAction || 'Replay guide' }}
    </button>
  </section>
</template>

<style scoped>
.notice {
  margin-bottom: clamp(calc(16px * var(--page-scale, 1)), calc(1 * var(--u)), 100vw);
  padding: clamp(calc(10px * var(--page-scale, 1)), calc(0.625 * var(--u)), 100vw) clamp(calc(12px * var(--page-scale, 1)), calc(0.75 * var(--u)), 100vw);
  font-size: clamp(calc(14px * var(--page-scale, 1)), calc(0.875 * var(--u)), 100vw);
  color: #003153;
  background: #e8f6fd;
  border-radius: clamp(calc(4px * var(--page-scale, 1)), calc(0.25 * var(--u)), 100vw);
  text-align: left;
  line-height: 1.6;
}

.guide-replay {
  appearance: none;
  border: none;
  padding: clamp(calc(6px * var(--page-scale, 1)), calc(0.375 * var(--u)), 100vw) clamp(calc(16px * var(--page-scale, 1)), calc(1 * var(--u)), 100vw);
  font: inherit;
  font-size: clamp(calc(14px * var(--page-scale, 1)), calc(0.875 * var(--u)), 100vw);
  font-weight: bold;
  color: #003153;
  background: #e8f6fd;
  border-radius: clamp(calc(4px * var(--page-scale, 1)), calc(0.25 * var(--u)), 100vw);
  cursor: pointer;
}

.guide-replay:hover {
  background: #d3effc;
}
</style>
