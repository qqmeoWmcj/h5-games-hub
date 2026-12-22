/**
 * CLI 编排入口：解析参数、初始化上下文与全局预算，调度各采集器与总表生成
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createLogger } from './lib/logger.mjs';
import { loadState, saveState, clearFailed } from './lib/state.mjs';
import { createHttpClient } from './lib/http.mjs';
import { runGithubCollector } from './collectors/github.mjs';
import { runCc0Collector } from './collectors/cc0.mjs';
import { runInboxCollector } from './collectors/inbox.mjs';
import { buildCatalog } from './collectors/catalog.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const vaultRoot = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const opts = {
    testMode: false,
    dryRun: false,
    channel: 'all',
    resetFailed: false,
    force: false,
    verbose: false
  };

  for (const arg of argv) {
    if (arg === '--test') opts.testMode = true;
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--reset-failed') opts.resetFailed = true;
    else if (arg === '--force') opts.force = true;
    else if (arg === '--verbose' || arg === '-v') opts.verbose = true;
    else if (arg.startsWith('--channel=')) opts.channel = arg.slice('--channel='.length).trim() || 'all';
  }

  return opts;
}

function createBudget(maxTotal) {
  let used = 0;
  return {
    maxTotal,
    get used() {
      return used;
    },
    remaining() {
      return Math.max(0, maxTotal - used);
    },
    canConsume(n = 1) {
      return used + n <= maxTotal;
    },
    consume(n = 1) {
      if (used + n > maxTotal) return false;
      used += n;
      return true;
    }
  };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const configPath = path.join(vaultRoot, 'config.json');
  if (!existsSync(configPath)) {
    console.error(`[cli] 找不到配置文件: ${configPath}`);
    process.exit(1);
  }

  const config = JSON.parse(readFileSync(configPath, 'utf8'));
  const logPath = path.join(vaultRoot, 'run_log.txt');
  const logger = createLogger(logPath, { verbose: options.verbose });

  const statePath = path.join(vaultRoot, 'state.json');
  const state = loadState(statePath);
  if (options.resetFailed) {
    clearFailed(state);
    logger.info('已清理 state.json 中的历史失败记录 (--reset-failed)');
  }

  const githubToken = (process.env.GITHUB_TOKEN || '').trim();
  const proxyActive = Boolean(
    process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy
  );
  const maxTotal = config?.limits?.maxTotalTargetsPerRun || 120;
  const budget = createBudget(maxTotal);

  const validChannels = new Set(['all', 'seed', 'github', 'cc0', 'inbox', 'catalog']);
  if (!validChannels.has(options.channel)) {
    logger.error(`未知渠道参数 --channel=${options.channel}，可选: all|seed|github|cc0|inbox|catalog`);
    process.exit(1);
  }

  logger.section(options.dryRun ? '干跑执行计划 (--dry-run)' : `启动采集 (${options.testMode ? '快速验收 --test' : '全量模式'})`);
  logger.info(`目录隔离根路径: ${vaultRoot}`);
  logger.info(`运行模式: ${options.testMode ? 'TEST (2 种子 + 3 扩展 + CC0 抽样)' : 'FULL'} | 渠道: ${options.channel} | 强制重抓: ${options.force}`);
  logger.info(`代理状态: ${proxyActive ? `已启用 (来源: ${process.env.VAULT_PROXY_SOURCE || 'env'})` : '直连'} | GITHUB_TOKEN: ${githubToken ? '已配置 (5000 req/hr)' : '未配置 (匿名 60 req/hr)'}`);
  logger.info(`安全护栏: 单次上限 ${maxTotal} 目标 | 单文件上限 ${Math.round((config.limits?.maxFileSizeBytes || 15728640) / 1048576)}MB | 延迟 ${(options.testMode ? config.testMode?.requestDelayMs : config.limits?.requestDelayMs)?.join('~')}ms`);
  logger.info(`断点状态: 历史已完成 ${Object.keys(state.done).length} 项，失败待重试 ${Object.keys(state.failed).length} 项`);

  if (options.dryRun) {
    logger.info('干跑检查完成，未发起任何网络请求或文件写入。');
    return;
  }

  state.stats.totalRuns = (state.stats.totalRuns || 0) + 1;
  const http = createHttpClient({
    config,
    logger,
    githubToken,
    testMode: options.testMode
  });

  const ctx = {
    vaultRoot,
    config,
    options,
    http,
    state,
    statePath,
    saveState: () => saveState(statePath, state),
    logger,
    budget
  };

  const runGithub = options.channel === 'all' || options.channel === 'seed' || options.channel === 'github';
  const runCc0 = options.channel === 'all' || options.channel === 'cc0';
  const runInbox = options.channel === 'all' || options.channel === 'inbox';
  const runCatalog = options.channel !== 'catalog' || options.channel === 'catalog';

  const summary = { github: null, cc0: null, inbox: null, catalog: null };

  if (runGithub) {
    try {
      logger.section('渠道 1 & 2: GitHub 种子仓库与关键词扩展');
      summary.github = await runGithubCollector(ctx);
      ctx.saveState();
    } catch (err) {
      logger.error(`GitHub 采集异常: ${err.stack || err.message}`);
    }
  }

  if (runCc0) {
    try {
      logger.section('渠道 3: CC0 圆润 3D 模型与游戏 UI 包');
      summary.cc0 = await runCc0Collector(ctx);
      ctx.saveState();
    } catch (err) {
      logger.error(`CC0 采集异常: ${err.stack || err.message}`);
    }
  }

  if (runInbox) {
    try {
      logger.section('渠道 4: 个人灵感收件箱解析');
      summary.inbox = await runInboxCollector(ctx);
      ctx.saveState();
    } catch (err) {
      logger.error(`收件箱解析异常: ${err.stack || err.message}`);
    }
  }

  if (runCatalog) {
    try {
      logger.section('汇总索引: 生成 CATALOG.md 与 metadata.json');
      summary.catalog = await buildCatalog(ctx);
    } catch (err) {
      logger.error(`汇总索引生成异常: ${err.stack || err.message}`);
    }
  }

  ctx.saveState();
  const netStats = http.getStats();
  logger.section('运行完成汇总');
  logger.info(`配额消耗: ${budget.used}/${budget.maxTotal} | 网络请求: ${netStats.requests} (重试 ${netStats.retries}, 限流 ${netStats.rateLimited}, 体积熔断 ${netStats.skippedTooLarge}, 异常 ${netStats.errors})`);
  logger.info(`各模块结果: ${JSON.stringify(summary)}`);
}

main().catch((err) => {
  console.error(`[cli] 致命错误: ${err.stack || err.message}`);
  process.exit(1);
});
