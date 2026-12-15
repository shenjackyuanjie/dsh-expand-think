# dsh-expand-think

[![License: GPL-3.0-or-later](https://img.shields.io/badge/License-GPL--3.0--or--later-blue.svg)](./LICENSE)

**thinking 输出时自动展开，结束后自动收起，保留手动查看。**

DeepSeek Harness（DSH）插件，包名 `@shenjackyuanjie/dsh-expand-think`，行 id `dsh-expand-think`。安装后在 DSH 插件管理器中管理启用和停用，不需要手动运行补丁脚本。

## 效果与展示

### 效果

- 每段 thinking 开始流式输出时自动展开正文；转为回答、工具调用，或流式状态因停止／失败结束时自动收起。
- 不等待整轮任务结束，按单个 thinking 区块的 `running` 状态切换。
- 输出中手动收起后，后续 token 不会反复把它展开；结束后仍可手动展开查看原文。
- 自动展开时可以限制正文高度（默认 9 行，可调 3–60 行），超出部分在正文内滚动，输出期间自动跟随到底部。
- 结束时可以播放 240ms 线性收起动画；手动点开的始终完整展开。
- 历史 thinking 初次显示仍默认折叠。
- 不改变回答内容、工具调用、模型请求或会话记录，也不调用额外模型。
- 外层的“工作步骤展示”和过程分组仍遵循 DSH 原有设置，本插件只管理 thinking 自身的开合。

### 截图

![thinking 自动展开与自动收起示意图](./docs/thinking-auto-expand.png)

> 上图为界面示意图，非真实运行截图，效果以实际插件行为为准。

## 安装与使用

以下四种方式任选其一。

### 从 GitHub 源码安装

纯 JavaScript、无构建步骤，可以直接从仓库安装（需要能访问 GitHub）：

```powershell
pnpm dsh plugin --profile web add github:shenjackyuanjie/dsh-expand-think#v0.4.6
```

### 从 GitHub Release 附件安装

`v0.4.6` 的 release 附带与本地 tgz 相同的归档，不需要 registry 认证：

```powershell
pnpm dsh plugin --profile web add "https://github.com/shenjackyuanjie/dsh-expand-think/releases/download/v0.4.6/shenjackyuanjie-dsh-expand-think-0.4.6.tgz"
```

### 从 GitHub Packages 安装

`0.4.3` 起优先使用**影子副本模式**（不修改 DSH 安装目录内的原始 `client.js`），修复在 Nix（`/nix/store`）及 Windows 桌面版等只读／无写权限目录中无法加载的问题（#2）。`0.4.4` 增加对 DSH 与 Chat UI `0.3.0-alpha.1` 的精确适配，`0.4.5` 追加 `0.3.0-rc.1`，`0.4.6` 追加 `0.3.0-rc.2`，兼容范围覆盖 DSH `0.2.2-rc.1` 至 `rc.5`、`0.2.3-alpha.1` 至 `alpha.4`、`0.3.0-alpha.1`、`0.3.0-rc.1` 与 `0.3.0-rc.2`，不再支持 `0.2.1` 系列。使用 DSH `0.2.1` 的用户请继续使用当前兼容的插件版本。新版预发布宿主仍逐版验证，不承诺兼容后续 Alpha，`engines.dsh` 为精确白名单。

包已发布到 GitHub Packages：`@shenjackyuanjie/dsh-expand-think`。GitHub 的 npm registry 读取公开包也需要认证，使用具备 `read:packages` 的 classic PAT 在本机登录（不要提交 token）；Username 填 GitHub 用户名，Password 填 PAT：

```powershell
npm config set '@shenjackyuanjie:registry' 'https://npm.pkg.github.com' --location=user
npm login --scope=@shenjackyuanjie --auth-type=legacy --registry=https://npm.pkg.github.com
pnpm dsh plugin --profile web add @shenjackyuanjie/dsh-expand-think@0.4.6
```

### 安装本地 tgz

本节使用 `0.4.6` 归档。官方 `0.2.3-alpha.1` npm 宿主在加载插件前存在启动问题（`0.2.3-alpha.3` 及后续版本已恢复正常），详见 [验证限制](./docs/alpha1-validation.md#验证限制)。

在 DSH 插件管理器中选择 `shenjackyuanjie-dsh-expand-think-0.4.6.tgz` 安装，然后启用 **dsh-expand-think · 思考自动展开**。命令行在安装了 DSH 的目录执行，`web` 替换为实际 profile：

```powershell
pnpm dsh plugin --profile web add "D:\路径\shenjackyuanjie-dsh-expand-think-0.4.6.tgz"
```

插件启用或停用时需要应用／撤销一次前端补丁，可能触发一次 Chat 更新；保存开关不触发该流程。

**停用或卸载：** 在插件管理器中停用或卸载 `dsh-expand-think`，正常停用会撤销思考区块补丁并通知前端更新。启用期间不要另外运行手工脚本修改 Chat 产物，以免两个管理入口互相覆盖。

## 兼容范围与实现方式

支持 **DSH `0.2.2-rc.1`／`0.2.2-rc.2`／`0.2.2-rc.3`／`0.2.2-rc.4`／`0.2.2-rc.5`／`0.2.3-alpha.1`／`0.2.3-alpha.2`／`0.2.3-alpha.3`／`0.2.3-alpha.4`／`0.3.0-alpha.1`／`0.3.0-rc.1`／`0.3.0-rc.2`**，以及对应的 **`@deepseek-ai/dsh-client-ui-chat`** 同版本。`0.2.2-rc.1` 是带缩进的可读构建，保留其原有锚点；`0.2.2-rc.2` 起客户端产物改为压缩构建，锚点单独维护，注入的辅助函数与开合逻辑两种构建共用；`0.2.2-rc.3` 至 `rc.5` 的 Chat 产物与 `0.2.2-rc.2` 逐字节相同，沿用同一份压缩构建锚点。`0.2.3-alpha.1` 与 `alpha.2` 的 Chat 构建彼此相同；`alpha.3` 把 primitives 导入路径改为 `@deepseek-ai/dsh-client-ui-primitives/client`，`alpha.4` 的 `ReasoningRow` 与 `useDisclosure` 仍与 `alpha.2`／`alpha.3` 逐字节相同；`0.3.0-alpha.1` 的 `ReasoningRow`、`useDisclosure` 同样与 `alpha.2` 至 `alpha.4` 逐字节相同；`0.3.0-rc.1` 的 Chat 产物与 `0.3.0-alpha.1` 逐字节相同，`0.3.0-rc.2` 与两者同样逐字节相同。七版各自共用原有压缩锚点与开合语义。宿主或 Chat 不在精确白名单时停止激活。

已从公开 npm registry 下载并核对 `0.2.2-rc.1` 至 `rc.5` 的 Chat、Client Modules、Settings 和 Plugin Manager 产物：`running` 仍为当前流式尾区块，原生 `useDisclosure` 仍提供布尔 `setExpanded`；Host 的 `clientPath`／`rebuilt`／`onGraphChanged`，Client 的 `configForms.get`／`getSnapshot`／`mutate` 与 `plugins.bundle.config` 插槽在这些版本保持一致，无需改写运行策略。`0.2.3-alpha.4` 的 `ReasoningRow`、`useDisclosure` 与上述 Client/Host 类型声明和 `alpha.3` 一致，补丁锚点保持唯一；`0.3.0-alpha.1` 的 Chat 产物重新构建，`ReasoningRow` 与上述接口同样未变，补丁与逐字节撤销均通过；`0.3.0-rc.1` 使用真实 rc 产物复核，结果与 `alpha.1` 逐字节一致；`0.3.0-rc.2` 使用真实 rc 产物复核，Chat 产物与 `0.3.0-rc.1` 逐字节一致，Host 与 Client 接口核对通过。验证步骤、产物校验值与压缩构建锚点见 [rc.1 验证记录](./docs/rc1-validation.md)、[rc.2 验证记录](./docs/rc2-validation.md)、[rc.3 验证记录](./docs/rc3-validation.md)、[rc.4／rc.5 验证记录](./docs/rc4-rc5-validation.md)、[两版 Alpha 验证记录](./docs/alpha1-validation.md)、[alpha.3 验证记录](./docs/alpha3-validation.md)、[alpha.4 验证记录](./docs/alpha4-validation.md)、[0.3.0-alpha.1 验证记录](./docs/0.3.0-alpha1-validation.md)、[0.3.0-rc.1 验证记录](./docs/0.3.0-rc1-validation.md) 与 [0.3.0-rc.2 验证记录](./docs/0.3.0-rc2-validation.md)。

DSH 的 reasoning Body Slot 仅在正文已经展开后挂载，无法控制外层开合，因此由 Host 插件管理前端补丁，不是 DOM 点击模拟：从 `clientModules.clientPath()` 取实际前端产物，校验包版本和唯一代码锚点。在暴露 `clientModules.table` 的 DSH 宿主上，插件优先采用**影子副本模式**——将补丁产物原子写入用户临时目录并重定向注册表路径，再调用 `clientModules.rebuilt()` 由 DSH 原生 HMR 发布新版本，**不修改只读／受保护的原始安装目录**；若宿主未暴露内部模块表，则自动回退到原地原子替换。

- **启用／启动：** 生成影子副本并重定向（或原地应用补丁）。
- **停用／卸载／正常退出：** 恢复注册表原路径并清理影子临时目录（原地模式仅反向移除本补丁）。
- **宿主重新 reconcile：** 自动重新挂接影子副本，不留残留。
- **回退原地模式下的保护：** 其他代码已修改补丁内部时保留文件并记录诊断；进程被强杀后再次启用可识别并接管。

风险提示：影子副本模式无需写入 DSH 安装目录，可直接在 Nix（`/nix/store`）及 Windows 桌面版等只读环境使用，也不会影响同机其他 profile；后续 DSH 版本仍应重新核对扩展接口、注册表结构和代码锚点。

## 设置

设置入口：**侧边栏 → 插件 → dsh-expand-think → 思考显示设置**。

下面是 0.3.6 的实际设置页面截图，包含自动开合、限高、行数与收起动画设置：

![dsh-expand-think 0.3.6 思考显示设置页面](./docs/settings.png)

插件详情页提供四个开关和一个数字输入：四个开关默认均开启，最多显示行数默认为 9。修改后点击 **保存设置**，保存到当前 profile 的 DSH 原生 Config。

| 设置               | 配置字段            | 默认值 | 说明                                                       |
| ------------------ | ------------------- | ------ | ---------------------------------------------------------- |
| 输出时自动展开     | `autoExpand`        | 开启   | 关闭后 thinking 开始时不强制展开，仍可手动打开。           |
| 结束后自动收起     | `autoCollapse`      | 开启   | 关闭后 thinking 结束时保留当时的开合状态。                 |
| 自动展开时限制高度 | `limitHeight`       | 开启   | 关闭后自动展开的正文按内容全高显示；手动展开始终完整显示。 |
| 最多显示行数       | `maxLines`          | 9      | 仅在限高开启时生效，可填 3–60 的整数。                     |
| 收起时播放动画     | `collapseAnimation` | 开启   | 关闭后结束时立即收起，不做过渡。                           |

保存只更新原生配置，不改写 Chat 文件、不触发 Chat 热更新，新值从下一次 thinking 状态切换起生效（页面内保存后会立刻同步高度）。页面提供保存状态、放弃修改和只读提示，版本冲突或保存失败时保留草稿，不假装保存成功。两项开合开关都关闭时仅保留 DSH 原有手动开合，同一输出阶段不会因新 token 到来而反复自动切换。

高度只作用于**自动展开**的那一次：手动点击标题或折叠行展开时，插件会清除限高标记，正文完整显示。输出期间新内容到达时，限高正文自动跟随到底部；读者主动上滚离开底部后不再强行拉回，重新滚到底部即恢复跟随。自动展开后读者手动收起，状态与限高标记一起复位。

收起动画只在收起时播放：正文按当前可见高度线性收拢到 0 并淡出，动画结束后才真正卸载内容，因此不会出现高度跳变。关掉该开关后立即收起。

## 开发与验证

纯 JavaScript，无安装脚本、无编译构建；Client 使用宿主 React，不打包另一份 React；代码风格由 Prettier 统一。

```powershell
pnpm install --frozen-lockfile
pnpm run format:check
pnpm run check
pnpm test
pnpm run pack
```

需要改写格式时执行 `pnpm run format`；生成的归档位于 `dist/`，发行文件白名单由 [package.json](./package.json) 的 `files` 字段控制。也可以把实际安装的 Chat 前端产物路径传给测试，验证真实版本的精确代码锚点：

```powershell
node test.mjs "D:\实际路径\dsh-client-ui-chat\lib\client.js"
node scripts/verify-client-api.mjs "D:\解包产物根目录"
```

源码分工：[index.js](./index.js) 负责 Host 生命周期、版本验证、原子写入、HMR 与停用还原，[patch-core.js](./patch-core.js) 负责纯文本补丁、thinking 状态边沿同步、限高/滚动/动画锚点与历史补丁接管，[settings.js](./settings.js) 声明五个原生 volatile Config 字段，[client.js](./client.js) 渲染详情页的开关、行数输入、限高与动画 CSS、保存提示。

91 项回归（默认离线运行通过 89 项，真实产物专用 2 项跳过；传入真实产物后全部执行）覆盖自动开合、四种开关组合、手动选择保留、多区块隔离、历史默认折叠、插件启停、十二个受支持宿主版本、只读目录影子副本生命周期与异常回滚、限高标记与手动展开清除、行数校验、跟随滚动与收起动画标记、0.3.4／0.3.5 历史补丁的接管与升级、设置保存与版本冲突、保存不产生额外 HMR、只读配置桥接及清理、不注册额外配置 Tool、包名与插槽标识一致、HMR 回调重入、延后挂载、版本拒绝，以及不覆盖其他修改；测试不登录、不调用模型、不挂载 React 或 DOM，生命周期仅修改隔离临时目录；真实产物测试以最小 state/callback 替身执行官方 `useDisclosure`，校验 setter、手动开合与外层版本重置语义。0.2.1 移除保存时重载 Chat 的路径后，两个开关已经使用者重启截图确认；0.3.0 改用新包名后需要重新在页面上复核；0.3.5 起的限高、跟随滚动与收起动画需要实际页面确认。长时间输入框稳定性与浅色主题仍未完成实际页面复核，离线测试不能替代这部分验证。

## 发布

源码公开托管于 [GitHub：shenjackyuanjie/dsh-expand-think](https://github.com/shenjackyuanjie/dsh-expand-think)，包发布在 GitHub Packages 的 `@shenjackyuanjie` scope 下。发布用 `pnpm publish`（`publishConfig` 已固定 registry 与 public 访问）；GitHub 的包可见性不自动继承仓库，首次发布后需在 Package settings 中确认 Public。

发版后把 `pnpm run pack` 的产物作为 release 附件上传，供「从 GitHub Release 附件安装」使用：

```powershell
pnpm run pack
gh release upload v0.4.6 dist/shenjackyuanjie-dsh-expand-think-0.4.6.tgz --repo shenjackyuanjie/dsh-expand-think
```

以 [GNU GPL-3.0-or-later 许可证](./LICENSE)发布，Copyright (c) 2026 shenjackyuanjie。
