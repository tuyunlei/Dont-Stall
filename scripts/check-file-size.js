#!/usr/bin/env node

/**
 * 文件大小检查脚本
 * 阈值：300 行
 * 策略：硬约束 + 白名单
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');

const MAX_LINES = 300;

// 白名单：超过阈值但允许存在的文件
const WHITELIST = new Set([
  'src/tests/modules/scn_c1.ts', // 测试数据
  'src/physics/chassis.ts', // 物理核心
  'src/app/components/ControlsSettings.tsx', // 待重构
  'src/game/lessonRuntime.ts', // 状态机
  'src/physics/powertrain.ts', // 物理核心
]);

/**
 * 递归遍历目录获取所有 .ts/.tsx 文件
 */
function getSourceFiles(dir, files = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      // 跳过测试目录
      if (entry.name === '__tests__') continue;
      getSourceFiles(fullPath, files);
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }

  return files;
}

/**
 * 统计文件行数
 */
function countLines(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  return content.split('\n').length;
}

function main() {
  const files = getSourceFiles(SRC);
  const violations = [];

  for (const file of files) {
    const relativePath = path.relative(ROOT, file).replace(/\\/g, '/');
    const lines = countLines(file);

    if (lines > MAX_LINES && !WHITELIST.has(relativePath)) {
      violations.push({ file: relativePath, lines });
    }
  }

  if (violations.length > 0) {
    console.error(`\n❌ 文件大小检查失败！以下文件超过 ${MAX_LINES} 行：\n`);
    for (const { file, lines } of violations) {
      console.error(`  ${file}: ${lines} 行`);
    }
    console.error(
      `\n如需添加白名单，请编辑 scripts/check-file-size.js 中的 WHITELIST\n`
    );
    process.exit(1);
  }

  console.log(`✅ 文件大小检查通过（阈值 ${MAX_LINES} 行）`);
  process.exit(0);
}

main();
