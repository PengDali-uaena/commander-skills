#!/usr/bin/env node
// commander 路由烟测：① 检查 ~/.cursor/skills 是否齐全 ② 打印每条探针话术（一轮一条，新对话或连续发均可）
// 用法：
//   node tools/route-probe.mjs           # 清单 + 安装检查
//   node tools/route-probe.mjs --check   # 仅安装检查，非 0 表示缺 skill 或 SKILL.md 不可读

import { readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CURSOR_SKILLS = process.env.CURSOR_SKILLS_DIR || join(homedir(), ".cursor", "skills");
const checkOnly = process.argv.includes("--check");

/** 产物表一行一条探针；expected 为 commander 应选中的 skill（reply-brief 多行合并为一探针） */
const PROBES = [
  {
    skill: "file-locate",
    probe: "【路由烟测】Checkout 金额展示组件在哪个文件？不要调用链、不要日志。",
  },
  {
    skill: "code-logic",
    probe: "【路由烟测】登录后会不会拉 remote config？只要数据从哪来，没有故障现象。",
  },
  {
    skill: "bugfix-probe",
    probe: "【路由烟测】假设施：列表首屏偶发空白。仅排查：给统一 Tag 和 Logcat 筛选，先不定因、不改代码。",
  },
  {
    skill: "bugfix-logclean",
    probe: "【路由烟测】假设上轮加的诊断日志已确认无用，只收掉探针日志，不改业务。",
  },
  {
    skill: "research",
    probe: "【路由烟测】GoRouter 与 Navigator 2.0 两种做法对比选型，列利弊，不改代码。",
  },
  {
    skill: "reply-brief",
    probe: "【路由烟测】只要两栏：根因一句 + 修复建议一句（虚构场景即可），不要日志不要筛选。",
  },
  {
    skill: "explain",
    probe: "【路由烟测】上一句假设我说过「双路径下单」，只解释「双路径」指什么，不要重讲全文。",
  },
  {
    skill: "plan",
    probe: "【路由烟测】功能点：订单列表页加「仅看待发货」筛选项。只给方向方案，不要读代码、不要写代码。",
  },
  {
    skill: "plan",
    probe: "【路由烟测】上一条那个筛选项，给我简略方案：落点、复用哪块现有实现、Figma 链接原样带上。",
  },
  {
    skill: "session-handoff",
    probe: "【路由烟测】把本对话交接给另一个新对话继续，写交接要点，不新开仓库。",
  },
  {
    skill: "plan",
    probe: "【路由烟测】上一条那个筛选项，详细档：要改哪些文件、每个文件怎么改，不要写代码。",
  },
  {
    skill: "plan",
    probe: "【路由烟测】把刚才这份方案落盘成 docs/ 下的一份 md，别的不要动。",
  },
  {
    skill: "branch-merge",
    probe: "【路由烟测】要把 dev 合并进当前分支，可能有冲突。只出冲突双方意图与合并意见，等我确认，不要 merge。",
  },
  {
    skill: "branch-create",
    probe: "【路由烟测】从 release 开 feature 分支，起名前先给建议名，等我确认再建。",
  },
  {
    skill: "commit-message",
    probe: "【路由烟测】按本对话上下文写一句英文 commit message，格式 type(module): description，不要提交。",
  },
  {
    skill: "commit-push",
    probe: "【路由烟测】只要说明你会如何 commit+push 的步骤清单，本轮不要真的 git commit。",
  },
  {
    skill: "reply-polish",
    probe: "【路由烟测】整理格式：下面这段话太长太乱——「A然后B但是C所以D然而E」。",
  },
  {
    skill: "tracking-doc-format",
    probe: "【路由烟测】有一条埋点 CSV 行要整理成可读块：key=test_event，只出这一条版式样例，不写文件。",
  },
  {
    skill: "commander-tune",
    probe: "【路由烟测】@commander-tune 审计最近会话里 commander 误路由一例即可，不改文件。",
  },
  {
    skill: "skill-sync",
    probe: "【路由烟测】@skill-sync 只读对比 Cursor 与 Pi 的 commander 表差异，列最多 3 条，不改文件。",
  },
];

const errors = [];
const uniqueSkills = [...new Set(PROBES.map((p) => p.skill))];

for (const name of uniqueSkills) {
  const path = join(CURSOR_SKILLS, name, "SKILL.md");
  if (!existsSync(path)) {
    errors.push(`缺 SKILL.md: ${path}`);
    continue;
  }
  const text = readFileSync(path, "utf8");
  if (!/^name: /m.test(text)) errors.push(`${name}: frontmatter 缺 name`);
  const st = statSync(path);
  if (st.size < 200) errors.push(`${name}: SKILL.md 过短 (${st.size} B)`);
}

// commander 生成物是否与 dist 一致（可选，失败则提示）
try {
  const { execFileSync } = await import("node:child_process");
  const out = execFileSync("node", [join(ROOT, "dist.mjs"), "--check"], { encoding: "utf8" });
  if (!/ok/.test(out)) errors.push(`dist.mjs --check 未通过: ${out.trim()}`);
} catch (e) {
  errors.push(`dist.mjs --check: ${e.message}`);
}

if (errors.length) {
  console.error(`route-probe: ${errors.length} 个问题`);
  for (const e of errors) console.error("  " + e);
  process.exit(1);
}

if (checkOnly) {
  console.log(`route-probe: ok（探针 ${PROBES.length} 条，skill ${uniqueSkills.length} 个，目录 ${CURSOR_SKILLS}）`);
  process.exit(0);
}

console.log(`# commander 路由烟测（${PROBES.length} 轮，每轮一条用户消息）`);
console.log(`# 目录：${CURSOR_SKILLS}`);
console.log(`# 通过标准：Agent 首行或过程里出现「选用：<skill>」且与预期一致；并整读 commander（日志里 Read 无 limit）\n`);

PROBES.forEach((p, i) => {
  console.log(`## ${i + 1}/${PROBES.length} 预期 → ${p.skill}`);
  console.log(p.probe);
  console.log("");
});

console.log("# 未走路由表、需另测：");
console.log("# - 直接改代码 → 不选 personal skill");
console.log("# - multi-model-plan / multi-model-review / figma-mcp-assets → 用户 @ 点名，不进产物表");
console.log("# - 方案已确认、说「按这个改 / 开始实现」→ 不选 skill，直接改代码");