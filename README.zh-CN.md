<div align="center">

```text
    _                                   _           _
   | |   __ _ _ __   ___ _ __        __| | ___  ___(_) __ _ _ __
   | |  / _` | '_ \ / _ \ '__|____  / _` |/ _ \/ __| |/ _` | '_ \
   | | | (_| | |_) |  __/ | |_____|| (_| |  __/\__ \ | (_| | | | |
   |_|__\__,_| .__/ \___|_|         \__,_|\___||___/_|\__, |_| |_|
             |_|                                      |___/
```

**面向 React 18/19 与 Tailwind CSS v4 的触感电影与编辑纸张设计系统**

[![License: MIT](https://img.shields.io/badge/License-MIT-1a4a35.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4.svg)](https://tailwindcss.com/)
[![Radix UI](https://img.shields.io/badge/Primitives-Radix_UI-181716.svg)](https://www.radix-ui.com/)
[![Icons: Lucide](https://img.shields.io/badge/Icons-Lucide-f56565.svg)](https://lucide.dev/)
[![Bun](https://img.shields.io/badge/Workspace-Bun-f9f1e1.svg)](https://bun.sh/)

[English](./README.md) · 简体中文

</div>

---

**Laper Design**（`laper-design`）是一套从专业协作剧本与创意工作室产品中提炼出的独立、可按需 Tree-shake 的 React 设计系统。它拒绝千篇一律的毛玻璃堆叠与弹跳式 SaaS 默认样式，将**暖纸阶梯表面**、**精致紧凑的编辑排版**、**零过冲临界阻尼物理动效**、**AI 原生流式交互原语**、**WebGL2 粒子化尘与抖动 Canvas 图表**以及 **Zed 风格全局丝滑光标**统一在一套克制而富有触感的架构中。

## 为什么选择 Laper Design？

- **触感电影与编辑纸张美学** — 以暖中性纸阶构建层级（亮色 `#f1f0ee → #faf9f8 → #fefdfc`，暗色 `#0a0a09 → #181716 → #1a1918`），以**英国赛车绿 Racing Green**（`#1a4a35` / `#34b374`）作为唯一主色锚点。全局采用连续曲率超椭圆圆角（`corner-shape: squircle`）并自带 Safari/WebKit 自动收敛降级；排版采用紧凑阶梯（`10 / 12 / 13 / 14 / 16 / 20px`）；重复卡片严禁 `backdrop-blur` 风暴。
- **拟物纸张与签名组件** — 纯 CSS 几何与 SVG 精度打造的物理质感原语：`Receipt` 小票家族（`ReceiptPaper` 真透明径向遮罩切口、1px SVG 弧线、贴廓 `drop-shadow` 与 `flat`/`inked`/`meter` 条形码 `ReceiptBarcode`）、`Ticket` 与 `TicketTool`（三层物理蚀刻票头与双孔撕线）、`Keycap` 键帽（由单一基色自动派生四要素表面）、`WoolRope` 毛线穿孔、`CardEars` 档案夹耳朵、`ElectricBorder`、`LetterPaper`、`A4PaperContainer`、`A4PaperStack` 与 `AvatarGenerator`。
- **AI 原生交互原语** — 专为流式大语言模型与 Agent 工作流打磨：`ThinkingTrace`（思考折叠轨）、`ToolTrace`（工具调用轨）、`GlideMenu`（单层滑行高亮菜单）、`StreamText`（模糊尾流式揭字）、`PixelLoader`、`CodeBlock`、`ShimmerText` 与 `GeneratingOverlay`。
- **零过冲统一物理动效引擎** — 全套动效令牌唯一真相源（`DUR` / `EASE` / `EASE_CSS` / `SPRING` / `TRANSITION` / `VARIANTS` / `SCALE` / `CARET` / `DUST`），全系统强制**临界阻尼或过阻尼（`ζ ≥ 1`）**与贝塞尔控制点 `y ≤ 1`——快起、稳中、果断趋近、柔和收尾、零回弹。
- **Zed 启发式全局丝滑光标** — `<GlobalCaretLayer />`（同时导出为 `<CaretLayer />`）在应用根节点单点挂载，以四角临界阻尼弹簧接管全部 `<input>`、`<textarea>` 与 `contenteditable` 编辑宿主；静止即停 rAF、Safari/WebKit 自动回退原生硬件光标，并提供 `data-caret="native"` 逃生口。
- **37 色感知蜂窝色谱** — 基于 Racing Green（`H = 153°`）按色彩科学和谐派生，内置预计算 HSL、色相排序蜂窝表（`laperColorsSortedByHue`）与欧几里得感知选色工具。
- **WebGL 特效与抖动图表** — 合成器与 WebGL 特效（`Dust` WebGL2 粒子化尘、`FractalDots` OffscreenCanvas Worker 分形点阵、`Aurora`、`Prism`、`PrismaticBurst`、`RainbowAurora`、`RippleWave`、`DotGrid`、`Waves`、`GeneratingOverlay`）以及基于 `dither-kit`（MIT）的 Canvas 抖动图表（`AreaChart`、`LineChart`、`BarChart`、`Sparkline`、`PieChart`、`RadarChart`）。
- **完全开源且零业务耦合** — 全库使用 `lucide-react` 开源图标（零私有图标）、零外部 i18n 运行时依赖（统一经可选 `labels` prop 与清晰英文缺省值定制）、12 条独立 Tree-shakeable 子路径导出。

---

## 安装

```bash
bun add laper-design
# 或
npm install laper-design
# 或
pnpm add laper-design
```

### 对等依赖（Peer Dependencies）

`laper-design` 兼容 **React 18 与 19**（`react`、`react-dom`）及 **Tailwind CSS v4**。较重的可选依赖按子路径隔离，核心用户无需为其买单：

| 可选依赖 | 消费子路径 / 组件 |
| --- | --- |
| `lucide-react` | `primitives`、`signature`、`ai` 中的含图标组件 |
| `framer-motion` | `laper-design/motion` 消费方、`laper-design/ai`、`laper-design/charts`、`AnimatedList`、`BlurText`、`OrbitImages` |
| `@tanstack/react-table` | `RecordsTable`（`laper-design/signature`） |
| `overlayscrollbars` / `overlayscrollbars-react` | `ScrollArea` / `LaperScrollArea`（`laper-design/primitives`） |
| `react-day-picker` | `Calendar`、`DatePicker`（`laper-design/primitives`） |
| `slot-text` | `TextMorph`（`laper-design/signature`） |
| `ogl` | `Aurora`、`Prism`、`PrismaticBurst`、`RainbowAurora`、`RippleWave`（`laper-design/effects`） |
| `modern-screenshot` | `Dust` 粒子化尘（`laper-design/effects`） |
| `d3-scale` / `d3-shape` | `laper-design/charts` |

---

## 快速开始

### 1. 引入设计系统样式

在应用根样式或入口文件中引入一次 `laper-design/styles`（自动聚合令牌、基础工具、动效基元与组件样式）：

```css
/* app.css */
@import "tailwindcss";
@import "laper-design/styles";
```

通过在 `<html>` 上切换 `.dark` 类名即可切换深浅模式：

```ts
document.documentElement.classList.toggle("dark");
```

### 2. 挂载全局宿主层（可选，推荐）

在应用根节点挂载一次 `<GlobalCaretLayer />` 与 `<GlobalTooltipLayer />`，即可开启全局丝滑光标物理与原生 `title` 属性的统一 Tooltip 替换：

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

### 3. 组合触感与 AI 原生组件

```tsx
import { Button, Input } from "laper-design/primitives";
import {
  Keycap,
  ReceiptBarcode,
  ReceiptHeader,
  ReceiptLine,
  ReceiptPaper,
  ReceiptSection,
  ReceiptTear,
} from "laper-design/signature";
import { ThinkingTrace } from "laper-design/ai";

export function StudioPreview() {
  return (
    <div className="bg-window min-h-screen p-8 text-foreground">
      <ReceiptPaper className="mx-auto max-w-sm">
        <ReceiptHeader title="SCENE 042" subtitle="内景 · 剪辑室 — 夜" />
        <ReceiptTear />
        <ReceiptSection>
          <ReceiptLine label="状态" value={<Keycap color="#1a4a35">已定稿</Keycap>} />
          <ReceiptLine label="镜次" value="03 / 05" />
          <ReceiptBarcode seed="LPR-042-003" variant="inked" />
        </ReceiptSection>
      </ReceiptPaper>

      <div className="mx-auto mt-6 max-w-sm space-y-3">
        <ThinkingTrace
          streaming
          activeLabel="正在评估场次节奏"
          text="收紧转场前的对白留白与节拍密度..."
        />

        <Input placeholder="输入场次批注（已启用丝滑光标）..." />
        <Button onClick={async () => { /* 返回 Promise 自动托管 loading 态 */ }}>
          提交修订
        </Button>
      </div>
    </div>
  );
}
```

---

## 子路径导出（Subpath Exports）

所有模块均支持清晰的 Tree-shakeable ESM + `.d.ts` 子路径导出：

| 子路径 | 导出内容 |
| --- | --- |
| `laper-design` | 主入口聚合导出，零命名冲突地重导出全部 10 个运行时子路径 |
| `laper-design/styles` | 完整样式包（亦支持单独导入 `styles/tokens.css`、`styles/base.css`、`styles/animations.css`、`styles/components.css`） |
| `laper-design/tokens` | `laperColors`（37 色感知色谱）、`laperColorsSortedByHue`、`LAPER_ORANGE`、HSL 与智能选色函数 |
| `laper-design/motion` | `DUR`、`EASE`、`EASE_CSS`、`SPRING`、`TRANSITION`、`VARIANTS`、`SCALE`、`CARET`、`DUST`、`flyInVars` |
| `laper-design/caret` | `GlobalCaretLayer`（`CaretLayer`）、`installCaret`、`CARET_ATTR`、`NATIVE_CARET`（Zed 风格四角弹簧光标） |
| `laper-design/utils` | `cn`、`emphasize`、`isMacOs`/`isWebKit`/`isSafari`/`RENDER_CAPS`、`isDarkMode`/`subscribeDarkMode`、`isAppVisible`、`createFrameTask`/`useFrameTask` |
| `laper-design/hooks` | `useAsyncSubmit`、`useResizableWidth`、`useScrollEdges`、`useDomSelectionRect` |
| `laper-design/primitives` | Radix 增强表单、按钮、浮层菜单、Tooltip 与应用外壳原语 |
| `laper-design/signature` | 拟物纸张与电影工艺组件（`Receipt*`、`Ticket`、`Keycap`、`WoolRope`、`CardEars`、`RecordsTable`、`CommandPalette` 等） |
| `laper-design/ai` | Agent 与流式交互原语（`ThinkingTrace`、`ToolTrace`、`GlideMenu`、`StreamText`、`PixelLoader`、`CodeBlock`、`ShimmerText`） |
| `laper-design/effects` | `GeneratingOverlay`、`BlurText`、`LiquidGlass`、`ShinyText`、`DotGrid`、`Waves`、`Aurora`、`Prism`、`PrismaticBurst`、`RainbowAurora`、`RippleWave`、`Dust`、`FractalDots` |
| `laper-design/charts` | Canvas 抖动像素图表门面（`AreaChart`、`LineChart`、`BarChart`、`Sparkline`、`PieChart`、`RadarChart`、`ChartTooltip`、`CHART_MOTION`、`useDitherMotion`） |

---

## 设计架构与工程铁律

### 暖纸表面色阶与品牌主色

Laper Design 依靠克制的暖纸明度阶梯区分空间层级，而非滥用阴影与大面积毛玻璃：

| 语义令牌 | 角色 | Light（亮色） | Dark（暗色） |
| --- | --- | --- | --- |
| `--window` | 应用最底层外壳与导航轨 | `#f1f0ee` | `#0a0a09` |
| `--ticket-face` | 侧栏票面底色 | `#faf9f8` | `#181716` |
| `--panel` | 最亮工作区窗卡（`SoftPanel`） | `#fefdfc` | `#1a1918` |
| `--card` / `--popover` | 卡片与弹出浮层 | `#fefdfc` | `#272625` |
| `--foreground` | 主排版墨色 | `#0a0a09` | `#fbfaf9` |
| `--muted-foreground` | 次要说明文字墨色 | `#72716f` | `#a2a19f` |
| `--primary` | 品牌锚点（Racing Green） | `#1a4a35` | `#34b374` |
| `--border` | 常规控件描边 | `#e6e5e3` | `#393837` |
| `--destructive` | 危险 / 删除语义色 | `#e7000b` | `#ff6467` |

### 紧凑编辑排版阶梯

高信息密度的创作工具需要精致而不局促的字号体系，全站 UI 文本严格落在本阶梯内：

| 令牌 | 尺寸 | 语义角色 |
| --- | --- | --- |
| `--text-xs` | `10px`（`0.625rem`） | 标签、徽章、`kbd`、微说明 |
| `--text-sm` | `12px`（`0.75rem`） | 次要文案、描述、弹出菜单项 |
| `--text-base` | `13px`（`0.8125rem`） | 正文、按钮、可编辑表单字段、分区标题 |
| `--text-lg` | `14px`（`0.875rem`） | 副标题、强调行头 |
| `--text-xl` | `16px`（`1rem`） | 模态主标题、卡片名称、编辑正文基线 |
| `--text-2xl` | `20px`（`1.25rem`） | 大区块标题 |

### 零过冲禁回弹铁律（`ζ ≥ 1`）

`laper-design/motion` 的每一档曲线与弹簧均服从同一气质：**快起、稳中、果断趋近、柔和收尾、零回弹**。

- 所有弹簧必须临界阻尼或过阻尼：$\zeta = \frac{\text{damping}}{2\sqrt{\text{stiffness} \cdot \text{mass}}} \ge 1$。
- 所有贝塞尔曲线控制点满足 $y \le 1$。
- CSS 侧变量（`--ease-settle`、`--ease-drawer`、`--ease-entrance`、`--ease-glide`、`--ease-snap`、`--ease-standard`、`--ease-arrive`）与 JS 侧 `EASE` / `EASE_CSS` 逐值同源。

### 单轨扫光铁律

全站环境加载流光统一走唯一合成器基元 `.laper-shimmer-band`（纯 `transform: translateX(-100%) → translateX(100%)` 匀速驱动）：

```tsx
<div className="relative overflow-hidden rounded-lg bg-muted px-3 py-1.5">
  <span className="laper-shimmer-band" aria-hidden="true" />
  <span>加载中...</span>
</div>
```

如需局部调整色相、亮度峰值或速度，在宿主上覆盖 `--shimmer-tint`、`--shimmer-peak`、`--shimmer-duration` 即可，严禁另写第二套 shimmer `@keyframes`。

### 全局光标逃生口

`<GlobalCaretLayer />` 默认接管聚焦中的文本输入框与 `contenteditable` 编辑区，且仅在 500ms 本人意图窗内触发拖尾（协作同步推走光标时瞬时落位，绝不拖影）。任意字段或子树可随时退回浏览器原生光标：

```tsx
<Input nativeCaret placeholder="使用浏览器原生光标" />
{/* 或在任意 DOM 子树声明 */}
<div data-caret="native">...</div>
```

---

## 组件总览

<details>
<summary><strong>基础原语</strong>（<code>laper-design/primitives</code>）</summary>

- **按钮与操作**：`Button`（Promise 自动 loading，支持 `href`/`asChild`/多态链接）、`CircleButton`、`IconButton`、`MediaActionButton`、`MediaActionBar`、`MenuRowButton`
- **表单与输入**：`Input`（`forceActive` / `nativeCaret`）、`Textarea`（`TextArea`）、`Label`、`RadioGroup`、`Select`、`DropdownSelect`、`Toggle`（`LaperToggle`）、`OptionRow`、`FormSection`、`FormField`、`TextAreaSection`、`NumberStepper`、`ChipsInput`、`Calendar`、`DatePicker`、`RenameInput`
- **浮层与菜单**：`DropdownMenu`、`ContextMenu`、`Popover`、`Tooltip` / `Tip`（`default` 与 `ink` 双皮）、`GlobalTooltipLayer`、`SelectorMenuItem`、`AnchoredBubble`、`Alert`、`AlertModal`、`StandaloneAlertModal`、`Toast`、`ToastContainer`
- **布局与外壳**：`SoftPanel`、`NavRail`（`NavRailGroup`、`NavRailButton`、`NavRailSlot`）、`ResizeHandle`、`AppleCard`、`Card`、`Container`、`Text`、`BaseRowLayout`（`RowHeader`、`RowTitle`、`RowMeta`、`RowContent`、`RowFooter`）、`PanelHeader`、`HeaderTitleWithCount`、`Tabs`、`ScrollArea`（`LaperScrollArea`）、`RadixScrollArea`、`ScrollEdgeFade`、`AutoScrollEdgeFades`、`Separator`、`Divider`、`SectionTitle`、`SegmentedControl`、`SegmentedPager`
- **反馈、键位与展示**：`Avatar`、`Badge`、`Tag`、`TagGroup`、`CountBadge`、`Progress`、`CircularProgress`、`StatusDot`、`StatusIndicator`、`StatusGroup`、`Loading`、`LoadingBlock`、`InlineLoading`、`BeatLoading`、`AnimatedSpinner`、`Skeleton`、`SkeletonLine`、`SkeletonText`、`Pagination`、`KeyboardHint`、`KeyboardKey`、`EmptyState`

</details>

<details>
<summary><strong>触感签名组件</strong>（<code>laper-design/signature</code>）</summary>

- **纸张与票据**：`ReceiptPlate`、`ReceiptPaper`、`ReceiptTear`、`ReceiptHeader`、`ReceiptSpaced`、`ReceiptSection`、`ReceiptCaption`、`ReceiptFaint`、`ReceiptDashes`、`ReceiptDoubleRule`、`ReceiptLine`、`ReceiptTag`、`ReceiptSignature`、`ReceiptSignedStub`、`ReceiptChangelogCard`、`ReceiptBarcode`（`flat`/`inked`/`meter`）、`ReceiptFlourish`、`Ticket`、`TicketTool`、`LetterPaper`、`A4PaperContainer`、`A4PaperStack`、`A4BindingRail`
- **拟物工艺**：`Keycap`、`CuteTag`、`WoolRope`、`WoolEyelet`、`CardEars`、`ElectricBorder`、`HoneycombColorPicker`、`AvatarGenerator`、`PortholeSlot`、`TextMorph`、`OrbitImages`
- **数据与导航**：`RecordsTable`、`RecordsFilterBar`、`RecordsHighlight`、`RecordsTag`、`RecordsDot`、`GridTable`、`CommandPalette`、`CommandPaletteTrigger`、`HighlightedText`、`TableOfContents`、`useTableOfContentsActiveId`、`AnimatedList`、`AnimatedListItem`、`EntityChip`、`Monogram`、`ValuePill`、`SelectionCapsule`、`SelectionCapsuleButton`、`SelectionCapsuleDivider`

</details>

<details>
<summary><strong>AI 原生交互原语</strong>（<code>laper-design/ai</code>）</summary>

- `ThinkingTrace`（+ `useMeasuredHeight` / `useSmoothStreamText` / `useTraceDisclosure`）— 流式思考折叠块：推理时自动展开且 `ShimmerText` 扫光，落定后收起，手动切换后交由用户接管
- `ToolTrace` — 工具调用轨迹组：运行在 `GlideMenu` 内，支持状态字形与多行摘要收折
- `GlideMenu` 与 `GlideMenuRow` — 单层滑行高亮菜单容器，平滑跟随悬停与键盘焦点
- `StreamText`（+ `useStreamReveal`）— 模糊尾流式揭字与常亮/闪烁双态光标
- `PixelLoader`（+ `useElapsed` / `formatElapsed`）— 纯 CSS 像素微加载器（`drive` / `dots` / `orbit` / `equalizer`）
- `CodeBlock`（+ `tokenizeLine` / `useCopyFeedback`）— 取色自设计令牌的轻量代码高亮块，含文件名/语言头、行号与复制反馈
- `ShimmerText` — 面向 AI 活跃状态标签的行内文字扫光原语

</details>

<details>
<summary><strong>视觉特效</strong>（<code>laper-design/effects</code>）</summary>

- **CSS 与 2D Canvas**：`GeneratingOverlay`（四层 CSS 生成占位）、`BlurText`、`LiquidGlass`、`ShinyText`、`HeroDotBackground`、`DotGrid`、`Waves`
- **WebGL（OGL）**：`Aurora`、`Prism`、`PrismaticBurst`、`RainbowAurora`、`RippleWave`（SSR 安全，WebGL 不可用时优雅降级并显式释放上下文）
- **粒子化尘（`Dust`）**：`DustStage`、`Collapse`、`dissolve`、`useDustList`、`dustAway`、`dustAwayId`、`dustAwayIds`、`prepareDust`、`dustSupported`、`dustBatch`
- **牛顿分形点阵（`FractalDots`）**：`FractalDots`、`createFractalDotsEngine`（内联 Blob Worker + `OffscreenCanvas` 离屏渲染，受限环境下自动回退主线程）

</details>

<details>
<summary><strong>抖动图表</strong>（<code>laper-design/charts</code>）</summary>

- **直角坐标系**：`AreaChart`、`LineChart`、`BarChart`、`Sparkline`、`Area`、`Line`、`Bar`、`Dot`、`ActiveDot`、`Grid`、`XAxis`、`YAxis`、`Legend`、`ChartTooltip`
- **极坐标系**：`PieChart`、`RadarChart`、`Pie`、`Radar`、`RadarFrame`
- **动效与色盘**：`CHART_MOTION`、`useDitherMotion`、`PALETTE`、`COLOR_NAMES`、`isDitherColor`、`seedOfColor`、`clearPaletteCache`、`rgb`（消费 `--laper-dither-*` RGB 通道令牌）

</details>

---

## 本地开发

```bash
# 安装工作区依赖
bun install

# 先构建组件库产物（为 Playground 生成 dist/ 类型声明与样式）
bun run build:pkg

# 启动交互式 Playground
bun run dev

# 类型检查、代码检查、测试与全量构建
bun run typecheck
bun run lint
bun run test
bun run build
```

贡献规范、设计系统铁律与 PR 检查清单请参阅 [CONTRIBUTING.md](./CONTRIBUTING.md)。AI 协作者请先阅读分形架构宪法 [AGENTS.md](./AGENTS.md)。

---

## 致谢与第三方开源归属

- [Radix UI](https://www.radix-ui.com/) — 无障碍无头原语基石
- [Tailwind CSS v4](https://tailwindcss.com/) — CSS 优先的 `@theme` 令牌架构
- [Lucide](https://lucide.dev/) — 全库统一的开源图标家族（零私有图标）
- [Framer Motion](https://www.framer.com/motion/) — 弹簧与布局编排引擎
- [Zed](https://zed.dev/) 与 [vscode-neovide-cursor](https://github.com/drcika/vscode-neovide-cursor)（MIT）— 四角临界阻尼弹簧光标物理模型
- [Boring-Software-Inc/dither-kit](https://github.com/Boring-Software-Inc/dither-kit)（MIT，固定提交 `5ac0029b2fa793ba8312084b4baf85830dff88f4`，详见 [VENDOR.md](./packages/laper-design/src/charts/dither-kit/VENDOR.md)）— Canvas 抖动图表引擎
- [TanStack Table](https://tanstack.com/table) — 无头表格状态引擎
- [OGL](https://github.com/oframe/ogl) — 轻量 WebGL 特效驱动

---

## 许可证

[MIT](./LICENSE) © 2026 Laper / PureFantasyZhao
