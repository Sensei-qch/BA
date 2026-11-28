import * as PIXI from 'pixi.js'

/**
 * 创建 PIXI 应用；尽力多档重试，让 Live2D 在更多设备上跑起来。
 *
 * PIXI 8 起 Application 必须异步 init（构造器不再接受参数）。旧实现有两点会把
 * 大量设备误判为「WebGL 不可用」而直接降级成静态壁纸：
 *  1. PIXI.isWebGLSupported() 预检在部分浏览器/驱动上假阴性；
 *  2. 固定 powerPreference:'high-performance' 在集显 / 移动端会导致上下文创建失败。
 * 这里去掉硬预检，改为真正尝试创建；按「高性能 → 默认 → 低倍率 → WebGPU」逐档重试，
 * 全部失败才返回 null，由调用方降级为静态背景。
 */
export async function tryCreatePixiApp(
  options?: Partial<PIXI.ApplicationOptions>
): Promise<PIXI.Application | null> {
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
  // 高倍率屏（手机）满分辨率渲染贴图很吃显存，压到 1.5 上限
  const baseResolution = Math.min(dpr, 1.5)

  const attempts: Array<{ label: string; opts: Partial<PIXI.ApplicationOptions> }> = [
    {
      label: 'webgl / high-performance',
      opts: {
        ...options,
        preference: 'webgl',
        powerPreference: 'high-performance',
        resolution: baseResolution
      }
    },
    {
      label: 'webgl / low-power',
      opts: {
        ...options,
        preference: 'webgl',
        powerPreference: 'low-power',
        resolution: baseResolution
      }
    },
    {
      label: 'webgl / low-resolution',
      opts: { ...options, preference: 'webgl', powerPreference: 'low-power', resolution: 1 }
    },
    {
      label: 'webgpu',
      opts: { ...options, preference: 'webgpu', resolution: baseResolution }
    }
  ]

  for (const { label, opts } of attempts) {
    const app = new PIXI.Application()
    try {
      await app.init(opts)
      if (!app.canvas || !app.renderer) {
        throw new Error('renderer 或 canvas 未就绪')
      }
      console.info(`[Live2D] 渲染器就绪：${label}`)
      return app
    } catch (error) {
      console.warn(`[Live2D] 渲染器初始化失败（${label}），尝试下一档：`, error)
      try {
        app.destroy()
      } catch {
        /* 未完全初始化时 destroy 可能抛错，忽略 */
      }
    }
  }

  console.error('[Live2D] 所有渲染后端均不可用，降级为静态背景')
  return null
}
