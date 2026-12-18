# figma-mcp-assets

本机个人技能：用 Figma MCP 把图标 / 插图落成仓库里的切图。**不进仓库、不约束团队**——别人不装 Figma MCP，用设计给的 SVG 或自己导出的图，同样合法。

触发：使用 Figma MCP、`get_design_context`、`download_assets`、`implement design from Figma`、design-to-code 落图标 / 插图 / 示例图时。

## 何时用

- 会话里能用 figma MCP 工具（`mcp__figma` / `download_assets`），且这轮要落的是图（不是写文档、不是改布局）。
- 只出方案、不落切图：走 `plan`，本技能只提供方案里的资源 workflow 细则。
- 没有 MCP：直接结束，让设计给文件或退化成「待定（缺切图）」，不自己抠图。

## 前提

- figma MCP 可用（`mcp__figma__create_session` / `run_session`，或宿主自带的 figma 工具）。
- `oxipng` 已装（`brew install oxipng`），由 `scripts/optimize_png.sh` 调用。
- PNG 复核用 `{{SKILLS_ROOT}}figma-mcp-assets/scripts/check_assets.sh`（同机已装）。

## 策略

| 项 | 策略 |
|----|------|
| 位图倍率 | 一律 `defaultScale: 3` |
| 格式 | **一律下载 @3x PNG，禁用 SVG**（不再比体积）；SVG 在不同平台或代码渲染逻辑中效果不一致，易出恶性视觉 bug |
| PNG 来源 | 有 `rawImages` 时优先取其中的 @3x 原件（保留 alpha），**禁止**用 `export` 替代（`export` 常为展平图，`hasAlpha: no` 或透明像素为 0，自带白底 / 黑底）；无 `rawImages` 的纯矢量节点，仅当 `export` 通过 `check_assets.sh` 透明底闸门时才落盘，否则让设计给透明 @3x PNG，**不回退 SVG** |
| 整张截图类节点 | 示例照片、整卡预览这类节点根上就不透明：`rawImages` 与 `export` 都不透明。清单标 `opaque`，代码里用圆角容器 clip，不许当透明切图肉眼验收 |
| 压缩 | 无损压缩：`scripts/optimize_png.sh`，体积不得变大 |
| 闸门 | 落盘后跑 `check_assets.sh`，`FAIL`（含任何 `.svg`）不许进仓库 |

## 流程

### 1. 按节点收集候选

- 每个**独立图标 / 步骤圆标**单独 `nodeId`，不要整张卡片 export 代替多图标。
- 一次 dump 节点结构存 `docs/<feature>/nodes.tsv`（见 `{{SKILLS_ROOT}}figma-mcp-assets/references/figma-node-dump.md`）：确认 `type=TEXT` 的不当图标切、`visible=hidden` 的当参考、父链属于这版帧。
- 对每个节点调用：

```text
download_assets { fileKey, nodeId, defaultScale: 3 }
```

记录：`rawImages[]` → 首选 PNG 候选（按 `format` 取扩展名，选带 alpha 且像素最大的一张）；`export` → 仅当节点无 `rawImages`（纯矢量）或整张不透明截图（`opaque`）时作为 PNG@3x 候选。忽略 `svgAssets[]`（不下载 SVG，不比价）。

### 2. 下载 PNG

- 有 `rawImages[]` → 下载选定的那张存为 `{name}.png`；像素大于逻辑尺寸 ×3 时 `sips -z <高> <宽>` 缩到 @3x，不得放大。
- 无 `rawImages[]`（纯矢量节点）→ 下载 `export`（@3x）存为 `{name}.png` 后**必须过第 4 步闸门**；若判为展平图（无 alpha 或全不透明），删掉该文件并让设计给透明 @3x PNG，**不回退成 SVG**。
- 路径：`assets/images/<feature>/...`；**子目录须在 `pubspec.yaml` 单独声明**（只写 `assets/images/order/` 不包含子文件夹）。

### 3. 无损压缩

```bash
{{SKILL_DIR}}scripts/optimize_png.sh path/to/file.png
{{SKILL_DIR}}scripts/optimize_png.sh assets/images/order/refund_process/   # 目录
```

压缩后体积变大时会保留原文件。

### 4. 闸门（必须跑）

写清单（路径 / 逻辑宽 / 逻辑高 / `alpha` 或 `opaque`），然后：

```bash
bash {{SKILLS_ROOT}}figma-mcp-assets/scripts/check_assets.sh --repo <仓库根> <清单>
```

- 仅放行 PNG（`.svg` 直接 `FAIL`）；`RGBA + 有透明像素 + 像素 = 逻辑×3` 才算过；输出 `无 alpha 通道 = export 展平图` 或 `alpha 通道全不透明 = 展平图` 时不许落盘。
- 把输出贴进回复（落盘轮次的三行硬证据之一），不写「已压缩」「透明底」这类形容词。

### 5. Flutter 落码约定

- 尺寸 `.cw`、字号 `.csp`（`narrow_content_adaptive.dart`，`checkout_adaptive.dart` 是其 re-export）。
- 逻辑尺寸 → 展示 `L.cw`；资源始终是 `3L` 像素。
- 一律用 `Image.asset` 渲染 PNG（不再新增 `SvgPicture.asset`）。
- 交付前把 node 导出图与真机截图并排看一次：顶栏 / 状态栏底色、文案是否被省略号截断、缩略图逻辑尺寸是否等于稿面。

## download_assets 字段

| 字段 | 含义 |
|------|------|
| `rawImages[]` | 位图填充原图（带 alpha），首选 PNG 来源；按 `format` 取扩展名、选最大像素那张再 `sips -z` 到 @3x |
| `export` | 整节点栅格导出；`defaultScale: 3` 时为 @3x PNG。有 `rawImages` 时禁用；无 `rawImages` 的纯矢量节点或 `opaque` 整图可用，但透明切图必须通过 `check_assets.sh` 闸门 |
| `svgAssets[]` | 矢量层 SVG；**忽略不下载**（跨平台 / 代码渲染差异易出恶性视觉 bug） |

`defaultFormat` / `defaultScale` 只在明确要其他格式或倍率时覆盖；默认 **scale=3**。

## 透明底与物理像素

- `export` 的 PNG 多为 RGB、无 alpha（或全不透明 RGBA），图层被压成不透明底（白底 / 黑底），有 `rawImages` 时禁用；纯矢量节点试 `export` 也必须经闸门证实有真实透明像素。
- `rawImages` 是透明 PNG 的正路；不再选用 `svgAssets`（SVG 在不同平台与渲染实现中易出现渐变 / 遮罩 / 描边等恶性视觉 bug）。
- 拿不到透明 PNG（节点无 `rawImages` 且 `export` 未过透明底闸门）→ 让设计给透明 @3x PNG 导出，不自己抠图，不回退 SVG。
- 设计逻辑 `L` pt → PNG 约 `3L` px；`hasAlpha` 只能证明通道存在，**有没有真透明像素**看闸门脚本。

## 屏幕适配

- 窄内容页（`maxWidth: 600`）：`narrowContentDesignWidth = 375`，`NarrowContentAdaptiveNum.cw` / `NarrowContentAdaptiveTextNum.csp`。
- 详见当前仓库 `.agents/rules/screen-adaptation.md`（若存在）。

## 资源登记

自己踩过的坑与已落盘的资源登记在 `references/examples.md`：一行一个资源（本地文件 / nodeId / 选用 / 说明）。新落的切图追加一行，写明实测结论（`hasAlpha`、像素、角像素、体积），不写「可用」「正常」这类形容词。

## 常见错误

- 下载 `svgAssets` 或按体积比价选 SVG → 不同平台 / 渲染引擎下易出现恶性视觉 bug，一律改用 @3x PNG。
- 未传 `defaultScale: 3` → 1x 位图，高 DPR 发糊。
- 有 `rawImages` 却直接 curl `export` 当 PNG，或对纯矢量 `export` 不跑闸门直接落盘 → 展平图无 alpha 或全不透明，白底 / 黑底混进 UI（评价页示例图就是这么翻车的：RGB 462×442、角 `#1e1e1e`）。
- 只跑 `sips -g hasAlpha` 就验收 → 通道存在但全不透明的 RGBA 同样会糊上一层底，必须跑闸门。
- 把本地 SVG 自行栅格化成 PNG → 仍受本地 SVG 渲染器差异影响，无透明 PNG 时让设计直接导出 @3x PNG。
- 把「整张截图」当透明切图 → 稿面底色跟着进 UI，只能 `opaque` + `clip` 圆角。

## 可见回复

- **首句必须写明落盘了几张图**（如 `已落盘 2 张 @3x PNG` 或 `本次 0 张落盘：<原因>`）。
- 落盘轮次给三行硬证据：选了哪些 PNG 资源（node + 来源 `rawImages`/`export` + 体积）、`check_assets.sh` 输出、落盘路径。
- 不写形容词（「已优化」「透明底没问题」），只给实测数字。
- 没有要落的图就一句话收尾，不解释流程。
