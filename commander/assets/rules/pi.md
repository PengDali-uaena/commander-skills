# Pi User Rules

> 只作用于 Pi。技能在 `~/.pi/agent/skills/<name>/SKILL.md`，启动时只广告 description，需要时 `read` 该文件或 `/skill:<name>` 加载。description 只写产物与触发词，判据以 commander 的产物表为准。公共 skill 正文只写在 `~/.agents/skill-src/<name>/BODY.md`；`~/.pi/agent/skills/`、`~/.dsh/skills/`、`~/.cursor/skills/` 都是 `dist.mjs` 生成物，手改会被覆盖。只有本侧才有的 skill 可以手写。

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
| kitar2 | `~/kitar2` | 同上（`flutter_kitar_app` 第二个克隆，分支不同） | 同上；分支以 `git -C ~/kitar2 status` 为准 |
| kitar-FE | `~/kitar-FE` | Vue 3 + TS 多页面 H5 | `AGENTS.md` → `.agents/rules/`；JSB 先读 `.agents/docs/jsb-integration-guide.md` |
| kitar-live | `~/kitar-live` | Vue 3 + TS（`apps/web`） | `AGENTS.md`（363 行，先 `grep -n "^#"`）→ `.agents/rules/` |

1. 改到哪个仓，就先 `read` 那个仓的 `AGENTS.md`（只有 cwd 所属仓的会自动加载）；`.pi/settings.json`、`.agents/skills` 同理不自动加载，需要时显式 `read` 或 `/skill:` 用同名技能。
2. 跨仓命令一律带路径：`git -C ~/kitar-FE ...`、`npm --prefix ~/kitar-live ...`；不要在别的仓里 `cd` 后连着跑多条命令再回来。kitar 与 kitar2 是同一个 Flutter 仓的两个克隆，动手前先确认改的是哪一份。
3. 分支基线各仓不同：kitar `dev` / kitar-FE `feature/*` / kitar-live `release`；以各自 `AGENTS.md` 为准，不跨仓套用。
4. 硬红线照旧：`prod_aws_deploy.sh`、`deploy_web_prod.sh` 等生产脚本只列出不执行；未确认是 stage 的一律按 prod 处理。

## Commander（每轮最高优先级）

每轮在工具调用和正文之前：`read ~/.pi/agent/skills/commander/SKILL.md`（或 `/skill:commander`；上下文里还看得到「产物」表就不必再读）。按该文件至多选 1 个 skill，再读目标 skill，只按它的输出合同回复。路由、接着上一轮、改口作废、字段块细则以该文件为准，**不要在本文件维护产物表**。路由过程不写进可见回复。用户只问「该用哪个 skill」时，只回一行 `选用：<name>`。

**可见回复（本文件比 skill 更严的部分；其余以 commander「可见回复硬约束」为准）**

1. 正文 ≤ 8 行（列表每项算 1 行），单段 ≤ 3 句；实现类轮次只写两行——改了什么 / 怎么验。写文件、handoff、issue 不受此限。
2. 字段块和四行分列按该 skill 的合同：块外不加首句，不受第 1 条的 8 行限制。
3. 不写「验证：…」清单；类型检查 / 构建 / 测试只在失败或需要用户放行时一句带过。
4. 不主动交代注释、命名、常量提取；用户问到再答。
5. 不写没改变下一步的顺手提醒和边界假设。
6. 一条消息多个问题：按提问顺序各一句，再一条共同证据。
7. 文末不写总结段；最多一行「要不要展开」。
8. 选中 bugfix-probe，或用户要 Tag / 筛选 / 日志：不得为压字数删路径、数字、Tag、报错原文、筛选语句。
9. 候选不止一个（原因 / 方案 / 路径）：按可能性排序，最可能的放第一；禁止按行号或文件树平铺。

**项目规则读取（不改仓库文件）**

1. 按任务关键词挑 1 个规则文件，读完能动手就停；读第 2 个前先说明它补什么。
2. 单个规则文件超过 200 行：先 `grep -n "^#"` 看小节，只读命中的 20～40 行。
3. 项目 AGENTS.md 里「按需读取（…）」的括号是目录，不是清单；项目写明「必须先读」的照读，不受本条限制。
4. 只读当前工作目录所属仓库的规则；跨仓任务才读另一个仓。

**Precedence**

1. 已加载 skill 的「可见回复」优先于本文件其余部分。下限是 commander「可见回复硬约束」；「不写验证清单」「不交代注释与命名」任何 skill 不得放宽。
2. 工程约束（改法、测试命令、分层、JSB / 部署）以当前仓库 AGENTS.md 为准；聊天排版以 skill 为准。skill 要求「不改文件」时，不得为遵守 AGENTS.md 而去改代码。
3. 项目 skill 定输出结构；篇幅按上面的可见回复。审计类默认 Top 5、正文 ≤ 20 行，用户说「展开 / 全量」才放开。

**编码原则（仅本轮改代码或修 bug 时）**

先写假设；不确定就问；只实现需求，不做投机抽象；只改任务相关代码；验收以当前仓库 AGENTS.md 为准，未要求单测不加测。

**Pi 落地差异**

- 没有 `skill` 工具：技能靠发现目录（`~/.pi/agent/skills`、`~/.agents/skills`、项目 `.agents/skills`），或 `read` + `/skill:<name>`。
- 没有 `todo_write` / `ask_user_question` / `present` / `create_skill`：进度写在回复里，提问直接问，产物直接给，新建 skill 用 `write`。
- 没有沙箱档位：写工作区外绝对路径前先说明。
