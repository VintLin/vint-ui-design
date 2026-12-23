<p align="right">
  <a href="./README.md">English</a> · <strong>简体中文</strong>
</p>

<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="vint-ui-design：Light-First 极简编辑风与 1px Hairline 网页 UI 设计系统">
</p>

<p align="center">
  <a href="./SKILL.md"><img src="https://img.shields.io/badge/Agent_Skill-vint--ui--design-2563EB?style=flat-square" alt="Agent Skill vint-ui-design"></a>
  <a href="./references/components.md"><img src="https://img.shields.io/badge/components-7_套极简控件-059669?style=flat-square" alt="7 套 Hairline 控件"></a>
  <a href="./references/tokens.css"><img src="https://img.shields.io/badge/theme-Light_%2F_Dark-18181B?style=flat-square" alt="明暗双主题"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-52525B?style=flat-square" alt="MIT License"></a>
</p>

用一套统一的设计令牌与 **7 套可复用 Hairline 极简控件**，快速构建风格克制、**Light-First 优先并完整适配 Dark 模式** 的网页应用与效率工具界面——内置可访问交互浮层规范（`coss ui` / Base UI）、11 项上线前验收清单与零依赖自动化巡检脚本。

## 效果预览

### 7 套标准 Hairline 控件一览

| 编号 | 控件 | 适用场景 | 核心结构与交互 |
| :---: | :--- | :--- | :--- |
| **01** | **Minimal TopBar / Canvas Dock** | `focus` / `workspace` 顶栏或 `canvas` 悬浮 Dock | 左侧 `vintlin.com / AppName` 面包屑（或 Dock 返回键），右侧 `28×28` GitHub → 主题切换收尾；子站去 Footer |
| **02** | **Single-Card Hairline Form** | 多题结构化表单、生成器与设置面板 | 外层单张 `.ds-frame`，行间 `1px` 横线分隔，配 `DM Mono` 编号（`01`、`02`）与 `placeholder` 引导 |
| **03** | **Inline Segmented / Flow Choice** | 场景模板切换、输出格式或紧凑筛选 | 换行流式 `.ds-choice` 单选胶囊，选中态切换 `--ink` 描边与 `--surface-subtle` 底色 |
| **04** | **Action Bar & Mono Status** | 主转化 / 复制导出按钮与辅助操作组 | 通栏 `.ds-btn-primary` + `.ds-btn-ghost` 次级动作 + 右侧 `DM Mono` 静默状态提示 |
| **05** | **Editorial Link & Marker Highlight** | 阅读正文、引用出处与核心论点高亮 | `1px` 细下划线 `.ds-link` 链接与滚动触发双笔画 `.ds-marker` 手绘荧光笔 |
| **06** | **Horizontal Hairline Project Rail** | 阅读流中横向陈列 3–6 个同级项目或模板 | 贴边吸附滚动的 `5:4` `.ds-frame` 线框卡片（`--hairline-plate`），悬停轻抬 |
| **07** | **Front-View 1px Hairline Figure** | 双栏工具工作区右侧吸顶交互结构图 | 通透 `1px` `non-scaling-stroke` SVG 区域，与左侧表单焦点 / 悬停双向联动高亮 |

### 设计令牌与技术栈分层一览

| 分层 | 默认选型与令牌规则 | 单一事实源 |
| :--- | :--- | :--- |
| **色板与版式节奏** | 浅色 `#FFFFFF`（`:root`）+ 深色 `#050505`（`html.dark`），`focus`（`42rem`）/ `workspace`（`1080px`）/ `canvas`（`100vw×100dvh`），`40 / 24 / 16` 垂直节奏 | [`references/tokens.css`](./references/tokens.css) · [`references/layout-and-surface.md`](./references/layout-and-surface.md) |
| **字体与字重** | 自托管 `Inter Variable` + `DM Mono`，严格锁定 `400` / `500` 两级字重（`DM Mono` 恒为 `400`） | [`references/design-tokens.json`](./references/design-tokens.json) · [`references/stack-icons-motion.md`](./references/stack-icons-motion.md) |
| **Web 应用 / 内容站** | `Vite + React 19 + TypeScript + Tailwind CSS v4`，或 `Astro` + React 局部交互岛 | [`references/stack-icons-motion.md`](./references/stack-icons-motion.md) |
| **浮层与可访问控件** | `coss ui` + `@base-ui/react`（`Select`、`Combobox`、`Calendar`/`DatePicker`、`Dialog`、`Drawer`、`Menu`、`Tooltip`、`Popover`、`Tabs`、`Switch`），通过 `@theme inline` 零冲突桥接 | [`references/stack-icons-motion.md`](./references/stack-icons-motion.md) |
| **图标、动效与轻提示** | `lucide-react`（`1.5`/`1.6` 线宽）、`morphicons`、`motion/react`（`160–220ms`）、`sonner` | [`references/stack-icons-motion.md`](./references/stack-icons-motion.md) |

## 核心功能

- **Light-First 双主题零闪烁切换**：`:root` 默认浅色（`#FFFFFF` 画布、`#09090B` 墨色），`html.dark` / `[data-theme="dark"]` 映射深色（`#050505` 画布、`#F4F4F5` 墨色），配合 `<head>` 内联脚本在首帧绘制前锁定主题。
- **两级字重上限（400 / 500 Cap）**：彻底禁用 `600+` 粗体视觉噪音，依靠墨色梯度（`--ink`、`--body`、`--muted`、`--subtle`）与 `12.5px`–`15px` 字阶建立清晰层级。
- **扁平表面与反嵌套卡片**：多题表单收进同一张 `.ds-frame` 并以 `1px` 细线分隔，严禁卡片套卡片；马卡龙浅色填充与 `1px` 细线描边严格互斥。
- **界面文案降噪**：把标签下方冗长的解释段落收敛进输入框 `placeholder` 示例，去掉中文标题上方多余的装饰性英文眉标。
- **11 项二元验收清单与零依赖巡检 CLI**：上线前逐项核验字重、零嵌套、兄弟对齐、明暗对比、`prefers-reduced-motion` 降级、移动端折叠与 `16px` 输入防缩放、线框图标与 Base UI 键盘可访问性，并配套 `node scripts/audit-ui.mjs` 自动化检查。

## 快速开始

使用命令行安装，或将 `https://github.com/VintLin/vint-ui-design` 直接发给 Coding Agent：

```bash
npx skills add VintLin/vint-ui-design
```

调用示例：

```text
用 $vint-ui-design 构建这个工具界面：左侧使用单卡 1px 细线分隔表单，右侧配正视 1px Hairline 交互结构图并支持明暗切换。
```

```text
用 $vint-ui-design 为当前界面补齐符合浅色优先细线令牌的 Dialog、Select 与 Sonner 轻提示。
```

```text
用 $vint-ui-design 对照 11 项验收清单巡检当前页面，清理嵌套卡片、多余说明文案与超限字重。
```

本地运行零依赖巡检脚本（默认离线静态扫描；传入 `--url` 可选启动本机 Chrome/Edge 双主题实机校验）：

```bash
node scripts/audit-ui.mjs ./src
node scripts/audit-ui.mjs ./src --url http://127.0.0.1:4321 --shot ./qa-shots
```

## 架构与文件

`vint-ui-design` 按 4 步渐进式工作流执行——*（1）锁定页面几何与文案降噪 →（2）注入标准设计令牌 →（3）基于 7 套 Hairline 控件与标准栈组合界面 →（4）执行 11 项明暗双主题验收*：

- [`SKILL.md`](./SKILL.md) — 5 条核心视觉不变量、任务分流表、4 步工作流与按需读取指针。
- [`references/components.md`](./references/components.md) — 7 套标准 Hairline 控件的适用场景、DOM 结构、状态与最小代码骨架。
- [`references/tokens.css`](./references/tokens.css) — 开箱即用的 `:root` / `html.dark` CSS 变量、防 FOUC 脚本注释与 `.ds-*` 基础原子类。
- [`references/design-tokens.json`](./references/design-tokens.json) — 机器可读令牌 SSOT，适用于 Tailwind v4 `@theme`、JS 渲染器、四档 Hairline 与马卡龙语义色。
- [`references/stack-icons-motion.md`](./references/stack-icons-motion.md) — Web 标准栈（`Vite`/`Astro`）、`coss ui` + Base UI 覆写规范、`Lucide` / `Morphicons` 线宽、`Motion` 动效避坑与 `Sonner` Toast 约定。
- [`references/layout-and-surface.md`](./references/layout-and-surface.md) — 阅读流（`--measure: 39rem`）与子站三档宽度（`focus` `42rem` / `workspace` `1080px` / `canvas` `100vw×100dvh`）、`40 / 24 / 16` 留白节奏、移动端边界与文案精简法则。
- [`references/qa-checklist.md`](./references/qa-checklist.md) — 上线前 11 项二元可判定验收清单与可选独立盲审短协议。
- [`scripts/audit-ui.mjs`](./scripts/audit-ui.mjs) — 零依赖 Node 22+ 巡检 CLI，支持离线源码静检与可选本机 Chrome/Edge 双主题多视口实机校验。

## 不适用场景

- **强营销视觉落地页与品牌广告页**：依赖大幅视觉摄影、夸张展示字号或强艺术指导风格突破的页面。
- **多方向视觉发散探索**：需要同屏横向比较截然不同审美流派，而非收敛到统一极简细线设计语言的任务。
- **重度游戏化、拟物化或纯暗黑影音娱乐界面**：需要高饱和质感、多层立体投影或突破 `400`/`500` 字重上限的产品。

## Star History

<a href="https://www.star-history.com/#VintLin/vint-ui-design&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=VintLin/vint-ui-design&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=VintLin/vint-ui-design&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=VintLin/vint-ui-design&type=Date" />
 </picture>
</a>

## 开源协议

[MIT](./LICENSE)
