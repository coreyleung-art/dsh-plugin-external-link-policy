import React, { useEffect, useState } from 'react';
import { Button } from '@deepseek-ai/dsh-client-ui-primitives';
import { Pill } from '@deepseek-ai/dsh-client-ui-primitives';

// ---------------------------------------------------------------------------
// 类型：与 node 端 wire 格式一致
// ---------------------------------------------------------------------------

interface LevelStat {
  level: string;
  send: number;
  blocked: number;
  queued: number;
  lastTs?: string;
}

interface StatsResponse {
  ok: boolean;
  totals?: { send: number; blocked: number; queued: number; flushed: number; errors: number };
  byLevel?: LevelStat[];
  bySource?: Record<string, number>;
  channels?: Record<string, { status?: string; bound_at?: string; app_id?: string }>;
  queueCount?: number;
  logEntries?: number;
  error?: string;
}

const LEVEL_META: Record<string, { label: string; desc: string; color: string }> = {
  P0: { label: 'P0 即时', desc: '影响生意/资金/安全，立即推送', color: 'var(--dsw-alias-danger)' },
  P1: { label: 'P1 重要', desc: '用户关注交付，定时推送', color: 'var(--dsw-alias-warning)' },
  P2: { label: 'P2 参考', desc: '有价值非紧急，每日汇总', color: 'var(--dsw-alias-info)' },
  P3: { label: 'P3 内部', desc: '系统运维，拦截不推', color: 'var(--dsw-alias-label-tertiary)' },
};

// ---------------------------------------------------------------------------
// 面板：外链分级策略管理
// ---------------------------------------------------------------------------

function ExternalLinkPolicyPanel() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sendLevel, setSendLevel] = useState('P1');
  const [sendSource, setSendSource] = useState('plugin');
  const [sendText, setSendText] = useState('插件冒烟测试：外链策略面板发送通道验证');
  const [sendResult, setSendResult] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/external-link-policy/stats');
      const data = (await res.json()) as StatsResponse;
      setStats(data);
      setError(data.error ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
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
      const data = (await res.json()) as { ok: boolean; engine?: { ok?: boolean; errmsg?: string }; error?: string };
      setSendResult(data.ok ? JSON.stringify(data.engine ?? {}) : (data.error ?? 'failed'));
    } catch (e) {
      setSendResult(e instanceof Error ? e.message : String(e));
    } finally {
      setSending(false);
    }
  };

  const totals = stats?.totals;
  const byLevel = stats?.byLevel ?? [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '12px 16px' }}>
      {/* 头部 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 15, fontWeight: 600 }}>外链分级策略</span>
        <Pill tone="info">external-link-policy v0.1</Pill>
        <div style={{ flex: 1 }} />
        <Button size="sm" onClick={() => void load()} disabled={loading}>
          {loading ? '加载中…' : '刷新'}
        </Button>
      </div>

      {error && (
        <div style={{ padding: 8, borderRadius: 6, background: 'var(--dsw-alias-danger-weak, rgba(255,80,80,.12))', color: 'var(--dsw-alias-danger)', fontSize: 12 }}>
          ⚠ {error}
        </div>
      )}

      {/* 分级总览 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
        {(['P0', 'P1', 'P2', 'P3'] as const).map((lv) => {
          const meta = LEVEL_META[lv];
          const s = byLevel.find((x) => x.level === lv);
          return (
            <div key={lv} style={{ border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 8, padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: meta.color }}>{meta.label}</span>
              <span style={{ fontSize: 20, fontWeight: 700 }}>{s ? s.send + s.blocked + s.queued : 0}</span>
              <span style={{ fontSize: 11, color: 'var(--dsw-alias-label-secondary)' }}>
                发 {s?.send ?? 0} · 拦 {s?.blocked ?? 0} · 汇 {s?.queued ?? 0}
              </span>
              <span style={{ fontSize: 10, color: 'var(--dsw-alias-label-tertiary)' }}>{meta.desc}</span>
            </div>
          );
        })}
      </div>

      {/* 总计行 */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 12, color: 'var(--dsw-alias-label-secondary)' }}>
        <span>投递 <b>{totals?.send ?? 0}</b></span>
        <span>拦截 <b>{totals?.blocked ?? 0}</b></span>
        <span>入汇 <b>{totals?.queued ?? 0}</b></span>
        <span>flush <b>{totals?.flushed ?? 0}</b></span>
        <span>错误 <b>{totals?.errors ?? 0}</b></span>
        <span>队列待汇 <b>{stats?.queueCount ?? 0}</b></span>
        <span>日志条目 <b>{stats?.logEntries ?? 0}</b></span>
      </div>

      {/* 来源分布 */}
      {stats?.bySource && Object.keys(stats.bySource).length > 0 && (
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>来源分布</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {Object.entries(stats.bySource).sort((a, b) => b[1] - a[1]).map(([src, n]) => (
              <Pill key={src}>{src} {n}</Pill>
            ))}
          </div>
        </div>
      )}

      {/* 通道状态 */}
      {stats?.channels && Object.keys(stats.channels).length > 0 && (
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>通道状态</div>
          {Object.entries(stats.channels).map(([name, meta]) => (
            <div key={name} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12, padding: '4px 0' }}>
              <span style={{ fontWeight: 600 }}>{name}</span>
              <Pill tone={(meta.status === 'bound' || meta.status === 'ok') ? 'success' : 'warn'}>{meta.status ?? 'unknown'}</Pill>
              {meta.app_id && <span style={{ color: 'var(--dsw-alias-label-tertiary)', fontSize: 11 }}>{meta.app_id.slice(0, 12)}…</span>}
              {meta.bound_at && <span style={{ color: 'var(--dsw-alias-label-tertiary)', fontSize: 11 }}>{meta.bound_at}</span>}
            </div>
          ))}
        </div>
      )}

      {/* 发送测试（薄壳 → 引擎） */}
      <div style={{ border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 8, padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>channel.send 薄壳（复用引擎 8790/send）</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select value={sendLevel} onChange={(e) => setSendLevel(e.target.value)} style={{ fontSize: 12, padding: '4px 6px', background: 'var(--dsw-alias-fill-l2)', color: 'var(--dsw-alias-label-primary)', border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 6 }}>
            {['P0', 'P1', 'P2', 'P3'].map((lv) => <option key={lv} value={lv}>{lv}</option>)}
          </select>
          <input value={sendSource} onChange={(e) => setSendSource(e.target.value)} placeholder="source" style={{ fontSize: 12, padding: '4px 6px', background: 'var(--dsw-alias-fill-l2)', color: 'var(--dsw-alias-label-primary)', border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 6, width: 110 }} />
          <input value={sendText} onChange={(e) => setSendText(e.target.value)} placeholder="消息内容" style={{ fontSize: 12, padding: '4px 6px', background: 'var(--dsw-alias-fill-l2)', color: 'var(--dsw-alias-label-primary)', border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 6, flex: 1, minWidth: 160 }} />
          <Button size="sm" tone={sendLevel === 'P3' ? 'danger' : 'primary'} disabled={sending || sendLevel === 'P3'} onClick={() => void send()}>
            {sending ? '发送中…' : '发送'}
          </Button>
        </div>
        <div style={{ fontSize: 10, color: 'var(--dsw-alias-label-tertiary)' }}>
          P3 为内部级默认拦截，禁发；发送走引擎分级（显式 level → 来源推断 → 默认 P2）
        </div>
        {sendResult && (
          <div style={{ fontSize: 11, padding: 6, borderRadius: 6, background: 'var(--dsw-alias-fill-l2)', wordBreak: 'break-all', fontFamily: 'monospace' }}>
            {sendResult}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 设置页签组件（settings.section：从设置弹窗导航进入）
// ---------------------------------------------------------------------------

function ExternalLinkSection({ close }: { close?: () => void }) {
  return <ExternalLinkPolicyPanel />;
}

// ---------------------------------------------------------------------------
// 插件主体：注册 settings.section 入口
// ---------------------------------------------------------------------------

const inject = ['slots', 'locale'];

function apply(ctx: { slots: any; effect: any }) {
  ctx.slots.inject('settings.section', () =>
    ctx.slots.register(
      {
        name: 'settings.section',
        id: 'external-link-policy',
        order: 40,
        label: '外链策略',
      },
      ExternalLinkSection,
    ),
  );
  ctx.effect(() => {
    return () => {};
  }, 'external-link-policy: section');
}

export { apply, inject };

