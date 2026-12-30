import * as PIXI from 'pixi.js'
import { watch } from 'vue'
import { staticMode } from './useSettings'

/**
 * 静态模式的渲染冻结控制（人物类）。
 * 冻结 = 同时停 PIXI.Ticker.shared（Spine 动画/交互更新）与所有已注册 app.ticker（渲染），
 * canvas 保留最后一帧，GPU/CPU 不再逐帧工作。
 * 解冻 = 恢复 shared 与各 app.ticker。
 *
 * 切角色/入场完成后调用 requestFreeze()：先解冻跑几帧让新角色摆好 Idle 并渲染，再冻结定格。
 */

/** 所有需要随静态模式启停的 PIXI 应用（大厅 + bio 页） */
const apps = new Set<PIXI.Application>()
/** requestFreeze 的待执行定时器（合并连续调用） */
let freezeTimer: ReturnType<typeof setTimeout> | null = null
/** 全局监听是否已注册 */
let listenerRegistered = false

const startAll = () => {
  PIXI.Ticker.shared.start()
  apps.forEach((app) => app.ticker.start())
}

const stopAll = () => {
  PIXI.Ticker.shared.stop()
  apps.forEach((app) => app.ticker.stop())
}

/** 注册一个 PIXI app；若当前已是静态模式则立即冻结它 */
export function registerStaticApp(app: PIXI.Application) {
  apps.add(app)
  if (staticMode.value) {
    PIXI.Ticker.shared.stop()
    app.ticker.stop()
  }
}

export function unregisterStaticApp(app: PIXI.Application) {
  apps.delete(app)
}

/** 立即冻结（保留最后一帧） */
export function freezeNow() {
  if (freezeTimer !== null) {
    clearTimeout(freezeTimer)
    freezeTimer = null
  }
  stopAll()
}

/** 立即解冻 */
export function unfreezeNow() {
  if (freezeTimer !== null) {
    clearTimeout(freezeTimer)
    freezeTimer = null
  }
  startAll()
}

/**
 * 渲染若干帧后再冻结：角色加载/入场完成后调用。
 * 静态模式下先恢复 ticker 跑几帧让 Spine 摆到 Idle 姿势并渲染一帧，随后冻结定格，
 * 避免定格在空帧/T-pose。非静态模式下不产生任何影响。
 */
export function requestFreeze() {
  if (!staticMode.value) return
  startAll()
  if (freezeTimer !== null) clearTimeout(freezeTimer)
  // 150ms ≈ 9 帧，足够入场动画完成并渲染稳定的 Idle 姿势
  freezeTimer = setTimeout(() => {
    freezeTimer = null
    if (staticMode.value) stopAll()
  }, 150)
}

/**
 * 建立全局监听：静态模式开→冻结、关→解冻。
 * 在 main.ts 启动时调用一次即可（脱离组件作用域，常驻有效）。
 */
export function useStaticRender() {
  if (listenerRegistered) return
  listenerRegistered = true
  watch(staticMode, (value) => {
    if (value) freezeNow()
    else unfreezeNow()
  })
}
