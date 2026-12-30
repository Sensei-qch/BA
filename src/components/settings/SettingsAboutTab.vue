<script setup lang="ts">
import { computed } from 'vue'
import { useAboutCopyright } from '@/composables/useAboutCopyright'
import { useConfig } from '@/composables/useConfig'

const { configs } = useConfig()
const { copyrightYear, authorName, isReady: aboutReady } = useAboutCopyright()

const t = computed(() => configs.value?.translate ?? {})
const buildInfo = __BUILD_INFO__

const projectTitle = computed(
  () => configs.value?.manifest?.name || configs.value?.title || 'BA Archive'
)
const projectDescription = computed(
  () => configs.value?.manifest?.description || configs.value?.description || ''
)
const projectIcon = computed(() => configs.value?.favicon || '/favicon144.png')

/** 相关站点与仓库链接 */
const originalAuthor = '小鱼yuzifu（Yuzifu）'
const originalAuthorUrl = 'https://github.com/sf-yuzifu'
const originalRepoUrl = 'https://github.com/sf-yuzifu/BA-style-homepage'

const links = [
  { label: '本站仓库', url: 'https://github.com/Sensei-qch/BA' },
  { label: '原型站', url: 'https://yuzifu.top/' },
  { label: '原作仓库', url: originalRepoUrl },
  { label: '模型来源', url: 'https://github.com/kiraio-moe/Schale-Archive' }
]
</script>

<template>
  <section v-if="aboutReady" class="row about-panel">
    <div class="about-hero">
      <img class="about-logo" :src="projectIcon" alt="" />
      <h2 class="about-title">
        <span class="about-title-text">{{ projectTitle }}</span>
      </h2>
      <p v-if="projectDescription" class="about-tagline">{{ projectDescription }}</p>
    </div>
    <nav class="about-links" aria-label="相关链接">
      <a
        v-for="link in links"
        :key="link.url"
        class="about-link css-cursor-hover-enabled"
        :href="link.url"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ link.label }}
      </a>
    </nav>
    <footer class="about-footer">
      <p class="about-copyright">© {{ copyrightYear }} {{ authorName }}</p>
      <p class="about-credits">
        原作者：<a
          class="about-credits-link css-cursor-hover-enabled"
          :href="originalAuthorUrl"
          target="_blank"
          rel="noopener noreferrer"
          >{{ originalAuthor }}</a
        >
        · 原作仓库：
        <a
          class="about-credits-link css-cursor-hover-enabled"
          :href="originalRepoUrl"
          target="_blank"
          rel="noopener noreferrer"
          >{{ originalRepoUrl }}</a
        >
      </p>
      <p class="about-build">
        {{ t.buildVersion || 'Build' }}
        <a
          v-if="buildInfo.commitUrl"
          class="about-build-link css-cursor-hover-enabled"
          :href="buildInfo.commitUrl"
          target="_blank"
          rel="noopener noreferrer"
          >{{ buildInfo.shortHash }}</a
        >
        <span v-else>{{ buildInfo.shortHash }}</span>
        <span> · {{ buildInfo.buildTime }}</span>
      </p>
    </footer>
  </section>
</template>

<style scoped>
.about-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: clamp(calc(24px * var(--page-scale, 1)), calc(1.5 * var(--u)), 100vw);
  border-bottom: none;
}

.about-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(calc(12px * var(--page-scale, 1)), calc(0.75 * var(--u)), 100vw);
  max-width: clamp(calc(420px * var(--page-scale, 1)), calc(26.25 * var(--u)), 100vw);
}

.about-logo {
  width: clamp(calc(72px * var(--page-scale, 1)), calc(4.5 * var(--u)), 100vw);
  height: clamp(calc(72px * var(--page-scale, 1)), calc(4.5 * var(--u)), 100vw);
  border-radius: clamp(calc(16px * var(--page-scale, 1)), calc(1 * var(--u)), 100vw);
}

.about-title {
  margin: 0;
  font-size: clamp(calc(28px * var(--page-scale, 1)), calc(1.75 * var(--u)), 100vw);
  font-weight: bold;
  line-height: 1.2;
}

.about-title-text {
  color: #003153;
}

.about-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: clamp(calc(8px * var(--page-scale, 1)), calc(0.5 * var(--u)), 100vw);
  max-width: clamp(calc(420px * var(--page-scale, 1)), calc(26.25 * var(--u)), 100vw);
}

.about-link {
  appearance: none;
  display: inline-block;
  padding: clamp(calc(6px * var(--page-scale, 1)), calc(0.375 * var(--u)), 100vw) clamp(calc(12px * var(--page-scale, 1)), calc(0.75 * var(--u)), 100vw);
  font-size: clamp(calc(13px * var(--page-scale, 1)), calc(0.8125 * var(--u)), 100vw);
  font-weight: bold;
  color: #003153;
  background: #e8f6fd;
  border: clamp(calc(1px * var(--page-scale, 1)), calc(0.0625 * var(--u)), 100vw) solid #c9d8e2;
  border-radius: clamp(calc(4px * var(--page-scale, 1)), calc(0.25 * var(--u)), 100vw);
  text-decoration: none;
  transition: background-color 0.2s, color 0.2s;
}

.about-link:hover {
  color: #003153;
  background: #d3effc;
}

.about-tagline {
  margin: 0;
  font-size: clamp(calc(15px * var(--page-scale, 1)), calc(0.9375 * var(--u)), 100vw);
  color: #6b7f8d;
  line-height: 1.7;
}

.about-footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(calc(6px * var(--page-scale, 1)), calc(0.375 * var(--u)), 100vw);
  width: min(100%, clamp(calc(360px * var(--page-scale, 1)), calc(22.5 * var(--u)), 100vw));
  padding-top: clamp(calc(16px * var(--page-scale, 1)), calc(1 * var(--u)), 100vw);
  border-top: clamp(calc(1px * var(--page-scale, 1)), calc(0.0625 * var(--u)), 100vw) dashed #c9d8e2;
  font-size: clamp(calc(14px * var(--page-scale, 1)), calc(0.875 * var(--u)), 100vw);
  color: #6b7f8d;
  line-height: 1.6;
}

.about-copyright,
.about-credits,
.about-build {
  margin: 0;
}

.about-credits {
  word-break: break-all;
}

.about-credits-link {
  color: #4ec3f5;
  text-decoration: none;
  transition: color 0.2s;
}

.about-credits-link:hover {
  color: #003153;
  text-decoration: underline;
}

.about-build-link {
  color: inherit;
  text-decoration: none;
  transition: color 0.2s;
}

.about-build-link:hover {
  color: #4ec3f5;
}
</style>
