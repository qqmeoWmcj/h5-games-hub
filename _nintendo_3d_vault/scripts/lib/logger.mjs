/**
 * 双写日志工具：同时输出到控制台并追加写入 run_log.txt
 */
import { appendFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

function formatTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

/**
 * @param {string} logFilePath
 * @param {{ verbose?: boolean }} options
 */
export function createLogger(logFilePath, { verbose = false } = {}) {
  mkdirSync(path.dirname(logFilePath), { recursive: true });

  const writeLine = (level, msg, consoleOut = true) => {
    const line = `[${formatTimestamp()}] [${level}] ${msg}`;
    try {
      appendFileSync(logFilePath, `${line}\n`, 'utf8');
    } catch {
      // 日志写入失败不应阻断主流程
    }
    if (consoleOut) {
      if (level === 'ERROR') console.error(line);
      else if (level === 'WARN') console.warn(line);
      else console.log(line);
    }
  };

  return {
    info: (msg) => writeLine('INFO', msg, true),
    warn: (msg) => writeLine('WARN', msg, true),
    error: (msg) => writeLine('ERROR', msg, true),
    debug: (msg) => writeLine('DEBUG', msg, verbose),
    section: (title) => {
      const bar = `========== ${title} ==========`;
      writeLine('INFO', bar, true);
    }
  };
}
