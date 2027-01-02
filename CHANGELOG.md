# 版本记录

## 0.5.9 — 2027-01-02

- 新增 DSH 和 Chat `0.4.1-alpha.2` 支持，保留既有版本范围，不放行后续未验证的预发行版。
- 官方 Chat 通过 107 项回归及 Host、Client 接口核验，补丁可幂等应用并逐字节撤销。

## 0.5.8 — 2026-12-29

- 支持全部 `0.4.0`（含预发行版）和 `0.4.1-alpha.1`，不接受后续 `0.4.1`，保留原有 `0.3.0` 范围。
- Chat 运行时直接按 `engines.dsh` 校验版本，继续检查唯一代码锚点。RC2 和 `0.4.1-alpha.1` 官方 Chat 分别通过 104 项回归。

## 0.5.7 — 2026-12-28

- 自动展开时只在正文变化、尺寸变化或资源加载后按帧合并滚动；静止时不再常驻轮询，读者上滚后保留阅读位置。
- 收起动画的起始高度只写入当前正文，避免多区块共用页面变量。动画中重新展开、重试或卸载会取消旧计时，手动收起后紧接流结束也不会重复计时。
- 历史折叠行挂载不再读取设置，相同限高值不再反复写入根节点。保留原有开关、240ms 动画、兼容范围和旧版补丁接管能力。

## 0.5.6 — 2026-12-27

- 支持 DSH 与 Chat UI `0.4.0-rc.1`，保留此前已支持版本。
- RC1 官方 Chat 的 thinking 开合锚点和相关 Host / Client 接口可沿用，无需改动运行逻辑。

## 0.5.5 — 2026-12-27

- 支持 DSH 和 Chat UI `0.4.0-alpha.3`，保留之前八个已支持版本。
- 官方 Alpha 3 Chat 继续使用原有 thinking 开合锚点，不需要改动开合逻辑。

## 0.5.4 — 2026-12-26

- 支持 DSH 和 Chat UI `0.4.0-alpha.2`，保留此前七个精确版本。
- 保留现有 thinking 开合逻辑和影子副本机制。

## 0.5.3 — 2026-12-24

- 支持 DSH 与 Chat UI `0.4.0-alpha.1`；保留此前六个受支持版本。
- 官方 Alpha 1 Chat 继续使用既有 `ReasoningRow` 和 `useDisclosure` 补丁锚点，不需要分叉逻辑。实际产物通过开合、影子副本、停用还原及接口验证。

## 0.5.2 — 2026-12-23

- 将 DSH 与 Chat UI `0.3.0-rc.5` 加入精确白名单；此前版本继续支持。
- rc.5 Chat 重新构建但保留压缩 `ReasoningRow` / `useDisclosure` 锚点，补丁逻辑无需分叉。
- 在 rc.5 官方源码标签构建的 Chat 产物上完成真实产物回归。

## 0.5.1 — 2026-12-17

- 将 DSH 与 Chat UI `0.3.0-rc.4` 加入精确白名单；保留此前四个受支持版本，不恢复 `0.2.x`。
- 官版 rc.4 Chat 产物与 rc.3 逐字节一致，仍使用相同锚点与开合逻辑。
- 在真实 rc.4 Chat 产物上核对补丁、HMR 通知与停用还原。

## 0.5.0 — 2026-12-17

- 支持 DSH 与 Chat UI `0.3.0-rc.3`；保留此前已验证的三个 `0.3.0` 预发行版，移除 `0.2.x` 支持。
- 官方 rc.3 Chat 产物与 rc.2 逐字节一致，开合、限高、滚动与收起动画锚点无需修改。
- 使用真实 rc.3 Chat 产物运行 70 项回归，覆盖启停、逐字节还原及旧版本拒绝。

## 0.4.6 — 2026-12-15

- 新增对 DSH 与 Chat UI `0.3.0-rc.2` 的精确适配；保留 `0.2.2-rc.1` 至 `rc.5`、`0.2.3-alpha.1` 至 `alpha.4`、`0.3.0-alpha.1` 与 `0.3.0-rc.1`，未验证的后续版本继续拒绝。
- `0.3.0-rc.2` 的 Chat `lib/client.js` 与 `0.3.0-rc.1`／`0.3.0-alpha.1` 逐字节相同（530768 字节，SHA-256 `e5d78103…`），归档 SHA-1 为 `be16098c…`；补丁锚点、thinking 开合、限高、跟随滚动与撤销逻辑无需更改。
- 使用真实 `0.3.0-rc.2` 产物完成验证：`node test.mjs <chat/lib/client.js>` 91/91 通过，`scripts/verify-client-api.mjs` 对 Chat、Client Modules、Settings、ConfigForms、Plugin Manager 与 Locale 核对通过；`dsh-app-boot@0.3.0-rc.2` 的 `evaluatePluginCompatibility()` 接受 `0.3.0-rc.2` 并继续接受 `0.3.0-rc.1`，去掉 `0.3.0-rc.2` 声明或模拟 `0.3.0-rc.3`／`0.3.0` 运行时均被拒（`exempted:false`）。
- 回归扩展到 91 项：默认离线 89 项通过、2 项真实产物专用测试跳过。详见 [0.3.0-rc.2 验证记录](./docs/0.3.0-rc2-validation.md)。

## 0.4.5 — 2026-12-12

- 新增对 DSH 与 Chat UI `0.3.0-rc.1` 的精确适配；保留 `0.2.2-rc.1` 至 `rc.5`、`0.2.3-alpha.1` 至 `alpha.4` 与 `0.3.0-alpha.1`，未验证的后续版本继续拒绝。
- `0.3.0-rc.1` 的 Chat `lib/client.js` 与 `0.3.0-alpha.1` 逐字节相同（530768 字节，SHA-256 `e5d78103…`），归档 SHA-1 不同；补丁锚点、thinking 开合、限高、跟随滚动与撤销逻辑无需更改。
- 使用真实 `0.3.0-rc.1` 产物完成验证：`node test.mjs <chat/lib/client.js>` 89/89 通过，`scripts/verify-client-api.mjs` 对 Chat、Client Modules、Settings、ConfigForms、Plugin Manager 与 Locale 核对通过；`dsh-app-boot@0.3.0-rc.1` 的 `evaluatePluginCompatibility()` 接受 `0.3.0-rc.1`，去掉白名单或换成 `0.3.0-rc.2` 均被拒。
- 回归扩展到 89 项：默认离线 87 项通过、2 项真实产物专用测试跳过。详见 [0.3.0-rc.1 验证记录](./docs/0.3.0-rc1-validation.md)。

## 0.4.4 — 2026-12-11

- 新增对 DSH 与 Chat UI `0.3.0-alpha.1` 的精确适配；保留 `0.2.2-rc.1` 至 `rc.5` 与 `0.2.3-alpha.1` 至 `alpha.4`，未验证的后续 Alpha 或正式版继续拒绝。
- `0.3.0-alpha.1` 的 `ReasoningRow` 与 `useDisclosure` 与 `alpha.2` 至 `alpha.4` 逐字节相同；Chat 产物虽重新构建，补丁锚点、thinking 开合、限高、跟随滚动与撤销逻辑无需更改。
- Client Modules、Host Settings、ConfigForms、`plugins.bundle.config` 插槽与 Locale 声明未变；`dsh-client-modules` 与 `dsh-client-ui-settings` 只改版本号，`scripts/verify-client-api.mjs` 对官方产物核对通过。
- 回归扩展到 87 项：默认离线 85 项通过、2 项真实产物专用测试跳过；`0.3.0-alpha.1` 真实 Chat 产物 87/87 通过，官方 `evaluatePluginCompatibility()` 接受 `0.3.0-alpha.1` 并拒绝 `0.3.0-alpha.2`。详见 [0.3.0-alpha.1 验证记录](./docs/0.3.0-alpha1-validation.md)。

## 0.4.3 — 2026-12-08

- 修复在 Nix（`/nix/store`）与 Windows 桌面版等只读／无写权限安装目录中触发 `EROFS` / 写权限报错无法加载的问题（#2）。
- 当宿主暴露 `clientModules.table`（覆盖全部 9 个受支持版本）时，优先采用**影子副本模式**：将补丁后的 Chat 前端产物原子写入用户临时目录，重定向注册表目标路径并调用 `rebuilt()` 下发，全程不修改原始安装目录，同时消除多 profile 共用安装目录的互相干扰。
- 支持宿主 `reconcile` 重置后的自动重新挂接，以及停用／卸载／重建失败时的元数据还原与临时目录清理；若宿主未暴露内部模块表，自动回退原有原地原子替换路径。
- 回归扩展到 83 项：新增只读目录影子副本生命周期、reconcile 重置自愈、重建失败回滚与版本拒绝测试，并通过 `0.2.3-alpha.4` 真实 Cordis / `ClientModuleRegistry` 端到端验证。

## 0.4.2 — 2026-12-06

- 新增对 DSH 与 Chat UI `0.2.3-alpha.4` 的精确适配；保留 `0.2.2-rc.1` 至 `rc.5` 与 `0.2.3-alpha.1` 至 `alpha.3`，未验证的后续 Alpha 或正式版继续拒绝。
- `0.2.3-alpha.4` 的 `ReasoningRow` 与 `useDisclosure` 与 `alpha.2`／`alpha.3` 逐字节相同；已有的压缩锚点、thinking 开合、限高、跟随滚动与撤销逻辑无需更改。
- Client Modules、Host Settings、ConfigForms、插件配置插槽与 Locale 类型声明与 `alpha.3` 逐字节相同，无需分支处理。
- 打包后的 `0.4.2` 在隔离 `alpha.4` 宿主上激活、注册设置、两次 Chat 重建并逐字节还原官方 Chat；官方 CLI `0.2.3-alpha.4` 可正常启动。
- 回归扩展到 80 项：默认离线 78 项通过、2 项真实产物专用测试跳过；`alpha.4` 与 `alpha.3` 真实 Chat 产物各 80/80 通过。详见 [alpha.4 验证记录](./docs/alpha4-validation.md)。

## 0.4.1 — 2026-11-29

- 新增对 DSH 与 Chat UI `0.2.3-alpha.3` 的精确适配；保留 `0.2.2-rc.1` 至 `rc.5` 与 `0.2.3-alpha.1`／`alpha.2`，未验证的后续 Alpha 或正式版继续拒绝。
- `0.2.3-alpha.3` 的 Chat 产物只把 primitives 导入路径改为 `@deepseek-ai/dsh-client-ui-primitives/client`，`ReasoningRow` 与 `alpha.2` 逐字节相同；已有的压缩锚点、thinking 开合、限高、跟随滚动与撤销逻辑无需更改。
- Client Modules、Host Settings、ConfigForms、插件配置插槽与 Locale 接口未出现需要分支处理的差异；`alpha.3` 的 `settings.describe()` 用 `ns` 描述表单项，插件的设置页按命名空间注册，不受影响。
- 打包后的 `0.4.1` 在隔离 `alpha.3` 宿主上激活、注册设置、两次 Chat 重建并逐字节还原官方 Chat；`alpha.2` 宿主复跑同样通过，官方 CLI `0.2.3-alpha.3` 可正常启动。
- 回归扩展到 78 项：默认离线 76 项通过、2 项真实产物专用测试跳过；`alpha.3` 与 `alpha.1`／`alpha.2` 真实 Chat 产物各 78/78 通过。详见 [alpha.3 验证记录](./docs/alpha3-validation.md)。

## 0.4.0 — 2026-11-22

- 新增对 DSH 和 Chat UI `0.2.3-alpha.1` 与 `0.2.3-alpha.2` 的精确适配；保留 `0.2.2-rc.1` 至 `rc.5`，移除 `0.2.1` 系列兼容。未验证的后续 Alpha 或正式版继续拒绝。
- 官方 Alpha.1 和 Alpha.2 的 Chat 产物逐字节相同，且相较 RC 新增文本交互属性，已有的压缩构建锚点、thinking 开合与撤销逻辑无需更改。
- `0.2.2-rc.1` 至 `rc.5` 与两版 Alpha 的官方 Chat 回归各通过 76 项；七版的 Host 与 Client ABI 检查通过。Alpha.2 在官方支持的 Node v24.22.3 下通过原生 CLI 与 app-boot 插件启停。Alpha.1 仅通过插件级验证，其官方 npm 宿主在插件加载前即无法启动。详见 [两版 Alpha 验证记录](./docs/alpha1-validation.md)。

## 0.3.10 — 2026-11-18

- 支持 DSH 与 Chat UI `0.2.2-rc.4`、`0.2.2-rc.5`；同步扩展 `engines.dsh`、运行时精确白名单和回归测试，保留此前七个版本。
- 两版官方 Chat 产物均与 rc.2／rc.3 逐字节相同，复用原有压缩构建锚点，不改动自动开合、限高或撤销逻辑。
- 两版官方包的 Host 与 Client 接口检查通过，真实 Chat 产物各通过 68 项回归。详见 [rc.4／rc.5 验证记录](./docs/rc4-rc5-validation.md)。

## 0.3.9 — 2026-11-14

- 支持 DSH 与 `@deepseek-ai/dsh-client-ui-chat@0.2.2-rc.3`，运行时精确白名单与 `engines.dsh` 同步扩展，保留已支持的六个版本。
- rc.3 的 Chat 产物与 rc.2 逐字节相同（`lib/client.js` SHA-256 `eef53e82…`），压缩构建锚点、注入逻辑与撤销逻辑直接复用，不新增版本分支。
- 核对 rc.3 的 Client Modules、Host/Client Settings、ConfigForms、插件配置插槽与 Locale 接口，未发现需要分支处理的差异。
- 共 64 项回归：默认离线 62 项通过、2 项真实产物专用测试跳过；rc.3 真实产物 64/64 通过。验证详情见 [rc.3 验证记录](./docs/rc3-validation.md)。

## 0.3.8 — 2026-11-12

- 支持 DSH 与 `@deepseek-ai/dsh-client-ui-chat@0.2.2-rc.2`，运行时精确白名单与 `engines.dsh` 同步扩展，保留已支持的五个版本。
- 适配 rc.2 的压缩客户端产物：新增压缩构建的组件、开合状态、手动开合、正文容器与预览标记锚点，注入逻辑与可读构建共用；撤销按构建形态回填原文，补丁保持幂等与逐字节还原。
- 修复 helper 定位方式：压缩产物正文为单行，改按 helper 固定前缀定位，避免按换行切分时误删正文。
- 核对 rc.2 的 Client Modules、Host/Client Settings、ConfigForms、插件配置插槽与 Locale 接口，未发现需要分支处理的差异。
- 新增 `scripts/verify-client-api.mjs`，对解包的官方产物核对 Host 与 Client 接口；新增真实产物上的 Host 生命周期回归。
- 共 62 项回归：默认离线 60 项通过、2 项真实产物专用测试跳过；rc.1 与 rc.2 真实产物各 62/62 通过，四个旧版本真实产物同样 62/62 通过。验证详情见 [rc.2 验证记录](./docs/rc2-validation.md)。

## 0.3.7 — 2026-11-08

- 支持 DSH 与 `@deepseek-ai/dsh-client-ui-chat@0.2.2-rc.1`，运行时精确白名单与 `engines.dsh` 同步扩展，保留已支持的四个 `0.2.1` rc 版本。
- 核对官方公开 npm Chat 产物的唯一锚点、分段 `running`、布尔 `setExpanded` 与正文归一化位置；现有补丁可直接复用，不新增版本分支、不改开合与限高运行策略。
- 核对 rc.1 的 Client Modules、ConfigForm 与插件配置插槽 API；新增声明/运行时白名单一致性与真实产物原生 disclosure 语义回归。
- 共 56 项回归：默认离线 55 项通过、1 项真实产物专用测试跳过；真实 rc.1 产物 56 项全部通过，含补丁幂等、撤销、历史补丁接管与 Host 生命周期。验证详情见 [rc.1 验证记录](./docs/rc1-validation.md)。

## 0.3.6 — 2026-11-01

- 限高时自动跟随到底部：正文滚动容器在输出期间按帧跟随最新内容；读者上滚离开底部后不再强行拉回，重新贴底即恢复跟随。
- 新增「收起时播放动画」设置，默认开启：结束时按 240ms 线性动画收拢正文并淡出，动画期间保持当前高度不跳变。
- 补丁新增根节点 `ref` 与 `data-dsh-et-closing` 标记，滚动跟随改用 `requestAnimationFrame` 循环（不依赖 `text` 变量，rc.5 的 `text` 在该锚点之后才定义）。
- 升级接管覆盖三个历史形态：0.3.4 的单段开合、0.3.5 的限高首版、当前版本；未知改动仍拒绝覆盖。
- 离线回归扩展到 53 项，含两个历史补丁形态的接管与还原。

## 0.3.5 — 2026-11-01

- 新增「自动展开时限制高度」：自动展开的 thinking 正文最多显示设定行数，超出部分在正文内滚动；手动点开展的始终完整显示。
- 新增「最多显示行数」设置，默认 9 行，可填 3–60；行高优先用 `lh` 单位，浏览器不支持时按 1.7 倍字号近似。
- 补丁锚点从两处扩到四处：创建开合状态、手动开合回调、展开正文容器、限高标记；开合状态旁新增 `autoClamped` 状态与 `toggleUnclamped` 包装，手动开合会清除限高。
- 正文容器追加稳定类名 `dsh-et-body`，外层追加 `data-dsh-et-clamped`，插件用自身 CSS 变量控制最大高度，不依赖构建产物的 hash 前缀。
- 离线回归扩展到 50 项，rc.2／rc.3／rc.4／rc.5 四个真实 Chat 产物都执行应用与还原检查。

## 0.3.4 — 2026-11-01

- 支持宿主 `0.2.1-rc.5`：rc.5 在创建开合状态之后插入了 thinking 正文归一化（`text` / `hidden`），原先「创建状态 + summaryText」两行连续锚点不再成立。
- 锚点收紧为唯一的一行 `const { expanded, toggle } = useDisclosure();`，rc.2 至 rc.5 共用同一份补丁，避免为单个版本维护分支。
- `engines.dsh` 与运行时版本校验接受 `0.2.1-rc.5`；更早或未适配的宿主版本仍明确拒绝。
- 离线回归扩展到 46 项，rc.2／rc.3／rc.4／rc.5 四个真实 Chat 产物都执行应用与还原检查。

## 未发布（已包含在 0.3.2）

- 依赖安装与打包统一改用 pnpm：`package-lock.json` 换成 `pnpm-lock.yaml`，`pack` 脚本改用 `pnpm pack`，与 DSH 生态的包管理方式一致。
- README 的开发命令同步改为 pnpm，安装示例的版本号更新到当前 0.3.2。

## 0.3.2 — 2026-10-27

- 支持宿主 `0.2.1-rc.4`：rc.4 的 `ReasoningRow` 三个代码锚点与 rc.2／rc.3 完全相同，直接复用同一份补丁，不新增版本分支。
- `engines.dsh` 与运行时版本校验接受 `0.2.1-rc.4`；更早或未适配的宿主版本仍明确拒绝。
- 离线回归扩展到 45 项，三个受支持宿主版本都执行应用与还原检查。

## 0.3.1 — 2026-10-24

- 支持宿主 `0.2.1-rc.3`：rc.3 的 `ReasoningRow` 锚点与 rc.2 完全相同，直接复用同一份补丁，不新增版本分支。
- 版本校验改为接受 `0.2.1-rc.2` 与 `0.2.1-rc.3`；更早的宿主版本仍明确拒绝。
- 许可证改为 MIT，并加入 `LICENSE` 文件、纳入发行文件清单。
- 离线回归扩展为 44 项，新增两个受支持宿主版本的应用与还原检查，并用 rc.3 真实 Chat 产物复核锚点。

## 0.3.0 — 2026-10-24

包名、行 id 与内部标识全部改为 `dsh-expand-think`，属不兼容变更，需要卸载旧包后重装。本版首次发布到 GitHub Packages，仓库同时更名为 `dsh-expand-think`。

- 包名改为 `@shenjackyuanjie/dsh-expand-think`，patch 行 id 为 `dsh-expand-think`，Client 模块 id 与详情页插槽 key 随之统一。
- 插件详情页插槽 key 现在取 bundle 包名，配置 namespace 取行 id，两者分开声明并在回归中校验一致。
- 运行时桥接键改为 `dsh-expand-think/runtime`；旧键不再读取，旧包启用的补丁会被新插件识别并接管。
- 删除 0.1.0、早期 `thinking-auto-collapse` 手动补丁，以及 v1／v2 补丁格式的全部迁移分支，只识别当前补丁标记。
- 兼容范围收敛为 DSH `0.2.1-rc.2`，不保留旧宿主版本的适配或豁免。
- 引入 Prettier，新增 `format` / `format:check` 脚本，源码与文档统一格式；发行文件清单不变。
- 离线回归调整为 42 项，新增包名／行 id／模块 id／插槽 key 一致性与桥接键一致性检查。

## 0.2.2 — 2026-10-24

- 根据使用者要求，核对当前 Agent 工具集合未发现其他插件专用的同类设置 Tool 后，移除 `expand_thnk_settings`、注册代码及 Host 的 `tools` 依赖。
- 设置仍通过详情页和 DSH 原生 Config 管理，两个开关、已保存的配置与保存行为不变。
- 使用者在重启 DSH 后提供截图，确认 0.2.1 的详情页已经显示两个开关且均为开启；本版不再修改该 Client 实现。
- 43 项离线回归通过，包含不注册配置 Tool、保存不触发 Chat 文件改写或额外 HMR 的检查。

## 0.2.1 — 2026-10-24

- 移除保存配置时改写 Chat 文件、调用 `rebuilt()` 的路径；连续保存不再触发额外 Chat 热更新。
- 改为在 thinking 状态切换时读取插件 Client 提供的原生配置镜像，不另存一套配置。
- 配置未就绪、读取异常或插件 Client 不可用时，保留原生手动开合，不影响 Chat。
- 配置页直接注册到 bundle 详情插槽，保留加载、只读与错误提示；桥接与插件生命周期一起清理。
- 确认旧版“没有 Client”元数据会缓存到宿主重启，补充首次升级需要重启的说明。
- 当时离线回归扩展为 44 项；经使用者授权安装启用，后续重启后已由详情页截图确认两个开关显示。

## 0.2.0 — 2026-10-24（开发验证版，不建议使用）

- 在插件详情页描述与组件列表之间增加“输出时自动展开”和“结束后自动收起”两个独立开关，默认均开启。
- 通过 DSH 原生 volatile Config 保存到当前 profile，支持保存、放弃修改、只读提示和冲突／失败提示。
- 按配置生成最小前端补丁，保存后通过 HMR 生效，手动开合规则不变。
- 新增延后加载的 `expand_thnk_settings` 工具，与页面共用原生设置及版本检查。
- 支持从 0.1.0 和早期手动补丁升级；回归扩展为 41 项。

## 0.1.0 — 2026-10-24

- 使用 `dsh-expand-thnk` 作为包名、bundle 名和插件条目名。
- thinking 流式输出时自动展开，结束时自动收起，保留手动开合。
- 提供正式 Cordis bundle、插件标题、描述与原创 SVG 图标。
- 启用时应用最小前端补丁，停用时反向撤销，通过 DSH HMR 发布变更。
- 接管前一版已经验证正常的手动补丁，不叠加开合逻辑。
- 固定支持 DSH 与 Chat UI `0.2.1-rc.2`，未知版本和代码结构拒绝覆盖。
- 提供离线行为、文本变换和 Host 生命周期回归，以及本地 tgz 打包流程。
