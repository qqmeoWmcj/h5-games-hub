#!/usr/bin/env node
/**
 * 夜间无人值守自愈总控守护脚本（零依赖 Node 22 ESM）
 * 功能：
 * 1. 硬时钟定时收口（默认 --until=09:00，到点优雅停掉子进程并刷新 CATALOG 与 MORNING_REPORT.md）
 * 2. 断网/代理自愈等待（每轮动态探测 macOS 系统代理与外网连通性，断网按 --poll-sec 轮询等待恢复）
 * 3. GitHub 匿名/认证限流智能错峰（先跑 CC0/Inbox，GitHub 配额用尽时休眠至 reset 时间自动继续）
 * 4. 联动 study_fetch.mjs 拉取 X 书签外链正文供精读
 */
import { spawn, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveRuntimeEnv } from './lib/env.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const vaultRoot = path.resolve(__dirname, '..');
const configPath = path.join(vaultRoot, 'config.json');
const cliPath = path.join(__dirname, 'cli.mjs');
const studyFetchPath = path.join(__dirname, 'study_fetch.mjs');
const logPath = path.join(vaultRoot, 'overnight_log.txt');
const reportPath = path.join(vaultRoot, 'MORNING_REPORT.md');

function parseArgs(argv) {
  let until = '09:00';
  let pollSec = 60;
  for (const arg of argv) {
    if (arg.startsWith('--until=')) until = arg.slice('--until='.length).trim() || '09:00';
    else if (arg.startsWith('--poll-sec=')) {
      const n = Number(arg.slice('--poll-sec='.length));
      if (Number.isFinite(n) && n >= 10) pollSec = Math.floor(n);
    }
  }
  return { until, pollSec };
}

function formatTs(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ` +
    `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  );
}

function log(level, msg) {
  const line = `[${formatTs()}] [${level}] ${msg}`;
  try {
    mkdirSync(vaultRoot, { recursive: true });
    appendFileSync(logPath, `${line}\n`, 'utf8');
  } catch {
    // 忽略日志写失败
  }
  if (level === 'ERROR') console.error(line);
  else if (level === 'WARN') console.warn(line);
  else console.log(line);
}

function computeStopAt(untilStr) {
  const m = String(untilStr).match(/^(\d{1,2}):(\d{2})$/);
  if (!m) {
    return new Date(Date.now() + 6 * 3600_000);
  }
  const hh = Math.min(23, Math.max(0, Number(m[1])));
  const mm = Math.min(59, Math.max(0, Number(m[2])));
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
  if (target.getTime() <= now.getTime() + 60_000) {
    target.setDate(target.getDate() + 1);
  }
  return target;
}

function readConfigSafe() {
  if (!existsSync(configPath)) return {};
  try {
    return JSON.parse(readFileSync(configPath, 'utf8'));
  } catch {
    return {};
  }
}

function readJsonSafe(p) {
  if (!existsSync(p)) return null;
  try {
    return JSON.parse(readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

function sleepInterruptible(ms, stopAtMs, stateObj) {
  if (ms <= 0 || stateObj.stopping) return Promise.resolve();
  const capped = Math.min(ms, Math.max(0, stopAtMs - Date.now()));
  if (capped <= 0) return Promise.resolve();

  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      stateObj.sleepWakeup = null;
      resolve();
    }, capped);
    stateObj.sleepWakeup = () => {
      clearTimeout(timer);
      stateObj.sleepWakeup = null;
      resolve();
    };
  });
}

/**
 * 使用最新探测到的代理环境启动轻量子探针检测外网与 GitHub 配额
 */
function probeConnectivityAndRateLimit(env, hasGithubToken) {
  const script = `
    const ghHeaders = { 'User-Agent': 'Nintendo3DVaultOvernight/1.0', 'Accept': 'application/vnd.github+json' };
    if (process.env.GITHUB_TOKEN) ghHeaders.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN.trim();
    const out = { online: false, githubOk: false, kenneyOk: false, coreRemaining: 0, coreReset: 0, searchRemaining: 0, searchReset: 0, error: '' };
    try {
      const r = await fetch('https://api.github.com/rate_limit', { headers: ghHeaders, signal: AbortSignal.timeout(12000) });
      if (r.ok) {
        const j = await r.json();
        out.online = true;
        out.githubOk = true;
        out.coreRemaining = j.resources?.core?.remaining ?? 0;
        out.coreReset = j.resources?.core?.reset ?? 0;
        out.searchRemaining = j.resources?.search?.remaining ?? 0;
        out.searchReset = j.resources?.search?.reset ?? 0;
      } else {
        out.error = 'GitHub HTTP ' + r.status;
      }
    } catch (e) {
      out.error = e.message;
    }
    try {
      const k = await fetch('https://kenney.nl/assets/category:3D', { method: 'HEAD', headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(10000) });
      if (k.ok) {
        out.online = true;
        out.kenneyOk = true;
      }
    } catch {}
    console.log(JSON.stringify(out));
  `;

  const res = spawnSync(
    process.execPath,
    ['--no-warnings', '--use-env-proxy', '--input-type=module', '-e', script],
    { env, encoding: 'utf8', timeout: 25000 }
  );

  if (res.status !== 0 || !res.stdout) {
    return {
      online: false,
      githubOk: false,
      kenneyOk: false,
      coreRemaining: 0,
      coreReset: 0,
      searchRemaining: 0,
      searchReset: 0,
      hasGithubToken,
      error: res.stderr?.trim() || res.error?.message || 'probe failed'
    };
  }

  try {
    const lines = res.stdout.trim().split(/\r?\n/);
    const parsed = JSON.parse(lines[lines.length - 1]);
    return { ...parsed, hasGithubToken };
  } catch {
    return {
      online: false,
      githubOk: false,
      kenneyOk: false,
      coreRemaining: 0,
      coreReset: 0,
      searchRemaining: 0,
      searchReset: 0,
      hasGithubToken,
      error: 'probe json parse error'
    };
  }
}

/**
 * 可控子进程运行器（支持 stopAt 到点强制优雅收口）
 */
function runManagedNodeScript(scriptFile, args, env, runtimeState) {
  if (runtimeState.stopping) return Promise.resolve({ code: 0, killedByDeadline: true });

  return new Promise((resolve) => {
    const child = spawn(
      process.execPath,
      ['--no-warnings', '--use-env-proxy', scriptFile, ...args],
      {
        cwd: vaultRoot,
        env,
        stdio: ['ignore', 'pipe', 'pipe']
      }
    );
    runtimeState.activeChild = child;

    const forwardChunk = (chunk, isErr) => {
      const text = chunk.toString('utf8');
      for (const line of text.split(/\r?\n/)) {
        if (!line.trim()) continue;
        if (isErr) console.error(`[child] ${line}`);
        else console.log(`[child] ${line}`);
      }
    };

    child.stdout?.on('data', (c) => forwardChunk(c, false));
    child.stderr?.on('data', (c) => forwardChunk(c, true));

    child.on('close', (code, signal) => {
      runtimeState.activeChild = null;
      resolve({
        code: code ?? 0,
        signal: signal || null,
        killedByDeadline: Boolean(runtimeState.stopping)
      });
    });

    child.on('error', (err) => {
      runtimeState.activeChild = null;
      resolve({ code: 1, error: err.message, killedByDeadline: Boolean(runtimeState.stopping) });
    });
  });
}

function getBookmarkSourcesCount() {
  const rawPath = path.join(vaultRoot, '05_x_bookmarks_study', 'raw_bookmarks.json');
  const importPath = path.join(vaultRoot, '05_x_bookmarks_study', 'import_bookmarks.json');
  const idxPath = path.join(vaultRoot, '05_x_bookmarks_study', 'sources_index.json');
  const raw = readJsonSafe(rawPath);
  const imp = readJsonSafe(importPath);
  const idx = readJsonSafe(idxPath);
  const rawCount = Array.isArray(raw) ? raw.length : (Array.isArray(raw?.bookmarks) ? raw.bookmarks.length : 0);
  const impCount = Array.isArray(imp) ? imp.length : (Array.isArray(imp?.bookmarks) ? imp.bookmarks.length : 0);
  const fetchedSources = Array.isArray(idx?.items) ? idx.items.length : 0;
  return { bookmarksCount: rawCount + impCount, fetchedSources };
}

function writeMorningReport(runtimeState, stopAt, reason) {
  const meta = readJsonSafe(path.join(vaultRoot, 'metadata.json')) || {};
  const state = readJsonSafe(path.join(vaultRoot, 'state.json')) || {};
  const doneCount = Object.keys(state.done || {}).length;
  const failedCount = Object.keys(state.failed || {}).length;
  const dimSummary = meta.summary?.byDimension || {};
  const srcSummary = meta.summary?.bySource || {};
  const studyStats = getBookmarkSourcesCount();

  const studyFiles = [
    '05_x_bookmarks_study/01_prompts_playbook.md',
    '05_x_bookmarks_study/02_plugins_and_tools.md',
    '05_x_bookmarks_study/03_gemini_antigravity_guides.md',
    '05_x_bookmarks_study/04_other_and_3d_refs.md',
    '05_x_bookmarks_study/STUDY_INDEX.md'
  ];
  const existingStudyFiles = studyFiles.filter((rel) => existsSync(path.join(vaultRoot, rel)));

  const lines = [
    '# 夜间自动采集与精读晨报（MORNING_REPORT）',
    '',
    `- **生成时间**: ${formatTs()}`,
    `- **计划收口时间**: ${formatTs(stopAt)}`,
    `- **当前运行状态**: ${reason}`,
    `- **守护启动时间**: ${formatTs(new Date(runtimeState.startedAt))}`,
    `- **累计执行轮次**: ${runtimeState.rounds}`,
    `- **断网自动等待恢复次数**: ${runtimeState.networkOutages}`,
    `- **GitHub 限流自动等待次数**: ${runtimeState.rateLimitSleeps}`,
    '',
    '## 一、任天堂 3D 资产库采集成果',
    '',
    `- **全局总表去重资产**: **${meta.totalItems ?? 0}** 条（见 [\`CATALOG.md\`](./CATALOG.md) / [\`metadata.json\`](./metadata.json)）`,
    `- **断点状态 (\`state.json\`)**: 已完成 **${doneCount}** 项 | 待重试失败项 **${failedCount}** 项`,
    '',
    '### 按维度分布',
    '',
    '| 维度 | 数量 |',
    '| --- | ---: |'
  ];

  for (const [k, v] of Object.entries(dimSummary)) {
    lines.push(`| ${k} | ${v} |`);
  }

  lines.push('', '### 按来源分布', '', '| 来源 | 数量 |', '| --- | ---: |');
  for (const [k, v] of Object.entries(srcSummary)) {
    lines.push(`| ${k} | ${v} |`);
  }

  lines.push(
    '',
    '## 二、X 书签收集与夜间精读成果',
    '',
    `- **已导入原始书签数**: ${studyStats.bookmarksCount} 条`,
    `- **已抓取缓存的外链正文/GitHub README**: ${studyStats.fetchedSources} 份`,
    `- **已产出的专题精读文档**: ${existingStudyFiles.length} 份`
  );

  for (const rel of existingStudyFiles) {
    lines.push(`  - [\`${rel}\`](./${rel})`);
  }

  if (failedCount > 0) {
    lines.push('', '## 三、待重试或跳过的异常条目摘要（最多显示 10 条）', '');
    for (const [key, info] of Object.entries(state.failed || {}).slice(0, 10)) {
      lines.push(`- \`${key}\`: ${info?.error || 'unknown'}`);
    }
  }

  lines.push('', `> 详细运行日志请查看 [\`overnight_log.txt\`](./overnight_log.txt) 与 [\`run_log.txt\`](./run_log.txt)。`);

  const tmpPath = `${reportPath}.tmp`;
  writeFileSync(tmpPath, `${lines.join('\n')}\n`, 'utf8');
  renameSync(tmpPath, reportPath);
}

async function main() {
  const { until, pollSec } = parseArgs(process.argv.slice(2));
  const stopAt = computeStopAt(until);
  const stopAtMs = stopAt.getTime();

  const runtimeState = {
    startedAt: Date.now(),
    rounds: 0,
    networkOutages: 0,
    rateLimitSleeps: 0,
    stopping: false,
    activeChild: null,
    sleepWakeup: null
  };

  log('INFO', `========== 夜间无人值守自愈守护启动 (目标收口: ${formatTs(stopAt)}) ==========`);
  log('INFO', `配置参数: until=${until}, 断网轮询间隔=${pollSec}s, Vault=${vaultRoot}`);

  const triggerGracefulStop = (reason) => {
    if (runtimeState.stopping) return;
    runtimeState.stopping = true;
    log('INFO', `触发收口信号: ${reason}`);
    if (runtimeState.sleepWakeup) {
      runtimeState.sleepWakeup();
    }
    if (runtimeState.activeChild) {
      try {
        runtimeState.activeChild.kill('SIGTERM');
        const childRef = runtimeState.activeChild;
        setTimeout(() => {
          try {
            if (!childRef.killed) childRef.kill('SIGKILL');
          } catch {}
        }, 3000);
      } catch {}
    }
  };

  const deadlineDelay = Math.max(1000, stopAtMs - Date.now());
  const deadlineTimer = setTimeout(() => {
    triggerGracefulStop(`已到达设定结束时间 ${formatTs(stopAt)}`);
  }, deadlineDelay);
  deadlineTimer.unref?.();

  process.on('SIGINT', () => triggerGracefulStop('收到 SIGINT'));
  process.on('SIGTERM', () => triggerGracefulStop('收到 SIGTERM'));

  let cc0RanInCycle = false;

  while (!runtimeState.stopping && Date.now() < stopAtMs - 5000) {
    const config = readConfigSafe();
    const { env, proxyInfo, hasGithubToken } = resolveRuntimeEnv(vaultRoot, config);
    env.VAULT_PROXY_SOURCE = proxyInfo.source;
    env.VAULT_HAS_GH_TOKEN = hasGithubToken ? '1' : '0';

    const probe = probeConnectivityAndRateLimit(env, hasGithubToken);
    if (!probe.online) {
      runtimeState.networkOutages++;
      log('WARN', `网络/代理暂不可用 (${probe.error || 'offline'} | proxy=${proxyInfo.source})，等待 ${pollSec}s 后自动重探...`);
      writeMorningReport(runtimeState, stopAt, '断网等待恢复中');
      await sleepInterruptible(pollSec * 1000, stopAtMs, runtimeState);
      continue;
    }

    runtimeState.rounds++;
    const stateBefore = readJsonSafe(path.join(vaultRoot, 'state.json'));
    const doneBefore = Object.keys(stateBefore?.done || {}).length;

    log(
      'INFO',
      `--- 第 ${runtimeState.rounds} 轮检查 | proxy=${proxyInfo.source} | GH_core=${probe.coreRemaining} | GH_search=${probe.searchRemaining} | 历史done=${doneBefore} ---`
    );

    // 若存在 X 书签原始文件且有未拉取的外链，优先拉取正文缓存
    const rawBookmarksFile = path.join(vaultRoot, '05_x_bookmarks_study', 'raw_bookmarks.json');
    const importBookmarksFile = path.join(vaultRoot, '05_x_bookmarks_study', 'import_bookmarks.json');
    if (existsSync(rawBookmarksFile) || existsSync(importBookmarksFile)) {
      log('INFO', '检测到 X 书签文件，执行 study_fetch.mjs 增量拉取外链正文...');
      await runManagedNodeScript(studyFetchPath, [], env, runtimeState);
      if (runtimeState.stopping) break;
    }

    if (probe.githubOk && probe.coreRemaining >= 8 && probe.searchRemaining >= 2) {
      log('INFO', 'GitHub 配额充足，启动全量断点续传采集 (cli.mjs --reset-failed)...');
      await runManagedNodeScript(cliPath, ['--reset-failed'], env, runtimeState);
      cc0RanInCycle = true;
      if (runtimeState.stopping) break;
    } else {
      if (!cc0RanInCycle) {
        log('INFO', `GitHub 配额偏低 (core=${probe.coreRemaining}, search=${probe.searchRemaining})，先运行免 GitHub 配额渠道 (cc0 + inbox)...`);
        await runManagedNodeScript(cliPath, ['--channel=cc0', '--reset-failed'], env, runtimeState);
        if (runtimeState.stopping) break;
        await runManagedNodeScript(cliPath, ['--channel=inbox', '--reset-failed'], env, runtimeState);
        cc0RanInCycle = true;
        if (runtimeState.stopping) break;
      }

      const nowSec = Math.floor(Date.now() / 1000);
      const nextResetSec = Math.max(probe.coreReset || nowSec + 900, probe.searchReset || nowSec + 120);
      const waitMs = Math.min(Math.max(60_000, (nextResetSec - nowSec + 15) * 1000), 3600_000);
      runtimeState.rateLimitSleeps++;
      const wakeTs = formatTs(new Date(Math.min(stopAtMs, Date.now() + waitMs)));
      log('INFO', `GitHub 配额休眠错峰中，预计 ${wakeTs} 唤醒继续（期间如到 09:00 自动收口）...`);
      writeMorningReport(runtimeState, stopAt, `GitHub 配额错峰休眠中 (预计 ${wakeTs} 唤醒)`);
      await sleepInterruptible(waitMs, stopAtMs, runtimeState);
      cc0RanInCycle = false;
      continue;
    }

    const stateAfter = readJsonSafe(path.join(vaultRoot, 'state.json'));
    const doneAfter = Object.keys(stateAfter?.done || {}).length;
    const failedAfter = Object.keys(stateAfter?.failed || {}).length;
    const gained = doneAfter - doneBefore;

    writeMorningReport(runtimeState, stopAt, '运行中（全量轮次完成，准备下一巡检）');

    if (gained <= 0 && failedAfter === 0) {
      const idleWaitMs = 15 * 60 * 1000;
      log('INFO', `本轮无新增且无失败项 (累计 done=${doneAfter})，进入 15 分钟低频守卫等待新投喂或 09:00 收口...`);
      await sleepInterruptible(idleWaitMs, stopAtMs, runtimeState);
      cc0RanInCycle = false;
    } else {
      log('INFO', `本轮完成：新增 ${gained} 项（累计 ${doneAfter}，待重试 ${failedAfter}），10s 后检查下一轮...`);
      await sleepInterruptible(10_000, stopAtMs, runtimeState);
    }
  }

  clearTimeout(deadlineTimer);
  log('INFO', '开始执行最终收口：重建 CATALOG.md 与 metadata.json...');
  const finalCfg = readConfigSafe();
  const { env: finalEnv } = resolveRuntimeEnv(vaultRoot, finalCfg);
  spawnSync(
    process.execPath,
    ['--no-warnings', '--use-env-proxy', cliPath, '--channel=catalog'],
    { cwd: vaultRoot, env: finalEnv, stdio: 'inherit', timeout: 60000 }
  );

  writeMorningReport(runtimeState, stopAt, '已按时优雅收口完成');
  log('INFO', `========== 夜间守护已按时收口退出，晨报已写入 ${reportPath} ==========`);
}

main().catch((err) => {
  log('ERROR', `守护主进程意外异常: ${err.stack || err.message}`);
  process.exit(1);
});
