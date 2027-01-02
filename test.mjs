// 离线回归：纯状态、文本变换与生命周期；真实产物模式额外隔离执行原生 disclosure。
import assert from 'node:assert/strict';
import {
  chmodSync,
  existsSync,
  mkdtempSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import satisfies from 'semver/functions/satisfies.js';
import plugin from './package.json' with { type: 'json' };
import { apply, Config, inject, name as pluginName } from './index.js';
import { readSettings } from './settings.js';
import {
  bridgeKey,
  layoutOf,
  marker,
  normalizeOptions,
  patchSource,
  readExpandThnkOptions,
  syncReasoningDisclosure,
  targetModule,
} from './patch-core.js';

// 用发行版及下一候选版覆盖完整生命周期；生产校验直接读取 engines.dsh。
const supportedVersions = [
  '0.3.0-alpha.1',
  '0.3.0-rc.1',
  '0.3.0-rc.2',
  '0.3.0-rc.3',
  '0.3.0-rc.4',
  '0.3.0-rc.5',
  '0.4.0-alpha.1',
  '0.4.0-alpha.2',
  '0.4.0-alpha.3',
  '0.4.0-alpha.4',
  '0.4.0-rc.1',
  '0.4.0-rc.2',
  '0.4.0-rc.3',
  '0.4.0',
  '0.4.1-alpha.1',
  '0.4.1-alpha.2',
];
const supportedVersion = '0.4.1-alpha.2';
const bundleKey = '@shenjackyuanjie/dsh-expand-think';
// 三个稳定锚点：创建开合状态、手动开合回调、展开正文容器与限高标记。
const fixture =
  '\t\tconst ReasoningRow = (0, react.memo)(function ReasoningRow({ text, running, useDisclosure }) {\n' +
  '\t\t\tconst { expanded, toggle } = useDisclosure();\n' +
  '\t\t\tconst summaryText = running ? latestCompletedParagraphFirstLine(text) : firstLine(text);\n' +
  '\t\t\treturn (0, react_jsx_runtime.jsxs)("div", {\n' +
  '\t\t\t\t"data-preview": preview || void 0,\n' +
  '\t\t\t\tclassName: ReasoningRow_module_css_default.thinkBody,\n' +
  '\t\t\t\tchildren: (0, react_jsx_runtime.jsx)(DisclosureRow, {\n' +
  '\t\t\t\t\tonToggle: toggle,\n' +
  '\t\t\t\t})\n' +
  '\t\t\t});\n' +
  '\t\t});\n';
// 可传入实际 DSH 前端产物路径，复核已安装版本中的精确锚点。
const original = patchSource(
  process.argv[2] ? readFileSync(process.argv[2], 'utf8') : fixture,
  true,
);
const patched = patchSource(original);
// 可读构建的断言固定在这个夹具上；传入真实产物时也只影响 original/patched。
const fixtureOriginal = patchSource(fixture, true);
const fixturePatched = patchSource(fixtureOriginal);
// 传入真实产物时，用该产物自带的版本号驱动生命周期校验。
const artifactVersion = process.argv[2]
  ? JSON.parse(readFileSync(resolve(dirname(process.argv[2]), '../package.json'), 'utf8')).version
  : undefined;
const componentLine = '\t\tconst ReasoningRow = (0, react.memo)(function ReasoningRow(';
const minifiedComponentLine = 'const ReasoningRow=(0,react.memo)(function ReasoningRow(';
// 官方 0.3.0 产物使用压缩构建。
const minifiedFixture =
  minifiedComponentLine +
  '{text:rawText,running,useDisclosure}){' +
  'const{expanded,toggle}=useDisclosure();' +
  'const content=expanded?(0,react_jsx_runtime.jsx)(`div`,{className:ReasoningRow_module_css_default.thinkBody,children:renderSlot(`conversation.chat.reasoning.body`,{rawText,running})}):void 0;' +
  'return(0,react_jsx_runtime.jsxs)(`div`,{className:ReasoningRow_module_css_default.root,"data-expanded":expanded||void 0,"data-preview":preview||void 0,children:[(0,react_jsx_runtime.jsx)(DisclosureRow,{expandOnRowClick:true,onToggle:toggle,collapsedContent,children:content})]})});' +
  'const afterReasoningRow=1;';
const minifiedOriginal = patchSource(minifiedFixture, true);
const minifiedPatched = patchSource(minifiedOriginal);
const disclosureTailText = '\t\t\t}, [running, setExpanded]);\n';
// 模拟 0.3.4 打出的单段补丁：同样的 helper 前缀，旧版三行开合逻辑。
function legacyPatch(source, patchedText) {
  const helperStart = patchedText.indexOf('\t\t' + marker);
  const helperEnd = patchedText.indexOf(componentLine, helperStart);
  const helperText = patchedText.slice(helperStart, helperEnd);
  return source
    .replace(componentLine, helperText + componentLine)
    .replace(
      '\t\t\tconst { expanded, toggle } = useDisclosure();\n',
      '\t\t\tconst { expanded, toggle, setExpanded } = useDisclosure();\n' +
        '\t\t\tconst previousRunning = (0, react.useRef)(false);\n' +
        '\t\t\t(0, react.useLayoutEffect)(() => {\n' +
        '\t\t\t\tsyncReasoningDisclosure(previousRunning, running, setExpanded, readExpandThnkOptions());\n' +
        disclosureTailText,
    );
}
// 两种构建形态的组件锚点不同，按实际补丁结果选择切片终点。
const patchedComponentLine =
  layoutOf(patched) === 'minified' ? minifiedComponentLine : componentLine;
const start = patched.indexOf('function syncReasoningDisclosure(');
const end = patched.indexOf(patchedComponentLine, start);
const sync = vm.runInNewContext('(' + patched.slice(start, end).trim() + ')');

function disclosure(running = false, options = {}) {
  const previous = { current: false };
  let expanded = false;
  const calls = [];
  const setExpanded = (value) => {
    expanded = value;
    calls.push(value);
  };
  const update = (value, setter = setExpanded) =>
    sync(previous, value, setter, normalizeOptions(options));
  update(running);
  return {
    update,
    calls,
    setExpanded,
    get expanded() {
      return expanded;
    },
  };
}

async function lifecycle(run, source = original, version = supportedVersion, options = {}) {
  const directory = mkdtempSync(resolve(tmpdir(), 'dsh-expand-think-test-'));
  const library = resolve(directory, 'lib');
  mkdirSync(library);
  const target = resolve(library, 'client.js');
  writeFileSync(
    resolve(directory, 'package.json'),
    JSON.stringify({ name: targetModule, version }),
  );
  writeFileSync(target, source);
  const listeners = new Set();
  const cleanup = [];
  const warnings = [];
  let revisions = 0;
  let available = true;
  let settingsRevision = 0;
  let current = normalizeOptions(options);
  const config = {
    autoExpand: { get: () => current.autoExpand },
    autoCollapse: { get: () => current.autoCollapse },
    limitHeight: { get: () => current.limitHeight },
    maxLines: { get: () => current.maxLines },
    collapseAnimation: { get: () => current.collapseAnimation },
  };
  const settingsListeners = new Set();
  const settings = {
    configure: () => () => {},
    describe: () => [{ ns: pluginName, value: { ...current }, revision: settingsRevision }],
    async mutate(namespace, ops, expected) {
      assert.equal(namespace, pluginName);
      if (expected !== settingsRevision) throw new Error('设置版本冲突');
      current = normalizeOptions({
        ...current,
        ...Object.fromEntries(ops.map((op) => [op.path[0], op.value])),
      });
      settingsRevision++;
      for (const listener of settingsListeners) listener(namespace, settingsRevision);
    },
  };
  const ctx = {
    settings,
    on(event, listener) {
      assert.equal(event, 'settings/document-updated');
      settingsListeners.add(listener);
      return () => settingsListeners.delete(listener);
    },
    clientModules: {
      clientPath(id) {
        assert.equal(id, targetModule);
        return available ? target : undefined;
      },
      onGraphChanged(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      rebuilt(id) {
        assert.equal(id, targetModule);
        revisions++;
        for (const listener of listeners) listener();
        return String(revisions);
      },
    },
    effect(setup) {
      cleanup.push(setup());
    },
    logger: {
      warn(message) {
        warnings.push(message);
      },
    },
  };
  const state = {
    target,
    ctx,
    warnings,
    listeners,
    read: () => readFileSync(target, 'utf8'),
    write: (text) => writeFileSync(target, text),
    mount: () => apply(ctx, config),
    configure: async (values) => {
      await settings.mutate(
        pluginName,
        Object.entries(values).map(([field, value]) => ({ op: 'set', path: [field], value })),
        settingsRevision,
      );
      return { ...current, revision: settingsRevision };
    },
    settings,
    config,
    settingsListeners,
    unmount: () => {
      for (const dispose of cleanup.splice(0).reverse()) dispose();
    },
    graph: () => {
      for (const listener of listeners) listener();
    },
    available: (value) => {
      available = value;
    },
    get revisions() {
      return revisions;
    },
  };
  try {
    await run(state);
  } finally {
    state.unmount();
    rmSync(directory, { recursive: true, force: true });
  }
}

test('历史 thinking 默认折叠', () => {
  const state = disclosure();
  assert.equal(state.expanded, false);
  assert.deepEqual(state.calls, []);
});
test('挂载时已在输出 thinking，也自动展开', () => {
  const state = disclosure(true);
  assert.equal(state.expanded, true);
  assert.deepEqual(state.calls, [true]);
});
test('开始输出展开，连续 token 不重复设置状态', () => {
  const state = disclosure();
  state.update(true);
  for (let index = 0; index < 100; index++) state.update(true);
  assert.deepEqual(state.calls, [true]);
});
test('thinking 结束立即收起，无需等待整轮完成', () => {
  const state = disclosure(true);
  state.update(false);
  assert.equal(state.expanded, false);
  assert.deepEqual(state.calls, [true, false]);
});
test('中断或失败结束流式状态时同样收起', () => {
  const state = disclosure(true);
  state.update(false);
  state.update(false);
  assert.deepEqual(state.calls, [true, false]);
});
test('输出中手动收起，后续 token 保留手动选择', () => {
  const state = disclosure(true);
  state.setExpanded(false);
  state.update(true);
  assert.equal(state.expanded, false);
  assert.deepEqual(state.calls, [true, false]);
});
test('结束后手动展开，后续渲染不会再次收起', () => {
  const state = disclosure(true);
  state.update(false);
  state.setExpanded(true);
  state.update(false);
  assert.equal(state.expanded, true);
});
test('历史思考手动展开可保留', () => {
  const state = disclosure();
  state.setExpanded(true);
  state.update(false);
  assert.equal(state.expanded, true);
});
test('重试或下一段思考重新自动开合', () => {
  const state = disclosure(true);
  state.update(false);
  state.update(true);
  state.update(false);
  assert.deepEqual(state.calls, [true, false, true, false]);
});
test('多个区块的开合互不影响', () => {
  const first = disclosure(true),
    second = disclosure(true);
  first.update(false);
  assert.equal(first.expanded, false);
  assert.equal(second.expanded, true);
});
test('setter 或外层重置来源变化，不重开同一阶段', () => {
  const state = disclosure(true);
  let count = 0;
  state.update(true, () => {
    count++;
  });
  assert.equal(count, 0);
});
test('测试使用的函数就是实际注入产物的函数', () => {
  assert.equal(
    sync.toString(),
    syncReasoningDisclosure
      .toString()
      .split('\n')
      .map((line, index) => (index === 0 ? line : '\t\t' + line))
      .join('\n'),
  );
});
test('补丁可重复应用、精确撤销', () => {
  assert.equal(patchSource(patched), patched);
  assert.equal(patchSource(patched, true), original);
  assert.equal(patchSource(original, true), original);
  assert.equal(patched.split(marker).length - 1, 1);
});
test('压缩构建使用独立锚点并共用同一套注入逻辑', () => {
  assert.equal(layoutOf(minifiedOriginal), 'minified');
  assert.equal(layoutOf(fixtureOriginal), 'readable');
  assert.equal(patchSource(minifiedPatched), minifiedPatched);
  assert.equal(patchSource(minifiedPatched, true), minifiedOriginal);
  assert.equal(patchSource(minifiedOriginal, true), minifiedOriginal);
  assert.equal(minifiedPatched.split(marker).length - 1, 1);
  assert.ok(minifiedPatched.includes('onToggle:toggleUnclamped'));
  assert.ok(minifiedPatched.includes('thinkBody+" dsh-et-body"'));
  assert.ok(minifiedPatched.includes('"data-dsh-et-clamped":autoClamped||void 0'));
  assert.ok(minifiedPatched.includes('"data-dsh-et-closing":autoClosing||void 0,ref:rootRef'));
  assert.ok(minifiedPatched.includes('const { expanded, toggle, setExpanded } = useDisclosure();'));
  assert.ok(minifiedPatched.includes('if (applied && running) setAutoClamped(true);'));
  // 可读构建的输出不受新锚点影响。
  assert.equal(patchSource(fixtureOriginal), fixturePatched);
});
test('压缩构建拒绝残缺锚点', () => {
  const broken = minifiedFixture.replace('onToggle:toggle,', 'onToggle:other,');
  assert.throws(() => patchSource(broken), /未唯一匹配/);
  assert.throws(() => patchSource(minifiedFixture + minifiedFixture), /未唯一匹配/);
});
test('补丁之外的本地改动原样保留', () => {
  const custom = original + '\n// 其他本地修改\n';
  assert.equal(patchSource(patchSource(custom), true), custom);
});
test('接管 0.3.5 的限高补丁并升级到跟随滚动 + 收起动画', () => {
  const helperStart = fixturePatched.indexOf('\t\t' + marker);
  const helperEnd = fixturePatched.indexOf(componentLine, helperStart);
  const helperText = fixturePatched.slice(helperStart, helperEnd);
  const v035Disclosure =
    '\t\t\tconst { expanded, toggle, setExpanded } = useDisclosure();\n' +
    '\t\t\tconst previousRunning = (0, react.useRef)(false);\n' +
    '\t\t\tconst [autoClamped, setAutoClamped] = (0, react.useState)(false);\n' +
    '\t\t\tconst toggleUnclamped = () => {\n' +
    '\t\t\t\tsetAutoClamped(false);\n' +
    '\t\t\t\ttoggle();\n' +
    '\t\t\t};\n' +
    '\t\t\t(0, react.useLayoutEffect)(() => {\n' +
    '\t\t\t\tconst applied = syncReasoningDisclosure(previousRunning, running, setExpanded, readExpandThnkOptions());\n' +
    '\t\t\t\tif (applied) setAutoClamped(running);\n' +
    '\t\t\t}, [running, setExpanded]);\n';
  const v035 = fixtureOriginal
    .replace(componentLine, helperText + componentLine)
    .replace('\t\t\tconst { expanded, toggle } = useDisclosure();\n', v035Disclosure)
    .replace(
      '\t\t\t\t"data-preview": preview || void 0,\n',
      '\t\t\t\t"data-preview": preview || void 0,\n\t\t\t\t"data-dsh-et-clamped": autoClamped || void 0,\n',
    )
    .replace('\n\t\t\t\t\tonToggle: toggle,\n', '\n\t\t\t\t\tonToggle: toggleUnclamped,\n')
    .replace(
      '\t\t\t\tclassName: ReasoningRow_module_css_default.thinkBody,\n',
      '\t\t\t\tclassName: ReasoningRow_module_css_default.thinkBody + " dsh-et-body",\n',
    );
  assert.equal(patchSource(v035, true), fixtureOriginal);
  const upgraded = patchSource(v035);
  assert.ok(upgraded.includes('"data-dsh-et-closing": autoClosing || void 0,'));
  assert.ok(upgraded.includes('requestAnimationFrame(follow)'));
  assert.equal(patchSource(upgraded), upgraded);
  assert.equal(patchSource(upgraded, true), fixtureOriginal);
});
test('接管 0.3.4 及更早的单段补丁并升级到限高版本', () => {
  const legacy = legacyPatch(fixtureOriginal, fixturePatched);
  assert.equal(patchSource(legacy, true), fixtureOriginal);
  const upgraded = patchSource(legacy);
  assert.ok(upgraded.includes('"data-dsh-et-clamped": autoClamped || void 0,'));
  assert.equal(patchSource(upgraded), upgraded);
  assert.equal(patchSource(upgraded, true), fixtureOriginal);
});
test('旧补丁段落被其他代码改动时拒绝覆盖', () => {
  const legacy = legacyPatch(fixtureOriginal, fixturePatched);
  const tampered = legacy.replace(
    disclosureTailText,
    '\t\t\t\t// 其他插件追加\n' + disclosureTailText,
  );
  assert.throws(() => patchSource(tampered, true), /已被修改/);
});
test('未知、重复、残缺锚点拒绝覆盖', () => {
  assert.throws(() => patchSource('其他代码'), /未唯一匹配/);
  assert.throws(() => patchSource(original + original), /未唯一匹配/);
  assert.throws(
    () => patchSource(patched.replace('previousRunning, running, setExpanded', 'changed')),
    /已被修改|未唯一匹配/,
  );
});
test('组件使用布局阶段同步，沿用原有手动开合状态', () => {
  assert.ok(fixturePatched.includes('const { expanded, toggle, setExpanded } = useDisclosure();'));
  assert.ok(fixturePatched.includes('if (applied && running) setAutoClamped(true);'));
  assert.ok(fixturePatched.includes('onToggle: toggleUnclamped,'));
});
test('补丁写入限高、滚动跟随与收起动画所需的标记', () => {
  assert.ok(fixturePatched.includes('ReasoningRow_module_css_default.thinkBody + " dsh-et-body"'));
  assert.ok(fixturePatched.includes('"data-dsh-et-clamped": autoClamped || void 0,'));
  assert.ok(fixturePatched.includes('"data-dsh-et-closing": autoClosing || void 0,'));
  assert.ok(fixturePatched.includes('ref: rootRef,'));
  assert.ok(fixturePatched.includes('requestAnimationFrame(follow)'));
  assert.ok(fixturePatched.includes('cancelAnimationFrame(frame)'));
  assert.ok(fixturePatched.includes('--dsh-et-open-height'));
  assert.ok(fixturePatched.includes('options.collapseAnimation !== false'));
});
test('同步函数报告本次切换是否由自动逻辑执行', () => {
  const previous = { current: false };
  const calls = [];
  const setExpanded = (value) => calls.push(value);
  const options = { autoExpand: true, autoCollapse: true };
  assert.equal(sync(previous, true, setExpanded, options), true);
  assert.equal(sync(previous, true, setExpanded, options), false);
  assert.equal(sync(previous, false, setExpanded, options), true);
  assert.equal(sync(previous, true, setExpanded, { autoExpand: false, autoCollapse: true }), false);
  assert.deepEqual(calls, [true, false]);
});
test('设置归一化补齐限高与动画默认值并校验行数范围', () => {
  assert.deepEqual(normalizeOptions({}), {
    autoExpand: true,
    autoCollapse: true,
    limitHeight: true,
    maxLines: 9,
    collapseAnimation: true,
  });
  assert.throws(() => normalizeOptions({ maxLines: 2 }), /3–60/);
  assert.throws(() => normalizeOptions({ maxLines: 61 }), /3–60/);
  assert.throws(() => normalizeOptions({ maxLines: 9.5 }), /3–60/);
  assert.throws(() => normalizeOptions({ limitHeight: 'yes' }), /布尔值/);
});
test('插件启用时应用，停用时还原，并通知前端热更新', () =>
  lifecycle((state) => {
    state.mount();
    assert.equal(state.read(), patched);
    assert.equal(state.revisions, 1);
    state.unmount();
    assert.equal(state.read(), original);
    assert.equal(state.revisions, 2);
    assert.equal(state.listeners.size, 0);
    assert.deepEqual(state.warnings, []);
  }));
test('同步 graph 回调不会递归写入或重复热更新', () =>
  lifecycle((state) => {
    state.mount();
    state.graph();
    state.graph();
    assert.equal(state.revisions, 1);
    assert.equal(state.read(), patched);
  }));
test('目标稍后加入 graph 时自动应用，不使用轮询', () =>
  lifecycle((state) => {
    state.available(false);
    state.mount();
    assert.equal(state.revisions, 0);
    state.available(true);
    state.graph();
    assert.equal(state.read(), patched);
    state.unmount();
    assert.equal(state.listeners.size, 0);
  }));
for (const version of [
  '0.2.1',
  '0.2.2-rc.5',
  '0.2.3-alpha.4',
  '0.2.9',
  '0.3.0-alpha.2',
  '0.3.0',
  '0.4.0-rc..3',
  '0.4.1-alpha.1.1',
  '0.4.1-alpha.2.1',
  '0.4.1-alpha.3',
  '0.4.1-rc.1',
  '0.4.1',
  '0.4.2',
]) {
  test('不支持的版本激活失败，保留原文件并清理订阅：' + version, () =>
    lifecycle(
      (state) => {
        assert.throws(() => state.mount(), /仅支持/);
        assert.equal(state.read(), original);
        assert.equal(state.listeners.size, 0);
      },
      original,
      version,
    ),
  );
}
for (const version of supportedVersions) {
  test('支持的宿主版本可直接应用与还原：' + version, () =>
    lifecycle(
      (state) => {
        state.mount();
        assert.equal(state.read(), patched);
        state.unmount();
        assert.equal(state.read(), original);
      },
      original,
      version,
    ),
  );
}
for (const version of supportedVersions) {
  test('压缩与可读构建在对应宿主版本上启用与停用：' + version, () =>
    lifecycle(
      (state) => {
        state.mount();
        assert.equal(state.read(), minifiedPatched);
        state.unmount();
        assert.equal(state.read(), minifiedOriginal);
      },
      minifiedOriginal,
      version,
    ),
  );
}
test('目标结构不匹配时不修改文件', () =>
  lifecycle((state) => {
    assert.throws(() => state.mount(), /未唯一匹配/);
    assert.equal(state.read(), 'const unrelated = true;');
    assert.equal(state.listeners.size, 0);
  }, 'const unrelated = true;'));
test('停用保留补丁之外的后续本地改动', () =>
  lifecycle((state) => {
    state.mount();
    state.write(state.read() + '\n// 后续修改\n');
    state.unmount();
    assert.equal(state.read(), original + '\n// 后续修改\n');
  }));
test('补丁内部被他人改过时停用不覆盖，并给出诊断', () =>
  lifecycle((state) => {
    state.mount();
    const changed = state.read().replace('previousRunning, running, setExpanded', 'otherCode');
    state.write(changed);
    state.unmount();
    assert.equal(state.read(), changed);
    assert.equal(state.warnings.length, 1);
  }));
test('后续 graph 更新结构不匹配时记录诊断，不覆盖其他文件', () =>
  lifecycle((state) => {
    state.mount();
    state.write('const changedByOther = true;');
    state.graph();
    assert.equal(state.read(), 'const changedByOther = true;');
    assert.equal(state.warnings.length, 1);
  }));

for (const autoExpand of [false, true])
  for (const autoCollapse of [false, true]) {
    const options = { autoExpand, autoCollapse };
    test('独立开关组合：' + JSON.stringify(options), () => {
      const state = disclosure(false, options);
      state.update(true);
      state.update(false);
      assert.deepEqual(state.calls, [
        ...(autoExpand ? [true] : []),
        ...(autoCollapse ? [false] : []),
      ]);
      assert.ok(!patched.includes('const EXPAND_THNK_OPTIONS = '));
      assert.equal(patchSource(patched), patched);
      assert.equal(patchSource(patched, true), original);
    });
  }
test('关闭结束收起时保留输出结束前的手动状态', () => {
  const state = disclosure(true, { autoCollapse: false });
  state.setExpanded(false);
  state.update(false);
  assert.equal(state.expanded, false);
  assert.deepEqual(state.calls, [true, false]);
});
test('关闭自动展开时，手动展开的正文仍按收起开关执行', () => {
  const state = disclosure(true, { autoExpand: false });
  state.setExpanded(true);
  state.update(false);
  assert.equal(state.expanded, false);
  assert.deepEqual(state.calls, [true, false]);
});
test('Config 默认均开启，五个字段均为真正的 volatile 字段', () => {
  assert.deepEqual(readSettings(Config({})), {
    autoExpand: true,
    autoCollapse: true,
    limitHeight: true,
    maxLines: 9,
    collapseAnimation: true,
  });
  assert.deepEqual(readSettings(Config({ autoExpand: false, autoCollapse: true })), {
    autoExpand: false,
    autoCollapse: true,
    limitHeight: true,
    maxLines: 9,
    collapseAnimation: true,
  });
  assert.equal(readSettings(Config({ limitHeight: false, maxLines: 20 })).maxLines, 20);
  assert.equal(readSettings(Config({ collapseAnimation: false })).collapseAnimation, false);
  assert.throws(() => Config({ autoExpand: 'false' }));
  assert.throws(() => Config({ autoCollapse: 0 }));
  assert.throws(() => Config({ maxLines: 1 }));
});
test('未知字段、空值和错误类型不被当成有效配置', () => {
  assert.throws(() => normalizeOptions({ unknown: true }), /未知设置/);
  assert.throws(() => normalizeOptions({ autoExpand: 'false' }), /布尔值/);
  assert.throws(() => normalizeOptions(null), /对象/);
});
test('连续保存只更新配置，不改写 Chat 文件或触发额外 HMR', () =>
  lifecycle(async (state) => {
    state.mount();
    const before = state.read();
    const result = await state.configure({ autoExpand: false });
    assert.deepEqual(result, {
      autoExpand: false,
      autoCollapse: true,
      limitHeight: true,
      maxLines: 9,
      collapseAnimation: true,
      revision: 1,
    });
    assert.equal(state.read(), before);
    assert.equal(state.revisions, 1);
    await state.configure({ autoCollapse: false });
    state.graph();
    assert.equal(state.read(), before);
    assert.equal(state.revisions, 1);
    await state.configure({ autoExpand: true, autoCollapse: true });
    assert.equal(state.read(), before);
    assert.equal(state.revisions, 1);
    assert.equal(state.settingsListeners.size, 0);
    state.unmount();
    assert.equal(state.read(), original);
    assert.equal(state.settingsListeners.size, 0);
  }));
test('原生设置保留 revision 检查，旧版本写入被拒绝', () =>
  lifecycle(async (state) => {
    state.mount();
    const initial = state.settings.describe()[0];
    await state.configure({ autoExpand: false });
    await assert.rejects(
      state.settings.mutate(
        initial.ns,
        [{ op: 'set', path: ['autoCollapse'], value: false }],
        initial.revision,
      ),
      /冲突/,
    );
    assert.deepEqual(state.settings.describe()[0].value, {
      autoExpand: false,
      autoCollapse: true,
      limitHeight: true,
      maxLines: 9,
      collapseAnimation: true,
    });
    assert.equal(state.settings.describe()[0].revision, 1);
  }));
test('插件不依赖或注册专用配置 Tool', () => {
  assert.deepEqual(inject, ['clientModules', 'settings']);
  assert.ok(!readFileSync(new URL('./index.js', import.meta.url), 'utf8').includes('ctx.tools'));
  assert.ok(
    !readFileSync(new URL('./settings.js', import.meta.url), 'utf8').includes('expand_thnk'),
  );
});

const client = readFileSync(new URL('./client.js', import.meta.url), 'utf8');
const manifest = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const patch = readFileSync(new URL('./cordis.patch.yml', import.meta.url), 'utf8');
const pureFormSource = client.slice(
  client.indexOf('const clampDefaults = '),
  client.indexOf('function SettingsPage('),
);
const form = vm.runInNewContext(
  pureFormSource +
    '\n' +
    readExpandThnkOptions.toString() +
    '\n({createDraft, operations, installRuntimeBridge, readExpandThnkOptions})',
);
test('表单连续编辑保持最初 revision，未触碰字段不丢失', () => {
  const base = {
    autoExpand: true,
    autoCollapse: true,
    limitHeight: true,
    maxLines: 9,
    collapseAnimation: true,
  };
  const first = form.createDraft({ value: base, revision: 4 }, 'autoExpand', false, null);
  const second = form.createDraft({ value: base, revision: 5 }, 'autoCollapse', false, first);
  const third = form.createDraft({ value: base, revision: 6 }, 'maxLines', 20, second);
  assert.equal(third.revision, 4);
  assert.equal(
    JSON.stringify(third.values),
    JSON.stringify({
      autoExpand: false,
      autoCollapse: false,
      limitHeight: true,
      maxLines: 20,
      collapseAnimation: true,
    }),
  );
});
test('表单保存全部字段为同一次原子操作，false 与行数不被遗漏', () => {
  const ops = form.operations({
    autoExpand: false,
    autoCollapse: true,
    limitHeight: false,
    maxLines: 12,
    collapseAnimation: false,
  });
  assert.equal(
    JSON.stringify(ops),
    JSON.stringify([
      { op: 'set', path: ['autoExpand'], value: false },
      { op: 'set', path: ['autoCollapse'], value: true },
      { op: 'set', path: ['limitHeight'], value: false },
      { op: 'set', path: ['collapseAnimation'], value: false },
      { op: 'set', path: ['maxLines'], value: 12 },
    ]),
  );
  assert.throws(
    () =>
      form.operations({
        autoExpand: 'false',
        autoCollapse: true,
        limitHeight: true,
        maxLines: 9,
        collapseAnimation: true,
      }),
    /布尔值/,
  );
  assert.throws(
    () =>
      form.operations({
        autoExpand: true,
        autoCollapse: true,
        limitHeight: true,
        maxLines: 2,
        collapseAnimation: true,
      }),
    /3–60/,
  );
});
test('行数编辑拒绝非整数与越界值', () => {
  const base = {
    autoExpand: true,
    autoCollapse: true,
    limitHeight: true,
    maxLines: 9,
    collapseAnimation: true,
  };
  const snapshot = { value: base, revision: 1 };
  assert.throws(() => form.createDraft(snapshot, 'maxLines', 2, null), /3–60/);
  assert.throws(() => form.createDraft(snapshot, 'maxLines', 9.5, null), /3–60/);
  assert.throws(() => form.createDraft(snapshot, 'unknown', true, null), /无效设置项/);
  assert.equal(form.createDraft(snapshot, 'maxLines', 60, null).values.maxLines, 60);
});
test('详情页注册插槽，保留保存失败、只读、可访问开关行为', () => {
  assert.ok(client.includes("name: 'plugins.bundle.config'"));
  assert.ok(client.includes('key: bundleKey'));
  assert.ok(client.includes('form.mutate(ops, revision)'));
  assert.match(client, /role: 'switch'/);
  assert.match(client, /'aria-checked': values\[field\]/);
  assert.match(client, /role: 'alert'/);
  assert.ok(client.includes('!snapshot.writable'));
  assert.ok(!client.includes("require('@deepseek-ai/"));
  assert.ok(!client.includes('document.body'));
  assert.ok(!client.includes('.rebuilt('));
  assert.ok(!client.includes('.whileServed('));
});
test('包名、patch 行、Client 模块 id 与插槽 key 使用同一标识', () => {
  assert.equal(manifest.name, bundleKey);
  assert.equal(pluginName, 'dsh-expand-think');
  assert.ok(patch.includes('id: dsh-expand-think'));
  assert.ok(patch.includes("name: '" + bundleKey + "'"));
  assert.ok(client.includes("id: '" + bundleKey + "'"));
  assert.ok(client.includes("const bundleKey = '" + bundleKey + "';"));
  assert.ok(client.includes("const namespace = 'dsh-expand-think';"));
});
test('运行时桥接键与补丁读取的键一致', () => {
  assert.equal(String(bridgeKey), 'Symbol(dsh-expand-think/runtime)');
  assert.ok(readExpandThnkOptions.toString().includes("Symbol.for('dsh-expand-think/runtime')"));
  assert.ok(client.includes("Symbol.for('dsh-expand-think/runtime')"));
});
test('读取已接受的浏览器配置，不重载、不复制 profile 状态', () => {
  let snapshot = { status: 'loading', value: undefined };
  const dispose = form.installRuntimeBridge({ getSnapshot: () => snapshot });
  try {
    assert.equal(
      JSON.stringify(form.readExpandThnkOptions()),
      JSON.stringify({ autoExpand: false, autoCollapse: false }),
    );
    snapshot = { status: 'ready', value: { autoExpand: true, autoCollapse: false } };
    assert.equal(JSON.stringify(form.readExpandThnkOptions()), JSON.stringify(snapshot.value));
    snapshot = { status: 'ready', value: { autoExpand: false, autoCollapse: true } };
    assert.equal(JSON.stringify(form.readExpandThnkOptions()), JSON.stringify(snapshot.value));
  } finally {
    dispose();
  }
  assert.equal(
    JSON.stringify(form.readExpandThnkOptions()),
    JSON.stringify({ autoExpand: false, autoCollapse: false }),
  );
});
test('状态桥接读取失败不影响原生 Chat，旧实例清理不删除新实例', () => {
  const old = form.installRuntimeBridge({
    getSnapshot: () => ({ status: 'ready', value: { autoExpand: true, autoCollapse: true } }),
  });
  const latest = form.installRuntimeBridge({
    getSnapshot() {
      throw new Error('连接已结束');
    },
  });
  try {
    old();
    assert.equal(
      JSON.stringify(form.readExpandThnkOptions()),
      JSON.stringify({ autoExpand: false, autoCollapse: false }),
    );
  } finally {
    latest();
    old();
  }
});

test('声明保留旧版本并只额外允许 0.4.0 系列及 0.4.1 的 alpha.1、alpha.2', () => {
  assert.equal(
    plugin.engines.dsh,
    '0.3.0-alpha.1 || 0.3.0-rc.1 || 0.3.0-rc.2 || 0.3.0-rc.3 || 0.3.0-rc.4 || 0.3.0-rc.5 || >=0.4.0-0 <=0.4.0 || 0.4.1-alpha.1 || 0.4.1-alpha.2',
  );
});

function functionEnd(source, start) {
  let depth = 0;
  let quote = null;
  let opened = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (quote !== null) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === '{') {
      depth++;
      opened = true;
      continue;
    }
    if (ch === '}') {
      depth--;
      if (opened && depth === 0) return i + 1;
    }
  }
  return -1;
}

test(
  '真实 Chat 产物保留分段 running 与原生 disclosure setter 语义',
  {
    skip: process.argv[2] ? false : '传入真实 Chat client.js 后执行',
  },
  () => {
    const manifest = JSON.parse(
      readFileSync(resolve(dirname(process.argv[2]), '../package.json'), 'utf8'),
    );
    assert.equal(manifest.name, targetModule);
    assert.ok(satisfies(manifest.version, plugin.engines.dsh, { includePrerelease: true }));
    const layout = layoutOf(original);
    const runningText =
      layout === 'minified' ? 'running:streaming&&i===last' : 'running: streaming && i === last,';
    assert.ok(original.includes(runningText));
    const declaration =
      layout === 'minified'
        ? 'function useDisclosure('
        : '\t\tfunction useDisclosure(version = 0) {';
    // 执行官方 useDisclosure，控制其 state/callback 边界；不挂载 React 或 DOM。
    const begin = original.indexOf(declaration);
    const end = functionEnd(original, begin);
    assert.ok(begin >= 0 && end > begin);
    let state = null;
    const react = {
      useState: () => [
        state,
        (value) => {
          state = typeof value === 'function' ? value(state) : value;
        },
      ],
      useCallback: (callback) => callback,
    };
    const useDisclosure = vm.runInNewContext('(' + original.slice(begin, end) + ')', {
      react,
    });
    const previous = { current: false };
    assert.equal(useDisclosure().expanded, false);
    sync(previous, true, useDisclosure().setExpanded);
    assert.equal(useDisclosure().expanded, true);
    useDisclosure().toggle();
    sync(previous, true, useDisclosure().setExpanded);
    assert.equal(useDisclosure().expanded, false);
    sync(previous, false, useDisclosure().setExpanded);
    sync(previous, true, useDisclosure().setExpanded);
    assert.equal(useDisclosure().expanded, true);
    assert.equal(useDisclosure(1).expanded, false);
    sync(previous, false, useDisclosure(1).setExpanded);
    assert.equal(useDisclosure(1).expanded, false);
    new vm.Script(patched);
    assert.equal(patchSource(patched, true), original);
  },
);

test(
  '真实 Chat 产物上的 Host 生命周期',
  {
    skip: process.argv[2] ? false : '传入真实 Chat client.js 后执行',
  },
  () =>
    lifecycle(
      (state) => {
        state.mount();
        assert.equal(state.read(), patched);
        assert.equal(state.revisions, 1);
        state.graph();
        assert.equal(state.revisions, 1);
        assert.equal(state.read(), patched);
        state.unmount();
        assert.equal(state.read(), original);
        assert.equal(state.listeners.size, 0);
      },
      original,
      artifactVersion,
    ),
);

async function shadowLifecycle(
  run,
  source = original,
  version = supportedVersion,
  { readOnly = false, failRebuild = false } = {},
) {
  const directory = mkdtempSync(resolve(tmpdir(), 'dsh-expand-think-ro-test-'));
  const library = resolve(directory, 'lib');
  mkdirSync(library);
  const manifestPath = resolve(directory, 'package.json');
  const target = resolve(library, 'client.js');
  writeFileSync(manifestPath, JSON.stringify({ name: targetModule, version }));
  writeFileSync(target, source);
  if (readOnly) chmodSync(target, 0o444);
  const listeners = new Set();
  const cleanup = [];
  const warnings = [];
  let revisions = 0;
  const originalMeta = {
    clientPath: target,
    manifestPath,
    external: [],
    immediately: false,
  };
  const record = { meta: originalMeta };
  const table = new Map([[targetModule, record]]);
  const ctx = {
    settings: { configure: () => () => {} },
    clientModules: {
      table,
      clientPath(id) {
        assert.equal(id, targetModule);
        return table.get(id)?.meta.clientPath;
      },
      onGraphChanged(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      rebuilt(id) {
        assert.equal(id, targetModule);
        if (failRebuild) throw new Error('模拟重建失败');
        revisions++;
        for (const listener of listeners) listener();
        return String(revisions);
      },
    },
    effect(setup) {
      cleanup.push(setup());
    },
    logger: {
      warn(message) {
        warnings.push(message);
      },
    },
  };
  const state = {
    directory,
    library,
    target,
    record,
    originalMeta,
    ctx,
    warnings,
    listeners,
    mount: () => apply(ctx),
    unmount: () => {
      for (const dispose of cleanup.splice(0).reverse()) dispose();
    },
    graph: () => {
      for (const listener of listeners) listener();
    },
    reconcileReset: () => {
      record.meta = { ...originalMeta };
      for (const listener of listeners) listener();
    },
    get revisions() {
      return revisions;
    },
  };
  try {
    await run(state);
  } finally {
    state.unmount();
    if (readOnly) {
      try {
        chmodSync(target, 0o644);
      } catch {
        /* ignore */
      }
    }
    rmSync(directory, { recursive: true, force: true });
  }
}

test('宿主暴露模块表时走影子副本，不写入只读原目录并支持停用清理', () =>
  shadowLifecycle(
    (state) => {
      state.mount();
      const shadowPath = state.ctx.clientModules.clientPath(targetModule);
      assert.notEqual(shadowPath, state.target);
      assert.equal(readFileSync(shadowPath, 'utf8'), patched);
      assert.equal(readFileSync(state.target, 'utf8'), original);
      assert.deepEqual(readdirSync(state.library), ['client.js']);
      assert.equal(state.record.meta.manifestPath, state.originalMeta.manifestPath);
      assert.equal(state.revisions, 1);

      // 重入 graph 广播保持幂等，不重复重建。
      state.graph();
      assert.equal(state.revisions, 1);

      // 宿主 reconcile 重置回原路径后，插件自动重新指向影子副本。
      state.reconcileReset();
      assert.equal(state.revisions, 2);
      const reshadowed = state.ctx.clientModules.clientPath(targetModule);
      assert.equal(reshadowed, shadowPath);
      assert.equal(readFileSync(reshadowed, 'utf8'), patched);
      assert.equal(readFileSync(state.target, 'utf8'), original);

      // 停用后恢复原始元数据与路径，并删除影子临时目录。
      state.unmount();
      assert.equal(state.revisions, 3);
      assert.deepEqual(state.record.meta, state.originalMeta);
      assert.equal(state.ctx.clientModules.clientPath(targetModule), state.target);
      assert.equal(existsSync(dirname(shadowPath)), false);
      assert.equal(state.warnings.length, 0);
    },
    original,
    artifactVersion,
    { readOnly: true },
  ));

test('影子副本重建失败时回滚元数据并清理临时目录', () =>
  shadowLifecycle(
    (state) => {
      assert.throws(() => state.mount(), /模拟重建失败/);
      assert.equal(state.record.meta, state.originalMeta);
      assert.equal(state.ctx.clientModules.clientPath(targetModule), state.target);
      assert.equal(readFileSync(state.target, 'utf8'), original);
    },
    original,
    supportedVersion,
    { readOnly: true, failRebuild: true },
  ));

test('影子副本模式同样拒绝白名单外的宿主版本', () =>
  shadowLifecycle(
    (state) => {
      assert.throws(() => state.mount(), /仅支持/);
      assert.equal(state.record.meta, state.originalMeta);
      assert.equal(state.revisions, 0);
    },
    original,
    '9.9.9-unknown',
    { readOnly: true },
  ));

// 直接执行注入到 Chat 的函数，用可控的帧、定时器和 DOM 读写计数验证开销。
function rowRuntime(options = {}) {
  const frames = new Set();
  const timers = new Set();
  const changes = new Set();
  const sizes = new Set();
  const counts = { reads: 0, writes: 0, queries: 0, options: 0 };
  let height = 300,
    top = 0;
  const styles = new Map();
  const body = {
    style: { setProperty: (key, value) => styles.set(key, value) },
    get scrollHeight() {
      counts.reads++;
      return height;
    },
    get clientHeight() {
      counts.reads++;
      return 100;
    },
    get scrollTop() {
      counts.reads++;
      return top;
    },
    set scrollTop(value) {
      counts.writes++;
      top = value;
    },
    addEventListener() {},
    removeEventListener() {},
  };
  const root = {
    querySelector() {
      counts.queries++;
      return body;
    },
  };
  const observer = (set) =>
    class {
      constructor(callback) {
        this.callback = callback;
      }
      observe() {
        set.add(this.callback);
      }
      disconnect() {
        set.delete(this.callback);
      }
    };
  const scope = {
    MutationObserver: observer(changes),
    ResizeObserver: observer(sizes),
    requestAnimationFrame(fn) {
      frames.add(fn);
      return fn;
    },
    cancelAnimationFrame(fn) {
      frames.delete(fn);
    },
    setTimeout(fn, delay) {
      assert.equal(delay, 240);
      timers.add(fn);
      return fn;
    },
    clearTimeout(fn) {
      timers.delete(fn);
    },
    [bridgeKey]: {
      getOptions() {
        counts.options++;
        return normalizeOptions(options);
      },
    },
  };
  const helpers = patched.slice(patched.indexOf('function readExpandThnkOptions('), end);
  const useRow = vm.runInNewContext(helpers + '\nuseExpandThinkRow', scope);
  const slots = [];
  const cleanups = new Map();
  let i,
    effects,
    dirty,
    expanded = false,
    running,
    row;
  const update = (value) => {
    if (value !== expanded) dirty = true;
    expanded = value;
  };
  const react = {
    useRef(value) {
      return (slots[i++] ??= { current: value });
    },
    useState(value) {
      const index = i++;
      slots[index] ??= value;
      return [
        slots[index],
        (next) => {
          if (next !== slots[index]) dirty = true;
          slots[index] = next;
        },
      ];
    },
    useLayoutEffect(fn, deps) {
      const index = i++;
      if (deps && slots[index] && deps.every((v, j) => slots[index][j] === v)) return;
      slots[index] = deps;
      effects.push(() => {
        cleanups.get(index)?.();
        cleanups.set(index, fn());
      });
    },
  };
  const render = (active, visible = true) => {
    running = active;
    let attempts = 0;
    do {
      assert.ok(++attempts < 8);
      dirty = false;
      i = 0;
      effects = [];
      row = useRow(react, running, expanded, update, 240);
      row.rootRef.current = visible ? root : null;
      for (const effect of effects) effect();
    } while (dirty);
  };
  const flush = (set) => {
    for (const fn of [...set]) {
      set.delete(fn);
      fn();
    }
  };
  return {
    render,
    frames,
    timers,
    counts,
    styles,
    changes,
    sizes,
    frame: () => flush(frames),
    tick() {
      flush(timers);
      render(running);
    },
    toggle() {
      row.toggleUnclamped();
      render(running);
    },
    grow(n) {
      height += n;
      for (const fn of changes) fn();
    },
    scroll(y) {
      top = y;
    },
    get top() {
      return top;
    },
    get expanded() {
      return expanded;
    },
    get clamped() {
      return row.autoClamped;
    },
    get closing() {
      return row.autoClosing;
    },
    dispose() {
      for (const cleanup of cleanups.values()) cleanup?.();
    },
  };
}

test('流式思考：空闲 600 帧不轮询，突发更新合并，尊重上滚与回底', () => {
  const r = rowRuntime();
  r.render(true);
  r.frame();
  assert.equal(r.top, 200);
  const initial = { ...r.counts };
  for (let i = 0; i < 600; i++) {
    r.render(true);
    r.frame();
  }
  assert.deepEqual(r.counts, initial);
  assert.equal(initial.options, 1);
  for (let i = 0; i < 100; i++) r.grow(1);
  assert.equal(r.frames.size, 1);
  r.frame();
  assert.equal(r.top, 300);
  assert.equal(r.counts.writes, 2);
  r.scroll(50);
  r.grow(50);
  r.frame();
  assert.equal(r.top, 50);
  r.scroll(350);
  r.grow(100);
  r.frame();
  assert.equal(r.top, 450);
  r.grow(0);
  r.frame();
  assert.equal(r.counts.writes, 3);
  r.grow(1);
  r.dispose();
  assert.equal(r.frames.size + r.changes.size + r.sizes.size, 0);
});

test('收起只改当前正文；动画期间手动重开不被旧定时器关闭', () => {
  const r = rowRuntime();
  r.render(true);
  r.render(false);
  assert.equal(r.styles.get('--dsh-et-open-height'), '100px');
  assert.equal(r.closing, true);
  assert.equal(r.timers.size, 1);
  assert.equal(r.frames.size + r.changes.size + r.sizes.size, 0);
  r.toggle();
  r.tick();
  assert.equal(r.expanded, true);
  assert.equal(r.clamped, false);
  r.toggle();
  r.tick();
  assert.equal(r.expanded, false);
  r.dispose();
});

test('历史行不读配置；重试取消上一次收起，手动折叠不再跟随', () => {
  const r = rowRuntime();
  r.render(false);
  assert.equal(r.counts.options, 0);
  r.render(true);
  r.render(false);
  r.render(true);
  r.tick();
  assert.equal(r.expanded, true);
  assert.equal(r.clamped, true);
  r.toggle();
  r.tick();
  r.render(true);
  assert.equal(r.expanded, false);
  assert.equal(r.frames.size + r.changes.size + r.sizes.size, 0);
  r.dispose();
});

test('关闭动画不量高度；隐藏正文释放监听，重挂后继续跟随', () => {
  const r = rowRuntime({ collapseAnimation: false });
  r.render(true);
  r.render(true, false);
  assert.equal(r.frames.size + r.changes.size + r.sizes.size, 0);
  r.render(true);
  assert.equal(r.changes.size, 1);
  r.render(false);
  assert.equal(r.expanded, false);
  assert.equal(r.counts.reads, 0);
  assert.equal(r.timers.size, 0);
  assert.equal(r.clamped, false);
  r.dispose();
});

test('相同限高设置不重复改写整页样式', () => {
  let writes = 0,
    height;
  const style = {
    getPropertyValue: () => height,
    setProperty(key, value) {
      writes++;
      height = value;
    },
  };
  const syncHeight = vm.runInNewContext(pureFormSource + '\nsyncClampHeight', {
    document: { documentElement: { style } },
  });
  for (let i = 0; i < 100; i++) syncHeight({ maxLines: 9 });
  assert.equal(writes, 1);
  syncHeight({ maxLines: 12 });
  assert.equal(writes, 2);
});

test('输出中手动收起紧接流结束，不重置动画计时；卸载撤销计时', () => {
  const r = rowRuntime();
  r.render(true);
  r.toggle();
  const first = [...r.timers][0];
  r.render(false);
  assert.equal([...r.timers][0], first);
  assert.equal(r.counts.reads, 1);
  r.dispose();
  assert.equal(r.timers.size, 0);
});
