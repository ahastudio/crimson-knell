#!/usr/bin/env node
/**
 * 열이 어긋나는 text 그림을 찾는다.
 * text 그림: ```text 블록에서 한글(두 칸 글자) 뒤에 상자 선이나 열 맞춤 공백이 오면 고정폭 글꼴에서 열이 어긋난다.
 * 사용: node scripts/checks/check_text_figures.cjs
 */
const fs = require('node:fs');
const path = require('node:path');

const SKIPPED = new Set(['node_modules', 'dist', 'coverage', 'test-results', 'playwright-report', '.git', '.vite']);
const EXTENSIONS = ['.md', '.ts', '.html', '.css', '.cjs', '.json'];
const WIDE = /[ᄀ-ᇿ　-鿿가-힣＀-￯]/;
const ALIGNED = /[│├└┌┐┘┬┴┼─▲▼]|\s{2,}\S/;
const TEXT_BLOCK = /```text\n([\s\S]*?)```/g;

/**
 * 검사할 파일을 모은다.
 */
function collectFiles(folder) {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      return SKIPPED.has(entry.name) ? [] : collectFiles(full);
    }
    return EXTENSIONS.includes(path.extname(entry.name)) ? [full] : [];
  });
}

function misalignedIn(file, text) {
  return [...text.matchAll(TEXT_BLOCK)].flatMap((block) =>
    block[1]
      .split('\n')
      .filter((line) => WIDE.test(line) && ALIGNED.test(line.slice(line.search(WIDE))))
      .map((line) => `${file}: 한글 뒤에 열을 맞추는 글자가 있어 어긋난다: ${line.trim()}`),
  );
}

const problems = collectFiles('.').flatMap((file) => {
  const text = fs.readFileSync(file, 'utf8');
  return misalignedIn(file, text);
});
problems.forEach((line) => console.error(`위반: ${line}`));
console.log(`text 그림 검사: ${problems.length === 0 ? '통과' : `위반 ${problems.length}건`}`);
process.exit(problems.length === 0 ? 0 : 1);
