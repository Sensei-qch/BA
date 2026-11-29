import { ref } from 'vue'

/**
 * 角色选择桥梁：设置面板发出切换请求，Background 订阅并执行。
 * 当前角色索引持久化到 localStorage（隐私模式等不可用场景下降级为仅本次会话生效）。
 */
const STORAGE_KEY = 'fa-character'
const currentIndex = ref(0)
/** 待处理的切换请求序号：Background 监听它变化后执行 setL2D */
const switchRequest = ref<{ index: number; nonce: number } | null>(null)
let nonce = 0

export function useCharacterSelect() {
  const readStoredIndex = (): number => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      const n = Number(raw)
      return Number.isInteger(n) && n >= 0 ? n : 0
    } catch {
      return 0
    }
  }

  const persistIndex = (index: number) => {
    try {
      localStorage.setItem(STORAGE_KEY, String(index))
    } catch {
      /* 隐私模式下 localStorage 不可用，静默降级 */
    }
  }

  /** 设置面板调用：发出切换请求并记住 */
  const requestSwitch = (index: number) => {
    currentIndex.value = index
    persistIndex(index)
    nonce++
    switchRequest.value = { index, nonce }
  }

  /** Background 内部切角色后同步当前索引（不重复写偏好） */
  const syncCurrent = (index: number) => {
    currentIndex.value = index
  }

  return {
    currentIndex,
    switchRequest,
    readStoredIndex,
    persistIndex,
    requestSwitch,
    syncCurrent
  }
}
