import { Context } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
import type { WebServer } from '@deepseek-ai/dsh-host-webserver';
declare module '@deepseek-ai/cordis' {
    interface Context {
        webServer: WebServer;
    }
}
export declare const name = "external-link-policy";
export declare const inject: string[];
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
export declare const Config: z<Config>;
export declare function apply(ctx: Context, config: Config): void;
