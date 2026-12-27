import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import * as Vue from "vue";
import { SeeYouUIResolver } from "see-u-ui/resolver";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (file) => readFileSync(join(root, file), "utf8");
const files = (dir) => readdirSync(join(root, dir), { recursive: true });
const css = read("dist/index.css");
const esm = read("dist/index.js");
const umd = read("dist/index.umd.cjs");

// Mount the UMD command API with a minimal host so a native callback cannot
// silently resolve the promise before the user acts on the H5 modal.
let nativeCalls = 0;
let modalProps;
const browser = {
  Vue: {
    ...Vue,
    createApp: ({ render }) => ({ mount() { modalProps = render().props; } }),
  },
  Promise,
  uni: { showModal(options) { nativeCalls++; options.success({ confirm: false }); } },
  document: { createElement: () => ({}), body: { appendChild() {} } },
};
runInNewContext(umd, browser, { filename: "index.umd.cjs" });
const pending = browser.SeeYouUI.modal.confirm("Continue?");
assert.equal(nativeCalls, 0, "H5 modal must not call uni.showModal");
assert.equal(modalProps?.show, true, "H5 modal should be visible");
assert.equal(await Promise.race([pending, Promise.resolve("waiting")]), "waiting");
modalProps.onOnConfirm();
modalProps["onUpdate:show"](false);
assert.deepEqual({ ...(await pending) }, { confirm: true, cancel: false });

// Exercise the published H5 bundle, including per-app overrides and lazy demo boundaries.
const { createI18n } = browser.SeeYouUI;
const english = createI18n({ locale: "en", messages: { en: { confirm: "Continue" } } });
const defaults = createI18n({ locale: "zh-CN" });
const keys = Object.keys(defaults.getMessages()).sort();
assert.deepEqual(Object.keys(english.getMessages()).sort(), keys);
assert.equal(english.t("confirm"), "Continue");
assert.equal(defaults.t("confirm"), "确定");
assert.equal(defaults.t("billCard.overdue", { count: 3 }), "已逾期 3 天");
assert.equal(english.t("billCard.overdue", { count: 3 }), "3 day(s) overdue");
defaults.setLocale("en");
assert.equal(defaults.t("confirm"), "OK");
assert.equal(defaults.t("calendar.week.sunday"), "Su");
defaults.setLocale("fr");
assert.equal(defaults.t("approvalCard.approve"), "同意");
assert.equal(english.t("button.demo.type"), "button.demo.type");
for (const file of ["locale/defineMessages.ts", "locale/builtins.ts", "utils/shared/define-meta.mjs", "utils/shared/define-meta.d.mts"]) {
  assert.ok(read("src/" + file).length, file);
}

for (const [format, bundle] of [["ESM", esm], ["UMD", umd]]) {
  assert.ok(bundle.includes("see-parse__rich--h5"), `${format} missing H5 rich text`);
  assert.ok(!bundle.includes("see-parse__rich--native"), `${format} includes native rich text`);
}
assert.ok(read("src/components/see-modal/index.ts").includes("uni.showModal("), "Keep the native source fallback");

// The theme must work outside component scope, including the system dark-mode rule.
const frames = css.match(/@keyframes\s+see-skeleton-loading-shimmer\S*/g) ?? [];
assert.equal(frames.length, 1, "Expected one global shimmer animation");
assert.equal(frames[0], "@keyframes see-skeleton-loading-shimmer");
assert.equal(css.match(/:root,\s*page\s*\{/g)?.length, 2, "Default and system dark roots");
for (const selector of ["see-theme-light", "see-theme-dark", "see-skeleton-loading"]) {
  assert.equal(css.match(new RegExp("\\." + selector + "\\s*\\{", "g"))?.length, 1, selector);
}

function same(expected, actual, label) {
  const want = new Set(expected);
  const got = new Set(actual);
  for (const item of want) assert.ok(got.has(item), `Missing ${label}: ${item}`);
  for (const item of got) assert.ok(want.has(item), `Unexpected ${label}: ${item}`);
}

const source = files("src").filter((p) => /\.(ts|vue)$/.test(p) && !p.endsWith(".d.ts"));
const declarations = files("dist").filter((p) => p.endsWith(".d.ts"));
same(source.map((p) => p.replace(/\.ts$/, "") + ".d.ts"), declarations, "declarations");

// Follow barrel re-exports in both source and declarations. Preserve aliases and type-only names.
function exportsOf(file, extension) {
  const result = [];
  const pattern = /^export\s+(type\s+)?(\*|\{[^}]*\})(?:\s+from\s+["']([^"']+)["'])?/gm;
  for (const [, type, block, from] of read(file).matchAll(pattern)) {
    if (block === "*") {
      const names = exportsOf(join(dirname(file), from + extension), extension);
      result.push(...names.filter((n) => n !== "default"));
    } else {
      for (const item of block.slice(1, -1).split(",")) {
        if (item.trim()) result.push((type ? "type " : "") + item.trim().split(/\s+as\s+/).at(-1));
      }
    }
  }
  return result;
}

const names = exportsOf("src/index.ts", ".ts");
const runtime = names.filter((name) => !name.startsWith("type "));
same(names, exportsOf("dist/index.d.ts", ".d.ts"), "public declarations");
same(runtime, exportsOf("dist/index.js", ".js"), "ES module exports");
same(runtime, [...umd.matchAll(/^\s*exports\d*\.(\w+)\s*=/gm)].map((m) => m[1]), "UMD exports");

const componentPaths = source.filter((p) => p.endsWith(".vue"));
const components = componentPaths.map((p) => read(join("src", p)));
const componentNames = components.map((s) => s.match(/defineOptions\(\{\s*name:\s*["']([^"']+)/)?.[1]);
same(componentNames, runtime.filter((name) => /^See[A-Z]/.test(name)), "component exports");
assert.equal(read("dist/resolver.d.cts"), read("dist/resolver.d.ts"));
const require = createRequire(import.meta.url);
for (const resolver of [SeeYouUIResolver(), require("see-u-ui/resolver").SeeYouUIResolver()]) {
  componentNames.forEach((name, i) => {
    const from = "see-u-ui/src/" + componentPaths[i].replaceAll("\\", "/");
    assert.deepEqual(resolver.resolve(name), { from }, name);
    assert.equal(require.resolve(from), join(root, "src", componentPaths[i]));
  });
}
const scopes = new Set(esm.match(/data-v-[\da-f]+/g));
assert.equal(scopes.size, components.filter((s) => /<style[^>]*\bscoped\b/.test(s)).length);
same(scopes, css.match(/data-v-[\da-f]+/g), "scoped styles");
console.log(`Verified ${components.length} components, ${declarations.length} declarations, ${runtime.length} exports, ${keys.length} bilingual keys, one global theme.`);
