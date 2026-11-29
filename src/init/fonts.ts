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
/* 圆体子集未覆盖的少量汉字用 Noto Sans CJK SC 补齐（unicode-range 精确匹配，避免整段 fallback 成系统字体） */
@font-face {
  font-family: 'Resource Han Rounded CN';
  src: url('/fonts/ResourceHanRoundedCN-patch-medium.woff2') format('woff2');
  font-weight: 500;
  font-style: normal;
  font-display: swap;
  unicode-range: U+4ECA, U+4F11, U+5077, U+50A8, U+513F, U+51C9, U+5343, U+5389, U+53C8, U+5458, U+554A, U+5566, U+55EF, U+561B, U+56F0, U+590F, U+59D0, U+5C3D, U+5C4A, U+60A0, U+6559, U+65C1, U+67DA, U+6843, U+6865, U+6881, U+6C2E, U+6CB9, U+6E29, U+723D, U+738B, U+73A9, U+7761, U+79A7, U+7B11, U+7FA4, U+8212, U+8336, U+8BA2, U+8DA3, U+91CE;
}
@font-face {
  font-family: 'Resource Han Rounded CN';
  src: url('/fonts/ResourceHanRoundedCN-patch-bold.woff2') format('woff2');
  font-weight: 700;
  font-style: normal;
  font-display: swap;
  unicode-range: U+4ECA, U+4F11, U+5077, U+50A8, U+513F, U+51C9, U+5343, U+5389, U+53C8, U+5458, U+554A, U+5566, U+55EF, U+561B, U+56F0, U+590F, U+59D0, U+5C3D, U+5C4A, U+60A0, U+6559, U+65C1, U+67DA, U+6843, U+6865, U+6881, U+6C2E, U+6CB9, U+6E29, U+723D, U+738B, U+73A9, U+7761, U+79A7, U+7B11, U+7FA4, U+8212, U+8336, U+8BA2, U+8DA3, U+91CE;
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
