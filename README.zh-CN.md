<p align="right">
  <a href="./README.md">English</a> · <strong>简体中文</strong>
</p>

<p align="center">
  <a href="./SKILL.md"><img src="https://img.shields.io/badge/Agent_Skill-vint--ui--design-18181B?style=flat-square" alt="Agent Skill vint-ui-design"></a>
  <img src="https://img.shields.io/badge/components-7_套极简控件-2563EB?style=flat-square" alt="7 套极简控件">
  <img src="https://img.shields.io/badge/theme-Light_%2F_Dark-059669?style=flat-square" alt="明暗双主题">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-52525B?style=flat-square" alt="MIT License"></a>
</p>

# vint-ui-design

沉淀自 [`vintlin.com`](https://vintlin.com)、`Brief` 与 `vint-draw` 的统一网页视觉系统，用于快速构建风格克制、**Light-First 优先并完整适配 Dark 模式**、极简 Hairline 细线风格的网页应用与效率工具界面。

## 5 条核心视觉不变量

| 不变量 | 规范 |
| :--- | :--- |
| **Light-First 双主题** | `:root` 默认浅色（`#FFFFFF`），`html.dark` / `[data-theme="dark"]` 映射深色（`#050505`），配合 `<head>` 内联防闪烁脚本。 |
| **两级字重上限（2-Weight Cap）** | `Inter Variable` + 中文系统字体与 `DM Mono` 仅用 `400` / `500` 两级字重（`DM Mono` 恒为 `400`），通过墨色对比度区分层级。 |
| **单卡细线分隔（Flat Surface）** | 多题表单与配置面板收进同一张 `.ds-frame`，行间使用 `1px` `var(--line)` 横线隔开，杜绝卡片套卡片。 |
| **填充与描边互斥 & 兄弟对称** | 卡片或标签要么用无边框柔和马卡龙填充，要么用中性底色配 `1px` 细线描边；并列兄弟卡片几何对齐。 |
| **正视 1px Hairline 交互蓝图** | 工具预览与结构图采用通透底面 + `1px` `non-scaling-stroke` 细线 SVG，与表单焦点双向高亮联动。 |

## 7 套可复用风格化控件

| 编号 | 控件 | 适用场景 |
| :---: | :--- | :--- |
| **01** | **Minimal TopBar** | 单行极简顶栏（品牌名 + 返回链接 + 主题切换） |
| **02** | **Single-Card Hairline Form** | 单卡 `1px` 细线分隔表单，精简标签 + `placeholder` 引导 |
| **03** | **Inline Segmented / Flow Choice** | 表单行内流式细线单选胶囊（`.ds-choice`） |
| **04** | **Action Bar & Mono Status** | 黑白反差主按钮 + 纯文字/细线辅助动作 + `DM Mono` 状态小字 |
| **05** | **Editorial Link & Marker Highlight** | `1px` 细下划线链接与滚动触发手绘荧光笔（`.ds-marker`） |
| **06** | **Horizontal Hairline Project Rail** | 全宽横向滚动 `5:4` 线框项目卡片轨道 |
| **07** | **Front-View 1px Hairline Figure** | 通透纯底正视 1px 线框交互图（悬停/点击双向定位表单） |

## 快速开始

使用命令行安装，或将本仓库直接发给 Coding Agent：

```bash
npx skills add VintLin/vint-ui-design
```

调用示例：

```text
用 $vint-ui-design 构建这个工具界面：左侧使用单卡 1px 细线分隔表单，右侧配正视 1px Hairline 交互结构图并支持明暗切换。
```

```text
用 $vint-ui-design 对照 10 项验收清单巡检当前页面，清理嵌套卡片、多余说明文案与超限字重。
```

## 文档与参考索引

- [`SKILL.md`](./SKILL.md) — 5 条视觉不变量、4 步执行工作流与按需读取指针。
- [`references/design-tokens.json`](./references/design-tokens.json) — 机器可读 SSOT（Light/Dark 色板、4 档 Hairline、马卡龙语义色、字号、圆角、`40/24/16` 节奏、动效与图标令牌）。
- [`references/tokens.css`](./references/tokens.css) — 开箱即用 CSS 变量、防 FOUC 脚本注释与 `.ds-*` 基础原子类。
- [`references/components.md`](./references/components.md) — 7 个标准控件的适用场景、DOM 结构、交互状态与最小代码骨架。
- [`references/stack-icons-motion.md`](./references/stack-icons-motion.md) — 标准 Web 技术栈（Vite/Astro）、`coss ui` + Base UI 交互浮层规范、`Lucide` / `Morphicons` 线宽、`Motion` 动效与 `Sonner` Toast 样式约定。
- [`references/layout-and-surface.md`](./references/layout-and-surface.md) — 阅读流 vs 双栏工作区布局、留白规范与文案降噪规则。
- [`references/qa-checklist.md`](./references/qa-checklist.md) — 上线前 10 项二元可判定验收清单。

## 开源协议

[MIT](./LICENSE)
