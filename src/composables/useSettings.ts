import { computed, effectScope, ref, watch } from 'vue'

/** 开场演出播放策略：每次进入都播 / 仅首次访问播 */
export type IntroMode = 'always' | 'once'

/** 页面缩放比例（作用于 HUD 设计单位，不影响 100vw/fixed/坐标映射） */
export type PageZoom = 0.5 | 0.55 | 0.6 | 0.65 | 0.7 | 0.75 | 0.8 | 0.9 | 1

interface SettingsPersistedState {
  voiceMuted?: boolean
  voiceVolume?: number
  bgmMuted?: boolean
  bgmVolume?: number
  introMode?: IntroMode
  introSeen?: boolean
  /** 首访功能引导已读（非 UI 标志；设置→演出可重看，不重置本标记） */
  guideSeen?: boolean
  /** 大厅 HUD 展开时 ← / → 切换回忆大厅角色 */
  lobbyArrowKeys?: boolean
  /** 页面缩放比例，默认 80% */
  pageZoom?: number
  /** 静态模式：角色渲染一帧后停渲染、背景/音频动效全停，默认关闭 */
  staticMode?: boolean
  /** 自定义光标与点击特效，默认开启 */
  clickEffect?: boolean
}

const STORAGE_KEY = 'fa-settings'
/** 与改造前 useTalkPlayer 里硬编码的语音音量保持一致 */
const DEFAULT_VOICE_VOLUME = 0.3
/** BGM 默认音量 */
const DEFAULT_BGM_VOLUME = 0.7
/** 页面缩放默认值：80% */
const DEFAULT_PAGE_ZOOM: PageZoom = 0.8
const PAGE_ZOOM_VALUES: PageZoom[] = [0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.9, 1]

// 模块级单例：Toolbox（设置面板）与各播放器共享同一份偏好
const voiceMuted = ref(false)
const voiceVolume = ref(DEFAULT_VOICE_VOLUME)
const bgmMuted = ref(false)
const bgmVolume = ref(DEFAULT_BGM_VOLUME)
const introMode = ref<IntroMode>('once')
const lobbyArrowKeys = ref(true)
const pageZoom = ref<PageZoom>(DEFAULT_PAGE_ZOOM)
/** 静态模式开关（模块级导出，供渲染冻结控制读取） */
export const staticMode = ref(false)
const clickEffect = ref(true)

// 「已看过开场」不是用户可调项，不进 UI，只用于 introMode === 'once' 的判断
let introSeen = false
// 「已看过首访引导」同上：只控制自动触发；设置→演出的「重新查看引导」不读写它
let guideSeen = false
let initialized = false
let storageSyncRegistered = false
/** 跨 tab 同步写入内存时跳过 watch 落盘，避免多余 localStorage 写 */
let applyingRemote = false

const readVolume = (value: unknown, fallback: number): number => {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(1, Math.max(0, parsed))
}

// localStorage 在隐私模式等场景可能不可用，静默降级为仅本次会话生效
const loadState = (): SettingsPersistedState => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) as string) || {}
  } catch {
    return {}
  }
}

const readPageZoom = (value: unknown): PageZoom => {
  const parsed = Number(value)
  return PAGE_ZOOM_VALUES.find((v) => v === parsed) ?? DEFAULT_PAGE_ZOOM
}

/** 把缩放比例写到根元素的 CSS 变量：只缩放 HUD 设计单位，100vw/fixed/媒体查询/坐标映射全部不变 */
const applyPageZoom = (value: PageZoom) => {
  if (typeof document === 'undefined') return
  // 清除旧版遗留的 zoom 内联样式，避免与新的 --u 缩放叠加
  document.documentElement.style.zoom = ''
  document.documentElement.style.setProperty('--page-scale', String(value))
}

/** 静态模式：把 class 挂到根元素，CSS 动效用一条 html.static-mode 规则统一关 */
const applyStaticMode = (value: boolean) => {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('static-mode', value)
}

const applyPersistedState = (state: SettingsPersistedState) => {
  applyingRemote = true
  try {
    voiceMuted.value = state.voiceMuted ?? false
    voiceVolume.value = readVolume(state.voiceVolume, DEFAULT_VOICE_VOLUME)
    bgmMuted.value = state.bgmMuted ?? false
    bgmVolume.value = readVolume(state.bgmVolume, DEFAULT_BGM_VOLUME)
    introMode.value = state.introMode === 'always' ? 'always' : 'once'
    lobbyArrowKeys.value = state.lobbyArrowKeys ?? true
    pageZoom.value = readPageZoom(state.pageZoom)
    staticMode.value = state.staticMode ?? false
    clickEffect.value = state.clickEffect ?? true
    if (state.introSeen !== undefined) introSeen = state.introSeen
    if (state.guideSeen !== undefined) guideSeen = state.guideSeen
  } finally {
    applyingRemote = false
  }
  applyPageZoom(pageZoom.value)
  applyStaticMode(staticMode.value)
}

const saveState = () => {
  if (applyingRemote) return
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        voiceMuted: voiceMuted.value,
        voiceVolume: voiceVolume.value,
        bgmMuted: bgmMuted.value,
        bgmVolume: bgmVolume.value,
        introMode: introMode.value,
        introSeen,
        guideSeen,
        lobbyArrowKeys: lobbyArrowKeys.value,
        pageZoom: pageZoom.value,
        staticMode: staticMode.value,
        clickEffect: clickEffect.value
      })
    )
  } catch {
    /* 忽略持久化失败 */
  }
}

// 独立的 effectScope：偏好监听不能挂在首个调用组件的作用域上，
// 否则该组件卸载后监听被一并停掉，后续修改不再落盘
const scope = effectScope(true)

const registerStorageSync = () => {
  if (storageSyncRegistered) return
  storageSyncRegistered = true
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return
    // 其他标签页删键（newValue === null）：视为清档，本标签页恢复默认设置
    if (event.newValue == null) {
      applyPersistedState({})
      return
    }
    try {
      applyPersistedState(JSON.parse(event.newValue) as SettingsPersistedState)
    } catch {
      /* 忽略损坏数据 */
    }
  })
}

const ensureInit = () => {
  if (initialized) return
  initialized = true

  applyPersistedState(loadState())
  registerStorageSync()

  scope.run(() => {
    watch(
      [
        voiceMuted,
        voiceVolume,
        bgmMuted,
        bgmVolume,
        introMode,
        lobbyArrowKeys,
        pageZoom,
        staticMode,
        clickEffect
      ],
      saveState
    )
    watch(pageZoom, (value) => applyPageZoom(value))
    watch(staticMode, (value) => applyStaticMode(value))
  })
}

/** 语音实际音量（静音时为 0，播放器据此跳过加载） */
const effectiveVoiceVolume = computed(() => (voiceMuted.value ? 0 : voiceVolume.value))
/** BGM 实际音量（静音时为 0，MusicBanner 据此暂停） */
const effectiveBgmVolume = computed(() => (bgmMuted.value ? 0 : bgmVolume.value))

/** 本次进入是否播放开场演出（仅对首帧加载生效，切换角色始终播放） */
const shouldPlayIntro = (): boolean => {
  ensureInit()
  return introMode.value === 'always' || !introSeen
}

/** 开场演出播放（或被跳过）后记账，供下次访问判断 */
const markIntroSeen = () => {
  ensureInit()
  if (introSeen) return
  introSeen = true
  saveState()
}

/** 首访引导是否应自动播放（未看过时为 true） */
const shouldShowGuide = (): boolean => {
  ensureInit()
  return !guideSeen
}

/** 首访引导结束（完成/跳过）后记账，之后不再自动播放 */
const markGuideSeen = () => {
  ensureInit()
  if (guideSeen) return
  guideSeen = true
  saveState()
}

export function useSettings() {
  ensureInit()

  return {
    voiceMuted,
    voiceVolume,
    bgmMuted,
    bgmVolume,
    introMode,
    lobbyArrowKeys,
    pageZoom,
    staticMode,
    clickEffect,
    effectiveVoiceVolume,
    effectiveBgmVolume,
    shouldPlayIntro,
    markIntroSeen,
    shouldShowGuide,
    markGuideSeen
  }
}
