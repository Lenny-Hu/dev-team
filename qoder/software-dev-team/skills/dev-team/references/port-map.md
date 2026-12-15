# 与 DeepSeek Harness 原预设的差异对照

源：`D:\web\dev-team\deepSeekHarness\software-dev-team\`（preset id `dev-team`，展示名「软件开发团队」）。
本插件是同一名团队的 **Qoder Desktop 移植版**，不是同一套机制。改本插件前先读这里。

| 维度 | DSH 原版 | Qoder 移植版 |
| --- | --- | --- |
| 载体 | profile patch 层 `cordis.patch.yml` 里一条 `preset-dev-team` 声明 | 标准插件目录 `.qoder-plugin/plugin.json` + `agents/` + `skills/` + `commands/` |
| 生效方式 | 设为 `agent-preset-registry` 的 `selectedDefault`，新会话默认套上 | 不改变任何默认会话；由 Skill 描述命中或 `/dev-team` 显式召唤 |
| 团队章程位置 | `@deepseek-ai/dsh-persona` 的 `config.prefix` 块标量 | `skills/dev-team/SKILL.md`（Lead 侧）+ `agents/*.md`（角色侧） |
| 组队工具 | `spawn_teammate` / `send_message` / `list_agents` / `wait_agent` / `interrupt_agent` | `Agent`（subagent 派发）、`TaskCreate`/`TaskUpdate`、`list_agents` |
| 并发写保护 | 共享任务板 + `expected_revision` CAS | **无任务板无锁**，靠架构师排布「同波次文件前缀互不交叉」+ Lead 审这一条 |
| 检查门禁 | `@deepseek-ai/dsh-workflow-ptc` 等确定性执行 | **Lead 亲自用 Bash 跑**并记录退出码 |
| 工具开关 | `disabled: !!js process.platform === 'win32'` 切 bash/pwsh | 由本软件平台层处理，插件不声明 |
| 模型注入 | `{{model}}` 运行时占位符 | 删除；角色不锁模型（`model` 字段留空即用默认） |

## 移植中**故意丢掉**的东西

1. 「预设即默认会话模式」——本软件没有 Agent 预设这一层，做不到不改默认行为，故改为显式召唤。
2. 常驻队友与 `interrupt_agent`/`wait_agent`——subagent 一次性，无法中断或唤醒。
3. 任务板 revision 冲突检测——不存在该机制，用文件前缀排布 + Lead 审替代（**弱于原版**，这是本移植的主要风险点，已写进 Lead 硬约束）。

## 从 zcode 版（`D:\web\dev-team\zcode\software-dev-team\`）继承的部分

角色预算表、AC 写法、任务自包含判据、检查菜单、审校一轮封顶、QA 唯一验收者与「不可用≠失败」口径，均来自 0.2.1 版；**丢掉**了 `CreateWorkflow` / `WorkflowReport` / `AmendWorkflow` / 结构化输出契约（本软件无工作流引擎），并把「确定性门禁」改写成 Lead 手工复跑。

## 维护提示

- **清单里不要写 `"agents": "./agents/"`**。运行时（worker）对 `plugin.json` 的校验比设置界面严格：`agents` 字段只接受 `./` 开头且以 **`.md` 结尾**的路径（单条或数组），写目录会让**整个插件被跳过**——技能、斜杠命令、角色卡一起消失，而设置里依然看得到这个插件，极易误判成「没装好」。`skills` / `commands` / `outputStyles` 允许目录。最稳的做法是三个字段都不写，靠根目录同名目录自动发现（本插件即如此）。
- **判断插件到底进没进运行时，看 worker 日志，不要看设置**：
  `~/.qoder-cn/logs/runs/<最新时间戳-pid>/qodercli.log` 里
  - 失败：`[Plugin] Failed to load installed plugin "software-dev-team@local": {"type":"manifest-parse-error", ... "parseError":"..."}`
  - 成功：`[AgentListingDelta] isInitial=true, added=[... software-dev-team:架构师 ...]`（每个新会话打开时打一次）
  清单改动会被注册表监听刷新，但**校验发生在会话打开时**，所以只有新会话能验证。
- 角色卡有**文件体积硬上限**（超限报 `SUBAGENT_FILE_TOO_LARGE` 并静默不加载）。新增内容优先写进 `skills/dev-team/references/`，不要塞进 `agents/*.md`。
- 引用插件内文件一律用 `${QODER_PLUGIN_ROOT}` 展开，**不要硬编码** `plugins\cache\local\...`——换机器或升版本就失效。
- `agents/*.md` 的 `name` 必须单行、无换行；实际暴露名会自动加 `<插件名>:` 前缀，所以卡里**只写角色名**（如「架构师」）。派发时用的正是带前缀的名字：`software-dev-team:架构师`。
- 只有 `name`/`description`/`model`/`tools`/`skills` 会被解析成字段，其余落到 properties，不起作用。
- SKILL.md body 控制在 500 行内。

## 实测结论

### 2026-11-02（Desktop 0.5.1 / Windows，清单修复后）

- 修掉 `agents` 目录字段后，新会话中：技能 `software-dev-team:dev-team` 可见；`Agent` 的 subagent 类型出现 `software-dev-team:产品经理 / :架构师 / :工程师 / :QA工程师`（与 Explore/Plan/general-purpose/代码审查员 并列）。
- 斜杠命令未在模型侧上下文暴露，需在会话输入框敲 `/` 人工确认；**程序委派的会话收不到斜杠命令**（其输入带 `skip_slash_commands=true`），所以不能拿委派会话当命令验证。

### 2026-11-02 二次实测：插件角色在 Windows 上**派发不出去**（推翻「清单里有就能派发」）

拿真实需求跑完整模式，四个插件角色全部失败：

```
EINVAL: invalid argument, rename
 '...\subagents\agent-asoftware-dev-team:产品经理-<hex>.meta.json.<uuid>.tmp'
 -> '...\subagents\agent-asoftware-dev-team:产品经理-<hex>.meta.json'
```

- **根因（harness 侧）**：subagent 的 `agentId` 拼成 `a<类型名>-<hex>` 后**未经净化**就用作 `subagents\` 下的文件名；Windows 文件名不允许 `:`，`agent-a软件...` 里的冒号被按 NTFS ADS 语法截断，rename 直接 EINVAL，还在目录里留下 0 字节的 `agent-asoftware-dev-team` 残片。证据在 `~/.qoder-cn/projects/<工作区>/<会话id>/subagents/task-*.json`：`agentId: asoftware-dev-team:产品经理-<hex>`、`status: failed`。
- **插件改不了**：冒号是插件命名空间分隔符，由 harness 自动拼在角色名前；角色名换成 ASCII（如 `architect`）仍然带冒号，一样失败。同场的 `general-purpose`（无冒号）全部成功。
- **对本移植的影响**：Windows 上「主会话派发插件角色」这条主线暂时不成立，编排只能走降级路线——`general-purpose` 顶岗 + 自己读 `agents/<角色>.md`；机制（审校判据、四要素、修复轮、门禁、转述顺序）不受影响，成本增加在 prompt 组装上。详见 `dispatch-playbook.md` 的失败降级表与降级派发模板。
- **上报方向**：harness 在写 meta/task 文件名前应先套用它自己已有的名字净化。旁证：它维护 `subagents\` 目录时识别 agent 文件用的正则是 `^agent-[a-zA-Z0-9._-]+-[0-9a-f]{7,16}$`——既不接受冒号也不接受非 ASCII，可见 `agent-a<插件名>:<角色>-<hex>` 本来就不在它的命名约定内（这类文件同时会逃过该清理例程）。

### 2026-11-03 完整模式实战（large · UI 重型）：15 次派发的摩擦数据，本轮规则的出处

一次跨模块 UI 需求跑完整模式，**实际 15 次派发**（名义 9–11），其中：

- **插件角色 0 次成功**：`EINVAL ... rename ...agent-a<插件名>:<角色>-...meta.json` 每次必现，全部走 `general-purpose` + 读角色卡。**每次派发都要现场补一段角色卡路径指令**——这就是「两层来源」的成本，本轮把它固化成 `dispatch-playbook.md` 的「防撞限三行」和「派发路线」。
- **撞上限 6 次**：输出 token 撞 4 次（架构师 ×2 因为 design.md 太长、写 dao.ts ×2、写视图 ×1），150 轮撞 2 次（两个 QA 各跑满 150 轮没验完 9–13 条 AC）。**没有一次是角色没做好，都是包太大**——于是有了「限流切分」表（单任务 ≤300 行、QA 包 ≤6 条 AC、UI 包 ≤4 条、单条 AC ≤5 轮）和分块写模板。
- **有效但没写进卡的缓解**：派发时要求「Write 建骨架 + Edit 锚定末尾追加 ≤200 行/次」「返回 ≤150 字」「禁止联网检索」。本轮把这三条同时写进 4 张角色卡与派发模板，**不再靠主会话现场教**。
- **规则与现实的三处冲突**（本轮已给豁免，别再人工放行）：脚手架类任务实际 8 个文件（`scaffold: true` 放宽到 8）；「不跑全量检查」与「AC 需要 build/tsc 证据」矛盾（特许命令一条、只跑一次）；design.md 字符预算与自包含不可兼得（**保自包含**，超出量转成任务切分）。
- **并行波次的本机干扰是环境事实，不是缺陷**：同波次别人的文件出现在你的工作区（按归属判越界，别回滚）；本机其他仓库常驻 5173/5199 导致端口校验误判（派发前实测端口 + 指定独占端口）。
- **浏览器验收的两条硬教训**：主会话中途 `pkill vite` 会把已连上的 browser-use 会话打死且**不恢复**；subagent 退出不清理自己拉的 Chrome，残留实例占着 profile 锁让下一个 chrome-devtools 拒绝启动。细则与绕法在新文件 `browser-acceptance.md`。
- **成本表口径纠正**：旧表 large「9–11 个 / 25–60 分钟」是名义值，实战 15 次、墙钟跨数小时。新表按「名义 × 拆分 × 分包 × 重派」给出 large 12–18 次 / 45–120 分钟，并要求把系数来源一起报给用户。

**运转良好、本轮刻意没动的部分**：文件前缀隔离（4 个工程师真并行、零冲突）、降级派发契约没塌、检查菜单门禁（`tsc/vitest/lint/build` + 退出码是 Lead 唯一不依赖转述的收口依据）、`TaskCreate` 任务板等价物。
