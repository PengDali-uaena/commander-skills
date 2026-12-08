# 示例：订单详情退款进度卡（历史记录；现行策略已统一禁用 SVG 改用 @3x PNG）

`fileKey`: `48J3S2EHlDiYNGF0rIWOrq`

| 本地文件 | Figma nodeId | 选用 | 说明 |
|----------|--------------|------|------|
| `step_applied_done.svg` | `4411:27902` | SVG | MCP PNG 无透明通道 |
| `step_processing_active.svg` | `4411:27876` | SVG | 同上 |
| `step_processing_inactive.svg` | `4411:27857` | SVG | 同上 |
| `step_refunded_inactive.svg` | `4411:27884` | SVG | 同上 |
| `step_refunded_active.svg` | `4411:27936` | SVG | 同上 |
| `urgent_bell.svg` | `4411:27988` | SVG | 同上 |
| `step_check.svg` | `4411:27899` | SVG | 比价更小 |
| `urgent_requested_check.svg` | `4411:28046` | SVG | 比价更小 |

展示尺寸（逻辑 pt）：步骤圆 `40.cw`，小勾 `9×6.5.cw`，铃铛 `13×13.5.cw`。

代码：`lib/features/order/presentation/widgets/order_detail_refund_process_card.dart`

## 示例：购后评价 v2 五档表情（透明 @3x PNG）

`fileKey`: `48J3S2EHlDiYNGF0rIWOrq`

| 本地文件 | Figma nodeId | 选用 | 说明 |
|----------|--------------|------|------|
| `level_*_….png` | `8699:33609` … `33625` | **rawImages 原件** | **禁止** curl `export`（`hasAlpha: no`、白底）；取 `rawImages` 中较小张 RGBA，再 `sips -z 110 116` 到 @3x，最后 `optimize_png.sh` |

代码：`lib/features/order/presentation/utils/order_review_v2_rating_level.dart`

## 示例：购后评价 v2 照片示例缩略图

`fileKey`: `48J3S2EHlDiYNGF0rIWOrq`

| 本地文件 | Figma nodeId | 选用 | 说明 |
|----------|--------------|------|------|
| `example_1.png` | `8773:8439` | **export @3x** | 帧 `评论2.0 / Example photo`；2026-11-19 实测：`export` 落盘为 **RGB 462×442、`hasAlpha: no`、角像素 `#1e1e1e`**（展平图，稿面底色一起带出来）。该节点是整张示例截图，透明底不存在，**只能按 `opaque` 验收**：容器 `ClipRRect` 削圆角 + 尺寸 154×147.cw，不许当透明切图用 |
| `example_2.png` | `8773:8443` | **export @3x** | 同上（`hasAlpha: no`、角 `#1e1e1e`） |

逻辑展示约 `154×147.cw`；落盘路径 `assets/images/order/review/examples/`。清单登记：`examples/example_1.png 153.95 147.25 opaque`、`examples/example_2.png 153.95 147.25 opaque`——`opaque` 行不算通过透明底检查，靠代码 clip 圆角兜住稿面底色；若设计后续给透明导出，再改回 `alpha`。

代码：`lib/features/order/presentation/pages/order_review_v2_page.dart`

## 示例：售后选择弹窗（Warranty / Refund）

`fileKey`: `48J3S2EHlDiYNGF0rIWOrq` · frame `4544:94`

纯文案按钮，无独立图标资源。左 `4537:12934` Refund（`#F3F3F3` + 描边 `#E7EBF3`），右 `4544:118` Warranty（`#1F2937` 白字）；`showBasePopup`。

代码：`lib/features/order/presentation/popup/order_after_sales_service_popup.dart`

## 示例：门店底 Tab Book a Visit 头像

`fileKey`: `48J3S2EHlDiYNGF0rIWOrq`

| 本地文件 | Figma nodeId | 选用 | 说明 |
|----------|--------------|------|------|
| `store_book_visit_avatar.png` | `10180:36858` | **rawImages** `b84376dd…`（1254 RGBA）再 `sips -z 90 90` | export @3x 12423B、90×90、`hasAlpha: yes` 但透明像素 0、角 `#fff4ef`（展平到胶囊底）；无 SVG。落盘 90×90 RGBA，透明像素 3508/8100，角 `#000000@0.00`，oxipng 11860→10344B |

逻辑展示 `29.95.cw`，圆容器 `32.cw` clip。代码：`lib/features/service/presentation/widgets/service_store_book_visit_button.dart`

## 示例：Store 底 Tab 图标

用户指定本地文件，未走 MCP 选型。

| 本地文件 | 来源 | 选用 | 说明 |
|----------|------|------|------|
| `support_select_icon@3x.png` | `~/Downloads/服务 2 (1).png` | **用户原件** | 选中。72×72 RGBA、透明像素 0/5184、角 `#ffffff`、876B。未跑 oxipng（`-o 4 --strip safe` 会收成 INDEXED 且丢掉 alpha 通道） |
| `support_icon@3x.png` | `~/Downloads/服务 2.png` | **用户原件** | 未选中。72×72 RGBA、透明像素 0/5184、角 `#ffffff`、1146B。同上 |

逻辑展示 `24.cw` × `24.cw`。`tintSelectedImage: false`。代码：`lib/shared/pages/main_page.dart`
