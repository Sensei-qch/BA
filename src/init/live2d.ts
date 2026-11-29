import * as PIXI from 'pixi.js'
import { useConfig } from '@/composables/useConfig'
import { useCharacterSelect } from '@/composables/useCharacterSelect'
import { retryAsync } from '@/utils/retry'

// Live2D 资源加载完成的共享 Promise（替代 window.l2d_complete 全局标记）
let resolveLive2DReady!: () => void
export const live2dReady = new Promise<void>((resolve) => {
  resolveLive2DReady = resolve
})

// 重试后仍加载失败的角色 path（降级进大厅时由 useLoading 给出用户可见提示）
const failedLobbyPaths: string[] = []
export const getFailedLobbyPaths = (): readonly string[] => failedLobbyPaths

// 逐角色加载完成的共享 Promise（加载屏进度条按角色粒度推进）：
// 懒创建 deferred，使 useResourceLoader 无需关心 initLive2D 的启动时序；
// 无论成败都在 finally 中推进——失败降级（计入完成）语义与 resourceLoader 的 error 兜底一致
const lobbySettlers: Array<{ promise: Promise<void>; resolve: () => void }> = []

const lobbySettler = (index: number) => {
  let entry = lobbySettlers[index]
  if (!entry) {
    let resolve!: () => void
    const promise = new Promise<void>((r) => {
      resolve = r
    })
    entry = { promise, resolve }
    lobbySettlers[index] = entry
  }
  return entry
}

export const getLobbySettled = (index: number): Promise<void> => lobbySettler(index).promise

/** 标记单个角色加载完成（成败都调用，进度条按角色粒度推进） */
const settleLobby = (index: number) => lobbySettler(index).resolve()

/**
 * 首屏预加载的角色索引：读本地偏好，越界时与切换逻辑（doSetL2D）保持一致回退到 0。
 * 加载屏注册的任务与首屏真实加载共用此函数，确保进度任务与真实加载严格对齐。
 */
export const getInitialLobbyIndex = (lobbyCount: number): number => {
  const stored = useCharacterSelect().readStoredIndex()
  return stored >= 0 && stored < lobbyCount ? stored : 0
}

export async function initLive2D(): Promise<boolean> {
  let initialIndex = 0
  try {
    const { waitForConfig } = useConfig()

    // 等待配置加载完成
    const config = await waitForConfig()

    if (!config) {
      console.warn('配置对象为空，跳过Live2D初始化')
      resolveLive2DReady()
      return false
    }

    if (!config.memorialLobbies || !Array.isArray(config.memorialLobbies) || config.memorialLobbies.length === 0) {
      console.warn('memorialLobbies配置无效，跳过Live2D初始化:', config.memorialLobbies)
      resolveLive2DReady()
      return false
    }

    // 首屏只预加载「当前选中」的一个角色，其余角色在切换到时由 doSetL2D 按需加载。
    // 角色扩展到 90 个后若仍全量预加载，会一次性下载数百 MB 模型，把加载屏压垮。
    const lobbies = config.memorialLobbies
    initialIndex = getInitialLobbyIndex(lobbies.length)
    const lobby = lobbies[initialIndex]

    // 别名格式必须与 useSpineSwitcher 的 doSetL2D 完全一致（skeleton_${id} / atlas_${id}），
    // 否则预加载不会被 Spine.from 命中，同一资源会被重复下载/解析/上传 GPU 且副本永久驻留内存。
    const skeletonAlias = `skeleton_${initialIndex}`
    const atlasAlias = `atlas_${initialIndex}`

    PIXI.Assets.add({ alias: skeletonAlias, src: lobby.path + lobby.skel })
    PIXI.Assets.add({ alias: atlasAlias, src: lobby.path + lobby.atlas })

    try {
      // 失败自动重试 3 次（PIXI 加载失败会清掉缓存的 rejected Promise，重试会真实重新请求）
      await retryAsync(() => PIXI.Assets.load([skeletonAlias, atlasAlias]))
      console.log(`首屏 Live2D 加载完成: ${lobby.path} (别名: ${skeletonAlias}, ${atlasAlias})`)
    } catch (error) {
      // 重试后仍失败：记录该角色并降级进大厅，其余角色切换时仍可再试
      console.error(`首屏 Live2D 资源重试后仍加载失败: ${lobby.path}`, error)
      failedLobbyPaths.push(lobby.path)
    } finally {
      // 回报完成事件（成败都推进加载屏进度条）
      settleLobby(initialIndex)
    }

    resolveLive2DReady()
    console.log('首屏 Live2D 初始化完成')
    return true
  } catch (error) {
    console.error('Live2D初始化失败:', error)
    settleLobby(initialIndex) // 兜底：确保加载屏不会因未回报而永久停留在 15%
    resolveLive2DReady() // 即使失败也标记完成，避免无限加载
    return false
  }
}
