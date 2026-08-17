import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import { Button } from '@deepseek-ai/dsh-client-ui-primitives';
import { Pill } from '@deepseek-ai/dsh-client-ui-primitives';
const LEVEL_META = {
    P0: { label: 'P0 即时', desc: '影响生意/资金/安全，立即推送', color: 'var(--dsw-alias-danger)' },
    P1: { label: 'P1 重要', desc: '用户关注交付，定时推送', color: 'var(--dsw-alias-warning)' },
    P2: { label: 'P2 参考', desc: '有价值非紧急，每日汇总', color: 'var(--dsw-alias-info)' },
    P3: { label: 'P3 内部', desc: '系统运维，拦截不推', color: 'var(--dsw-alias-label-tertiary)' },
};
// ---------------------------------------------------------------------------
// 面板：外链分级策略管理
// ---------------------------------------------------------------------------
export default function ExternalLinkPolicyPanel() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [sendLevel, setSendLevel] = useState('P1');
    const [sendSource, setSendSource] = useState('plugin');
    const [sendText, setSendText] = useState('插件冒烟测试：外链策略面板发送通道验证');
    const [sendResult, setSendResult] = useState(null);
    const [sending, setSending] = useState(false);
    const load = async () => {
        setLoading(true);
        try {
            const res = await fetch('/external-link-policy/stats');
            const data = (await res.json());
            setStats(data);
            setError(data.error ?? null);
        }
        catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => { void load(); }, []);
    const send = async () => {
        setSending(true);
        setSendResult(null);
        try {
            const res = await fetch('/external-link-policy/send', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ level: sendLevel, source: sendSource, text: sendText }),
            });
            const data = (await res.json());
            setSendResult(data.ok ? JSON.stringify(data.engine ?? {}) : (data.error ?? 'failed'));
        }
        catch (e) {
            setSendResult(e instanceof Error ? e.message : String(e));
        }
        finally {
            setSending(false);
        }
    };
    const totals = stats?.totals;
    const byLevel = stats?.byLevel ?? [];
    return (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', gap: 14, padding: '12px 16px' }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }, children: [_jsx("span", { style: { fontSize: 15, fontWeight: 600 }, children: "\u5916\u94FE\u5206\u7EA7\u7B56\u7565" }), _jsx(Pill, { tone: "info", children: "external-link-policy v0.1" }), _jsx("div", { style: { flex: 1 } }), _jsx(Button, { size: "sm", onClick: () => void load(), disabled: loading, children: loading ? '加载中…' : '刷新' })] }), error && (_jsxs("div", { style: { padding: 8, borderRadius: 6, background: 'var(--dsw-alias-danger-weak, rgba(255,80,80,.12))', color: 'var(--dsw-alias-danger)', fontSize: 12 }, children: ["\u26A0 ", error] })), _jsx("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }, children: ['P0', 'P1', 'P2', 'P3'].map((lv) => {
                    const meta = LEVEL_META[lv];
                    const s = byLevel.find((x) => x.level === lv);
                    return (_jsxs("div", { style: { border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 8, padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 4 }, children: [_jsx("span", { style: { fontSize: 12, fontWeight: 600, color: meta.color }, children: meta.label }), _jsx("span", { style: { fontSize: 20, fontWeight: 700 }, children: s ? s.send + s.blocked + s.queued : 0 }), _jsxs("span", { style: { fontSize: 11, color: 'var(--dsw-alias-label-secondary)' }, children: ["\u53D1 ", s?.send ?? 0, " \u00B7 \u62E6 ", s?.blocked ?? 0, " \u00B7 \u6C47 ", s?.queued ?? 0] }), _jsx("span", { style: { fontSize: 10, color: 'var(--dsw-alias-label-tertiary)' }, children: meta.desc })] }, lv));
                }) }), _jsxs("div", { style: { display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 12, color: 'var(--dsw-alias-label-secondary)' }, children: [_jsxs("span", { children: ["\u6295\u9012 ", _jsx("b", { children: totals?.send ?? 0 })] }), _jsxs("span", { children: ["\u62E6\u622A ", _jsx("b", { children: totals?.blocked ?? 0 })] }), _jsxs("span", { children: ["\u5165\u6C47 ", _jsx("b", { children: totals?.queued ?? 0 })] }), _jsxs("span", { children: ["flush ", _jsx("b", { children: totals?.flushed ?? 0 })] }), _jsxs("span", { children: ["\u9519\u8BEF ", _jsx("b", { children: totals?.errors ?? 0 })] }), _jsxs("span", { children: ["\u961F\u5217\u5F85\u6C47 ", _jsx("b", { children: stats?.queueCount ?? 0 })] }), _jsxs("span", { children: ["\u65E5\u5FD7\u6761\u76EE ", _jsx("b", { children: stats?.logEntries ?? 0 })] })] }), stats?.bySource && Object.keys(stats.bySource).length > 0 && (_jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 600, marginBottom: 6 }, children: "\u6765\u6E90\u5206\u5E03" }), _jsx("div", { style: { display: 'flex', gap: 6, flexWrap: 'wrap' }, children: Object.entries(stats.bySource).sort((a, b) => b[1] - a[1]).map(([src, n]) => (_jsxs(Pill, { children: [src, " ", n] }, src))) })] })), stats?.channels && Object.keys(stats.channels).length > 0 && (_jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 600, marginBottom: 6 }, children: "\u901A\u9053\u72B6\u6001" }), Object.entries(stats.channels).map(([name, meta]) => (_jsxs("div", { style: { display: 'flex', gap: 8, alignItems: 'center', fontSize: 12, padding: '4px 0' }, children: [_jsx("span", { style: { fontWeight: 600 }, children: name }), _jsx(Pill, { tone: (meta.status === 'bound' || meta.status === 'ok') ? 'success' : 'warn', children: meta.status ?? 'unknown' }), meta.app_id && _jsxs("span", { style: { color: 'var(--dsw-alias-label-tertiary)', fontSize: 11 }, children: [meta.app_id.slice(0, 12), "\u2026"] }), meta.bound_at && _jsx("span", { style: { color: 'var(--dsw-alias-label-tertiary)', fontSize: 11 }, children: meta.bound_at })] }, name)))] })), _jsxs("div", { style: { border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 8, padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }, children: [_jsx("div", { style: { fontSize: 12, fontWeight: 600 }, children: "channel.send \u8584\u58F3\uFF08\u590D\u7528\u5F15\u64CE 8790/send\uFF09" }), _jsxs("div", { style: { display: 'flex', gap: 8, flexWrap: 'wrap' }, children: [_jsx("select", { value: sendLevel, onChange: (e) => setSendLevel(e.target.value), style: { fontSize: 12, padding: '4px 6px', background: 'var(--dsw-alias-fill-l2)', color: 'var(--dsw-alias-label-primary)', border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 6 }, children: ['P0', 'P1', 'P2', 'P3'].map((lv) => _jsx("option", { value: lv, children: lv }, lv)) }), _jsx("input", { value: sendSource, onChange: (e) => setSendSource(e.target.value), placeholder: "source", style: { fontSize: 12, padding: '4px 6px', background: 'var(--dsw-alias-fill-l2)', color: 'var(--dsw-alias-label-primary)', border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 6, width: 110 } }), _jsx("input", { value: sendText, onChange: (e) => setSendText(e.target.value), placeholder: "\u6D88\u606F\u5185\u5BB9", style: { fontSize: 12, padding: '4px 6px', background: 'var(--dsw-alias-fill-l2)', color: 'var(--dsw-alias-label-primary)', border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 6, flex: 1, minWidth: 160 } }), _jsx(Button, { size: "sm", tone: sendLevel === 'P3' ? 'danger' : 'primary', disabled: sending || sendLevel === 'P3', onClick: () => void send(), children: sending ? '发送中…' : '发送' })] }), _jsx("div", { style: { fontSize: 10, color: 'var(--dsw-alias-label-tertiary)' }, children: "P3 \u4E3A\u5185\u90E8\u7EA7\u9ED8\u8BA4\u62E6\u622A\uFF0C\u7981\u53D1\uFF1B\u53D1\u9001\u8D70\u5F15\u64CE\u5206\u7EA7\uFF08\u663E\u5F0F level \u2192 \u6765\u6E90\u63A8\u65AD \u2192 \u9ED8\u8BA4 P2\uFF09" }), sendResult && (_jsx("div", { style: { fontSize: 11, padding: 6, borderRadius: 6, background: 'var(--dsw-alias-fill-l2)', wordBreak: 'break-all', fontFamily: 'monospace' }, children: sendResult }))] })] }));
}
