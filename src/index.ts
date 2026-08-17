import { Context } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { WebServer } from '@deepseek-ai/dsh-host-webserver';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

declare module '@deepseek-ai/cordis' {
  interface Context {
    webServer: WebServer;
  }
}

export const name = 'external-link-policy';
// webServer 是弱依赖：headless/TUI profile 没有该服务时不阻塞启动
export const inject: string[] = [];

export interface Config {
  /** 投递日志（append-only JSONL） */
  logFile: string;
  /** P2 汇总队列 */
  queueFile: string;
  /** 通道状态文件 */
  channelsFile: string;
  /** send 端点认证 token（可选，空=不校验；非空时要求 X-Auth-Token 头匹配，防公网暴露滥用） */
  sendToken?: string;
}

export const Config: z<Config> = z.object({
  logFile: z.string().default('~/.dsh/external-link.log'),
  queueFile: z.string().default('~/.dsh/p2-digest-queue.jsonl'),
  channelsFile: z.string().default('~/.dsh/channels.json'),
  sendToken: z.string().required(false),
});

function expand(p: string): string {
  return p.startsWith('~') ? join(homedir(), p.slice(1)) : p;
}

function json(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(payload);
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

// ---------- 数据解析：external-link.log（append-only JSONL） ----------
interface LogEntry {
  ts?: string;
  type?: string;
  level?: string;
  levelBy?: string;
  source?: string;
  reason?: string;
  textPreview?: string;
  ok?: boolean;
  count?: number;
  action?: string;
  errmsg?: string;
  channel?: string;
  target?: string;
}

function parseLog(file: string): LogEntry[] {
  if (!existsSync(file)) return [];
  const raw = readFileSync(file, 'utf8');
  const out: LogEntry[] = [];
  for (const line of raw.split('\n')) {
    const t = line.trim();
    if (!t) continue;
    try { out.push(JSON.parse(t)); } catch { /* skip malformed */ }
  }
  return out;
}

function parseQueue(file: string): unknown[] {
  if (!existsSync(file)) return [];
  const raw = readFileSync(file, 'utf8');
  const out: unknown[] = [];
  for (const line of raw.split('\n')) {
    const t = line.trim();
    if (!t) continue;
    try { out.push(JSON.parse(t)); } catch { /* skip */ }
  }
  return out;
}

function readChannels(file: string): Record<string, unknown> {
  if (!existsSync(file)) return {};
  try { return (JSON.parse(readFileSync(file, 'utf8')).channels) || {}; } catch { return {}; }
}

export function apply(ctx: Context, config: Config) {
  const logFile = expand(config.logFile);
  const queueFile = expand(config.queueFile);
  const channelsFile = expand(config.channelsFile);

  const registerRoutes = () => {
    const ws = ctx.get('webServer', false);
    if (ws === undefined) return () => {};
    return ws.register({
      kind: 'prefix',
      path: '/external-link-policy',
      handler: async (req, res) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        try {
          // 统计：解析日志 → 按级别/来源聚合（契约 §四 8 项指标）
          if (url.pathname === '/external-link-policy/stats') {
            const entries = parseLog(logFile);
            const totals = { send: 0, blocked: 0, queued: 0, flushed: 0, errors: 0, failed: 0, dedup: 0 };
            const byLevelMap = new Map<string, { level: string; send: number; blocked: number; queued: number; failed: number; lastTs?: string }>();
            const bySource: Record<string, number> = {};
            for (const e of entries) {
              const t = e.type || '?';
              if (t === 'send') {
                totals.send++;
                if (e.ok === false) totals.failed++;
              } else if (t === 'block') {
                totals.blocked++;
                if ((e.reason || '').includes('重复')) totals.dedup++;
              } else if (t === 'digest-queued') totals.queued++;
              else if (t === 'digest-flush') totals.flushed++;
              else if (t === 'error') totals.errors++;
              const lv = (e.level || '?').toUpperCase();
              let stat = byLevelMap.get(lv);
              if (!stat) { stat = { level: lv, send: 0, blocked: 0, queued: 0, failed: 0 }; byLevelMap.set(lv, stat); }
              if (t === 'send') { stat.send++; if (e.ok === false) stat.failed++; }
              else if (t === 'block') stat.blocked++;
              else if (t === 'digest-queued') stat.queued++;
              if (e.ts && (!stat.lastTs || e.ts > stat.lastTs)) stat.lastTs = e.ts;
              const src = (e.source || 'unknown').toLowerCase();
              bySource[src] = (bySource[src] || 0) + 1;
            }
            const byLevel = [...byLevelMap.values()].sort((a, b) => a.level.localeCompare(b.level));
            const channels = readChannels(channelsFile);
            const queue = parseQueue(queueFile);
            json(res, 200, {
              ok: true,
              totals, byLevel, bySource,
              channels,
              queueCount: queue.length,
              logEntries: entries.length,
            });
            return;
          }

          // 通道状态
          if (url.pathname === '/external-link-policy/channels') {
            json(res, 200, { ok: true, channels: readChannels(channelsFile) });
            return;
          }

          // P2 队列内容
          if (url.pathname === '/external-link-policy/queue') {
            json(res, 200, { ok: true, queue: parseQueue(queueFile) });
            return;
          }

          // 薄壳转发：POST /external-link-policy/send {channel, text, target?, level?, source?, priority?, dedup?}
          // 复用 external-link-mcp 引擎（webhook 8790/send），非自研发送；契约 §六 channel.send 抽象
          if (url.pathname === '/external-link-policy/send' && req.method === 'POST') {
            // 可选认证：配置 sendToken 时要求 X-Auth-Token 头匹配（防公网暴露滥用）
            const cfgToken = config.sendToken;
            if (cfgToken) {
              const got = req.headers['x-auth-token'];
              if (got !== cfgToken) return json(res, 401, { ok: false, error: 'unauthorized' });
            }
            const body = JSON.parse(await readBody(req));
            const text = String(body.text ?? '').slice(0, 2000);
            if (!text) return json(res, 400, { ok: false, error: 'missing text' });
            const level = String(body.level ?? 'P2').toUpperCase();
            const source = String(body.source ?? 'plugin');
            // 组装引擎契约 payload（透传 priority/dedup）
            const payload: Record<string, unknown> = {
              channel: body.channel ?? 'wecom', text, level, source,
            };
            if (body.target !== undefined) payload.target = body.target;
            if (body.priority !== undefined) payload.priority = body.priority;
            if (body.dedup !== undefined) payload.dedup = body.dedup;
            try {
              const { execFile } = await import('node:child_process');
              const { promisify } = await import('node:util');
              const execFileP = promisify(execFile);
              const { stdout } = await execFileP('curl', ['-s', '-X', 'POST', 'http://127.0.0.1:8790/send', '-H', 'Content-Type: application/json', '-d', JSON.stringify(payload)], { timeout: 15000 });
              let parsed: unknown;
              try { parsed = JSON.parse(stdout); } catch { parsed = { ok: false, raw: stdout }; }
              json(res, 200, { ok: true, forwarded: true, engine: parsed });
            } catch (e) {
              json(res, 200, { ok: false, forwarded: true, engine: { ok: false, errmsg: e instanceof Error ? e.message : String(e) } });
            }
            return;
          }

          json(res, 404, { ok: false, error: `unknown endpoint: ${url.pathname}` });
        } catch (error) {
          json(res, 500, { ok: false, error: error instanceof Error ? error.message : String(error) });
        }
      },
    });
  };

  // 服务已存在则立即注册；否则监听 internal/service 等它出现
  let dispose: (() => void) | null = null;
  const tryRegister = () => {
    if (dispose !== null) return;
    const ws = ctx.get('webServer', false);
    if (ws === undefined) return;
    dispose = registerRoutes();
  };
  tryRegister();
  ctx.on('internal/service', tryRegister);
  ctx.effect(() => () => {
    dispose?.();
  }, 'external-link-policy: route disposal');
}
