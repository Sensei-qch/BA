<script setup lang="ts">
import { computed } from 'vue'
import { useConfig } from '@/composables/useConfig'
import { useCharacterSelect } from '@/composables/useCharacterSelect'

const { configs } = useConfig()
const t = computed(() => configs.value?.translate ?? {})
const lobbies = computed(() => configs.value?.memorialLobbies ?? [])
const { currentIndex, requestSwitch } = useCharacterSelect()

/** 拆分主名与形态：返回 { main, form }，形态即括号内的备注 */
const splitName = (name: string) => {
  const match = name.match(/^(.*?)\s*[（(](.+?)[)）]\s*$/)
  return match ? { main: match[1].trim(), form: match[2].trim() } : { main: name.trim(), form: '' }
}

const select = (index: number) => {
  if (index === currentIndex.value) return
  requestSwitch(index)
}
</script>

<template>
  <section class="row">
    <h3 class="row-title">{{ t.settingsCharacter || '角色' }}</h3>
    <p class="row-desc">{{ t.settingsCharacterDesc }}</p>

    <div class="char-grid">
      <button
        v-for="(lobby, index) in lobbies"
        :key="lobby.name + index"
        type="button"
        class="char-card css-cursor-hover-enabled"
        :class="{ active: index === currentIndex }"
        :aria-pressed="index === currentIndex"
        @click="select(index)"
      >
        <span class="char-card__check" aria-hidden="true">✓</span>
        <span class="char-card__name">{{ splitName(lobby.name).main }}</span>
        <span v-if="splitName(lobby.name).form" class="char-card__form">
          {{ splitName(lobby.name).form }}
        </span>
        <span v-if="index === currentIndex" class="char-card__current">
          {{ t.settingsCharacterCurrent || '当前' }}
        </span>
      </button>
    </div>

    <p v-if="lobbies.length === 0" class="char-empty">暂无可用角色</p>
  </section>
</template>

<style scoped>
.char-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(clamp(calc(96px * var(--page-scale, 1)), calc(6 * var(--u)), 100vw), 1fr));
  gap: clamp(calc(8px * var(--page-scale, 1)), calc(0.5 * var(--u)), 100vw);
}

.char-card {
  position: relative;
  appearance: none;
  font: inherit;
  border: clamp(calc(2px * var(--page-scale, 1)), calc(0.125 * var(--u)), 100vw) solid #c9d8e2;
  background: #f7fbfe;
  border-radius: clamp(calc(6px * var(--page-scale, 1)), calc(0.375 * var(--u)), 100vw);
  padding: clamp(calc(12px * var(--page-scale, 1)), calc(0.75 * var(--u)), 100vw) clamp(calc(8px * var(--page-scale, 1)), calc(0.5 * var(--u)), 100vw);
  min-height: clamp(calc(64px * var(--page-scale, 1)), calc(4 * var(--u)), 100vw);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(calc(4px * var(--page-scale, 1)), calc(0.25 * var(--u)), 100vw);
  color: #003153;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s, transform 0.1s;
}

.char-card:hover {
  background: #e8f6fd;
}

.char-card:active {
  transform: scale(0.96);
}

.char-card.active {
  border-color: #4ec3f5;
  background: #e8f6fd;
}

.char-card__name {
  font-size: clamp(calc(14px * var(--page-scale, 1)), calc(0.875 * var(--u)), 100vw);
  font-weight: bold;
  word-break: break-word;
  text-align: center;
}

.char-card__check {
  position: absolute;
  top: clamp(calc(4px * var(--page-scale, 1)), calc(0.25 * var(--u)), 100vw);
  right: clamp(calc(6px * var(--page-scale, 1)), calc(0.375 * var(--u)), 100vw);
  font-size: clamp(calc(14px * var(--page-scale, 1)), calc(0.875 * var(--u)), 100vw);
  color: #4ec3f5;
  opacity: 0;
}

.char-card.active .char-card__check {
  opacity: 1;
}

.char-card__form {
  font-size: clamp(calc(11px * var(--page-scale, 1)), calc(0.6875 * var(--u)), 100vw);
  color: #6b7f8d;
  background: #eef4f8;
  border-radius: clamp(calc(3px * var(--page-scale, 1)), calc(0.1875 * var(--u)), 100vw);
  padding: clamp(calc(1px * var(--page-scale, 1)), calc(0.0625 * var(--u)), 100vw) clamp(calc(6px * var(--page-scale, 1)), calc(0.375 * var(--u)), 100vw);
}

.char-card__current {
  font-size: clamp(calc(11px * var(--page-scale, 1)), calc(0.6875 * var(--u)), 100vw);
  color: #4ec3f5;
}

.char-empty {
  font-size: clamp(calc(13px * var(--page-scale, 1)), calc(0.8125 * var(--u)), 100vw);
  color: #8a97a5;
  text-align: center;
}
</style>
