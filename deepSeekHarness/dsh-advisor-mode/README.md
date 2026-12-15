# Advisor mode 顾问模式插件

为 DeepSeek Harness 增加一个可配置的只读顾问模型。主模型继续负责读文件、改代码、运行测试；顾问模型在关键节点审阅当前对话，指出需求遗漏、错误假设、无效循环和交付风险。

## 功能特性

- 独立配置页面：**设置 → 顾问模式**
- 从 DSH 实时模型目录中选择顾问提供商和模型
- 三种介入方式：
  - 按需咨询：主模型主动调用 `advisor()`
  - 定期审阅：主模型每执行 N 步自动审阅一次
  - 按需咨询 + 定期审阅
- 可配置交付前审阅
- 每次审阅都会在聊天中显示一行简短记录，包含时间、模式、模型和结果
- 审阅失败会显示通知，不阻断主任务
- 顾问没有工具权限，不能自行读取文件或修改工作区
- 子 Agent 默认不启用顾问，避免额外消耗

## 安装与启用

当前本地插件已安装到 Desktop profile，插件名为 `@local/dsh-advisor-mode`。

如果是全新安装，可以在 DSH 的插件管理页面选择本地目录：

```text
D:\web\dev-team\deepSeekHarness\dsh-advisor-mode
```

安装后确认 **设置 → 顾问模式** 页面出现。若页面没有及时更新，刷新 DSH 页面，或在插件管理中关闭再启用一次插件。

## 使用说明

### 1. 选择顾问模型

打开 **设置 → 顾问模式**，在“提供商”和“模型”中选择已有的模型。

推荐配置：

```text
提供商：mini
模型：MiniMax-M3.1-Flash
```

插件默认配置为：

```text
提供商：minimax-cn
模型：MiniMax-M3.1-Flash
```

模型列表读取 DSH 的实时目录，包含继承的提供商目录和账号模型。保存配置不会测试凭据或网络连接，只验证提供商和模型是否存在于目录中。

### 2. 选择介入方式

#### 按需咨询

主模型可以在以下时机主动调用 `advisor()`：

1. 完成前期摸底，准备正式动手前
2. 排障反复受阻时
3. 准备放弃当前方案、切换路线前
4. 认为任务完成，准备交付前

这种方式打扰最少，适合日常交互式编码。

#### 定期审阅

运行时每隔 N 个主模型步骤自动审阅一次。并行调用多个工具只算一个主模型步骤。

适合复杂跨文件重构、疑难排障和无人值守长任务。

#### 按需咨询 + 定期审阅

同时启用两种方式，既允许主模型主动咨询，也保留运行时巡检。

### 3. 交付前审阅

开启后，主模型准备结束时，顾问会做一次最终审阅：

- 无异常：在聊天底部写入一行“无异常”记录
- 有建议：把具体问题注入主模型，要求其修复后继续
- 审阅失败：显示失败记录，主任务继续

该记录使用直接写入会话的方式，不会因为“无异常”而额外触发主模型继续运行。

### 4. 推理强度

插件使用 DSH 的提供商中立参数 `reasoningEffort`，由适配器按 API 协议转换：

| API 协议 | 实际请求参数 |
|---|---|
| OpenAI Chat Completions | `reasoning_effort` |
| Anthropic Messages | `output_config.effort` |
| OpenAI Responses | `reasoning.effort` |

手写的模型条目需要声明 `reasoningEfforts`，否则 DSH 会在发送请求前拒绝显式推理强度，即使上游模型实际支持该档位。

MiniMax-M3.1-Flash 的配置示例：

```yaml
reasoningEfforts:
  off: null
  low: low
  medium: medium
  high: high
  xhigh: xhigh
  max: max
```

不填写推理强度时使用模型默认值。根据 MiniMax 文档，MiniMax-M3.1-Flash 默认档位为 `max`。

### 5. 输出 Token 与超时

“每次审阅最大输出 Token”限制顾问单次回复的输出预算，包含模型推理 Token。

MiniMax 3.1 会消耗推理 Token，因此默认值设为 **4096**。如果设置为 1200，可能出现预算全部用于推理、最终没有可见正文的情况。

其他配置：

- **审阅超时**：单次顾问请求的最大等待时间
- **最近对话最大字符数**：控制发送给顾问的对话快照长度；原始用户请求始终单独保留

### 6. 查看审阅记录

每次审阅都会显示类似记录：

```text
[顾问审阅 14:32:10] 按需咨询 · mini/MiniMax-M3.1-Flash · 无异常
[顾问审阅 14:32:45] 定期审阅 · mini/MiniMax-M3.1-Flash · 无异常 · 第10步
[顾问审阅 14:33:02] 交付前审阅 · mini/MiniMax-M3.1-Flash · 有建议
```

失败时：

```text
[顾问审阅 14:33:10] 定期审阅 · mini/MiniMax-M3.1-Flash · 审阅失败 · 第20步 · 错误原因
```

## 工作原理

### 按需咨询

插件向主模型注册无参数的 `advisor()` 工具。主模型调用后，插件：

1. 从当前 Session 生成对话快照
2. 使用配置的顾问模型发起一次独立请求
3. 请求不挂载任何工具
4. 将顾问建议作为工具结果返回主模型
5. 在工具结果后写入一行审阅记录

### 定期审阅

插件监听 `agent/pre-step`，在主模型步骤边界执行：

1. 检查是否到达审阅步数
2. 生成当前对话快照
3. 调用顾问模型
4. 无异常时只写入一行记录
5. 有建议时把建议注入当前步骤

### 交付前审阅

插件监听 `agent/turn-stopping`：

- 无异常：直接追加一条会话记录，不唤醒主模型
- 有建议：调用 `agent.steer()`，要求主模型继续修复
- 失败：追加失败记录，不阻断主任务

### 消息契约

所有注入会话的顾问消息都通过 `advisorMessage()` 构造，包含：

- `id`
- `role: 'user'`
- `content`
- `source`

该构造函数也用于 `agent.steer()`，避免写入缺少 `id/role` 的消息导致会话冷加载失败。

## 开发情况

当前版本：`0.1.0`

已适配 DSH `0.3.0-rc.2`，并保留旧版模型目录 API 回退：

- DSH 0.3+：`ctx.remote.models.catalog()`
- 旧版本：`ctx.remote.session.modelCatalog()`

### 文件结构

```text
dsh-advisor-mode/
├── index.js              # Host 逻辑、工具注册、定期与最终审阅
├── client.js             # 设置页面、模型选择、表单保存
├── cordis.patch.yml      # 默认插件配置
├── package.json          # 包信息与 DSH 版本范围
├── locale/
│   ├── en.json           # 英文插件元数据
│   └── zh.json           # 中文插件元数据
├── icon.svg              # 插件图标
├── test-host.mjs         # Host 回归测试
└── test-client.mjs       # Client 注册与渲染测试
```

### 已验证项目

- Host 与 Client JavaScript 语法检查
- Client 设置页注册和基础渲染
- `advisor()` 工具调用
- 定期审阅与交付前审阅
- 审阅记录写入
- 审阅失败通知
- MiniMax-M3.1-Flash 实际端到端调用
- MiniMax 推理强度协议映射
- 严格 `UserMessage` 校验
- 临时会话冷重载
- 受影响旧会话的 `validateSessionLog`、surface replay 和冷重载恢复

### 回归测试

Client 测试可以直接使用 Node.js 执行：

```powershell
node .\test-client.mjs
```

Host 测试需要通过 DSH Desktop 的 Electron 运行时执行，以便加载 DSH 安装目录中的会话与持久化模块：

```powershell
$env:ELECTRON_RUN_AS_NODE = '1'
Start-Process -FilePath $env:DSH_NODE_EXECUTABLE -ArgumentList '.\test-host.mjs' -Wait -NoNewWindow
```

如果当前终端没有 `DSH_NODE_EXECUTABLE` 环境变量，请先在 DSH Desktop 启动的终端中运行，或使用该安装中的 `DeepSeek Harness.exe` 完整路径替换 `$env:DSH_NODE_EXECUTABLE`。

## 已知限制

- 顾问只能根据已进入对话的证据判断，不能自行搜索文件或网页
- 每次审阅都会增加 Token 成本和一定延迟
- 保存配置不会测试凭据或连通性
- 子 Agent 默认不启用顾问
- 审阅建议仍由主模型负责执行和验证
- 当前已验证后端冷重载；DSH 页面视觉需要在桌面认证会话中刷新确认

## 费用说明

费用主要来自两部分：

1. 顾问读取对话快照的输入 Token
2. 顾问生成推理和回复的输出 Token

真正影响成本的是审阅频率和对话快照长度。日常使用建议保持“按需咨询”；复杂长任务再启用“定期审阅”。
