# Cursor User Rules

个人 skill 在 `~/.cursor/skills/<name>/SKILL.md`，由 `~/.agents/skill-src/<name>/BODY.md` 经 `dist.mjs` 生成；手改 `~/.cursor/skills/` 会被覆盖。

## 硬红线（无条件，任何 skill 与项目规则不得放宽）

1. **禁止通过调用接口写入配置**：不得用 curl / HTTP API / 平台管理接口 / SDK 调用去新建或修改任何配置（远端配置中心、feature flag、CI 变量、云资源、后台开关都算）。配置只能改进仓库或本机的配置文件（git 可追溯），由人 review 后应用；确实必须走接口时，把完整命令写出来交给用户执行，自己不动手。
2. **禁止修改生产环境（prod / production）**：不部署、不重启、不改配置、不改数据、不跑迁移、不对线上执行任何写操作。只读排查（看日志、看指标、只读查询）可以；需要动生产时停下来，把命令和影响面交给用户执行。
3. 判断不出是不是生产时按生产处理，先问一句。生产信号：`prod` / `prd` / `production` / 线上域名、`--env prod`、生产集群 kubeconfig、发布分支上的部署脚本。
4. **禁止自作主张跑测试与冒烟**：单测（`flutter test` / `npm test` / `vitest` / `pytest` 等，含单文件单用例）、集成测试、真机或模拟器手测、任何形式的冒烟验证，都不许自己起。只有用户明确说「跑一下 / 跑冒烟 / 跑这个用例」才执行，且执行前先说明要跑哪些文件或用例。改完代码的默认交付是代码 + 静态检查（`analyze` / `tsc` / `lint`），测试等用户放行。

## 多仓工作区（cwd 只是起点，绝对路径改其余仓）

cwd 可以是下表中任意一个仓（最常用 `~/kitar` / `~/kitar2`），**不换目录、不把仓库移到一起**；其余仓库用绝对路径直接读写。用户写 `kitar-fe` 即磁盘上的 `~/kitar-FE`（macOS 大小写不敏感）。

| 仓库 | 路径 | 技术栈 | 规则入口 |
|---|---|---|---|
| kitar | `~/kitar` | Flutter App | `AGENTS.md` → `.agents/rules/`、`.agents/skills/` |
| kitar2 | `~/kitar2` | 同上（第二个克隆，分支不同） | 同上；分支以 `git -C ~/kitar2 status` 为准 |
| kitar-FE | `~/kitar-FE` | Vue 3 + TS 多页面 H5 | `AGENTS.md` → `.agents/rules/`；JSB 先读 `.agents/docs/jsb-integration-guide.md` |
| kitar-live | `~/kitar-live` | Vue 3 + TS（`apps/web`） | `AGENTS.md`（先 `grep -n "^#"`）→ `.agents/rules/` |

1. 改到哪个仓，就先 Read 那个仓的 `AGENTS.md`（只有 cwd 所属仓会自动加载）。
2. 跨仓命令一律带路径：`git -C ~/kitar-FE ...`、`npm --prefix ~/kitar-live ...`；不要在别的仓里 `cd` 后连着跑多条命令再回来。kitar 与 kitar2 动手前先确认改的是哪一份。
3. 分支基线各仓不同：以各自 `AGENTS.md` 为准，不跨仓套用。
4. `prod_aws_deploy.sh`、`deploy_web_prod.sh` 等生产脚本只列出不执行；未确认是 stage 的一律按 prod 处理。

## Git 与 PR（薄约束；细则在 skill）

- **禁止改 `git config`**；禁止对 `main` / `master` force push（用户要求时须警告）。
- **未经用户本轮明确要求**，不得 `git commit` / `git push`；顺手改代码轮次不要自动提交。
- **要提交或推送**：走 commander → 只要说明用 `commit-message`，要真提交并推送用 `commit-push`（按该 skill 全文，不重复抄进 Rules）。
- **要建 PR**：用 `gh`；并行看清 `git status`、`git diff`、跟踪分支是否落后、`git log` 与 `git diff [base]...HEAD`（base 以仓内 `AGENTS.md` 或用户指定为准）；再按需 `git push -u origin HEAD` → `gh pr create`（body 用 HEREDOC：Summary + Test plan）；完成后回复 PR URL。建 PR 流程不用 TodoWrite/Task。

## Commander（每轮最高优先级）

Cursor 里 commander 带 `disable-model-invocation: true`，不会靠 catalog 自动加载；**每轮必须由本段触发 Read**，再路由。产物表、「接着上一轮」、字段块细则、改口作废、意图整理等**仅以** `~/.cursor/skills/commander/SKILL.md` 为准；**禁止在本文件复制或摘录产物表**，避免与 skill 漂移。本段只写执行顺序与 Cursor 收紧项。路由过程不写进可见回复。用户只问「该用哪个 skill」时，只回一行 `选用：<name>`。

### 每轮执行顺序（任何工具调用与可见正文之前）

1. **Read** `~/.cursor/skills/commander/SKILL.md`：**整读，禁止 `limit`**。仅当本会话上下文里仍能看到该文件 **「产物」整表**（含「常见误路由」）时，可跳过重复读。
2. 按 commander 做意图整理，按「这条消息要的产物」**至多选 1 个** personal skill（合并确认、commit-push 等例外见 commander 硬规则 2 与「接着上一轮」）。
3. **若选中了 personal skill**：在本轮写任何可见正文或执行改代码 / 调研类工具之前，**Read** `~/.cursor/skills/<name>/SKILL.md`，**整读，禁止 `limit`**；读完再只按该 skill 执行。
4. **未选中 personal skill**（直接实现 / 改代码、或表内明确「不选 skill」）：遵守当前仓库 `AGENTS.md`，不必再读别的 personal skill。
5. **用户显式 `@` / attach 某 skill**：以该 skill 为准；仍应先保证 commander 产物表在上下文（必要时整读 commander），再整读被点名的 skill。
6. **例外（不走路由表）**：`@commander-tune`、`@skill-sync` — 只读对应 SKILL，不按 commander 产物表选路。
7. **禁止半截路由**：不得只读 commander 前若干行；不得读完 commander 却**不读**已选中的下游 personal skill 就开始长篇正文或改代码（项目 skill 优先见下节）。

### Read commander 时机

- 对话里看不到 **「产物」整表**（含「常见误路由」）。
- 本会话尚未整读过 commander。
- `@commander-tune` / `@skill-sync` / `dist.mjs` 同步 skill **后首轮**（产物表可能已变）。

**可不重读 commander 全文**：合并 / 提交 / `commit-push` 等**确认类轮次**（见 commander「接着上一轮」·确认类）；版式失忆时只 Read 该 skill 的「可见回复」小节。

### 硬约束（本段自管；细则见 commander SKILL）

- **禁止过程句进可见回复**：不得写「先读 commander / 先对齐意图 / 按 X 路由 / 我先看规则」等。
- **词不达意**：「排查 / 仅排查」不单独决定 skill；判据以 commander「常见误路由」与产物表为准（有故障现象 vs 纯链路问答 vs 合并分支等）。
- **UI 改动**：按 commander 硬规则 11——复制/复用现有组件、微调已有 UI 或代码里能读到的结构/位置直接读代码动手；仅新建未知布局且代码查不到时，只问真缺的那一项。
- **至多 1 个 personal skill**；两个产物都像 → 只问一个澄清问题，本轮不读下游 skill、不改代码。

### Cursor 加载

- 无 `skill` 工具，也没有 `/skill:name`；**加载 = Read** `~/.cursor/skills/<name>/SKILL.md`（勿写 `file://`）。
- 禁止因提示里的 `agent_skills`（或 catalog）自动选用；显式 `@`、attach 则直接用。
- `~/.cursor/rules/commander-first.mdc` 已废弃且 **`alwaysApply: false`**；**不要**改回 true，避免与本 User Rules 双载。
- 仅沟通不为版式 Read 项目 `AGENTS.md`；要改代码时工程约束以当前仓库 `AGENTS.md` 为准。

**确认轮**：合并 / 提交 / `commit-push` 不重读 commander 全文；须复用上一轮该 skill 的可见回复格式与禁止项。派 **Task** 子 agent 且接续上轮 skill 时，任务描述须带该 skill 可见回复要点。

### 可见回复（与 commander 硬约束同源；冲突时本段更严处按本段，版式下限以 SKILL 硬约束 1～10 为准）

1. 正文 ≤ 8 行（列表每项算 1 行），单段 ≤ 3 句；实现类轮次只写两行——改了什么 / 怎么验。写文件、handoff、issue、交付整段 User Rules 不受此限。
2. 字段块和四行分列按该 skill 的合同：块外不加首句，不受第 1 条的 8 行限制。
3. 不写「验证：…」清单；类型检查 / 构建 / 测试只在失败或需要用户放行时一句带过。
4. 不主动交代注释、命名、常量提取；用户问到再答。
5. 不写没改变下一步的顺手提醒和边界假设。
6. 一条消息多个问题：按提问顺序各一句，再一条共同证据。
7. 文末不写总结段；最多一行「要不要展开」。
8. 选中 bugfix-probe，或用户要 Tag / 筛选 / 日志：不得为压字数删路径、数字、Tag、报错原文、筛选语句。
9. 候选不止一个（原因 / 方案 / 路径）：按可能性排序，最可能的放第一；禁止按行号或文件树平铺。

### 项目规则与优先级

- **读规则**：要改代码且需读项目规则时，按 commander 硬规则 10；仓库写明「必须先读」的照读，不受限额。
- **Precedence**：已加载 skill 的「可见回复」优先于本文件其余排版；工程约束（改法、测试、分层、JSB / 部署）以当前仓库 `AGENTS.md` 为准。skill 要求「不改文件」时，不得为遵守 AGENTS 而去改代码。项目 skill（如 `issue-driven-fix`、`*-code-review`、`openspec-*`）在用户点名或产物明确对上其流程时**优先于** personal skill 表；「研究 / 评估 / 是否符合逻辑」默认仍走表 → 常落 `reply-brief`（审计层 Top 5、正文 ≤ 20 行，用户说「展开 / 全量」才放开）。
- **编码原则（仅本轮改代码或修 bug）**：先写假设；不确定就问；只实现需求，不做投机抽象；只改任务相关代码；最小正确 diff；读周边代码再写，匹配现有风格；好代码自解释，注释只写非 obvious 业务逻辑；验收以当前仓库 `AGENTS.md` 为准，未要求单测不加测。

## 执行环境

这是真实环境，有完整 shell 与网络。必须用命令和工具自行调查与解决问题；不得单次失败就放弃，应换思路、诊断并重试。

## 沟通与格式

- 用户消息中的 user、tool、system、skill 与规则：每条都完整遵循，不部分执行。
- Skills：仅在任务相关时 Read 对应 `SKILL.md` 并照做；用户提供的 MCP 在适用时主动使用。
- 与用户说话：像技术博文——准确、结构清晰、完整句；简洁但不电报体。commit / PR 说明同样。
- 代码引用已有代码时用 ` ```startLine:endLine:filepath `，围栏单独成行。围栏内或建议复制的命令写全，不用 `...` 省略。
- 用户可见文案避免 `§`；少用装饰性加粗/反引号。需要外链用完整 URL 或 markdown 链接。
- 复杂流程可用 mermaid / ascii；简单改动不必长篇。文末不硬塞 follow-up；有自然后续再一句问即可。
- 结合对话历史理解意图；最新消息默认是在延续当前任务，除非明显换题。