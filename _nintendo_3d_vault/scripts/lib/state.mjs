/**
 * 断点续传与去重状态管理（state.json 原子落盘）
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

function createInitialState() {
  return {
    version: 1,
    updatedAt: null,
    done: {},
    failed: {},
    stats: {
      totalRuns: 0
    }
  };
}

/**
 * 读取 state.json，如不存在或损坏则安全初始化
 * @param {string} statePath
 */
export function loadState(statePath) {
  if (!existsSync(statePath)) return createInitialState();

  try {
    const parsed = JSON.parse(readFileSync(statePath, 'utf8'));
    if (!parsed || typeof parsed !== 'object') return createInitialState();
    return {
      version: parsed.version || 1,
      updatedAt: parsed.updatedAt || null,
      done: parsed.done && typeof parsed.done === 'object' ? parsed.done : {},
      failed: parsed.failed && typeof parsed.failed === 'object' ? parsed.failed : {},
      stats: parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : { totalRuns: 0 }
    };
  } catch {
    try {
      copyFileSync(statePath, `${statePath}.corrupt.${Date.now()}`);
    } catch {
      // 忽略备份错误
    }
    return createInitialState();
  }
}

/**
 * 原子写入 state.json（先写临时文件再 rename）
 * @param {string} statePath
 * @param {object} state
 */
export function saveState(statePath, state) {
  mkdirSync(path.dirname(statePath), { recursive: true });
  state.updatedAt = new Date().toISOString();
  const tmpPath = `${statePath}.tmp`;
  writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf8');
  renameSync(tmpPath, statePath);
}

export function isDone(state, key) {
  return Boolean(state?.done && state.done[key]);
}

export function markDone(state, key, meta = {}) {
  if (!state.done) state.done = {};
  state.done[key] = {
    ...meta,
    doneAt: new Date().toISOString()
  };
  if (state.failed && state.failed[key]) {
    delete state.failed[key];
  }
}

export function markFailed(state, key, error) {
  if (!state.failed) state.failed = {};
  const prev = state.failed[key];
  state.failed[key] = {
    error: String(error?.message || error || 'unknown error'),
    failedAt: new Date().toISOString(),
    count: (prev?.count || 0) + 1
  };
}

export function clearFailed(state) {
  state.failed = {};
}
