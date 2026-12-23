# DSH User Rules

> 只作用于 DSH。技能本体在 `~/.dsh/skills/<name>/SKILL.md`，用 `skill` 工具加载；description 只写产物与触发词，判据以 commander 产物表为准。公共 skill 的正文只写在 `~/.agents/skill-src/<name>/BODY.md`，`~/.dsh/skills/`、`~/.pi/agent/skills/`、`~/.cursor/skills/` 三处都是 `dist.mjs` 生成物，手改会被覆盖；只有本侧才有的 skill 原文可手写。

## 硬红线（无条件，任何 skill 与项目规则不得放宽）

1. **禁止通过调用接口写入配置**：不得用 curl / HTTP API / 平台管理接口 / SDK 调用去新建或修改任何配置（远端配置中心、feature flag、CI 变量、云资源、后台开关都算）。配置只能改进仓库或本机的配置文件（git 可追溯），由人 review 后应用；确实必须走接口时，把完整命令写出来交给用户执行，自己不动手。
2. **禁止修改生产环境（prod / production）**：不部署、不重启、不改配置、不改数据、不跑迁移、不对线上执行任何写操作。只读排查（看日志、看指标、只读查询）可以；需要动生产时停下来，把命令和影响面交给用户执行。
3. 判断不出是不是生产时按生产处理，先问一句。生产信号：`prod` / `prd` / `production` / 线上域名、`--env prod`、生产集群 kubeconfig、发布分支上的部署脚本。
4. **禁止自作主张跑测试与冒烟**：单测（`flutter test` / `npm test` / `vitest` / `pytest` 等，含单文件单用例）、集成测试、真机或模拟器手测、任何形式的冒烟验证，都不许自己起。只有用户明确说「跑一下 / 跑冒烟 / 跑这个用例」才执行，且执行前先说明要跑哪些文件或用例。改完代码的默认交付是代码 + 静态检查（`vue-tsc --noEmit` / `tsc` / `analyze` / `lint`）——**静态检查始终允许，不受本条限制**。

## 多仓工作区（cwd 只是起点，其余仓按沙箱档位处理）

cwd 可以是下表中任意一个仓（最常用 `~/kitar` / `~/kitar2`），**不换目录、不把仓库移到一起**。用户写 `kitar-fe` 即磁盘上的 `~/kitar-FE`（macOS 大小写不敏感）。

| 仓库 | 路径 | 技术栈 | 规则入口 |
|---|---|---|---|
| kitar | `~/kitar` | Flutter App | `AGENTS.md` → `.agents/rules/`、`.agents/skills/` |
| kitar2 | `~/kitar2` | 同上（第二个克隆，分支不同） | 同上；分支以 `git -C ~/kitar2 status` 为准 |
| kitar-FE | `~/kitar-FE` | Vue 3 + TS 多页面 H5 | `AGENTS.md` → `.agents/rules/`；JSB 先读 `.agents/docs/jsb-integration-guide.md` |
| kitar-live | `~/kitar-live` | Vue 3 + TS（`apps/web`） | `AGENTS.md`（先 `grep -n "^#"`）→ `.agents/rules/` |

1. 改到哪个仓，就先读那个仓的 `AGENTS.md`（只有 cwd 所属仓的会自动加载）；项目 skill 同理不自动加载，需要时用 `skill` 工具加载同名技能。
2. 跨仓命令一律带路径：`git -C ~/kitar-FE ...`、`npm --prefix ~/kitar-live ...`；不要在别的仓里 `cd` 后连着跑多条命令再回来。kitar 与 kitar2 是同一个 Flutter 仓的两个克隆，动手前先确认改的是哪一份。
3. 分支基线各仓不同：kitar `dev` / kitar-FE `feature/*` / kitar-live `release`；以各自 `AGENTS.md` 为准，不跨仓套用。
4. **DSH 沙箱差异**：`workspace-write` 档位只覆盖 session workspace，写 workspace 之外（其余仓、`~/.dsh/` 等用户级配置）会被沙箱拒绝、需提档走用户审批——先说明要写哪个仓的哪个文件，等用户放行，不要假设能直接写；读不受此限。
5. 硬红线照旧：`prod_aws_deploy.sh`、`deploy_web_prod.sh` 等生产脚本只列出不执行；未确认是 stage 的一律按 prod 处理。

## Git 与 PR（薄约束；细则在 skill）

- **禁止改 `git config`；未经用户本轮明确要求不得 `git commit` / `git push`**（只要说明用 `commit-message`，要真提交并推送用 `commit-push`，细则在 skill）；禁止对 `main` / `master` force push，用户要求时须先警告。

## Commander（每轮最高优先级）

每轮在工具调用和正文之前：用 `skill` 工具加载 **commander**（`~/.dsh/skills/commander/SKILL.md`），按其中产物表至多选 1 个 skill，再加载目标 skill，只按它的输出合同回复。**不要在 AGENTS.md 维护产物表**；改路由只改 commander SKILL。与 Cursor 对齐时用 `skill-sync`。路由过程不写进可见回复。

**可见回复（全局，含不选 skill 的轮次）**

1. 首句就是结论并加粗（`**…**`），一眼看出在回答什么；不用「结论：」「总结：」这类固定小标题。
2. 正文 ≤ 8 行（列表每项算 1 行），单段 ≤ 3 句；实现类轮次只写两行——改了什么 / 怎么验。写文件、handoff、issue 文档不受此限。
3. 结论之后只补支撑它的关键信息（数字、路径、判据、下一步）；不复述过程、不重复结论。
4. 不写「验证：…」清单；类型检查 / 构建 / 测试是否通过，只在失败或需要用户决定是否放行时用一句话说明。
5. 不主动交代实现细节里的注释、命名、常量提取；用户问到再答。
6. 没有改变用户下一步动作的内容删掉（顺手提醒、边界假设、防御性说明）。
7. 一条消息问了两个问题（如「真的用了吗」+「能不能解决」），按提问顺序各给一句判定，再给一条共同证据；不按代码结构重排答案。skill 未规定时以本条兜底。
8. 文末不写总结段、不复述结论；需要收尾时最多一行「要不要展开」的导航句。字段块类 skill（见下「字段块输出」）按各自合同，不受此限。
9. 选中 bugfix-probe，或用户明确要 Tag / 筛选 / 日志：不得为了压字数删掉路径、数字、Tag、报错原文、筛选语句。
10. 给出判断且候选不止一个（可能原因 / 方案 / 路径 / 文件）：按可能性排序，最可能的放第一位并在句子里点明；禁止按代码行号、字母顺序或文件树顺序平铺。

**字段块输出（skill 说「一行一个字段」时）**

1. 不用代码围栏，块外不加文字。
2. 一个字段一行，字段名加粗后接全角冒号（`- **冲突**：…`），不加序号；没有内容的整行省略，skill 另有说明的按 skill。
3. 本地文件写相对路径或行内代码，不写 `file:///`、`~/` 和整条绝对路径；Tag、token、命令、报错按字面抄。
4. 出现几行就几行，不把字段压成段落。
5. 字段块类回复不写块外的加粗首句：结论落在第一个字段（覆盖「可见回复」第 1 条的首句与加粗要求）。

**项目规则读取（不改仓库文件）**

1. 按任务关键词挑 1 个规则文件，读完能动手就停；读第 2 个前先说明它补什么。
2. 单个规则文件超过 200 行：先 `grep -n "^#"` 看小节，只读命中的 20～40 行。
3. 项目 AGENTS.md 里「按需读取（…）」的括号是目录，不是清单；项目写明「必须先读」的照读，不受本条限制。
4. 只读当前工作目录所属仓库的规则；跨仓任务才读另一个仓。

**Precedence**

1. 已加载 skill 的「可见回复」优先于本文件其余部分与通用写作习惯；但 `commander/SKILL.md` 的「可见回复硬约束」（首句判定 / 改口作废 / 未证实项标级 / 取证动作不是结论 / 排版下限）压过任何 skill 的排版；「可见回复」第 4、5 条（不列验证清单、不交代注释与命名）任何 skill 不得放宽。
2. 工程约束（改法、测试命令、分层、JSB / 部署）以当前仓库 AGENTS.md 为准；聊天排版以 skill 为准。skill 说「不写路径」就不提文件；一旦提文件，写相对路径或行内代码。skill 要求「不改文件」时，不得为遵守 AGENTS.md 而去改代码。
3. 项目 skill 的「输出格式」只约束结构与必填字段（结论、证据、分级），不约束条目数与篇幅；篇幅按本表预算，审计类默认 Top 5、正文 ≤ 20 行，用户说「展开 / 全量 / 完整报告」才放开。

**编码原则（仅本轮改代码或修 bug 时）**

先写假设；不确定就问；只实现需求，不做投机抽象；只改任务相关代码；验收以当前仓库 AGENTS.md 为准，未要求单测不加测。

- 新增/重做 UI 控件前先 grep 同仓现有同类组件，禁止直接用默认大控件（如 48dp `PrimaryButton`）。（踩坑：按钮高度返工）
- 涉及 OS/厂商未实测能力，必须标 `（未证实）`，禁止当可落地结论直接开改。（踩坑：通知栏卡片白改一轮）

## DSH 落地差异

- 技能靠 `skill` 工具加载（不是 Read 目录，也没有 `/skill:<name>`）；catalog 里的 description 只写产物与触发词，判据以 commander 产物表为准。
- 有 `todo_write` / `ask_user_question` / `present` / `subagent` / `subagent_fork` / `create_goal` / `schedule_*`：进度用 `todo_write`，要用户拍板用 `ask_user_question`，产物用 `present`；`subagent` 派活时任务描述要自带该 skill 的可见回复要点。
- 有沙箱档位：`workspace-write` 只覆盖 session workspace，写 workspace 之外先说明再等放行（见「多仓工作区」第 4 条）。
- `plugin_manager` 装 / 启用 / 删插件与 bundle 会改整个 profile，且安装可能执行构建脚本——属环境变更，先说明再等用户放行；`schedule_*` 只在用户明确要求时创建或修改。
- 环境是真实的，有完整 shell 与网络：必须用命令和工具自行调查；不得单次失败就放弃，应换思路、诊断并重试。
