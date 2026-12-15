# dev-team 交付仓库

本目录收录「软件开发团队」能力在三套 Agent 平台上的交付物，外加一个 ZCode 市场下的附属插件。三个子目录**目标相同、机制不同、互不依赖**：

| 目录 | 平台 | 形态 | 内容 |
|---|---|---|---|
| [`zcode/`](zcode/) | ZCode | 本地插件市场根目录 | 两个插件：软件开发团队 0.2.1（`/dev-team` 工作流流水线）+ 椭圆形办公室 0.1.0（美国总统模拟器） |
| [`deepSeekHarness/`](deepSeekHarness/) | DeepSeek Harness（DSH）桌面版 | Agent 预设 + 插件交付 | 两个预设：软件开发团队 `dev-team` + 椭圆形办公室 `oval-office`；另有顾问模式插件 `dsh-advisor-mode`（只读顾问、按需咨询与定期审阅） |
| [`qoder/`](qoder/) | Qoder CN 桌面版 | 插件（已安装）+ 智能体团队（Agent Team，规划中） | 软件开发团队：**插件形态 `software-dev-team/` 0.1.0 已装入并启用**（4 张角色 subagent 卡 + `dev-team` 编排技能 + `/dev-team`、`/dev-team-fast`）；Agent Team 形态见下文；椭圆形办公室尚未移植 |

## zcode/ —— ZCode 本地插件市场

`zcode/` 是一个可直接粘贴进 ZCode 的本地插件市场根目录（市场名 `dev-zcode-215ecc2f`），`marketplace.json` 登记两个插件：

- **software-dev-team 0.2.1**：在 ZCode 里召唤一支由交付总监带队的研发专家团。斜杠命令 `/dev-team`（完整模式）/ `/dev-team-fast`（快速模式）提交 DWF 工作流：产品经理定需求（受预算约束）→ 架构师设计拆任务 → 工程师按依赖波次并行实现 → 确定性检查（测试/构建/静态检查）→ QA 集成验收，交付判定由确定性规则给出。产出落在目标仓库的 `docs/dev-team/`。
- **oval-office 0.1.0**：美国总统模拟器。24 个政府角色卡（15 个内阁部门 + 情报/执法/EOP 层）按美国宪政法定管辖权路由分派政务，`/daily-briefing`、`/cabinet`、`/executive-order`、`/situation-room` 四条命令输出 BLUF 简报、跨部门会议、行政令起草与危机推演。

安装、使用、验收与 0.2.1 审查报告的完整说明见 [zcode/README.md](zcode/README.md)。安装方式：ZCode **插件市场 → 添加插件市场**，粘贴本目录下的 `zcode` 路径，再到「个人」页安装。

## deepSeekHarness/ —— DSH 的预设与插件交付

`deepSeekHarness/` 是给 **DeepSeek Harness（DSH）桌面版**的交付物，目前有两个预设和一个插件。

**软件开发团队**（preset id = `dev-team`）把一个普通会话变成四人研发小队：研发 Lead 带队，产品经理定需求与验收标准、架构师出方案并拆任务、工程师从共享任务板认领任务并行实现、QA 按验收标准验证；小需求自动切快速模式，Lead 不组队直接做完。团队能力来自 DSH 的 Teams 组合包（`spawn_teammate` / `team_task_*` / `send_message` 等 9 个工具），预设本体只换一行 persona 团队章程。

**椭圆形办公室**（preset id = `oval-office`，由 [zcode/oval-office](zcode/oval-office/) 移植）把一个会话变成白宫：用户是总统，白宫幕僚层按美国宪政法定管辖权把事务路由到 24 个政府部门角色之一（读出角色卡派发 `spawn_teammate` / `subagent`），输出 BLUF 简报、跨部门会议、行政令起草与危机推演。技能（主手册 + 四个命令协议）经预设的 `skill-filesystem` 挂载，`/daily-briefing`、`/cabinet`、`/executive-order`、`/situation-room` 可直接唤起。

**顾问模式**（plugin id = `advisor-mode`）为主会话增加可配置的只读顾问模型：支持 `advisor()` 按需咨询、按步骤定期审阅和交付前审阅；在「设置 → 顾问模式」中选择提供商、模型、推理强度与审阅频率。顾问只能读取有限长度的对话快照，没有工具权限，主模型仍负责执行和验证。

```text
deepSeekHarness/
├── software-dev-team/
│   ├── install.ps1 / uninstall.ps1    一键安装/卸载（幂等，写前自动备份）
│   ├── preset-dev-team.patch.yml      预设声明本体（最小安装只需这一个文件）
│   ├── persona-dev-team.md            团队章程原文，便于单独阅读与改写
│   ├── reference/                     预设机制笔记 + 内置预设对照表（含与 zcode/ 版的差异）
│   └── README.md                      安装、使用、验证、卸载、常见问题
├── oval-office/
    ├── install.ps1 / uninstall.ps1    一键安装/卸载（幂等，写前自动备份，自动修正技能挂载路径）
    ├── preset-oval-office.patch.yml   预设声明本体（最小安装只需这一个文件）
    ├── persona-oval-office.md         白宫班底章程原文，便于单独阅读与改写
    ├── skills/                        技能根目录：oval-office 主技能包（SKILL.md + references/ + 24 张角色卡）+ 四个命令协议技能
    ├── reference/                     移植映射（zcode → DSH）+ 挂载机制笔记
    └── README.md                      安装、使用、验证、卸载、常见问题
└── dsh-advisor-mode/
    ├── index.js / client.js           Host 审阅逻辑与设置页面
    ├── cordis.patch.yml               插件默认配置
    ├── locale/                        中英文插件元数据
    ├── test-host.mjs / test-client.mjs Host 与 Client 回归测试
    └── README.md                      安装、配置、使用与费用说明
```

预设安装方式：在各自目录执行 `pwsh -File .\install.ps1`，把预设写入桌面 profile 的 patch 层。详见 [deepSeekHarness/software-dev-team/README.md](deepSeekHarness/software-dev-team/README.md) 与 [deepSeekHarness/oval-office/README.md](deepSeekHarness/oval-office/README.md)。顾问模式插件在 DSH 插件管理中安装本地目录 [deepSeekHarness/dsh-advisor-mode](deepSeekHarness/dsh-advisor-mode)，详见其 [README](deepSeekHarness/dsh-advisor-mode/README.md)。

## qoder/ —— Qoder 的智能体团队交付

`qoder/` 是给 **Qoder CN 桌面版**（取证版本 0.5.1）的交付物。当前交付采用标准插件形态，由主会话担任交付总监，按需派发角色 subagent；原生「智能体团队（Agent Team，内部标识 `squad`）」形态仍在规划中。

```text
qoder/
├── software-dev-team/                ← 插件形态（0.1.0，已安装并启用）
│   ├── .qoder-plugin/plugin.json     插件清单：只写元信息，组件靠默认目录扫描（显式写 agents 目录会让整个插件被跳过）
│   ├── agents/                       4 张角色 subagent 卡（加载后带 software-dev-team: 前缀）
│   ├── commands/                     /dev-team（完整模式）、/dev-team-fast（快速模式）
│   ├── skills/dev-team/              交付总监编排手册 + review-gates / dispatch-playbook / port-map
│   └── README.md                     安装、使用、验证、卸载、已知局限
```

**插件形态（当前生效）**：源码在 `qoder/software-dev-team/`，安装为 `~/.qoder-cn/plugins/cache/local/software-dev-team/0.1.0`，注册键 `software-dev-team@local`（`installed_plugins_v2.json`），并在 `settings.json` 的 `enabledPlugins` 中置 `true`。编排走主会话的 `Agent` 派发，**不改变任何会话默认行为**，由 Skill 描述命中或 `/dev-team` 显式召唤。改动后把源码重新复制到 `0.1.0` 目录，**新开一个会话**即生效——注册表文件受应用监听，不必重启；但清单只在会话打开时校验，老会话读不到新内容。

Windows 实测：4 张插件角色卡可加载并列在 subagent 类型清单中，但带命名空间冒号的类型名会触发 Qoder 的文件名错误，因此当前编排默认使用 `general-purpose`，并让它读取对应角色卡。详见 [Qoder 插件 README](qoder/software-dev-team/README.md)。

**Agent Team 形态**：把 5 个 Agent 定义落盘到 `~/.qoder-cn/agents/`，再**在设置界面里手工建团**。建团这步脚本代不了——团队记录存在应用运行中的 SQLite 里，且要绑服务端注册的 Agent ID 并开协作授权；脚本不碰这个库。该形态的目录（`agents/` 5 个定义 + `squad.md` 团队卡 + `install.ps1` / `uninstall.ps1` + `reference/`）**目前尚未在本仓库落盘**；安装插件时移出的散装 Agent 备份属于安装机产物，未纳入本仓库。要用这条形态需重建目录并重新落盘，且与插件形态二选一启用，避免角色清单里同名角色出现两份。

## 三个版本的关系

「软件开发团队」的核心设计（角色分工、何时组队、快速模式、Lead 收口亲自验证）在三个平台一致，落地机制不同：

| | zcode/ 版 | deepSeekHarness/ 版 | qoder/ 插件版（当前生效） |
|---|---|---|---|
| 载体 | ZCode 插件（commands + skills + DWF 工作流） | DSH Agent 预设（persona + Teams 工具） | Qoder 插件（skills + agents + commands） |
| 召唤方式 | 斜杠命令 `/dev-team`、`/dev-team-fast` | 自然语言下需求，预设自动判断是否组队 | 斜杠命令 / 点名「用软件开发团队」；**不改默认会话** |
| 协作机制 | DWF 工作流：子代理按阶段派发，检查门禁由工作流确定性执行 | Teams 工具：共享任务板（CAS 防覆盖）+ inbox 投递，Lead 等待收口 | 主会话用 `Agent` 按依赖波次派发；无任务板锁，靠「文件前缀不交叉」约定 |
| 产出目录 | `docs/dev-team/`（prd.md / design.md） | `docs/requirements/`、`docs/design/`、`tests/` | `docs/dev-team/`（prd / design / qa-report / delivery-report） |
| 质量口径 | 确定性门禁 + QA 逐条 AC 证据 | Lead 复查 diff、亲自跑测试 | Lead 亲自复跑检查并逐条报告退出码（**无确定性门禁**） |
| 一键安装 | 市场安装 | `install.ps1` 写 profile patch | 复制 + 两处 JSON 注册（或设置里从本地 ZIP 安装），新开会话生效 |
| 依赖关系 | 无 | 需 DSH profile 启用 Teams 组合包 | 无外部依赖；Windows 上带前缀角色派发受冒号文件名缺陷影响，默认降级为 `general-purpose` + 读取角色卡绝对路径 |

三方可同时保留、各自独立安装，没有共用文件。

Qoder 版相对另外两版的**得失**逐项列在
[qoder/software-dev-team/skills/dev-team/references/port-map.md](qoder/software-dev-team/skills/dev-team/references/port-map.md)：
得到标准插件生命周期与角色独立上下文，失去 zcode 的确定性检查门禁与 DSH 的任务板 CAS 锁。

「椭圆形办公室」同样是双平台交付：`zcode/oval-office/` 是 ZCode 插件市场里的原版，`deepSeekHarness/oval-office/` 是 DSH 预设移植版——内容（技能手册、5 份机制文档、24 张角色卡、4 个命令协议）同源，派发机制按 DSH 工具改写，逐项映射见 [deepSeekHarness/oval-office/reference/port-map.md](deepSeekHarness/oval-office/reference/port-map.md)。**尚未移植到 Qoder**：Qoder 的智能体团队有 4 名成员上限，24 个部门角色不能照搬，需改成「幕僚层负责人 + 少量常驻成员 + 按管辖权用 subagent 派发角色卡」，动手前先确认（见 [Qoder 插件 README](qoder/software-dev-team/README.md)）。

## 备注

- 本仓库是本地交付/测试用途，不等于公开发布；换机器使用需重新执行各自目录下的安装步骤。
- 源码改动按平台重新加载/生效：ZCode 侧需在市场源刷新后更新插件；DSH 预设改动需等 profile patch 重载或重启（且只对新会话生效），本地 bundle 插件改动可在 profile 重组合时重载，Client 改动支持 HMR；Qoder 侧改完 `qoder/software-dev-team/` 需重新复制到 `plugins\cache\local\software-dev-team\0.1.0`（同版本号覆盖即可；升版本要同步改 `installed_plugins_v2.json` 的 `version` 与 `installPath`）。Qoder 侧**不必重启应用**——注册表文件受监听会自行刷新，但清单只在**会话打开时**校验，所以必须新开一个会话才生效。
- Qoder 插件版**运行时加载已验证**（2026-11-02，Desktop 0.5.1）：技能 `software-dev-team:dev-team` 与 4 个 `software-dev-team:<角色>` 子 agent 在新会话中均可见。此前「看得见、用不了」的根因是清单里写了 `"agents": "./agents/"`——会话运行时的 schema 要求该路径以 `.md` 结尾，不满足就**整个插件被静默跳过**，而设置界面仍照常显示卡片。修复方式是删掉 `skills`/`agents`/`commands` 三个覆盖字段、改走默认目录扫描。角色派发仍受 Windows 冒号文件名缺陷影响，当前走 `general-purpose` 降级；斜杠命令仍需用户在新会话敲 `/` 亲手确认。
