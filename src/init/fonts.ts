/**
 * 字体加载（Netlify 友好版）
 *
 * 原实现依赖 vite-plugin-font / cn-font-split 的 Node FFI 原生库做字体子集化，
 * 该原生库在部分构建环境（含部分 CI 容器）会报 FFI / Bus error 导致构建失败。
 * 这里改为：字体在构建前已用 fonttools 预生成 woff2 子集（public/fonts/），
 * 运行时通过原生 @font-face 加载，零原生依赖、构建 100% 稳定。
 */
const FONT_FACE_CSS = `
@font-face {
  font-family: 'Resource Han Rounded CN';
  src: url('/fonts/ResourceHanRoundedCN-medium.woff2') format('woff2');
  font-weight: 500;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Resource Han Rounded CN';
  src: url('/fonts/ResourceHanRoundedCN-bold.woff2') format('woff2');
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
`

export function loadFonts() {
  try {
    const style = document.createElement('style')
    style.setAttribute('data-font-face', 'resource-han-rounded-cn')
    style.textContent = FONT_FACE_CSS
    document.head.appendChild(style)
    // 等待字体真正加载完成
    return document.fonts.ready
  } catch (error) {
    console.error('字体加载失败:', error)
    return Promise.reject(error)
  }
}
