# DSH 0.2.3-alpha.4 适配验证

验证日期：2026-12-06（UTC+8）。插件版本：`0.4.2`。验证使用公开 npm registry 的官方产物和隔离目录，不改动现有 profile、Harness 安装或配置。

## 官方产物

官方 `@deepseek-ai/dsh` 的 `alpha` dist-tag 为 `0.2.3-alpha.4`，`next` 与 `latest` 仍为 `0.2.2-rc.5`。本版在 `0.4.1` 的兼容范围上追加 `0.2.3-alpha.4`，保留 `0.2.2-rc.1` 至 `rc.5` 与 `0.2.3-alpha.1` 至 `alpha.3`。

下载并解包的官方包：`dsh-client-ui-chat`、`dsh-client-modules`、`dsh-settings`、`dsh-client-ui-settings`、`dsh-client-ui-plugin-manager`、`dsh-client-locale`、`dsh-app-boot`、`dsh-client-ui-slots`，均为 `0.2.3-alpha.4`。Chat 归档 SHA-1 与 registry 元数据一致。

| 版本            | Chat 归档 SHA-1                            | Chat `lib/client.js` 字节数 | `lib/client.js` SHA-256                                            | Chat 回归 |
| --------------- | ------------------------------------------ | --------------------------: | ------------------------------------------------------------------ | --------: |
| `0.2.3-alpha.3` | `0e0130943b210e2c1e89232456de5ea2a04550a0` |                      527279 | `887a5f8a6d374f4b1172ec9f3c2cc998da23085037929c9c007f07bee84ffbc4` |     80/80 |
| `0.2.3-alpha.4` | `4611c5a68b01c7e48d2758d74ff499157253ad72` |                      529862 | `0e4d33aef8ac8203e15a7e1c417ff21e0eff78a6501040730c47ff2c2062b501` |     80/80 |

## Chat 产物差异

`0.2.3-alpha.4` 的 `ReasoningRow` 与 `useDisclosure` 与 `alpha.3` 逐字节相同，补丁使用的五个锚点各唯一出现一次：压缩组件声明、`const{expanded,toggle}=useDisclosure();`、`expandOnRowClick:true,onToggle:toggle`、`className:ReasoningRow_module_css_default.thinkBody`、`"data-preview":preview||void 0`。`ReasoningRow` 调用点仍为 `running:streaming&&i===last`。补丁后文件 532980 字节，应用可编译、幂等，撤销逐字节恢复官方文件。

## Host 与 Client 接口

`scripts/verify-client-api.mjs` 对 `alpha.4` 产物核对通过。`dsh-client-modules/lib/types/index.d.ts`、`dsh-settings/lib/types/index.d.ts`、`dsh-client-ui-settings/lib/types/client/config-form.d.ts` 与 `dsh-client-locale/lib/types/client/index.d.ts` 均与 `0.2.3-alpha.3` 逐字节相同；`dsh-client-ui-plugin-manager` 插槽声明仍为 `"plugins.bundle.config":{kind:"keyed",scope:"root"}`。

## 官方宿主加载

在隔离目录安装 `0.2.3-alpha.4` 的 app-boot、client-modules、settings、Chat、Settings UI、Plugin Manager、Slots 与 Locale，并用 `pnpm run pack` 的 `shenjackyuanjie-dsh-expand-think-0.4.2.tgz` 安装插件：

- `getDshRuntimeVersion()` 返回 `0.2.3-alpha.4`，`evaluatePluginCompatibility()` 返回 `undefined`（满足要求）；把运行时换成 `0.2.3-alpha.5` 则报告 `engines.dsh` 未满足，后续 Alpha 仍需重新适配。
- `reconcileProfilePatches()` 加载插件后 Loader 条目进入 ACTIVE（`fiber.state === 2`），Chat 补丁落盘并通过 `node:vm` 编译，Client Modules 在启用与停用时各发出一次 Chat 重建通知。
- `settings.describe()` 包含 `dsh-expand-think` 命名空间且 `autoGenerate === false`，插件不生成额外配置页。
- 停用后 Chat 文件与官方归档逐字节相同。

官方 CLI 冒烟：隔离 `pnpm add @deepseek-ai/dsh@0.2.3-alpha.4` 后运行 `node node_modules/@deepseek-ai/dsh/lib/bin.js --version`，输出 `0.2.3-alpha.4`，退出码 0。

## 复跑

将 Chat 包解压至 `dist/validation/alpha4-matrix/0.2.3-alpha.4/chat/package`，其他官方包解压至同目录下 `dsh-client-modules/package` 等：

```powershell
pnpm run format:check
pnpm run check
pnpm test
node test.mjs "dist/validation/alpha4-matrix/0.2.3-alpha.4/chat/package/lib/client.js"
node scripts/verify-client-api.mjs dist/validation/alpha4-matrix/0.2.3-alpha.4
pnpm run pack
```

- 离线回归 80 项：78 项通过，2 项真实产物专用测试按设计跳过；传入真实 Chat 产物后 80/80 通过（`alpha.4` 与 `alpha.3` 产物各跑一遍）。
- 宿主冒烟使用 `dist/validation/alpha4-host-smoke`（`alpha.4`），按需重装 `0.4.2` 归档后执行 `node host-smoke.mjs`。

## 验证限制

产物测试使用临时 Chat 文件与 state／callback 替身。未在当前 profile 安装，也未验证浏览器内真实流式渲染、视觉效果与跨插件 HMR。`0.2.3-alpha.4` 之后的 Alpha 仍逐版验证，`engines.dsh` 为精确白名单，不会自动接受新版本。
