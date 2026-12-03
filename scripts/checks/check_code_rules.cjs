#!/usr/bin/env node
/**
 * Biome가 검사하지 않는 코드 규칙을 TypeScript 구문 트리로 검사한다.
 * 사용: node scripts/checks/check_code_rules.cjs <폴더> [<폴더> ...]
 * 규칙: 이름에 줄임말을 쓰지 않는다, 한 줄 JSDoc을 쓰지 않는다, else를 쓰지 않는다,
 * 함수 본문은 문장 5개 이하, 함수 인자는 2개 이하(그 이상은 객체 하나로 받는다, RORO).
 * 어기면 파일, 줄, 이유를 출력하고 종료 코드 1로 끝난다.
 */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const MAX_STATEMENTS = 5;
const TEST_DSL_FUNCTIONS = new Set(['describe', 'it', 'test']);
const MAX_PARAMETERS = 2;
const SHORT_WORDS = new Set(['id', 'ui', 'to', 'in', 'of', 'is', 'on', 'up', 'as', 'at', 'by', 'or', 'if', 'no', 'x', 'y', 'z']);
const DOMAIN_WORDS = new Set(['hp', 'fx']);
const BANNED_WORDS = new Set([
  'acc', 'arg', 'args', 'arr', 'btn', 'calc', 'cb', 'cfg', 'conf', 'ctx', 'cur', 'curr', 'dist', 'dpr', 'dst', 'elem', 'err',
  'evt', 'func', 'idx', 'img', 'impl', 'info', 'init', 'len', 'lvl', 'mgr', 'msg', 'num', 'obj', 'param', 'params', 'pos', 'prev',
  'ptr', 'str', 'temp', 'tmp', 'val', 'vel',
]);
const SINGLE_LINE_JSDOC = /^\s*\/\*\*.*\*\/\s*$/;

/**
 * 폴더 아래의 TypeScript 파일을 모두 모은다.
 */
function collectFiles(folder) {
  if (!fs.existsSync(folder)) {
    return [];
  }
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      return collectFiles(full);
    }
    return entry.name.endsWith('.ts') ? [full] : [];
  });
}

/**
 * 이름을 낱말(camelCase, PascalCase, snake_case, kebab-case 기준)로 나눠 소문자로 돌려준다.
 */
function wordsOf(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => word.toLowerCase());
}

/**
 * 이름에서 줄임말 낱말을 찾는다. 숫자만으로 된 낱말과 도메인 용어는 보지 않는다.
 */
function abbreviationOf(name) {
  return wordsOf(name).find((word) => {
    if (/^\d+$/.test(word) || DOMAIN_WORDS.has(word)) {
      return false;
    }
    return BANNED_WORDS.has(word) || (word.length <= 2 && !SHORT_WORDS.has(word));
  });
}

/**
 * 선언하는 자리의 이름 노드를 모은다. 쓰는 자리는 선언한 이름을 따르므로 보지 않는다.
 */
function declaredNames(node) {
  if (ts.isBindingElement(node) || ts.isVariableDeclaration(node) || ts.isParameter(node)) {
    return ts.isIdentifier(node.name) ? [node.name] : [];
  }
  const named = [ts.isFunctionDeclaration, ts.isMethodDeclaration, ts.isPropertySignature, ts.isPropertyDeclaration,
    ts.isPropertyAssignment, ts.isTypeAliasDeclaration, ts.isInterfaceDeclaration, ts.isClassDeclaration, ts.isEnumMember];
  if (named.some((test) => test(node)) && node.name && ts.isIdentifier(node.name)) {
    return [node.name];
  }
  return ts.isShorthandPropertyAssignment(node) ? [node.name] : [];
}

/**
 * 함수 본문의 문장 수를 센다. 안쪽 함수의 문장은 세지 않는다.
 */
function countStatements(node) {
  let count = 0;
  const visit = (child) => {
    if (ts.isFunctionLike(child)) {
      return;
    }
    if (ts.isStatement(child) && !ts.isBlock(child)) {
      count += 1;
    }
    ts.forEachChild(child, visit);
  };
  ts.forEachChild(node, visit);
  return count;
}

/**
 * describe, it, test(test.describe, it.only 같은 꼴 포함)에 넘기는 콜백이면 참이다.
 * Five Lines of Code는 프로시저가 커지는 것을 막는 규칙이라서, 테스트를 서술하는 DSL에는 적용하지 않는다.
 */
function isTestDslCallback(node) {
  const call = node.parent;
  if (!call || !ts.isCallExpression(call) || !call.arguments.includes(node)) {
    return false;
  }
  let callee = call.expression;
  while (ts.isPropertyAccessExpression(callee)) {
    callee = callee.expression;
  }
  return ts.isIdentifier(callee) && TEST_DSL_FUNCTIONS.has(callee.text);
}

/**
 * 파일 하나를 검사해 걸린 줄을 돌려준다.
 */
function checkFile(file) {
  const text = fs.readFileSync(file, 'utf8');
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const problems = [];
  const report = (node, reason) => {
    const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    problems.push(`${file}:${line}: ${reason}`);
  };
  const visit = (node) => {
    for (const name of declaredNames(node)) {
      const word = abbreviationOf(name.text);
      if (word) {
        report(name, `이름 「${name.text}」에 줄임말 「${word}」이 있다. 낱말을 풀어 쓴다`);
      }
    }
    if (ts.isIfStatement(node) && node.elseStatement) {
      report(node.elseStatement, 'else를 쓰지 않는다. 가드 절, 함수 추출, 객체 조회로 바꾼다');
    }
    if (ts.isFunctionLike(node) && node.body && ts.isBlock(node.body) && !isTestDslCallback(node)) {
      const statements = countStatements(node.body);
      if (statements > MAX_STATEMENTS) {
        report(node, `함수 본문의 문장이 ${statements}개다. ${MAX_STATEMENTS}개 이하로 나눈다`);
      }
    }
    if (ts.isFunctionLike(node) && node.parameters.length > MAX_PARAMETERS) {
      report(node, `함수 인자가 ${node.parameters.length}개다. ${MAX_PARAMETERS}개 이하로 줄인다`);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  text.split('\n').forEach((line, index) => {
    if (SINGLE_LINE_JSDOC.test(line)) {
      problems.push(`${file}:${index + 1}: 한 줄 JSDoc을 쓰지 않는다. /**와 */를 각각 한 줄에 두어 최소 세 줄로 쓴다`);
    }
  });
  return problems;
}

const folders = process.argv.slice(2);
const problems = folders.flatMap(collectFiles).flatMap(checkFile);
problems.forEach((line) => console.error(`위반: ${line}`));
console.log(`코드 규칙 검사: ${problems.length === 0 ? '통과' : `위반 ${problems.length}건`}`);
process.exit(problems.length === 0 ? 0 : 1);
