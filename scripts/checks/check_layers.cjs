#!/usr/bin/env node
/**
 * 게임 코드의 import가 _agent/rules/architecture.md의 Layer와 모듈 방향을 지키는지 검사한다.
 * 사용: node scripts/checks/check_layers.cjs
 * 테스트 파일은 보지 않고, src 밖의 데이터 파일(public의 manifest.json) import는 Layer로 보지 않는다. 어기면 파일, 줄, 이유를 출력하고 종료 코드 1로 끝난다.
 */
const fs = require('node:fs');
const path = require('node:path');

const SOURCE = 'src';
const DOMAIN_BASE = ['domain/shared', 'domain/world', 'domain/input'];
const DOMAIN = [...DOMAIN_BASE, 'domain/player', 'domain/combat', 'domain/enemies', 'domain/game'];
const INFRASTRUCTURE = ['infrastructure/browser', 'infrastructure/canvas', 'infrastructure/html', 'infrastructure/images', 'infrastructure/screen'];
const ALLOWED = {
  main: ['ui', ...INFRASTRUCTURE],
  ui: ['ui', 'application', 'domain/shared'],
  application: ['application', ...DOMAIN],
  'domain/game': DOMAIN,
  'domain/player': ['domain/player', ...DOMAIN_BASE],
  'domain/combat': ['domain/combat', ...DOMAIN_BASE],
  'domain/enemies': ['domain/enemies', 'domain/shared', 'domain/world'],
  'domain/world': ['domain/world', 'domain/shared'],
  'domain/input': ['domain/input', 'domain/shared'],
  'domain/shared': ['domain/shared'],
  ...Object.fromEntries(INFRASTRUCTURE.map((name) => [name, [...INFRASTRUCTURE, 'application', ...DOMAIN]])),
};
const TYPE_ONLY = { infrastructure: ['application'] };
const IMPORT = /from '(\.{1,2}\/[^']+)'/g;

/**
 * 폴더 아래의 게임 코드 파일(테스트 제외)을 모은다.
 */
function collectFiles(folder) {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      return collectFiles(full);
    }
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts') ? [full] : [];
  });
}

/**
 * 파일이 속한 Layer와 모듈(ui, application, domain/player, infrastructure/canvas 등)을 돌려준다. src/main.ts는 조립하는 곳(main)이다.
 */
function moduleOf(file) {
  const relative = path.relative(SOURCE, file);
  if (relative.startsWith('..')) {
    return 'outside';
  }
  const parts = relative.split(path.sep);
  if (parts.length === 1) {
    return 'main';
  }
  return ['domain', 'infrastructure'].includes(parts[0]) ? `${parts[0]}/${parts[1]}` : parts[0];
}

/**
 * 타입만 가져와야 하는 import인지 본다. Infrastructure는 Application의 Port 타입만 가져온다.
 */
function needsTypeOnly(from, to) {
  return (TYPE_ONLY[from.split('/')[0]] ?? []).includes(to);
}

/**
 * 파일 하나의 import를 읽어 어긴 줄을 돌려준다.
 */
function checkFile(file) {
  const from = moduleOf(file);
  const allowed = ALLOWED[from];
  if (allowed === undefined) {
    return [`${file}: Layer 표에 없는 모듈 「${from}」이다. architecture.md와 이 검사에 더한다`];
  }
  return fs.readFileSync(file, 'utf8').split('\n').flatMap((line, index) =>
    [...line.matchAll(IMPORT)]
      .map((match) => moduleOf(path.join(path.dirname(file), match[1])))
      .filter((to) => to !== 'outside')
      .flatMap((to) => problemsOf({ file, line, index, from, to, allowed })),
  );
}

function problemsOf(found) {
  const where = `${found.file}:${found.index + 1}`;
  if (!found.allowed.includes(found.to)) {
    return [`${where}: ${found.from}은 ${found.to}을 import하지 않는다`];
  }
  const isTypeOnly = found.line.startsWith('import type');
  return needsTypeOnly(found.from, found.to) && !isTypeOnly ? [`${where}: ${found.from}은 ${found.to}에서 타입(Port)만 import한다`] : [];
}

const problems = collectFiles(SOURCE).flatMap(checkFile);
problems.forEach((line) => console.error(`위반: ${line}`));
console.log(`Layer 검사: ${problems.length === 0 ? '통과' : `위반 ${problems.length}건`}`);
process.exit(problems.length === 0 ? 0 : 1);
