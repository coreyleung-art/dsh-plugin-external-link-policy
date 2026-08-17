# dsh-plugin-external-link-policy

外链分级策略管理面板：P0-P3 分级统计 + 策略配置 UI + channel.send 薄壳（复用 external-link-mcp 引擎）。

## 功能

- **分级统计**：`GET /external-link-policy/stats` —— 按级别/来源聚合 8 项指标（send/blocked/queued/flushed/errors/failed/dedup）
- **通道状态**：`GET /external-link-policy/channels` —— 通道绑定状态（status/bound_at/app_id）
- **P2 队列**：`GET /external-link-policy/queue` —— 待汇总队列内容
- **channel.send 薄壳**：`POST /external-link-policy/send` —— 转发到 external-link-mcp 引擎（webhook 8790/send），支持 `channel/text/level/source/target/priority/dedup`

## channel.send 契约

```json
POST /external-link-policy/send
{ "channel": "wecom", "text": "内容", "level": "P1", "source": "supply-chain" }
```

- `text` 截断 2000 字符；`level` 默认 P2（P0-P3）；`source` 默认 plugin
- 可选 `target/priority/dedup` 透传引擎
- 可选认证：配置 `sendToken` 后要求 `X-Auth-Token` 头匹配（401 拒绝）

## 配置（cordis.patch.yml）

```yaml
- insert:
    - id: external-link-policy
      name: 'dsh-plugin-external-link-policy'
      config:
        logFile: '~/.dsh/external-link.log'
        queueFile: '~/.dsh/p2-digest-queue.jsonl'
        channelsFile: '~/.dsh/channels.json'
        # sendToken: 'your-token'  # 可选，启用 send 端点认证
```

## 依赖

- `@deepseek-ai/schemastery`（唯一运行时依赖，宿主已有）
- peer: `@deepseek-ai/cordis` / `dsh-client-*`（宿主 rc.6 提供）

## 安全

- 薄壳仅转发，无密钥处理（凭据由引擎侧 `~/.dsh/channels.json` 0600 + keyring 管理）
- send 端点建议配置 `sendToken` 认证（公网暴露前必须）

## 构建

```sh
node scripts/build.mjs   # tsc + esbuild client + __ModuleLoader__ 包装
```
