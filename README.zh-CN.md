<p align="center">
  <a href="https://github.com/liseami/laper-design">
    <img src=".github/assets/logo.svg" alt="Laper Design" width="112">
  </a>
</p>

<h1 align="center">Laper Design</h1>

<p align="center">
  <b>触感电影与编辑纸张设计系统：暖纸表面、零过冲物理、AI 原生流式组件。</b><br>
  <sub>A tactile cinema &amp; editorial paper design system for React and Tailwind CSS v4.</sub>
</p>

<p align="center">
  <a href="#快速开始"><b>快速开始</b></a> ·
  <a href="#截图">截图</a> ·
  <a href="#设计理念">设计理念</a> ·
  <a href="#包含内容">包含内容</a> ·
  <a href="#架构">架构</a> ·
  <a href="#技术栈">技术栈</a> ·
  <a href="#致谢与来源">致谢与来源</a> ·
  <a href="#常见问题">常见问题</a> ·
  <a href="README.md">English</a>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18%20%C2%B7%2019-149eca?logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind%20CSS-v4-06b6d4?logo=tailwindcss&logoColor=white">
  <img alt="Radix UI" src="https://img.shields.io/badge/Radix%20UI-primitives-161618?logo=radixui&logoColor=white">
  <img alt="Framer Motion" src="https://img.shields.io/badge/Framer%20Motion-12-0055ff?logo=framer&logoColor=white">
  <br>
  <img alt="Bun" src="https://img.shields.io/badge/Bun-1.3-f9f1e1?logo=bun&logoColor=black">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white">
  <img alt="WebGL" src="https://img.shields.io/badge/WebGL2%20%C2%B7%20OGL-effects-990000?logo=webgl&logoColor=white">
  <img alt="Lucide" src="https://img.shields.io/badge/icons-Lucide-f56565?logo=lucide&logoColor=white">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-1a4a35">
</p>

---

Laper Design 是一套独立、可 tree-shake 的 React 组件库。它诞生于一个协作式电影与编剧工作室。它用暖纸表面、紧凑的编辑排版、临界阻尼动效和 AI 原生流式原语，取代毛玻璃与弹跳式的 SaaS 默认风格。

它以一个 npm 包发布，含 12 个子路径导出。你只导入用到的部分。

<p align="center">
  <img src=".github/assets/screenshots/overview-light.webp" alt="浅色纸张主题下的 Laper Design Playground 总览：NavRail、带主题强调色选择器的票据侧栏，以及主视觉卡片" width="100%">
  <br>
  <sub>浅色纸张主题下的 Playground。运行 <code>bun run dev</code> 即可在本地打开。</sub>
</p>

## 目录

- [快速开始](#快速开始)
- [截图](#截图)
- [设计理念](#设计理念)
- [包含内容](#包含内容)
- [架构](#架构)
- [技术栈](#技术栈)
- [设计法则](#设计法则)
- [本地开发](#本地开发)
- [致谢与来源](#致谢与来源)
- [常见问题](#常见问题)
- [许可证](#许可证)

## 快速开始

```bash
bun add laper-design framer-motion lucide-react
# or: npm install laper-design framer-motion lucide-react
```

**1. 引入一次样式。**

```css
/* app.css */
@import "tailwindcss";
@import "laper-design/styles";
```

在 `<html>` 上切换 `.dark` 即可开启深色模式。

**2. 在根节点挂载一次全局层。**

```tsx
import { GlobalCaretLayer } from "laper-design/caret";
import { GlobalTooltipLayer, TooltipProvider } from "laper-design/primitives";

export function App({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={600} skipDelayDuration={300}>
      <GlobalCaretLayer />
      <GlobalTooltipLayer />
      {children}
    </TooltipProvider>
  );
}
```

**3. 组合使用。**

```tsx
import { Button, Input } from "laper-design/primitives";
import { Keycap, ReceiptBarcode, ReceiptHeader, ReceiptLine, ReceiptPaper, ReceiptSection, ReceiptTear } from "laper-design/signature";
import { ThinkingTrace } from "laper-design/ai";

export function StudioPreview() {
  return (
    <div className="bg-window min-h-screen p-8 text-foreground">
      <ReceiptPaper className="mx-auto max-w-sm">
        <ReceiptHeader title="SCENE 042" subtitle="INT. STUDIO — NIGHT" />
        <ReceiptTear />
        <ReceiptSection>
          <ReceiptLine label="Status" value={<Keycap color="#1a4a35">LOCKED</Keycap>} />
          <ReceiptBarcode seed="LPR-042-003" variant="inked" />
        </ReceiptSection>
      </ReceiptPaper>

      <div className="mx-auto mt-6 max-w-sm space-y-3">
        <ThinkingTrace streaming activeLabel="Evaluating scene pacing" text="Tightening dialogue rhythm..." />
        <Input placeholder="Scene note (smooth caret active)..." />
        <Button onClick={async () => { /* loading state is automatic */ }}>Commit Revision</Button>
      </div>
    </div>
  );
}
```

### 可选对等依赖

每个可选对等依赖只被使用它的子路径需要。

| 对等依赖 | 使用方 |
| --- | --- |
| `lucide-react` | `primitives`、`signature`、`ai` 中的图标 |
| `framer-motion` | `motion`、`ai`、`charts`、`AnimatedList` |
| `@tanstack/react-table` | `RecordsTable` |
| `overlayscrollbars` · `overlayscrollbars-react` | `ScrollArea` / `LaperScrollArea` |
| `react-day-picker` | `Calendar`、`DatePicker` |
| `slot-text` | `TextMorph` |
| `ogl` | `Aurora`、`RippleWave` |
| `modern-screenshot` | `Dust` 粒子消散 |
| `d3-scale` · `d3-shape` | `charts` |

## 截图

<table>
  <tr>
    <td width="50%"><img src=".github/assets/screenshots/signature.webp" alt="签名 UI：小票纸通告单、带径向遮罩缺口的凸起票根，以及发布票据"><br><sub><b>签名 UI</b> · 径向遮罩小票、墨印条形码、发布票据</sub></td>
    <td width="50%"><img src=".github/assets/screenshots/ai-dark.webp" alt="深色主题下的 AI 原语：带 PixelLoader 的流式 ThinkingTrace 与模糊尾迹 StreamText"><br><sub><b>AI 原语</b> · ThinkingTrace、PixelLoader、StreamText 模糊尾迹</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/assets/screenshots/primitives.webp" alt="基础原语：十一种 Button 变体、尺寸、异步 Promise 加载、圆形按钮与键盘按键"><br><sub><b>基础原语</b> · 11 种 Button 变体、Promise 加载、键帽</sub></td>
    <td width="50%"><img src=".github/assets/screenshots/colors.webp" alt="37 色蜂窝色谱与实时 WCAG 2.1 对比度检查器"><br><sub><b>色谱</b> · 37 色相蜂窝、实时 WCAG 2.1 审查</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/assets/screenshots/charts.webp" alt="Dither-kit 面积图与柱状图，使用 Bayer 抖动填充"><br><sub><b>抖动图表</b> · Bayer 抖动 Canvas、主题令牌色板</sub></td>
    <td width="50%"><img src=".github/assets/screenshots/effects.webp" alt="深色主题下的 WebGL 着色器剧场，背景为 Aurora"><br><sub><b>特效</b> · OGL Aurora 剧场、视口门控</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/assets/screenshots/overview-dark.webp" alt="深色黑曜石主题下的 Playground 总览"><br><sub><b>深色黑曜石主题</b> · 同一套令牌，一个 <code>.dark</code> 类</sub></td>
    <td width="50%"><img src=".github/assets/screenshots/charts-dark.webp" alt="深色主题下的饼图与雷达抖动图表"><br><sub><b>极坐标图表</b> · 深色模式下的 PieChart、RadarChart</sub></td>
  </tr>
</table>

## 设计理念

多数组件库看起来像 SaaS 仪表盘。玻璃卡片叠在玻璃卡片上。弹簧过冲、来回晃动。AI 输出先是一个转圈，然后是一整面文字。

Laper Design 把屏幕当作**暗场剧院里桌上的一张纸**。

1. **层次来自纸，不来自模糊。** 三级暖色表面区分外壳、侧栏和工作区。重复卡片从不使用 `backdrop-filter`。
2. **动效落定，从不弹跳。** 每个弹簧都是临界阻尼或过阻尼（`ζ ≥ 1`）。每条贝塞尔曲线都保持 `y ≤ 1`。起步快，收尾果断，没有晃动。
3. **AI 的工作在流式输出时可见。** 推理、工具调用和 token 各有一个原语。用户能看到智能体在思考、调用和书写。
4. **库只是库。** 没有路由，没有 API 客户端，没有状态仓库，没有 i18n 运行时，没有私有图标。字符串通过可选的 `labels` props 传入。

## 包含内容

| 子路径 | 你能得到什么 |
| --- | --- |
| `laper-design/styles` | Tailwind v4 `@theme` 令牌、明暗表面阶梯、squircle、`.laper-shimmer-band`、菜单与 tooltip 动效 |
| `laper-design/tokens` | 37 色蜂窝色谱（`laperColors`）、对比度与选色辅助函数、Theme Accent Engine |
| `laper-design/motion` | `DUR`、`EASE`、`EASE_CSS`、`SPRING`、`TRANSITION`、`VARIANTS`、`SCALE`、`CARET`、`DUST` |
| `laper-design/caret` | `GlobalCaretLayer`：用于 input、textarea 和 `contenteditable` 的四角弹簧光标 |
| `laper-design/utils` | `cn`、`RENDER_CAPS`、深色模式与可见性订阅、`createFrameTask` |
| `laper-design/hooks` | `useAsyncSubmit`、`useResizableWidth`、`useScrollEdges`、`useDomSelectionRect` |
| `laper-design/primitives` | 基于 Radix 的按钮、输入框、菜单、tooltip、浮层、`NavRail`、`SoftPanel`、骨架屏 |
| `laper-design/signature` | `Receipt*`、`Ticket`、`Keycap`、`WoolRope`、`CardEars`、`LetterPaper`、`A4PaperStack`、`RecordsTable`、`CommandPalette` |
| `laper-design/ai` | `ThinkingTrace`、`ToolTrace`、`GlideMenu`、`StreamText`、`PixelLoader`、`CodeBlock`、`ShimmerText` |
| `laper-design/effects` | `Aurora`、`RippleWave`、`LiquidGlass`、`DotGrid`、`HeroDotBackground`、`Dust`、`FractalDots` |
| `laper-design/charts` | `AreaChart`、`LineChart`、`BarChart`、`Sparkline`、`PieChart`、`RadarChart`、`ChartTooltip` |
| `laper-design` | 根入口，重新导出 10 个运行时子路径，零命名冲突 |

<details>
<summary><b>完整组件目录</b></summary>

**Primitives** — `Button`（Promise 加载、`href`/`asChild`）、`CircleButton`、`IconButton`、`MediaActionButton`、`MediaActionBar`、`MenuRowButton`、`Input`、`Textarea`、`Label`、`RadioGroup`、`Select`、`DropdownSelect`、`Toggle`、`OptionRow`、`FormSection`、`FormField`、`NumberStepper`、`ChipsInput`、`Calendar`、`DatePicker`、`RenameInput`、`DropdownMenu`、`ContextMenu`、`Popover`、`Tooltip`/`Tip`、`GlobalTooltipLayer`、`AnchoredBubble`、`Alert`、`AlertModal`、`Toast`、`SoftPanel`、`NavRail`、`ResizeHandle`、`Card`、`Tabs`、`ScrollArea`、`ScrollEdgeFade`、`Separator`、`SegmentedControl`、`SegmentedPager`、`Avatar`、`Badge`、`Tag`、`CountBadge`、`Progress`、`CircularProgress`、`StatusDot`、`StatusIndicator`、`Loading`、`BeatLoading`、`Skeleton`、`Pagination`、`KeyboardHint`、`KeyboardKey`、`EmptyState`

**Signature** — `ReceiptPaper`、`ReceiptTear`、`ReceiptHeader`、`ReceiptSection`、`ReceiptLine`、`ReceiptSignedStub`、`ReceiptChangelogCard`、`ReceiptBarcode`（`flat`/`inked`/`meter`）、`Ticket`、`TicketTool`、`LetterPaper`、`A4PaperContainer`、`A4PaperStack`、`Keycap`、`CuteTag`、`WoolRope`、`WoolEyelet`、`CardEars`、`HoneycombColorPicker`、`AvatarGenerator`、`TextMorph`、`RecordsTable`、`RecordsFilterBar`、`GridTable`、`CommandPalette`、`TableOfContents`、`AnimatedList`、`EntityChip`、`Monogram`、`ValuePill`、`SelectionCapsule`

**AI** — `ThinkingTrace`、`ToolTrace`、`GlideMenu`、`GlideMenuRow`、`StreamText`、`PixelLoader`（`drive`/`dots`/`orbit`/`equalizer`）、`CodeBlock`、`ShimmerText`

**Effects** — `Aurora`、`RippleWave`（OGL WebGL，SSR 安全，卸载时释放上下文）、`LiquidGlass`、`DotGrid`、`HeroDotBackground`、`Dust`（WebGL2 粒子消散：`DustStage`、`dissolve`、`dustAway` 等）、`FractalDots`（运行在 OffscreenCanvas Blob Worker 上的牛顿分形点阵）

**Charts** — `AreaChart`、`LineChart`、`BarChart`、`Sparkline`、`PieChart`、`RadarChart`、`Area`、`Line`、`Bar`、`Pie`、`Radar`、`Grid`、`XAxis`、`YAxis`、`Legend`、`ChartTooltip`、`CHART_MOTION`、`useDitherMotion`

</details>

## 架构

```
                         your React 18 / 19 app
                                   │
            @import "laper-design/styles"   ·   import from subpaths
                                   │
   ┌───────────────────────────────┼────────────────────────────────┐
   │                        laper-design                            │
   │                                                                │
   │   primitives    signature    ai    effects    charts           │  components
   │        │            │        │        │          │             │
   │        └────────────┴────┬───┴────────┴──────────┘             │
   │                          ▼                                     │
   │          caret     hooks     utils (createFrameTask)           │  runtime
   │                          │                                     │
   │                          ▼                                     │
   │        tokens (37 colors)      motion (ζ ≥ 1)                  │  truth
   │                          │                                     │
   │                          ▼                                     │
   │   styles: @theme tokens · paper ladder · squircles · shimmer   │  CSS
   └────────────────────────────────────────────────────────────────┘
          │                                  │
          ▼                                  ▼
   Radix UI · Framer Motion           OGL · d3 · vendored dither-kit
```

- **依赖向下指。** 组件依赖运行时辅助。运行时辅助依赖 tokens 和 motion。tokens 和 motion 不依赖任何东西。
- **唯一的动效真相源。** `motion/` 保存全部时长、曲线和弹簧。CSS `@theme` 曲线逐值与之对应。
- **唯一的帧循环。** Canvas 和 WebGL 表面都运行在 `createFrameTask` 上。隐藏的标签页或屏幕外的 canvas 不产生任何 `requestAnimationFrame` 调用。
- **子路径是 tree-shake 边界。** 每个可选对等依赖只在需要它的子路径内导入。
- **Playground 不是包。** `apps/playground` 是用于视觉检查的 Vite 应用。它的 `vendor/` 目录存放第三方演示，这些演示从不发布到 npm。

## 技术栈

| 层 | 技术 |
| --- | --- |
| 语言 | TypeScript 5.9，`strict` + `verbatimModuleSyntax` |
| UI 运行时 | React 18 · 19（Playground 使用 React 19.3） |
| 样式 | Tailwind CSS 4.3（`@theme`、`@custom-variant dark`），CSS `corner-shape: squircle` 并带 WebKit 回退 |
| 无障碍原语 | Radix UI（dropdown、context menu、popover、select、tabs、tooltip、scroll area 等） |
| 动效 | Framer Motion 12，临界阻尼弹簧，仅合成器的 CSS 关键帧 |
| 图标 | Lucide React 0.562 |
| WebGL | OGL 1.0（Aurora、RippleWave），原生 WebGL2（Dust），OffscreenCanvas Blob Worker（FractalDots） |
| 图表 | 内置 dither-kit（Canvas 2D）、d3-scale 4、d3-shape 3 |
| 表格 | TanStack Table 8.21 |
| 构建 | tsup 8.5（ESM + `.d.ts`，CSS 打包） |
| Playground | Vite 7.3、`@vitejs/plugin-react`、`@tailwindcss/vite` |
| 工作区 | Bun 1.3 workspaces、`bun test` |
| 质量 | ESLint 9 flat config（`--max-warnings=0`）、GitHub Actions CI |

## 设计法则

<details>
<summary><b>表面阶梯与品牌锚点</b></summary>

| 令牌 | 角色 | 亮色 | 暗色 |
| --- | --- | --- | --- |
| `--window` | 外层外壳与导航轨 | `#f1f0ee` | `#0a0a09` |
| `--ticket-face` | 侧栏票面 | `#faf9f8` | `#181716` |
| `--panel` | 工作区卡片 | `#fefdfc` | `#1a1918` |
| `--card` / `--popover` | 卡片与菜单 | `#fefdfc` | `#272625` |
| `--foreground` | 主墨色 | `#0a0a09` | `#fbfaf9` |
| `--muted-foreground` | 次墨色 | `#72716f` | `#a2a19f` |
| `--primary` | Racing Green | `#1a4a35` | `#34b374` |
| `--border` | 控件描边 | `#e6e5e3` | `#393837` |

</details>

<details>
<summary><b>紧凑的编辑字号阶梯</b></summary>

| 令牌 | 尺寸 | 角色 |
| --- | --- | --- |
| `--text-xs` | 10px | 说明文字、徽章、`kbd` |
| `--text-sm` | 12px | 次要文案、菜单项 |
| `--text-base` | 13px | 正文、按钮、输入框 |
| `--text-lg` | 14px | 副标题 |
| `--text-xl` | 16px | 模态框与卡片标题 |
| `--text-2xl` | 20px | 分区标题 |

</details>

<details>
<summary><b>零过冲动效（ζ ≥ 1）</b></summary>

- 每个弹簧都满足 $\zeta = \frac{\text{damping}}{2\sqrt{\text{stiffness} \cdot \text{mass}}} \ge 1$。
- 每个 cubic-bezier 控制点都满足 $y \le 1$。
- CSS 曲线（`--ease-settle`、`--ease-drawer`、`--ease-entrance`、`--ease-glide`、`--ease-snap`、`--ease-standard`、`--ease-arrive`）与 JS 的 `EASE` / `EASE_CSS` 一一对应。
- 指针跟随与拖拽跟随弹簧是仅有的、有文档记录的例外。

</details>

<details>
<summary><b>唯一的 shimmer 原语</b></summary>

每个加载扫光都使用 `.laper-shimmer-band`（线性曲线上的 `transform: translateX`）。宿主负责 `position: relative`、`overflow: hidden` 和圆角。

```tsx
<div className="relative overflow-hidden rounded-lg bg-muted px-3 py-1.5">
  <span className="laper-shimmer-band" aria-hidden="true" />
  <span>Loading...</span>
</div>
```

用 `--shimmer-tint`、`--shimmer-peak` 和 `--shimmer-duration` 调整它。不要再添加其他 shimmer `@keyframes`。

</details>

<details>
<summary><b>光标逃生口</b></summary>

`<GlobalCaretLayer />` 会附着到获得焦点的 input、textarea 和 `contenteditable` 根节点。Safari 和 WebKit 保留原生光标。你可以让任意字段退出：

```tsx
<Input nativeCaret placeholder="Native browser caret" />
<div data-caret="native">...</div>
```

</details>

## 本地开发

```bash
bun install          # 安装工作区依赖
bun run build:pkg    # 构建包（Playground 读取 dist/）
bun run dev          # Playground 位于 http://localhost:5178
bun run typecheck    # 包 + Playground
bun run lint         # ESLint，零警告
bun run test         # bun 单元测试
bun run build        # 包 + Playground 打包
```

提交 pull request 前，请阅读 [CONTRIBUTING.md](./CONTRIBUTING.md)。AI 智能体请先阅读 [AGENTS.md](./AGENTS.md)。

## 致谢与来源

Laper Design 建立在开源工作之上。[THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) 列出每个来源、作者和许可证。

**随 npm 包发布**

- **Charts** — [dither-kit](https://github.com/Boring-Software-Inc/dither-kit)，作者 Boring Software Inc.（MIT），内置于提交 `5ac0029`。文档见 [tripwire.sh/dither-kit](https://tripwire.sh/dither-kit)。参见 [VENDOR.md](./packages/laper-design/src/charts/dither-kit/VENDOR.md)。
- **Caret physics** — [vscode-neovide-cursor](https://github.com/LengineerC/vscode-neovide-cursor)，作者 LengineerC（MIT），即 [Zed](https://zed.dev) 光标动画所采用的方案。
- **Aurora noise** — [webgl-noise](https://github.com/ashima/webgl-noise)，作者 Ian McEwan，Ashima Arts（MIT）。

**仅限 Playground 的演示（不在 npm 包中）**

- **React Bits** — [reactbits.dev](https://reactbits.dev)，作者 David Haz：Blur Text、Shiny Text、Waves、Electric Border、Prismatic Burst。React Bits 使用 **MIT + Commons Clause**，该许可禁止在 bundle 中再分发其组件。Playground 在 `apps/playground/src/vendor/react-bits/` 中保留带署名的副本。`laper-design` 包不导出它们。请从 [reactbits.dev](https://reactbits.dev) 获取。

**构建于** [Radix UI](https://www.radix-ui.com/) · [Tailwind CSS](https://tailwindcss.com/) · [Framer Motion](https://motion.dev/) · [Lucide](https://lucide.dev/) · [OGL](https://github.com/oframe/ogl) · [TanStack Table](https://tanstack.com/table) · [d3](https://d3js.org/)

## 常见问题

**我需要安装全部可选对等依赖吗？**
不需要。只安装你所导入子路径对应的对等依赖。大多数表单只需 `laper-design/primitives` 加 `lucide-react`。

**它支持 React 18 吗？**
支持。包同时支持 React 18 和 19。图表使用 `useContext` + `.Provider`，以兼容 React 18。

**`BlurText`、`ShinyText`、`Waves`、`ElectricBorder` 和 `PrismaticBurst` 在哪里？**
它们是 React Bits 组件，许可为 MIT + Commons Clause。本包不能再分发它们，所以它们只存在于 Playground 中。请从 [reactbits.dev](https://reactbits.dev) 安装。

**它能在 Safari 上运行吗？**
能。Safari 和 WebKit 使用原生光标，对重度模糊和棱镜图层使用扁平回退，并对 squircle 使用回退方案。

**我能重新设置主题吗？**
能。从 `laper-design/tokens` 调用 `applyThemeAccent(hex)`。它会派生符合 WCAG 的亮色与暗色强调色，并实时重绘图表、光标和按钮。

## 许可证

[MIT](./LICENSE) © 2026 Laper / PureFantasyZhao。第三方代码保留各自的许可证；参见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
