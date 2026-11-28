import { computed } from 'vue'

import { useConfig } from '@/composables/useConfig'

/** 关于页版权信息 */
export function useAboutCopyright() {
  const { configs } = useConfig()

  const copyrightYear = computed(() => new Date().getFullYear())
  const authorName = computed(() => configs.value?.author ?? '')
  const isReady = computed(() => Boolean(configs.value?.author && configs.value?.translate))

  return {
    copyrightYear,
    authorName,
    isReady
  }
}
