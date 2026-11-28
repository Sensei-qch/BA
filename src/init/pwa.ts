import { Modal } from '@arco-design/web-vue'
import { registerSW } from 'virtual:pwa-register'
import { useConfig } from '@/composables/useConfig'
import type { AppConfig } from '@/types/config'

export function initPWA() {
  if ('serviceWorker' in navigator) {
    const { waitForConfig } = useConfig()

    const updateSW = registerSW({
      // onNeedRefresh 由 SW 触发，时机不可控（可能早于配置就绪），需先等待配置加载完成
      async onNeedRefresh() {
        let config: Pick<AppConfig, 'translate'> | AppConfig
        try {
          config = await waitForConfig()
        } catch (error) {
          // 配置加载超时等极端情况：使用兜底文案（与项目默认语言 zh-CN 一致），保证更新提示不丢失
          console.error('等待配置失败，PWA 更新提示使用兜底文案:', error)
          config = {
            translate: {
              info: '通知',
              update: '老师！站点已更新，刷新即可访问最新内容！',
              ok: '刷新',
              cancel: '稍后'
            }
          }
        }

        const t = config.translate
        Modal.open({
          title: t?.info ?? '通知',
          content: t?.update ?? '老师！站点已更新，刷新即可访问最新内容！',
          okText: t?.ok ?? '刷新',
          cancelText: t?.cancel ?? '稍后',
          onOk: () => {
            updateSW(true)
          }
        })
      },
      onOfflineReady() {
        console.log('应用已准备好离线使用')
      }
    })

    return updateSW
  }
  return null
}
