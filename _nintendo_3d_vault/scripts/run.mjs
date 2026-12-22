#!/usr/bin/env node
/**
 * 入口启动器：加载 .env 与 macOS 系统代理后，
 * 使用 Node 22 原生 --use-env-proxy 拉起 cli.mjs。
 */
import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveRuntimeEnv } from './lib/env.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const vaultRoot = path.resolve(__dirname, '..');
const configPath = path.join(vaultRoot, 'config.json');
const cliPath = path.join(__dirname, 'cli.mjs');

let config = {};
if (existsSync(configPath)) {
  try {
    config = JSON.parse(readFileSync(configPath, 'utf8'));
  } catch (err) {
    console.error(`[run] 无法解析 config.json: ${err.message}`);
    process.exit(1);
  }
}

const { env, proxyInfo, hasGithubToken } = resolveRuntimeEnv(vaultRoot, config);
env.VAULT_PROXY_SOURCE = proxyInfo.source;
env.VAULT_HAS_GH_TOKEN = hasGithubToken ? '1' : '0';

const child = spawnSync(
  process.execPath,
  ['--no-warnings', '--use-env-proxy', cliPath, ...process.argv.slice(2)],
  {
    stdio: 'inherit',
    env,
    cwd: vaultRoot
  }
);

if (child.error) {
  console.error(`[run] 启动 cli.mjs 失败: ${child.error.message}`);
  process.exit(1);
}

process.exit(child.status ?? 1);
