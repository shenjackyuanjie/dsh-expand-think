# DSH 0.2.3-alpha.3 适配验证

验证日期：2026-11-29（UTC+8）。插件版本：`0.4.1`。验证使用公开 npm registry 的官方产物和隔离目录，不改动现有 profile、Harness 安装或配置。

## 官方产物

官方 `@deepseek-ai/dsh` 的 `alpha` dist-tag 为 `0.2.3-alpha.3`（2026-11-28 发布），`next` 仍为 `0.2.2-rc.5`。本版在 `0.4.0` 的兼容范围上追加 `0.2.3-alpha.3`，保留 `0.2.2-rc.1` 至 `rc.5` 与 `0.2.3-alpha.1`／`alpha.2`。

下载并解包的官方包：`dsh`、`dsh-app-boot`、`dsh-client-ui-chat`、`dsh-client-modules`、`dsh-settings`、`dsh-client-ui-settings`、`dsh-client-ui-plugin-manager`、`dsh-client-ui-slots`、`dsh-client-locale`，均为 `0.2.3-alpha.3`。Chat 归档 SHA-1 与 registry 元数据一致。

| 版本            | Chat 归档 SHA-1                            | Chat `lib/client.js` 字节数 | `lib/client.js` SHA-256                                            | Chat 回归 |
| --------------- | ------------------------------------------ | --------------------------: | ------------------------------------------------------------------ | --------: |
| `0.2.3-alpha.2` | `68471326b1dedcc891c47e6fc65394478f705106` |                      515322 | `5ceff4bff4340f25646e087f9df017385c8f602ad05e7abd17d4c433d0a77fa5` |     78/78 |
| `0.2.3-alpha.3` | `0e0130943b210e2c1e89232456de5ea2a04550a0` |                      527279 | `887a5f8a6d374f4b1172ec9f3c2cc998da23085037929c9c007f07bee84ffbc4` |     78/78 |

## Chat 产物差异

`0.2.3-alpha.3` 的 `ReasoningRow` 与 `alpha.2` 逐字节相同，唯一差异是依赖导入路径：

```diff
- _deepseek_ai_dsh_client_ui_primitives.MarkdownText
+ _deepseek_ai_dsh_client_ui_primitives_client.MarkdownText
```

Chat 包把 primitives 的导出入口改为 `@deepseek-ai/dsh-client-ui-primitives/client`，同一改动也出现在 `dsh-client-locale` 与 `dsh-client-ui-plugin-manager` 的类型导入中。插件不导入这些包，因此不受影响。

补丁使用的五个锚点各出现一次：压缩组件声明、`const{expanded,toggle}=useDisclosure();`、`expandOnRowClick:true,onToggle:toggle`、`className:ReasoningRow_module_css_default.thinkBody`、`"data-preview":preview||void 0`。`useDisclosure` 实现与 `alpha.1` 逐字节相同（返回布尔 `setExpanded` 与 `toggle`），`ReasoningRow` 调用点仍为 `running:streaming&&i===last`，`conversation.chat.reasoning.body` 仍只在正文展开后挂载。补丁后文件 518818 字节，应用可编译、幂等，撤销逐字节恢复官方文件。

## Host 与 Client 接口

`scripts/verify-client-api.mjs` 对 `alpha.3` 产物核对通过。相较 `alpha.1`：

- `dsh-client-modules` 仅新增可选的 `__unstable_enable_client_isolation` 行选项；插件使用的 `clientPath`、`rebuilt`、`onGraphChanged` 不变。
- `dsh-settings` 的类型声明逐字节相同；`settings.describe()` 的表单项在 `alpha.3` 使用 `ns` 字段（`alpha.1` 为 `entryId`），插件的设置页按命名空间注册，不受影响。
- `dsh-client-ui-settings` 的类型与客户端产物逐字节相同，`configForms.get`／`getSnapshot`／`mutate` 语义不变。
- `dsh-client-ui-plugin-manager` 插槽声明仍为 `"plugins.bundle.config":{kind:"keyed",scope:"root"}`，渲染方式仍是 `renderSlot('plugins.bundle.config',{view:'page'},{entryKey})`，插件注册的 `hooks.settings`／`saveSettings` 注入不变。

## 官方宿主加载

在隔离目录安装 `0.2.3-alpha.3` 的 app-boot、client-modules、settings、Chat、Settings UI、Plugin Manager、Slots 与 Locale，并用 `pnpm run pack` 的 `shenjackyuanjie-dsh-expand-think-0.4.1.tgz` 安装插件：

- `getDshRuntimeVersion()` 返回 `0.2.3-alpha.3`，`evaluatePluginCompatibility()` 返回 `undefined`（满足要求）；把运行时换成 `0.2.3-alpha.4` 则报告 `engines.dsh` 未满足，后续 Alpha 仍需重新适配。
- `reconcileProfilePatches()` 加载插件后 Loader 条目进入 ACTIVE（`fiber.state === 2`），Chat 补丁落盘并通过 `node:vm` 编译，Client Modules 在启用与停用时各发出一次 Chat 重建通知。
- `settings.describe()` 包含 `dsh-expand-think` 命名空间且 `autoGenerate === false`，插件不生成额外配置页。
- 停用后 Chat 文件与官方归档逐字节相同。
- 同一份 `0.4.1` 归档在 `0.2.3-alpha.2` 宿主上复跑通过。`0.2.3-alpha.1` 的宿主仍复现既有的 `cordis-plugin-loader` 缺少 `EntryValidationError` 导出问题，与插件无关。

官方 CLI 冒烟：隔离 `npm install @deepseek-ai/dsh@0.2.3-alpha.3` 后运行 `node node_modules/@deepseek-ai/dsh/lib/bin.js --version`，输出 `0.2.3-alpha.3`，退出码 0。

## 复跑

将 Chat 包解压至 `dist/validation/alpha3-matrix/0.2.3-alpha.3/chat/package`，其他官方包解压至同目录下 `dsh-client-modules/package` 等：

```powershell
pnpm run format:check
pnpm run check
pnpm test
node test.mjs "dist/validation/alpha3-matrix/0.2.3-alpha.3/chat/package/lib/client.js"
node scripts/verify-client-api.mjs dist/validation/alpha3-matrix/0.2.3-alpha.3
pnpm run pack
```

- 离线回归 78 项：76 项通过，2 项真实产物专用测试按设计跳过；传入真实 Chat 产物后 78/78 通过（`alpha.3` 与 `alpha.1`／`alpha.2` 产物各跑一遍）。
- 宿主冒烟使用 `dist/validation/alpha3-host-smoke`（`alpha.3`）与 `dist/validation/alpha2-host-smoke`（`alpha.2`），按需重装 `0.4.1` 归档后执行 `node host-smoke.mjs`。

## 验证限制

产物测试使用临时 Chat 文件与 state／callback 替身。未在当前 profile 安装，也未验证浏览器内真实流式渲染、视觉效果与跨插件 HMR。`0.2.3-alpha.3` 之后的 Alpha 仍逐版验证，`engines.dsh` 为精确白名单，不会自动接受新版本。
