# 软件开发团队 · Qoder Desktop 插件（software-dev-team 0.1.0）

> 2026-11-03 实战复盘收紧（注册表里的版本号仍是 0.1.0）：按一次 large · UI 重型实战（15 次派发、6 次撞上限）的复盘收紧——角色卡与派发模板加装**防撞限纪律**（分块写 / 返回字数 / 禁联网）、Windows **默认降级不再试探**、QA 按 AC 数分包限流、脚手架任务文件数豁免与「特许命令」口子、新增 `references/browser-acceptance.md`，成本表按实测校准。取舍记录见 `skills/dev-team/references/port-map.md` 的 2026-11-03 条目。

把 `deepSeekHarness/software-dev-team/` 那个 DeepSeek Harness「软件开发团队」Agent 预设移植成 **Qoder 标准插件**。装完之后，一句话就能召唤一支由交付总监带队的四人小队：产品经理定需求与验收标准、架构师出方案拆任务、工程师按文件前缀并行实现、QA 按 AC 编号逐条验收；单文件小需求自动走快速模式，不组队。

> 移植不是复制。DSH 的 `spawn_teammate` / 共享任务板 / 工作流门禁在 Qoder Desktop 里不存在，机制已按本软件的子 agent 限制重排，全部差异与取舍见 [skills/dev-team/references/port-map.md](skills/dev-team/references/port-map.md)。

## 与「智能体团队（Agent Team）」形态的关系

本仓库原本规划的是另一种 Qoder 交付：把 5 个 Agent 落盘到 `~/.qoder-cn/agents/`，再由用户**在设置里手工建团队**（1 名负责人 + 最多 4 名成员，成员各跑独立会话、经 Discussion 协调）。那条路的产物是一次性落盘的散装文件，不受插件版本管理，且建团这一步脚本代不了。

本插件是**插件形态**的同一支团队：随装随用、可整体禁用或卸载，编排走主会话的 `Agent` 派发。两者不冲突但**不要同时启用**——同名角色会在角色清单里出现两份。本次安装机历史上曾把原来落盘的 `软件开发团队·*.md` 5 个文件从 `~/.qoder-cn/agents/` 移出；本仓库不提供自动移动或备份脚本，换机安装时请自行先备份。

---

## 一、目录清单

```text
qoder/software-dev-team/
├── .qoder-plugin/plugin.json          插件清单（只写元信息；组件靠默认目录扫描，见第六节）
├── agents/                            4 张角色 subagent 卡（插件加载后带 software-dev-team: 前缀）
│   ├── 产品经理.md  架构师.md  工程师.md  QA工程师.md
├── commands/
│   ├── dev-team.md                    /dev-team（完整模式）
│   └── dev-team-fast.md               /dev-team-fast（快速模式）
├── skills/dev-team/
│   ├── SKILL.md                       交付总监手册：硬限制、立项、流程、转述、成本口径
│   └── references/
│       ├── review-gates.md            Lead 审 PRD / 审任务表的判据（一轮封顶 + 打回成本上限）
│       ├── dispatch-playbook.md       派发路线、降级模板、四要素、防撞限三行、限流切分、并行隔离、失败降级
│       ├── browser-acceptance.md      浏览器验收：两套 MCP 的参数口径、轮次预算、点击/select 的坑、进程与 profile 处置
│       └── port-map.md                与 DSH / zcode 两个版本的差异对照 + 维护提示 + 实测结论
└── README.md                          本文
```

## 二、安装

本插件按用户级本地插件安装，注册键固定为 `software-dev-team@local`：

```text
C:\Users\lenny\.qoder-cn\plugins\cache\local\software-dev-team\0.1.0\   ← 目录整体复制到这里（目录名跟随 plugin.json 的 version）
C:\Users\lenny\.qoder-cn\plugins\installed_plugins_v2.json              ← plugins["software-dev-team@local"]
C:\Users\lenny\.qoder-cn\settings.json                                  ← enabledPlugins["software-dev-team@local"] = true
```

两个入口任选：

- **设置 → 扩展/插件 → 从本地 ZIP 安装**（把本目录压成 zip）。这是官方通路，注册与启用由 Qoder 自己写，无需手工编辑 JSON。实测它与手工写入**等价**——两条路最终落的都是 `scope:"user"` 的同一条 `software-dev-team@local` 条目，所以「用 ZIP 重装」从来不是修复手段。
- 手工：复制目录 + 写上面两处 JSON（写前先备份）。

生效不需要重启应用：`installed_plugins_v2.json` 受应用监听，改动会触发注册表刷新。但**插件清单是在会话打开时校验的**，所以任何改动都要**新开一个会话**才算生效，老会话读到的仍是旧规约。

## 三、使用

| 说法 | 效果 |
| --- | --- |
| `/dev-team <需求>` | 完整模式组队 |
| `/dev-team-fast <小需求>` | 快速模式，Lead 单人直接完成 |
| 「用软件开发团队给 CLI 加 export 子命令，带测试」 | Skill 描述命中，走完整模式 |
| 「让架构师把这份需求拆成任务」 | 只点名单个角色 |

注意：与 DSH 预设不同，本插件**不改变任何会话的默认行为**——没人点名就没有团队，需求写得再大也不会自己组队。

## 四、验证

1. **看 worker 日志，别看设置**：`~/.qoder-cn/logs/runs/<最新>/qodercli.log` 里 grep 插件名，应**没有** `manifest-parse-error` 或 `[Plugin] Failed to load installed plugin`。设置里能看到卡片、`enabledPlugins` 为 true，都**不能**证明插件进了运行时——设置走宽松的约定扫描，会话运行时用严格 schema 校验，任一门禁不过就整个插件静默跳过；
2. **新开一个会话**，`Agent` 工具的 subagent 类型清单里出现 `software-dev-team:产品经理 / :架构师 / :工程师 / :QA工程师`（看不到就说明 agent 卡没加载，检查体积与 frontmatter）。注意 `list_agents` 这个工具把插件角色显示成**裸角色名**（如「架构师」），裸名不能直接派发，别用它判存在性；**清单出现 ≠ 派发可用**，Windows 上还要真派一次才算验完（见第六节的冒号缺陷）；
3. 同一新会话里输入 `/dev-team` 能看到命令。**这一条只能由你亲手验**：程序委派的会话（`create_chat_session`）输入带 `skip_slash_commands=true`，斜杠命令在委派会话里天生不可用，测不出结果；
4. 拿一个跨模块需求跑一遍，应观察到：PRD → design → 同波次工程师并行（文件前缀互不交叉）→ Lead 亲自跑检查并记录退出码 → `docs/dev-team/qa-report.md` → 交付转述含「未覆盖项」；
5. 再拿一个单文件小需求，应观察到 Lead **不**派发任何 subagent，汇报第一行写明「本次没有组队，由我单人完成」。
6. **本轮新增的行为检查**（跑第 4 条那轮时顺带看）：Windows 会话**第一次派发就是 `general-purpose`**，历史里不该出现插件角色的 `EINVAL`；每次派发 prompt 末尾带「防撞限三行」；QA 按 AC 分包（每包 ≤6 条、UI 包单独派）；脚手架任务带 `scaffold: true` 而不被判成偏离；需要构建证据的任务在派发里写明「特许命令」。

第 4、5 条是行为验收。判定标准与原版一致：**它会自己判断要不要组队**。

## 五、卸载

关闭 `enabledPlugins["software-dev-team@local"]` 或删除 `installed_plugins_v2.json` 里该条目并删掉 `cache\local\software-dev-team\`；也可在设置里直接卸载。不动其他插件、不动你的模型与会话配置。

## 六、已知局限

- **无并发写锁**：DSH 的 `expected_revision` CAS 不存在，同波次文件前缀不交叉靠架构师排布 + Lead 审这一条兜底。这是本移植最弱的一环，已写进 Lead 硬约束。
- **subagent 有两道天花板，且撞了不报错**：单次回复的输出上限（长文件/长文档写到一半就断）与单次派发的轮次上限（约 150 轮，UI 验收一次快照占一轮）。插件改不了这两个数，只能靠**包大小切分**绕开：单任务 ≤300 行、QA 每包 ≤6 条 AC（UI 包 ≤4 条）、大文件分块写。见 `dispatch-playbook.md` 的「限流切分」与「防撞限三行」。
- **并行队友共享同一台机器**：同波次别人负责的文件出现在你的工作区是常态（不是越界）；本机其他仓库会占住 5173/5199 这类常用端口（派发前实测并指定独占端口）；subagent 退出不清理它拉起的浏览器，残留实例占着 profile 锁会让下一个浏览器任务起不来。验收期间**不要**重启/pkill 共享的 dev server——连接断了不自动恢复。见 `browser-acceptance.md`。
- **两套浏览器 MCP 参数口径不同**（`browser-use` 用隐式选中页 + `uid`/`function`，`chrome-devtools` 每个调用都要 `pageId`），一次验收只用一套，别混用。
- **门禁非确定性**：检查由 Lead 手工跑，不存在「脚本判定」，所以转述口径要求逐条列实际命令与退出码。
- **队友一次性**：不能中断、不能唤醒、成员间不能互发消息，所有中转都过 Lead。
- 角色卡有文件体积硬上限，超限会静默不加载（`SUBAGENT_FILE_TOO_LARGE`）；扩充内容请写进 `skills/dev-team/references/`。
- **清单写错会静默跳过整个插件**：`.qoder-plugin/plugin.json` 的 `agents` 字段必须以 `.md` 结尾，写成 `"./agents/"` 目录会让会话运行时的 schema 校验失败并**丢掉整个插件**（技能、角色、命令全不可用），而设置界面照样显示它。唯一线索是 worker 日志里的 `manifest-parse-error`。最稳的做法是 `skills` / `agents` / `commands` 三个字段**都不写**，交给默认目录扫描。本插件已按此修复。
- **2026-11-02 实测结论**（Desktop 0.5.1 / Windows，修复清单后新开会话）：技能 `software-dev-team:dev-team` 可见 ✓；`Agent` 的 subagent 类型里 4 个 `software-dev-team:<角色>` 全部**出现在清单中** ✓；日志无 parse-error ✓。**斜杠命令 ⚠ 仍需你在新会话亲手敲 `/` 确认**——委派会话收不到斜杠命令，程序侧无法代为验证。
- **⚠ 上面那条「可派发 ✓」是错的，2026-11-02 二次实测推翻**：清单里有名字只证明角色卡加载了。真派发时四个插件角色**全部**报 `EINVAL: invalid argument, rename ...\subagents\agent-a<插件名>:<角色>-<hex>.meta.json...`——harness 把未净化的类型名当落盘文件名，而 Windows 文件名不允许冒号（`agent-asoftware-dev-team:产品经理-...` 在 Win32 路径里被当成 ADS 语法，实测还在 `subagents\` 留下了 0 字节的 `agent-asoftware-dev-team` 残片）。换角色、同角色重试均确定性失败，任务记录里 `status: failed`、`agentId: asoftware-dev-team:产品经理-<hex>`。**这是 harness 侧缺陷，插件无法自救**：冒号是插件命名空间分隔符，由 harness 拼接，改角色名也去不掉；`general-purpose` 能派发只是因为它不带冒号。因此 **Windows 上本插件的角色派发默认走降级路线**（`general-purpose` + 让它自己读 `agents/<角色>.md`），详见 `skills/dev-team/references/dispatch-playbook.md` 的失败降级表与降级派发模板。macOS/Linux 未复现，前缀写法保持不变。
