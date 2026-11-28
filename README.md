# BA 主页

个人主页 / 导航站，整体视觉与交互围绕《蔚蓝档案》（Blue Archive）风格构建：Live2D·Spine 看板娘、音频播放器、任务与工具箱面板、多语言简介、主题与外观设置等。

- 站点标题：主页
- 作者：QCH

## 技术栈

| 层 | 选型 |
| --- | --- |
| 框架 | Vue 3 + Vue Router |
| 构建 | Vite（`jiti build/build.ts` 驱动自定义构建流程） |
| UI | Arco Design Web Vue |
| 动画 | Pixi.js + Spine（`@esotericsoftware/spine-pixi-v8`）、Live2D 模型资源 |
| 音频 | Howler |
| 配置 | `_config.yaml` + 构建期环境变量注入 |
| 包管理 | pnpm（`packageManager: pnpm@12.5.1`，Node ≥ 22.12） |

## 目录结构

```
bio/                多语言简介（zh-CN / zh-TW / en-US / ja-JP）
build/              构建脚本：配置校验、Markdown 简介生成、OG 图、环境变量替换、WebP 处理、Spotify 同步
public/             静态资源：Live2D 模型、字体、图片、图标、转场视频、光标
shots/              站点截图（中/英）
src/
  assets/           全局样式与字体
  components/       页面组件（Header、Live2D、Background、MusicBanner、Task、Toolbox、Settings 等）
  composables/      配置读取、音乐源
  init/ locales/    初始化与国际化
  views/ router/    页面与路由
_config.yaml        站点基础配置（标题、描述、PWA、备案号占位等）
edgeone.json        EdgeOne Pages 部署配置
vercel.json         Vercel 部署配置
```

## 本地开发

```bash
pnpm install
pnpm dev          # 本地开发，vite --host
pnpm build        # 类型检查 + 构建（输出 dist/）
pnpm preview      # 预览构建产物
pnpm lint         # ESLint
pnpm test         # Vitest
```

## 环境变量

备案号等敏感字段不写入仓库，`_config.yaml` 中使用占位符，构建时由环境变量注入：

- `SITE_ICP`：ICP 备案号
- `SITE_GONGAN`：公安备案号

本地开发写入 `.env.local`（已在 `.gitignore` 中忽略），线上在 Vercel / EdgeOne Pages 控制台配置。

## 部署

仓库内已包含 `edgeone.json` 与 `vercel.json`，导入后按默认命令构建即可（`pnpm install && pnpm build`，产物目录 `dist`，SPA 路由回退到 `index.html`）。

## 许可

MIT
