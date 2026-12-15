# 浏览器验收细则

给做 UI 验收的角色（QA、前端工程师）和 Lead 用。这里只写**实测会踩的坑**和已核对过 schema 的参数口径，不重复通用浏览器用法。

## 一、同一时间只用一个浏览器 MCP

本机同时挂着 `browser-use` 与 `chrome-devtools` 两套工具，**参数口径不一致**，混着用最常见的是白烧轮次：

| 维度 | browser-use | chrome-devtools |
| --- | --- | --- |
| 页面上下文 | 隐式：先 `select_page({pageId})` 选定，后续调用**不再带** pageId | 显式：**每个调用都要传 `pageId`**（number），包括 take_snapshot / navigate / click / evaluate |
| 多传参数 | schema 是 `additionalProperties:false`，误传 `pageId` 直接被拒 | schema 宽松，多余键忽略 |
| 点击目标 | `click({uid})`，`uid` 取自**最近一次** take_snapshot | `click({pageId, uid})`，同样是最近一次 snapshot 的 uid |
| 执行脚本 | `evaluate_script({function, args?})`，`args` 只能填 snapshot 里的元素 uid | `evaluate_script({pageId, function, args?})`，同上 |
| 导航 | `navigate_page({type:"url", url})`（无 pageId） | `navigate_page({pageId, type:"url", url})` |

两边 `evaluate_script` 的脚本参数都叫 **`function`**（不是 `expression`/`script`），而且要写成**函数声明**，例如 `() => document.title`，不是一段裸表达式。

一个包（一次派发）里只用一套。切工具就等于切连接和 profile，之前的 uid 全部作废。

## 二、轮次预算：一次快照就是一轮

UI 验收天然轮次饥饿——snapshot、click、fill、evaluate 每个都占一轮，150 轮的上限里真正用来「核对 AC」的轮次很有限。省法：

1. **先取一次全量 snapshot，之后批量用 uid 操作**，不要每做一次操作就重新 snapshot 找元素。uid 只在最近一次 snapshot 之后有效，所以顺序是「snapshot → 连着做完几个操作 → 只在 DOM 确实变了之后再 snapshot」。
2. 只读取值的检查用 `evaluate_script` **一次问完多个断言**，返回一个 JSON 对象，不要拆成五次：
   ```js
   () => ({ rows: document.querySelectorAll('tbody tr').length,
            total: document.querySelector('#total')?.textContent,
            hasEmptyState: !!document.querySelector('.empty') })
   ```
3. 纯读取的脚本传 **`waitForStableDom: false`**，省掉等待 DOM 静默的时间。
4. **优先 snapshot，不要 screenshot**。截图只在「视觉呈现本身是 AC」时用一次。
5. snapshot 很大时带 **`filePath`** 把它落盘再按需读，别把整页 a11y 树灌进上下文——下游每个 token 都要重复进账。
6. 给浏览器包定的预算：**每条 UI AC ≤5 轮**，一包 ≤4 条 UI AC。超预算就停手，把没跑完的写成「未覆盖 + 已拿到的部分证据」，**不要为了跑完而压缩证据**。

## 三、点击与表单的已知坑

- **原生 `<select>` 的 option 在 snapshot 里常常点不动**（option 不是稳定的可点击节点）。可用姿势：`evaluate_script` 拿到 select 元素后设值并派发事件，一条就够：
  ```js
  (el) => { el.value = '2'; el.dispatchEvent(new Event('input', {bubbles:true}));
            el.dispatchEvent(new Event('change', {bubbles:true})); return el.value }
  ```
  `args` 传 snapshot 里那个 select 的 uid，别在页面里 querySelector 猜类名。
- **`element.click()` 在 evaluate 里偶尔不触发 Vue 的 handler**：框架绑的是 `pointerdown`/`pointerup`/真实鼠标序列，合成 `click` 只走到一半。判定顺序：**优先用 MCP 的 `click`（走真实输入）**；确实需要脚本触发时，派发完整序列：
  ```js
  (el) => { for (const t of ['pointerdown','pointerup','click']) {
    const E = t.startsWith('pointer') ? PointerEvent : MouseEvent;
    el.dispatchEvent(new E(t, {bubbles:true, cancelable:true, view:window})); } }
  ```
  事件到底有没有生效，用页面状态验证而不是靠「没报错」：改完立刻读一次绑定值或列表长度。
- **改了状态要重取 snapshot 再操作**：Vue 重渲染后旧 uid 失效，拿旧 uid 操作会静默打在别的元素上，这类「验过了但其实没验」比报错更危险。
- **弹窗/新页**：`handle_dialog` 要先设（accept），否则导航卡住；`bringToFront` 只在元素不可交互时用。

## 四、dev server 与连接生命周期（Lead 也要读）

- **验收期间不要重启或杀掉 dev server**：`pkill vite` / 重启端口会让已建立的浏览器连接断掉，而且**不会自动恢复**——后续 navigate、evaluate 全部超时。要改代码就等这个包验收结束，或者让 Vite 自己 HMR。
- 连接已经断了不要反复重试调用：重新导航一次做自检，自检还失败就**换端口重起**，并把新 URL 通知后续包，不要带着旧连接继续跑。
- 端口用**独占的、实测空闲的**端口，别默认抢 5173/5199——本机其他项目（例如另一个仓库的 dev server）常驻这些端口，抢上用例会连到别人的页面，首轮端口校验误判就是这么来的。
- **subagent 退出不会清理它拉起来的浏览器**。残留实例占着 profile 锁，会让下一个 chrome-devtools 会话拒绝启动。处置顺序：
  1. 先**确认归属**：按 profile 目录找进程，不要 `pkill chrome`（会打死用户自己的浏览器和别的会话）。
     ```powershell
     Get-CimInstance Win32_Process -Filter "name='chrome.exe'" |
       Where-Object { $_.CommandLine -like '*--user-data-dir*<MCP 专用 profile 片段>*' } |
       ForEach-Object { $_.ProcessId }
     ```
     确认列出来的 PID 都属于这次验收之后，再 `Stop-Process -Id <pid> -Force`（**逐个 PID 停，不要按名字停**）。macOS/Linux 用 `ps -Ao pid,command | grep <profile 片段>` 同样先列后停。
  2. 停完做一次连接自检（navigate + 简单 evaluate）再派下一个浏览器包。
- 这一步归 **Lead** 做，不归 QA：QA 在 subagent 里退出前自己清理容易连自己的连接一起断，反而丢证据。派发下一个浏览器包之前由你来清、来验。

## 五、证据写法

UI 类 AC 的证据要能事后复核，光写「页面正常」不算：

- `AC-07 | 满足 | http://127.0.0.1:<实际端口>/#/list snapshot#3：新增一行后 `tbody tr` = 6，`#total` = "6 条"`
- 写清 **实际 URL/端口**、**第几次 snapshot**、**脚本返回的关键字段值**、**跑了哪几条 evaluate/click**。
- 落不了地的（比如拖拽、动画、真实多端）直接写「无法核对」+ 原因，归进未覆盖，不判满足也不判失败。
