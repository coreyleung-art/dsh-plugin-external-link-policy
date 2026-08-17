window.__ModuleLoader__.load({
  id: "dsh-plugin-external-link-policy",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_react = __toESM(require("react"), 1);
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
var import_dsh_client_ui_primitives2 = require("@deepseek-ai/dsh-client-ui-primitives");
var LEVEL_META = {
  P0: { label: "P0 \u5373\u65F6", desc: "\u5F71\u54CD\u751F\u610F/\u8D44\u91D1/\u5B89\u5168\uFF0C\u7ACB\u5373\u63A8\u9001", color: "var(--dsw-alias-danger)" },
  P1: { label: "P1 \u91CD\u8981", desc: "\u7528\u6237\u5173\u6CE8\u4EA4\u4ED8\uFF0C\u5B9A\u65F6\u63A8\u9001", color: "var(--dsw-alias-warning)" },
  P2: { label: "P2 \u53C2\u8003", desc: "\u6709\u4EF7\u503C\u975E\u7D27\u6025\uFF0C\u6BCF\u65E5\u6C47\u603B", color: "var(--dsw-alias-info)" },
  P3: { label: "P3 \u5185\u90E8", desc: "\u7CFB\u7EDF\u8FD0\u7EF4\uFF0C\u62E6\u622A\u4E0D\u63A8", color: "var(--dsw-alias-label-tertiary)" }
};
function ExternalLinkPolicyPanel() {
  const [stats, setStats] = (0, import_react.useState)(null);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [error, setError] = (0, import_react.useState)(null);
  const [sendLevel, setSendLevel] = (0, import_react.useState)("P1");
  const [sendSource, setSendSource] = (0, import_react.useState)("plugin");
  const [sendText, setSendText] = (0, import_react.useState)("\u63D2\u4EF6\u5192\u70DF\u6D4B\u8BD5\uFF1A\u5916\u94FE\u7B56\u7565\u9762\u677F\u53D1\u9001\u901A\u9053\u9A8C\u8BC1");
  const [sendResult, setSendResult] = (0, import_react.useState)(null);
  const [sending, setSending] = (0, import_react.useState)(false);
  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/external-link-policy/stats");
      const data = await res.json();
      setStats(data);
      setError(data.error ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };
  (0, import_react.useEffect)(() => {
    void load();
  }, []);
  const send = async () => {
    setSending(true);
    setSendResult(null);
    try {
      const res = await fetch("/external-link-policy/send", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ level: sendLevel, source: sendSource, text: sendText })
      });
      const data = await res.json();
      setSendResult(data.ok ? JSON.stringify(data.engine ?? {}) : data.error ?? "failed");
    } catch (e) {
      setSendResult(e instanceof Error ? e.message : String(e));
    } finally {
      setSending(false);
    }
  };
  const totals = stats?.totals;
  const byLevel = stats?.byLevel ?? [];
  return /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 14, padding: "12px 16px" } }, /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" } }, /* @__PURE__ */ import_react.default.createElement("span", { style: { fontSize: 15, fontWeight: 600 } }, "\u5916\u94FE\u5206\u7EA7\u7B56\u7565"), /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives2.Pill, { tone: "info" }, "external-link-policy v0.1"), /* @__PURE__ */ import_react.default.createElement("div", { style: { flex: 1 } }), /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { size: "sm", onClick: () => void load(), disabled: loading }, loading ? "\u52A0\u8F7D\u4E2D\u2026" : "\u5237\u65B0")), error && /* @__PURE__ */ import_react.default.createElement("div", { style: { padding: 8, borderRadius: 6, background: "var(--dsw-alias-danger-weak, rgba(255,80,80,.12))", color: "var(--dsw-alias-danger)", fontSize: 12 } }, "\u26A0 ", error), /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 } }, ["P0", "P1", "P2", "P3"].map((lv) => {
    const meta = LEVEL_META[lv];
    const s = byLevel.find((x) => x.level === lv);
    return /* @__PURE__ */ import_react.default.createElement("div", { key: lv, style: { border: "1px solid var(--dsw-alias-border-l2)", borderRadius: 8, padding: "10px 12px", display: "flex", flexDirection: "column", gap: 4 } }, /* @__PURE__ */ import_react.default.createElement("span", { style: { fontSize: 12, fontWeight: 600, color: meta.color } }, meta.label), /* @__PURE__ */ import_react.default.createElement("span", { style: { fontSize: 20, fontWeight: 700 } }, s ? s.send + s.blocked + s.queued : 0), /* @__PURE__ */ import_react.default.createElement("span", { style: { fontSize: 11, color: "var(--dsw-alias-label-secondary)" } }, "\u53D1 ", s?.send ?? 0, " \xB7 \u62E6 ", s?.blocked ?? 0, " \xB7 \u6C47 ", s?.queued ?? 0), /* @__PURE__ */ import_react.default.createElement("span", { style: { fontSize: 10, color: "var(--dsw-alias-label-tertiary)" } }, meta.desc));
  })), /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "flex", gap: 12, flexWrap: "wrap", fontSize: 12, color: "var(--dsw-alias-label-secondary)" } }, /* @__PURE__ */ import_react.default.createElement("span", null, "\u6295\u9012 ", /* @__PURE__ */ import_react.default.createElement("b", null, totals?.send ?? 0)), /* @__PURE__ */ import_react.default.createElement("span", null, "\u62E6\u622A ", /* @__PURE__ */ import_react.default.createElement("b", null, totals?.blocked ?? 0)), /* @__PURE__ */ import_react.default.createElement("span", null, "\u5165\u6C47 ", /* @__PURE__ */ import_react.default.createElement("b", null, totals?.queued ?? 0)), /* @__PURE__ */ import_react.default.createElement("span", null, "flush ", /* @__PURE__ */ import_react.default.createElement("b", null, totals?.flushed ?? 0)), /* @__PURE__ */ import_react.default.createElement("span", null, "\u9519\u8BEF ", /* @__PURE__ */ import_react.default.createElement("b", null, totals?.errors ?? 0)), /* @__PURE__ */ import_react.default.createElement("span", null, "\u961F\u5217\u5F85\u6C47 ", /* @__PURE__ */ import_react.default.createElement("b", null, stats?.queueCount ?? 0)), /* @__PURE__ */ import_react.default.createElement("span", null, "\u65E5\u5FD7\u6761\u76EE ", /* @__PURE__ */ import_react.default.createElement("b", null, stats?.logEntries ?? 0))), stats?.bySource && Object.keys(stats.bySource).length > 0 && /* @__PURE__ */ import_react.default.createElement("div", null, /* @__PURE__ */ import_react.default.createElement("div", { style: { fontSize: 12, fontWeight: 600, marginBottom: 6 } }, "\u6765\u6E90\u5206\u5E03"), /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" } }, Object.entries(stats.bySource).sort((a, b) => b[1] - a[1]).map(([src, n]) => /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives2.Pill, { key: src }, src, " ", n)))), stats?.channels && Object.keys(stats.channels).length > 0 && /* @__PURE__ */ import_react.default.createElement("div", null, /* @__PURE__ */ import_react.default.createElement("div", { style: { fontSize: 12, fontWeight: 600, marginBottom: 6 } }, "\u901A\u9053\u72B6\u6001"), Object.entries(stats.channels).map(([name, meta]) => /* @__PURE__ */ import_react.default.createElement("div", { key: name, style: { display: "flex", gap: 8, alignItems: "center", fontSize: 12, padding: "4px 0" } }, /* @__PURE__ */ import_react.default.createElement("span", { style: { fontWeight: 600 } }, name), /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives2.Pill, { tone: meta.status === "bound" || meta.status === "ok" ? "success" : "warn" }, meta.status ?? "unknown"), meta.app_id && /* @__PURE__ */ import_react.default.createElement("span", { style: { color: "var(--dsw-alias-label-tertiary)", fontSize: 11 } }, meta.app_id.slice(0, 12), "\u2026"), meta.bound_at && /* @__PURE__ */ import_react.default.createElement("span", { style: { color: "var(--dsw-alias-label-tertiary)", fontSize: 11 } }, meta.bound_at)))), /* @__PURE__ */ import_react.default.createElement("div", { style: { border: "1px solid var(--dsw-alias-border-l2)", borderRadius: 8, padding: 12, display: "flex", flexDirection: "column", gap: 8 } }, /* @__PURE__ */ import_react.default.createElement("div", { style: { fontSize: 12, fontWeight: 600 } }, "channel.send \u8584\u58F3\uFF08\u590D\u7528\u5F15\u64CE 8790/send\uFF09"), /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" } }, /* @__PURE__ */ import_react.default.createElement("select", { value: sendLevel, onChange: (e) => setSendLevel(e.target.value), style: { fontSize: 12, padding: "4px 6px", background: "var(--dsw-alias-fill-l2)", color: "var(--dsw-alias-label-primary)", border: "1px solid var(--dsw-alias-border-l2)", borderRadius: 6 } }, ["P0", "P1", "P2", "P3"].map((lv) => /* @__PURE__ */ import_react.default.createElement("option", { key: lv, value: lv }, lv))), /* @__PURE__ */ import_react.default.createElement("input", { value: sendSource, onChange: (e) => setSendSource(e.target.value), placeholder: "source", style: { fontSize: 12, padding: "4px 6px", background: "var(--dsw-alias-fill-l2)", color: "var(--dsw-alias-label-primary)", border: "1px solid var(--dsw-alias-border-l2)", borderRadius: 6, width: 110 } }), /* @__PURE__ */ import_react.default.createElement("input", { value: sendText, onChange: (e) => setSendText(e.target.value), placeholder: "\u6D88\u606F\u5185\u5BB9", style: { fontSize: 12, padding: "4px 6px", background: "var(--dsw-alias-fill-l2)", color: "var(--dsw-alias-label-primary)", border: "1px solid var(--dsw-alias-border-l2)", borderRadius: 6, flex: 1, minWidth: 160 } }), /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { size: "sm", tone: sendLevel === "P3" ? "danger" : "primary", disabled: sending || sendLevel === "P3", onClick: () => void send() }, sending ? "\u53D1\u9001\u4E2D\u2026" : "\u53D1\u9001")), /* @__PURE__ */ import_react.default.createElement("div", { style: { fontSize: 10, color: "var(--dsw-alias-label-tertiary)" } }, "P3 \u4E3A\u5185\u90E8\u7EA7\u9ED8\u8BA4\u62E6\u622A\uFF0C\u7981\u53D1\uFF1B\u53D1\u9001\u8D70\u5F15\u64CE\u5206\u7EA7\uFF08\u663E\u5F0F level \u2192 \u6765\u6E90\u63A8\u65AD \u2192 \u9ED8\u8BA4 P2\uFF09"), sendResult && /* @__PURE__ */ import_react.default.createElement("div", { style: { fontSize: 11, padding: 6, borderRadius: 6, background: "var(--dsw-alias-fill-l2)", wordBreak: "break-all", fontFamily: "monospace" } }, sendResult)));
}
function ExternalLinkSection({ close }) {
  return /* @__PURE__ */ import_react.default.createElement(ExternalLinkPolicyPanel, null);
}
var inject = ["slots", "locale"];
function apply(ctx) {
  ctx.slots.inject(
    "settings.section",
    () => ctx.slots.register(
      {
        name: "settings.section",
        id: "external-link-policy",
        order: 40,
        label: "\u5916\u94FE\u7B56\u7565"
      },
      ExternalLinkSection
    )
  );
  ctx.effect(() => {
    return () => {
    };
  }, "external-link-policy: section");
}

    return module.exports;
  }
});
